# 07. Data Dictionary

**Document Code:** SRS-DOC-07  
**Project Name:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C  
**Document Status:** 🟢 Approved & Frozen Baseline (Lean Phase 1 Scope)  

---

## 1. Overview & Entity Catalog

This Data Dictionary defines all physical entity attributes, data types, nullability, validation constraints, and default values across the 13 relational tables and 2 SQL views in the Magnavolt Technical Services database schema.

### Relational Entity List
1. `companies`: Client corporate accounts (TRN Tax numbers, trade licenses).
2. `customers`: Customer contact profiles (Supporting 1 Contact ↔ N Companies linkage).
3. `users`: Administrative staff login accounts (BCrypt hashed passwords, JWT auth status).
4. `equipment`: Registered customer machinery units (brand, model, serial number).
5. `service_requests`: Job tickets with 6-state lifecycle workflow (`Pending Review` → `Completed`).
6. `quotations`: Commercial pricing estimates with 5% UAE VAT and revision chaining.
7. `quotation_items`: Child line items supporting spare parts FK or custom free-text items.
8. `invoices`: Locked billing PDF documents compiled from approved quotations.
9. `invoice_items`: Locked invoice child line items.
10. `equipment_service_history`: Machinery unit maintenance visit logs.
11. `parts`: Master spare parts catalogue entity (Powers e-commerce & quote line items).
12. `staff_members`: Internal staff directory entity for quick dispatch.
13. `audit_logs`: Targeted business status transition audit trail ledger.

---

## 2. Entity Attribute Definitions

### 2.1 Entity: `companies`
| Field Name | Data Type | Length | Req | Default | Validation / Notes |
|---|---|---|---|---|---|
| `id` | `BIGINT` | — | Yes | `AUTO` | Primary Key |
| `company_name` | `VARCHAR` | 150 | Yes | — | Non-empty string |
| `trade_license_number`| `VARCHAR` | 50 | No | `NULL` | UAE Trade License ID |
| `trn_number` | `VARCHAR` | 15 | No | `NULL` | Must be 15 digits if provided |
| `address` | `VARCHAR` | 255 | No | `NULL` | Physical address |
| `city` | `VARCHAR` | 50 | Yes | `'Dubai'` | UAE Emirate / City |
| `is_archived` | `BOOLEAN` | — | Yes | `FALSE` | Soft-delete status flag |
| `created_at` | `DATETIME` | — | Yes | `NOW()` | Audit timestamp |
| `updated_at` | `DATETIME` | — | Yes | `NOW()` | Audit timestamp |

### 2.2 Entity: `customers`
| Field Name | Data Type | Length | Req | Default | Validation / Notes |
|---|---|---|---|---|---|
| `id` | `BIGINT` | — | Yes | `AUTO` | Primary Key |
| `first_name` | `VARCHAR` | 50 | Yes | — | First name |
| `last_name` | `VARCHAR` | 50 | Yes | — | Last name |
| `email` | `VARCHAR` | 100 | Yes | — | Valid email format |
| `phone` | `VARCHAR` | 20 | Yes | — | Phone format `+971...` |
| `company_id` | `BIGINT` | — | No | `NULL` | Foreign Key → `companies.id` |
| `is_archived` | `BOOLEAN` | — | Yes | `FALSE` | Soft-delete status flag |
| `created_at` | `DATETIME` | — | Yes | `NOW()` | Audit timestamp |
| `updated_at` | `DATETIME` | — | Yes | `NOW()` | Audit timestamp |

### 2.3 Entity: `users`
| Field Name | Data Type | Length | Req | Default | Validation / Notes |
|---|---|---|---|---|---|
| `id` | `BIGINT` | — | Yes | `AUTO` | Primary Key |
| `username` | `VARCHAR` | 50 | Yes | — | Unique login username |
| `email` | `VARCHAR` | 100 | Yes | — | Unique email |
| `password_hash` | `VARCHAR` | 255 | Yes | — | BCrypt hashed password |
| `role` | `VARCHAR` | 20 | Yes | `'Admin'`| Single Admin role in Phase 1 |
| `is_active` | `BOOLEAN` | — | Yes | `TRUE` | User status flag |
| `created_at` | `DATETIME` | — | Yes | `NOW()` | Audit timestamp |
| `updated_at` | `DATETIME` | — | Yes | `NOW()` | Audit timestamp |

### 2.4 Entity: `equipment`
| Field Name | Data Type | Length | Req | Default | Validation / Notes |
|---|---|---|---|---|---|
| `id` | `BIGINT` | — | Yes | `AUTO` | Primary Key |
| `company_id` | `BIGINT` | — | Yes | — | Foreign Key → `companies.id` |
| `equipment_type` | `VARCHAR` | 50 | Yes | — | Washer, Dryer, Ironer, Boiler |
| `brand` | `VARCHAR` | 50 | Yes | — | Electrolux, Girbau, Primus, etc. |
| `model` | `VARCHAR` | 50 | Yes | — | Model number |
| `serial_number` | `VARCHAR` | 50 | Yes | — | Unique serial per brand |
| `location_notes` | `VARCHAR` | 255 | No | `NULL` | Facility location notes |
| `is_archived` | `BOOLEAN` | — | Yes | `FALSE` | Soft-delete status flag |
| `created_at` | `DATETIME` | — | Yes | `NOW()` | Audit timestamp |
| `updated_at` | `DATETIME` | — | Yes | `NOW()` | Audit timestamp |

### 2.5 Entity: `service_requests`
| Field Name | Data Type | Length | Req | Default | Validation / Notes |
|---|---|---|---|---|---|
| `id` | `BIGINT` | — | Yes | `AUTO` | Primary Key |
| `reference_code` | `VARCHAR` | 20 | Yes | — | Format `SR-YYYY-XXXX` |
| `customer_id` | `BIGINT` | — | Yes | — | Foreign Key → `customers.id` |
| `equipment_id` | `BIGINT` | — | No | `NULL` | Foreign Key → `equipment.id` |
| `priority` | `VARCHAR` | 20 | Yes | `'Normal'`| `Low`, `Normal`, `High`, `Emergency` |
| `status` | `VARCHAR` | 30 | Yes | `'Pending Review'`| 6-State Lifecycle Enum |
| `preferred_visit_date`| `DATETIME` | — | No | `NULL` | Site visit scheduling date |
| `problem_description`| `TEXT` | — | Yes | — | Reported problem details |
| `closed_at` | `DATETIME` | — | No | `NULL` | Timestamp set upon completion |
| `created_at` | `DATETIME` | — | Yes | `NOW()` | Audit timestamp |
| `updated_at` | `DATETIME` | — | Yes | `NOW()` | Audit timestamp |

### 2.6 Entity: `quotations`
| Field Name | Data Type | Length | Req | Default | Validation / Notes |
|---|---|---|---|---|---|
| `id` | `BIGINT` | — | Yes | `AUTO` | Primary Key |
| `quotation_number` | `VARCHAR` | 20 | Yes | — | Format `QT-YYYY-XXXX` |
| `service_request_id`| `BIGINT` | — | Yes | — | Foreign Key → `service_requests.id` |
| `parent_quotation_id`| `BIGINT` | — | No | `NULL` | Revision chaining FK |
| `status` | `VARCHAR` | 20 | Yes | `'Draft'` | `Draft`, `Sent`, `Approved`, `Rejected` |
| `vat_rate` | `DECIMAL` | 5,2 | Yes | `5.00` | 5.00% UAE VAT |
| `currency_code` | `VARCHAR` | 3 | Yes | `'AED'` | Strictly UAE Dirhams |
| `subtotal` | `DECIMAL` | 12,2| Yes | `0.00` | Calculated subtotal |
| `vat_amount` | `DECIMAL` | 12,2| Yes | `0.00` | Calculated VAT amount |
| `grand_total` | `DECIMAL` | 12,2| Yes | `0.00` | Subtotal + VAT |
| `created_at` | `DATETIME` | — | Yes | `NOW()` | Audit timestamp |
| `updated_at` | `DATETIME` | — | Yes | `NOW()` | Audit timestamp |

### 2.7 Entity: `quotation_items`
| Field Name | Data Type | Length | Req | Default | Validation / Notes |
|---|---|---|---|---|---|
| `id` | `BIGINT` | — | Yes | `AUTO` | Primary Key |
| `quotation_id` | `BIGINT` | — | Yes | — | Foreign Key → `quotations.id` (CASCADE) |
| `part_id` | `BIGINT` | — | No | `NULL` | Optional FK → `parts.id` |
| `item_description` | `VARCHAR` | 255 | Yes | — | Part name OR custom free-text |
| `quantity` | `INT` | — | Yes | `1` | Quantity `≥ 1` |
| `unit_price` | `DECIMAL` | 12,2| Yes | `0.00` | Price per unit in AED |
| `total_price` | `DECIMAL` | 12,2| Yes | `0.00` | Quantity × Unit Price |

### 2.8 Entity: `invoices`
| Field Name | Data Type | Length | Req | Default | Validation / Notes |
|---|---|---|---|---|---|
| `id` | `BIGINT` | — | Yes | `AUTO` | Primary Key |
| `invoice_number` | `VARCHAR` | 20 | Yes | — | Format `INV-YYYY-XXXX` |
| `quotation_id` | `BIGINT` | — | Yes | — | Foreign Key → `quotations.id` |
| `status` | `VARCHAR` | 20 | Yes | `'Issued'`| `Issued`, `Paid`, `Overdue` |
| `payment_terms` | `VARCHAR` | 50 | Yes | `'Net 30 Days'`| Fixed payment terms |
| `vat_rate` | `DECIMAL` | 5,2 | Yes | `5.00` | 5.00% UAE VAT |
| `currency_code` | `VARCHAR` | 3 | Yes | `'AED'` | Strictly UAE Dirhams |
| `subtotal` | `DECIMAL` | 12,2| Yes | `0.00` | Locked subtotal |
| `vat_amount` | `DECIMAL` | 12,2| Yes | `0.00` | Locked VAT amount |
| `grand_total` | `DECIMAL` | 12,2| Yes | `0.00` | Locked grand total |
| `issued_at` | `DATETIME` | — | Yes | `NOW()` | PDF issuance timestamp |
| `created_at` | `DATETIME` | — | Yes | `NOW()` | Audit timestamp |

### 2.9 Entity: `invoice_items`
| Field Name | Data Type | Length | Req | Default | Validation / Notes |
|---|---|---|---|---|---|
| `id` | `BIGINT` | — | Yes | `AUTO` | Primary Key |
| `invoice_id` | `BIGINT` | — | Yes | — | Foreign Key → `invoices.id` (CASCADE) |
| `item_description` | `VARCHAR` | 255 | Yes | — | Locked line item description |
| `quantity` | `INT` | — | Yes | `1` | Locked quantity |
| `unit_price` | `DECIMAL` | 12,2| Yes | `0.00` | Locked unit price in AED |
| `total_price` | `DECIMAL` | 12,2| Yes | `0.00` | Locked total price in AED |

### 2.10 Entity: `equipment_service_history`
| Field Name | Data Type | Length | Req | Default | Validation / Notes |
|---|---|---|---|---|---|
| `id` | `BIGINT` | — | Yes | `AUTO` | Primary Key |
| `equipment_id` | `BIGINT` | — | Yes | — | Foreign Key → `equipment.id` |
| `service_request_id`| `BIGINT` | — | Yes | — | Foreign Key → `service_requests.id` |
| `performed_by_user_id`| `BIGINT` | — | Yes | — | Foreign Key → `users.id` |
| `visit_date` | `DATETIME` | — | Yes | `NOW()` | Site visit timestamp |
| `work_summary` | `TEXT` | — | Yes | — | Work performed summary |

### 2.11 Entity: `parts`
| Field Name | Data Type | Length | Req | Default | Validation / Notes |
|---|---|---|---|---|---|
| `id` | `BIGINT` | — | Yes | `AUTO` | Primary Key |
| `part_number` | `VARCHAR` | 50 | Yes | — | Unique part SKU |
| `part_name` | `VARCHAR` | 150 | Yes | — | Part title |
| `category` | `VARCHAR` | 50 | Yes | — | Washers, Dryers, Boilers, Valves |
| `price_aed` | `DECIMAL` | 12,2| Yes | `0.00` | AED retail price |
| `stock_status` | `VARCHAR` | 20 | Yes | `'In Stock'`| `In Stock`, `On Order` |
| `created_at` | `DATETIME` | — | Yes | `NOW()` | Audit timestamp |

### 2.12 Entity: `staff_members`
| Field Name | Data Type | Length | Req | Default | Validation / Notes |
|---|---|---|---|---|---|
| `id` | `BIGINT` | — | Yes | `AUTO` | Primary Key |
| `staff_name` | `VARCHAR` | 100 | Yes | — | Staff full name |
| `phone_number` | `VARCHAR` | 20 | Yes | — | Phone format `+971...` |
| `expertise` | `VARCHAR` | 150 | Yes | — | Technical expertise tags |
| `is_active` | `BOOLEAN` | — | Yes | `TRUE` | Staff active status |

### 2.13 Entity: `audit_logs`
| Field Name | Data Type | Length | Req | Default | Validation / Notes |
|---|---|---|---|---|---|
| `id` | `BIGINT` | — | Yes | `AUTO` | Primary Key |
| `entity_name` | `VARCHAR` | 50 | Yes | — | `ServiceRequest`, `Quotation`, `Invoice` |
| `entity_id` | `BIGINT` | — | Yes | — | ID of target entity |
| `action` | `VARCHAR` | 50 | Yes | — | `StatusChanged: PendingReview -> Inspected` |
| `performed_by_user_id`| `BIGINT` | — | Yes | — | Foreign Key → `users.id` |
| `created_at` | `DATETIME` | — | Yes | `NOW()` | Status change timestamp |
