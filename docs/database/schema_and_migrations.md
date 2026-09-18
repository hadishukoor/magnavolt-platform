# MAGNAVOLT Database Schema & Migration Guide

**Document ID:** `MAGNAVOLT-DB-SCHEMA-2026-V1.0`  
**Status:** `CURRENT / AUTHORITATIVE`  
**Target Database:** MySQL Server 8.0+ / MariaDB 10.11+  
**Collation:** `utf8mb4_unicode_ci` / `utf8mb4`  

---

## 1. Schema Architecture & Core Tables

The MAGNAVOLT database consists of transactional, operational, and auditing tables:

```
                  ┌──────────────────────┐
                  │      companies       │
                  └──────────┬───────────┘
                             │
                             ▼
┌───────────────────┐    ┌──────────────────────┐    ┌────────────────────┐
│       users       │───►│   service_requests   │◄───│     customers      │
└───────────────────┘    └──────────┬───────────┘    └────────────────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │      quotations      │
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │       invoices       │
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │   invoice_payments   │
                         └──────────────────────┘
```

### Table Dictionary

| Table Name | Primary Purpose | Key Fields | Invariants / Notes |
| :--- | :--- | :--- | :--- |
| `companies` | Corporate entity settings | `id`, `company_name`, `trade_license_number`, `trn_number`, `address`, `iban` | Row 1 is master company. `trn_number` is `NULL` (MAGNAVOLT has not received TRN). |
| `users` | User accounts & credentials | `id`, `username`, `password_hash`, `role`, `staff_member_id`, `is_active` | Roles: `Admin`, `Technician`. Passwords hashed with BCrypt/PBKDF2. |
| `staff_members` | Field technician rosters | `id`, `name`, `phone`, `specialization`, `is_available` | Linked 1:1 to users where role is Technician. |
| `customers` | Client CRM directory | `id`, `name`, `phone`, `email`, `company_name`, `trade_license_number` | Commercial and residential client directory. |
| `parts` | Spare parts catalog | `id`, `part_number`, `name`, `cost_price`, `selling_price`, `stock_quantity` | Tracked via stock movements. |
| `service_requests` | Service tickets & intake | `id`, `reference_number`, `status`, `customer_id`, `assigned_staff_id` | Status machine: `Draft`, `Assigned`, `InProgress`, `Diagnosed`, `Completed`. |
| `service_request_items`| Consumed parts / labor | `id`, `service_request_id`, `part_id`, `quantity`, `unit_price`, `is_custom` | Differentiates catalog parts from custom/external parts. |
| `service_request_attachments`| Ticket file uploads | `id`, `service_request_id`, `original_file_name`, `storage_key`, `file_size` | Validated <= 10MB, extension whitelist enforced. |
| `quotations` | Commercial repair quotes | `id`, `quotation_number`, `service_request_id`, `subtotal`, `vat_amount`, `grand_total` | Sequential format `QT-YYYY-XXXX`. 5% VAT rate calculated. |
| `invoices` | Tax invoices & billing | `id`, `invoice_number`, `quotation_id`, `service_request_id`, `total_amount`, `paid_amount`, `status` | Sequential format `INV-YYYY-XXXX`. Direct and approved conversions. |
| `invoice_payments` | Recorded transactions | `id`, `invoice_id`, `amount`, `payment_method`, `transaction_reference`, `payment_date` | Supports cash, bank transfer, card, cheque. |
| `stock_movements` | Inventory audit trail | `id`, `part_id`, `movement_type`, `quantity_before`, `quantity_delta`, `quantity_after` | Inbound restocking, job consumption, scrap/disposal. |
| `document_sequences`| Concurrency-safe counters| `id`, `sequence_type`, `year`, `last_number`, `updated_at` | Row-level locking ensures unique, contiguous document numbering. |
| `audit_logs` | Security & workflow audit | `id`, `action`, `entity_name`, `entity_id`, `performed_by_username`, `performed_by_role`, `created_at` | Dynamic user ID and role tracking. |

---

## 2. Document Sequential Numbering (`document_sequences`)

### Problem Solved
Previously, sequential numbering relied on naive `CountAsync() + 1` queries, which caused collisions under concurrent requests or when documents were filtered or soft-deleted.

### Implemented Solution (`DocumentSequenceService`)
The application implements an atomic, database-backed sequential allocator:
```sql
CREATE TABLE IF NOT EXISTS `document_sequences` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `sequence_type` VARCHAR(50) NOT NULL,
    `year` INT NOT NULL,
    `last_number` BIGINT NOT NULL,
    `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    UNIQUE KEY `UX_document_sequences_type_year` (`sequence_type`, `year`),
    KEY `IX_document_sequences_type` (`sequence_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```
When allocating a new sequence:
1. An explicit row-level lock (`SELECT ... FOR UPDATE` via raw SQL or transaction lock) is acquired on `(sequence_type, year)`.
2. `last_number` is incremented in the same database transaction.
3. Formatted document string is returned:
   - Quotation: `QT-YYYY-XXXX` (e.g. `QT-2026-0013`)
   - Invoice: `INV-YYYY-XXXX` (e.g. `INV-2026-0024`)
   - Service Request: `SR-YYYY-XXXX` (e.g. `SR-2026-0030`)

---

## 3. Database Decisions: Tax Registration Number (TRN)

- **Schema Decision:** The column `companies.trn_number` (`VARCHAR(15) NULL`) is **retained as nullable**.
- **Rationale:** Dropping this column would be a destructive schema migration. When the UAE Federal Tax Authority issues the official TRN to MAGNAVOLT, the value can be populated without requiring any code deployment or database schema migration.
- **Current State:** The database row 1 has `trn_number = NULL`. Zero synthetic or placeholder TRN values exist in the database.

---

## 4. Database Migrations Strategy

Entity Framework Core migrations manage schema versions.
- **Location:** `backend/src/Magnavolt.Infrastructure/Migrations/`
- **Startup Invariant:** In `backend/src/Magnavolt.Api/Program.cs`, `dbContext.Database.Migrate()` applies pending migrations idempotently using EF Core's built-in locking mechanism (`GET_LOCK('__magnavolt_db_EFMigrationsLock')`).
- **Defensive DDL Fallback:** Startup scripts ensure required auxiliary tables (`stock_movements`, `document_sequences`, `payment_allocations`, `financial_adjustments`) exist using `CREATE TABLE IF NOT EXISTS`.
