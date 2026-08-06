# 03. System Domain Model

**Document Code:** SRS-DOC-03  
**Project Name:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C  
**Document Status:** 🟢 Approved & Frozen Baseline (Planning Phase Complete)  

---

## 1. Executive Summary

This document defines the formal **System Domain Model** for the Magnavolt Technical Services platform. It identifies core business entities, domain attributes, boundary cardinalities, ownership relationships, and state responsibilities across the platform.

---

## 2. Core Domain Entities & Relationships

```
┌─────────────┐ 1           N ┌──────────────┐ 1           N ┌─────────────┐
│  Company    ├───────────────┤   Customer   ├───────────────┤ServiceReq.  │
└──────┬──────┘               └──────────────┘               └──────┬──────┘
       │ 1                                                          │ 1
       │                                                            │
       │ N                                                          │ N
┌──────┴──────┐ 1           N ┌──────────────┐ 1           N ┌──────┴──────┐
│  Equipment  ├───────────────┤ServiceHistory│               │ Quotation   │
└─────────────┘               └──────────────┘               └──────┬──────┘
                                                                    │ 1
                                                                    │
                                                                    │ 1
                                                             ┌──────┴──────┐
                                                             │   Invoice   │
                                                             └─────────────┘
```

---

## 3. Entity Specifications Catalog

### 3.1 Domain Entity 1: `Company` (`DM-001`)
* **Business Purpose**: Represents a client commercial entity (hotel, laundry, hospital).
* **Key Attributes**: `id`, `company_name`, `trade_license_number`, `trn_number`, `address`, `city`, `is_archived`.
* **Cardinalities**: `1 Company` ↔ `N Customers`, `1 Company` ↔ `N Equipment Units`.

### 3.2 Domain Entity 2: `Customer` (`DM-002`)
* **Business Purpose**: Represents an individual client contact person.
* **Key Attributes**: `id`, `first_name`, `last_name`, `email`, `phone`, `company_id`, `is_archived`.
* **Cardinalities**: `1 Customer` ↔ `N ServiceRequests`.

### 3.3 Domain Entity 3: `User` (`DM-003`)
* **Business Purpose**: Internal administrative staff login credential.
* **Key Attributes**: `id`, `username`, `email`, `password_hash`, `role` (`'Admin'`), `is_active`.

### 3.4 Domain Entity 4: `Equipment` (`DM-004`)
* **Business Purpose**: Registered machinery unit owned by a client company.
* **Key Attributes**: `id`, `company_id`, `equipment_type`, `brand`, `model`, `serial_number`, `location_notes`, `is_archived`.

### 3.5 Domain Entity 5: `ServiceRequest` (`DM-005`)
* **Business Purpose**: Operational service inquiry job ticket.
* **Key Attributes**: `id`, `reference_code`, `customer_id`, `equipment_id`, `priority`, `status`, `preferred_visit_date`, `problem_description`, `closed_at`.

### 3.6 Domain Entity 6: `Quotation` & `QuotationItem` (`DM-006`)
* **Business Purpose**: Commercial pricing estimate with dual line items (Parts FK or Free-Text), 5% UAE VAT, AED totals, and PDF compilation.
* **Key Attributes**: `quotation_number`, `service_request_id`, `parent_quotation_id`, `subtotal`, `vat_amount`, `grand_total`.

### 3.7 Domain Entity 7: `Invoice` & `InvoiceItem` (`DM-007`)
* **Business Purpose**: Locked billing PDF document generated from an approved quote.
* **Key Attributes**: `invoice_number`, `quotation_id`, `payment_terms` (`'Net 30 Days'`), `grand_total`, `issued_at`.

### 3.8 Domain Entity 8: `EquipmentServiceHistory` (`DM-008`)
* **Business Purpose**: Machinery unit maintenance visit log table.

### 3.9 Domain Entity 9: `Part` (`DM-009`)
* **Business Purpose**: Master spare parts catalogue item powering e-commerce and quotation line items.

### 3.10 Domain Entity 10: `StaffMember` (`DM-010`)
* **Business Purpose**: Internal staff directory entity for quick dispatch.

### 3.11 Domain Entity 11: `AuditLog` (`DM-011`)
* **Business Purpose**: Targeted status-transition audit trail ledger recording critical status changes (`ServiceRequest`, `Quotation`, `Invoice`).

---

## 4. Phase 2 Deferred Domain Models

* 🔵 **`RefurbishedMachineEntity`**: Full inventory entity deferred to Phase 2 (Phase 1 uses static "Coming Soon" showcase page).
* 🔵 **`CMSContentEntity`**: Content management entity deferred to Phase 2 (Phase 1 public website content will be stored in a simple configuration source rather than a CMS. The exact implementation location will be determined during development).
