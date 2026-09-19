# MAGNAVOLT — Database Schema & Data Architecture Guide

**Document ID:** `MAGNAVOLT-DB-GUIDE-2026-V1.0`
**Status:** `CURRENT / AUTHORITATIVE`
**Classification:** Canonical Database Guide
**Database Engine:** MySQL 8.0 Community Server
**Character Encoding:** `utf8mb4` / `utf8mb4_unicode_ci`

---

## 1. Database Architecture & Storage Policy

The production database runs inside the `magnavolt-prod-mysql` Docker container and stores all data in a named persistent volume (`mysql_prod_data` $\rightarrow$ `/var/lib/mysql`).

### Core Engine Settings
- **Storage Engine:** InnoDB
- **Default Character Set:** `utf8mb4`
- **Default Collation:** `utf8mb4_unicode_ci`
- **Authentication Plugin:** `mysql_native_password`
- **Isolation Level:** `READ COMMITTED`
- **Timezone:** Coordinated Universal Time (`UTC`)

---

## 2. Table Inventory & Schema Architecture

The database consists of 35 production tables categorized into functional clusters:

### 2.1 Core Identity & Access Control
- `users`: Authenticated user accounts (Admin, Technician). Stores enterprise BCrypt password hashes (work factor 11).
- `staff_members`: Profile metadata linked 1:1 with `users.id`.
- `refresh_tokens`: Active JWT session tracking with caller session ID isolation.
- `audit_logs`: Immutable audit trail recording user attribution, entity name, entity ID, action, and JSON diffs.
- `push_subscriptions`: Browser WebPush subscription endpoints and cryptographic keys (`p256dh`, `auth`).

### 2.2 Operational Service Tickets
- `companies`: Client corporate entities and Master MAGNAVOLT company (`id = 1`).
- `customers`: Individual client contacts linked to companies.
- `equipment`: Client machinery inventory (brand, model, serial number, operating voltage).
- `equipment_service_history`: Historical service ticket log for machinery assets.
- `service_requests`: Operational service tickets (`SR-YYYY-XXXX`).
- `ServiceRequestAttachments`: File upload metadata for diagnostic photos and worksheets.

### 2.3 Commercial Quotations
- `quotations`: Commercial quotations (`QT-YYYY-XXXX`, `CQ-YYYY-XXXX`).
- `quotation_items`: Line-item breakdown separating Labor from Spare Parts.

### 2.4 Invoicing & Financial Settlement
- `invoices`: Commercial tax invoices (`INV-YYYY-XXXX`). Contains a unique index on `service_request_id` to enforce a strict 1:1 invoice-per-ticket constraint.
- `invoice_items`: Billed line items.
- `invoice_payments`: Payment receipts allocated to invoices.
- `customer_advance_payments`: Unallocated deposit receipts.
- `credit_notes` & `credit_note_items`: Credit notes issued against invoices.
- `debit_notes` & `debit_note_items`: Supplemental debit charges.
- `financial_adjustments` & `financial_write_offs`: Ledger adjustments and debt write-offs.
- `financial_opening_balances`: Historical balance transfers.
- `payment_allocations`: Mapping between advance receipts and invoice balances.

### 2.5 Industrial Inventory
- `parts`: Industrial spare parts catalog (Name, SKU, Category, Cost, Price, Stock).
- `stock_movements`: Immutable log tracking inventory movements and reason codes.
- `spare_parts_orders`, `spare_parts_order_items`, `spare_parts_order_payments`: Customer spare part direct sale orders (`PO-YYYY-XXXX`).

### 2.6 System Sequencing & EF Core
- `document_sequences`: Tracks high-water marks for `ServiceRequest`, `Quotation`, and `Invoice` by year.
- `__EFMigrationsHistory`: Entity Framework Core migration ledger.

---

## 3. Entity Relationship Overview

```
 [companies] (id=1 is MAGNAVOLT)
      │ 1
      ▼ N
 [customers]
      │ 1
      ▼ N
 [service_requests] ◄────────────── [staff_members] (Assigned Technician)
      │ 1
      ├──────────────────────────────┐
      │ 1                            │ 1
      ▼ N                            ▼ 1 (UNIQUE INDEX)
 [quotations]                   [invoices]
      │ 1                            │ 1
      ▼ N                            ▼ N
 [quotation_items]              [invoice_items]
                                     ▲
                                     │ N
                                [invoice_payments]
```

---

## 4. Concurrency-Safe Sequence Locks

Sequential document numbers (`SR-2026-0001`, `QT-2026-0001`, `INV-2026-0001`) are protected by MySQL advisory locks:

```sql
-- Acquire sequence lock with a 30-second timeout
SELECT GET_LOCK('magnavolt_seq_ServiceRequest_2026', 30);

-- Read and atomically increment high-water mark
SELECT last_number FROM document_sequences
WHERE sequence_type = 'ServiceRequest' AND year = 2026;

UPDATE document_sequences
SET last_number = last_number + 1, updated_at = NOW()
WHERE sequence_type = 'ServiceRequest' AND year = 2026;

-- Release lock
SELECT RELEASE_LOCK('magnavolt_seq_ServiceRequest_2026');
```

---

## 5. Migration Standards & Safety Policies

1. **Automated Application:** EF Core migrations apply automatically at backend startup via `dbContext.Database.Migrate()`.
2. **Zero In-Place Destruction:** Never execute `Database.EnsureDeleted()` in non-development environments.
3. **Mandatory Backup Gate:** Always generate a gzip-compressed backup (`scripts/backup-db.sh`) before introducing new migrations to production.
