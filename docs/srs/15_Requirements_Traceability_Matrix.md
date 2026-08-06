# 15. Requirements Traceability Matrix

**Document Code:** SRS-DOC-15  
**Project Name:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C  
**Document Status:** 🟢 Approved & Closed Baseline (Planning Phase Complete)  

---

## 1. Overview

This matrix establishes bi-directional traceability between Business Requirements (BR), Use Cases (UC), Functional Requirements (FR), API Endpoints, Database Schemas, and Verification Methods for Phase 1.

---

## 2. Phase 1 Traceability Matrix Table

| Business Req | Description | Use Case | Functional Req | Primary API / DB Element | Phase 1 Status |
|---|---|---|---|---|---|
| `BR-001` | Public Website & Spare Parts Catalogue | `UC-001`, `UC-002` | `FR-011`, `FR-022`, `FR-023` | `GET /api/v1/parts`, Public Web Views | 🟢 Closed |
| `BR-002` | Simplified Public Status Tracking | `UC-002` | `FR-024` | `GET /api/v1/service-requests/track` | 🟢 Closed |
| `BR-003` | Sticky Mobile Bar & Floating WhatsApp | `UC-001` | `FR-023` | WhatsApp Pre-filled Web Links | 🟢 Closed |
| `BR-004` | Admin Staff Session Authentication | `UC-003` | `FR-001`, `FR-002`, `FR-003` | `POST /api/v1/auth/login`, `users` | 🟢 Closed |
| `BR-005` | Customer Profile Management | `UC-004` | `FR-004`, `FR-005`, `FR-006` | `customers`, `GET /api/v1/customers` | 🟢 Closed |
| `BR-006` | Company Accounts & TRN Tax Storage | `UC-005` | `FR-007`, `FR-008` | `companies`, `GET /api/v1/companies` | 🟢 Closed |
| `BR-007` | Soft-Delete Archiving | `UC-004`, `UC-005` | `FR-006A`, `FR-008A` | `is_archived`, `archived_at` columns | 🟢 Closed |
| `BR-008` | Equipment Fleet Inventory | `UC-006` | `FR-009`, `FR-010A` | `equipment`, `GET /api/v1/equipment` | 🟢 Closed |
| `BR-009` | Maintenance History Timeline Drawer | `UC-006` | `FR-010` | `vw_equipment_history` SQL View | 🟢 Closed |
| `BR-010` | Service Request Lifecycle Engine | `UC-007`, `UC-008` | `FR-011`–`FR-014` | `service_requests`, 6-State Engine | 🟢 Closed |
| `BR-011` | Quotation Engine & PDF Generation | `UC-009` | `FR-015`–`FR-018` | `quotations`, `quotation_items`, PDF Engine| 🟢 Closed |
| `BR-012` | Locked Invoice Generation & Net 30 | `UC-010` | `FR-019` | `invoices`, `invoice_items`, PDF Engine | 🟢 Closed |
| `BR-013` | WhatsApp Web Click-to-Send Dispatch | `UC-010`, `UC-011` | `FR-019A`, `FR-023` | WhatsApp Web Pre-filled Link Triggers | 🟢 Closed |
| `BR-014` | Targeted Status-Transition Audit Logs| `UC-003` | `FR-003A` | `audit_logs` SQL Table | 🟢 Closed |
| `BR-015` | Staff Directory & Quick Dispatch | `UC-011` | `FR-021` | `staff_members`, `GET /api/v1/staff` | 🟢 Closed |

---

## 3. Phase 2 Traceability Items (Deferred Scope)

* 🔵 **`BR-016-P2` (Automated Meta WhatsApp Cloud API Gateway)** → `FR-029-P2`
* 🔵 **`BR-017-P2` (Admin Web Content CMS)** → `FR-020-P2`
* 🔵 **`BR-018-P2` (Command Palette)** → `FR-026-P2`
* 🔵 **`BR-019-P2` (Interactive Charts & Analytics)** → `FR-028-P2`
* 🔵 **`BR-020-P2` (Refurbished Machine Inventory Management)** → `FR-027-P2`
