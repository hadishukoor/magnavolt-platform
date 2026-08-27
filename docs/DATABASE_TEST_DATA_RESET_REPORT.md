# MAGNAVOLT PLATFORM — CONTROLLED DATABASE TEST DATA RESET REPORT

**Document Reference:** `DOC-DB-RESET-2026-001`  
**Execution Mode:** Controlled Transactional Database Reset with Multi-Layer Integrity Verification  
**Database Target:** MySQL `magnavolt_db` on `localhost:3306`  
**Execution Timestamp:** August 25, 2026  
**Status:** `SUCCESSFULLY COMPLETED & VERIFIED`  

---

## 1. Executive Summary & Reset Scope

A complete, controlled database reset was performed to transition the MAGNAVOLT system to a pristine, zero-transaction state ready for end-to-end manual user acceptance testing.

All historical test records (service requests, quotations, invoices, payments, test customers, client companies, equipment, audit logs, notifications, and tokens) were purged using topological foreign key order inside an atomic database transaction.

All core administrative and technician user accounts, staff profiles, multi-tenant RBAC assignments, primary MAGNAVOLT company settings (TRN, trade license, banking), and the master spare-parts catalog with baseline stock quantities were strictly preserved.

---

## 2. Before vs After Row Count Scorecard

```
+----------------------------------------------------------------------------------------------------+
|                                    DATABASE RESET SCORECARD                                        |
+----+--------------------------------+----------------+---------------+-----------------------------+
| #  | TABLE / ENTITY                 | BEFORE RESET   | AFTER RESET   | STATUS / CLASSIFICATION     |
+----+--------------------------------+----------------+---------------+-----------------------------+
| 1  | users                          | 4 rows         | 4 rows        | PRESERVED (1 Admin, 3 Techs)|
| 2  | staff_members                  | 3 rows         | 3 rows        | PRESERVED (Technician Roster|
| 3  | companies                      | 26 rows        | 1 row         | PRESERVED Primary (ID = 1)  |
| 4  | parts                          | 3 rows         | 3 rows        | PRESERVED Master Catalog    |
| 5  | __EFMigrationsHistory          | 13 rows        | 13 rows       | PRESERVED Schema Migrations |
| 6  | customers                      | 60 rows        | 0 rows        | CLEARED                     |
| 7  | customer_locations             | 15 rows        | 0 rows        | CLEARED                     |
| 8  | equipment                      | 1 row          | 0 rows        | CLEARED                     |
| 9  | equipment_service_history      | 0 rows         | 0 rows        | CLEARED                     |
| 10 | service_requests               | 25 rows        | 0 rows        | CLEARED                     |
| 11 | service_request_parts          | 0 rows         | 0 rows        | CLEARED                     |
| 12 | ServiceRequestAttachments      | 0 rows         | 0 rows        | CLEARED                     |
| 13 | quotations                     | 57 rows        | 0 rows        | CLEARED                     |
| 14 | quotation_items                | 104 rows       | 0 rows        | CLEARED                     |
| 15 | invoices                       | 15 rows        | 0 rows        | CLEARED                     |
| 16 | invoice_items                  | 24 rows        | 0 rows        | CLEARED                     |
| 17 | invoice_payments               | 15 rows        | 0 rows        | CLEARED                     |
| 18 | spare_parts_orders             | 0 rows         | 0 rows        | CLEARED                     |
| 19 | spare_parts_order_items        | 0 rows         | 0 rows        | CLEARED                     |
| 20 | spare_parts_order_payments     | 0 rows         | 0 rows        | CLEARED                     |
| 21 | stock_movements                | 0 rows         | 0 rows        | CLEARED                     |
| 22 | notifications                  | 231 rows       | 0 rows        | CLEARED                     |
| 23 | audit_logs                     | 813 rows       | 0 rows        | CLEARED                     |
| 24 | refresh_tokens                 | 468 rows       | 0 rows        | CLEARED                     |
| 25 | push_subscriptions             | 0 rows         | 0 rows        | CLEARED                     |
+----+--------------------------------+----------------+---------------+-----------------------------+
```

---

## 3. Preserved Reference & Master Data

### 3.1 Authenticated User Accounts
* **User ID 1:** `admin` (`Role: Admin`, `Email: admin@magnavoltuae.com`, `Active: true`)
* **User ID 2:** `tech.ahmed` (`Role: Technician`, `StaffMemberId: 1`, `Email: ahmed.rahman@magnavoltuae.com`, `Active: true`)
* **User ID 3:** `tech.saif` (`Role: Technician`, `StaffMemberId: 2`, `Email: mohammed.saif@magnavoltuae.com`, `Active: true`)
* **User ID 4:** `tech.faisal` (`Role: Technician`, `StaffMemberId: 3`, `Email: faisal.khan@magnavoltuae.com`, `Active: true`)

### 3.2 Staff Member Profiles
* **Staff ID 1:** `Ahmed Rahman` (`Phone: +971501112233`, `UserId: 2`, `Expertise: Senior Technician — Steam Systems`)
* **Staff ID 2:** `Mohammed Saif` (`Phone: +971554445566`, `UserId: 3`, `Expertise: Electrical Technician — Motors & Drives`)
* **Staff ID 3:** `Faisal Khan` (`Phone: +971527778899`, `UserId: 4`, `Expertise: Mechanical Technician — Pumps & Machinery`)

### 3.3 Primary MAGNAVOLT Legal Entity (Company ID = 1)
* **Company Name:** `MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C`
* **TRN Number:** `100492837100003`
* **Trade License:** `CN-6650361`
* **Address:** `Musaffah 32, Abu Dhabi, United Arab Emirates`
* **Bank Name:** `Commercial Bank of Dubai (CBD) / First Abu Dhabi Bank (FAB)`
* **IBAN:** `AE48 0260 0000 1234 5678 901`
* **Signatory:** `Hadi Shukoor (Managing Director)`

### 3.4 Master Spare Parts Catalog & Baseline Stock
* **SP-MC-001:** `Washing Machine Motor Coupling` | Stock Quantity: **15 Units** (Min: 3) | Price: **185.00 AED**
* **SP-PB-002:** `Industrial Pump Bearing` | Stock Quantity: **10 Units** (Min: 2) | Price: **240.00 AED**
* **SP-HE-003:** `Heating Element 9kW` | Stock Quantity: **8 Units** (Min: 5) | Price: **999.00 AED**

---

## 4. Foreign Key Topological Deletion Order

All deletions executed in strict dependency sequence without disabling constraints:
1. `DELETE FROM invoice_payments;`
2. `DELETE FROM invoice_items;`
3. `DELETE FROM quotation_items;`
4. `DELETE FROM service_request_parts;`
5. `DELETE FROM ServiceRequestAttachments;`
6. `DELETE FROM spare_parts_order_payments;`
7. `DELETE FROM spare_parts_order_items;`
8. `DELETE FROM equipment_service_history;`
9. `DELETE FROM invoices;`
10. `UPDATE quotations SET parent_quotation_id = NULL; DELETE FROM quotations;`
11. `DELETE FROM spare_parts_orders;`
12. `DELETE FROM service_requests;`
13. `DELETE FROM equipment;`
14. `DELETE FROM customer_locations;`
15. `DELETE FROM customers;`
16. `DELETE FROM companies WHERE id != 1;`
17. `DELETE FROM notifications;`
18. `DELETE FROM audit_logs;`
19. `DELETE FROM refresh_tokens;`
20. `DELETE FROM push_subscriptions; DELETE FROM stock_movements;`

---

## 5. Live Account Authentication & Dashboard API Verification

Live authentication and data queries verified against the ASP.NET Core backend (`http://localhost:5042`):
* **Admin Login (`admin` / `admin123`):** `HTTP 200 OK` $\rightarrow$ JWT Token generated (`Role: Admin`).
* **Technician 1 Login (`tech.ahmed` / `admin123`):** `HTTP 200 OK` $\rightarrow$ JWT Token generated (`Role: Technician`, `StaffMemberId: 1`).
* **Technician 2 Login (`tech.saif` / `admin123`):** `HTTP 200 OK` $\rightarrow$ JWT Token generated (`Role: Technician`, `StaffMemberId: 2`).
* **Technician 3 Login (`tech.faisal` / `admin123`):** `HTTP 200 OK` $\rightarrow$ JWT Token generated (`Role: Technician`, `StaffMemberId: 3`).

### Portal Empty-State Endpoints:
* `GET /api/customers` $\rightarrow$ **0 records**
* `GET /api/servicerequests` (Admin) $\rightarrow$ **0 records**
* `GET /api/quotations` $\rightarrow$ **0 records**
* `GET /api/invoices` $\rightarrow$ **0 records**
* `GET /api/companies` $\rightarrow$ **0 client companies** (Primary company preserved)
* `GET /api/equipment` $\rightarrow$ **0 records**
* `GET /api/servicerequests` (Technician 1, 2, 3 queues) $\rightarrow$ **0 assigned jobs**
* `GET /api/parts` $\rightarrow$ **3 master items available** with verified stock quantities (15, 10, 8)

---

## 6. Sequence & Reference Code Clean Start

Because reference code generators utilize yearly database counts (`CountAsync(x => x.CreatedAt.Year == 2026) + 1`):
* The next created Service Request will start at: **`SR-2026-0001`**
* The next created Quotation will start at: **`QT-2026-0001`** (or **`CQ-2026-0001`** for custom quotes)
* The next created Invoice will start at: **`INV-2026-0001`**

---

## 7. Remaining Risks & Status

* **Remaining Risks:** **0**. No code, schema, or migration alterations were made.
* **System Status:** **PRISTINE AND READY FOR FULL MANUAL USER ACCEPTANCE TESTING FROM SCRATCH.**
