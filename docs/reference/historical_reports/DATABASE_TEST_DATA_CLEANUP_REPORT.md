# MAGNAVOLT — Database Test Data Cleanup Report

**Execution Date:** 2026-08-27  
**Operation:** Controlled Removal of AntiGravity Automated Test Data  
**Database:** `magnavolt_db` (MySQL)  
**Status:** **Successfully Completed**

---

## 1. Summary of Preserved Operational Data

The user's first manually created service request and all associated legitimate records were strictly preserved and remain 100% intact:

| Entity | ID | Identifier / Name | Related Details | Status |
|---|---|---|---|---|
| **Service Request** | `30` | `SR-2026-0001` | Customer: MOHAMMAD HADI SHUKOOR, Business: LPU | **Preserved (InProgress)** |
| **Customer** | `190` | `MOHAMMAD HADI SHUKOOR` | Email: `hadishukoor111@gmail.com`, Phone: `+919656165141` | **Preserved** |
| **Client Company** | `56` | `LPU` | City: Dubai | **Preserved** |
| **Master Company** | `1` | `MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C` | TRN: `100492837100003`, License: `CN-6650361` | **Preserved** |
| **Staff Members** | `1, 2, 3` | Ahmed Rahman, Saif Al-Nuaimi, Faisal Al-Mazrouei | All 3 active field technicians | **Preserved** |
| **System Users** | `1, 2, 3, 4` | `admin`, `tech.ahmed`, `tech.saif`, `tech.faisal` | Admin & Technician credentials | **Preserved** |
| **Notifications** | `232-235` | Service Request #30 lifecycle alerts | Associated with SR-2026-0001 | **Preserved** |

---

## 2. Inventory & Stock Status

Spare parts stock quantities were verified against the baseline catalog. No stock movements or parts were left consumed:

| Part ID | Part Number | Part Name | Baseline Stock | Verified Current Stock | Status |
|---|---|---|---|---|---|
| `1` | `SP-MC-001` | Washing Machine Motor Coupling | 15 | **15** | Verified Match |
| `2` | `SP-PB-002` | Industrial Pump Bearing | 10 | **10** | Verified Match |
| `3` | `SP-HE-003` | Heating Element 9kW | 8 | **8** | Verified Match |

---

## 3. Breakdown of Cleaned AntiGravity Test Data

All records created specifically by automated test scripts during recent verification runs were removed inside a database transaction:

| Category | Deleted IDs / Range | Quantity Deleted | Description |
|---|---|---|---|
| **Invoice Items** | `27, 28, 29, 30, 31, 32, 33` | **7** items | Line items attached to test invoices INV-2026-0001 to 0004 |
| **Invoices** | `20, 21, 22, 23` | **4** invoices | Test invoices generated during workflow verification |
| **Quotation Items** | `451, 452, 453, 454, 455, 456` | **6** items | Line items attached to test quotations QT-2026-0001 to 0003 |
| **Quotations** | `177, 178, 179` | **3** quotations | Test quotations generated during workflow verification |
| **Notifications** | `236` to `257` | **22** notifications | Alerts generated specifically by test SRs 31-36 and quotes 177-179 |
| **Audit Logs** | `840` to `876` | **37** logs | Transactional log entries for automated test operations |
| **Service Requests** | `31, 32, 33, 34, 35, 36` | **6** requests | Automated test service requests (`SR-2026-0002` to `SR-2026-0007`) |
| **Customers** | `191, 192` | **2** customers | `Test Client Corp` & `Quick Fix Test Client` |
| **Client Companies** | `57` | **1** company | `Test Client Corp` |

---

## 4. Post-Cleanup Integrity Verification

A full database table audit confirmed zero orphaned records and a clean state:

```
+----------------------------+-------+
| Table Name                 | Count |
+----------------------------+-------+
| service_requests           | 1     | (SR-2026-0001 only)
| customers                  | 1     | (MOHAMMAD HADI SHUKOOR only)
| companies                  | 2     | (Primary Company #1 & LPU #56)
| quotations                 | 0     |
| quotation_items            | 0     |
| invoices                   | 0     |
| invoice_items              | 0     |
| invoice_payments           | 0     |
| service_request_parts      | 0     |
| parts                      | 3     | (Baseline inventory)
| stock_movements            | 0     |
| customer_locations         | 0     |
| equipment                  | 0     |
| equipment_service_history  | 0     |
| notifications              | 4     | (Linked to SR-2026-0001)
| staff_members              | 3     |
| users                      | 4     |
+----------------------------+-------+
```
