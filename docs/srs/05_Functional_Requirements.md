# 05. Functional Requirements

**Document Code:** SRS-DOC-05  
**Project Name:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C  
**Document Status:** 🟢 Approved & Frozen Baseline (Planning Phase Complete)  

---

## 1. Functional Requirement Modules Overview

1. **Module 1: Authentication & Security (`FR-001`–`FR-003`)**
2. **Module 2: Targeted Audit Logging (`FR-003A`)**
3. **Module 3: Customer Management (`FR-004`–`FR-006A`)**
4. **Module 4: Company Account Management (`FR-007`–`FR-008A`)**
5. **Module 5: Equipment Fleet Inventory (`FR-009`–`FR-010A`)**
6. **Module 6: Service Request Lifecycle (`FR-011`–`FR-014`)**
7. **Module 7: Digital Quotations & Invoicing (`FR-015`–`FR-019`)**
8. **Module 8: Semi-Automated WhatsApp Dispatch (`FR-019A`)**
9. **Module 9: Staff Directory & Quick Dispatch (`FR-021`)**
10. **Module 10: Master Spare Parts Catalogue & WhatsApp Order (`FR-022`–`FR-023`)**
11. **Module 11: Simplified Public Tracking Portal (`FR-024`)**
12. **Module 12: Dual Acknowledgements (`FR-025`)**

---

## 2. Detailed Functional Requirements List

### Module 1: Authentication & Security
* **`FR-001`**: The system shall authenticate administrative staff via email and password, issuing secure session authentication tokens upon success.
* **`FR-002`**: The system shall enforce cryptographic password hashing algorithms.
* **`FR-003`**: The system shall support administrative password reset requests.

### Module 2: Targeted Audit Logging
* **`FR-003A`**: The system shall automatically record critical business status transitions (`ServiceRequest` status changes, `Quotation` status changes, `Invoice` status changes) in an immutable `audit_logs` table (`id`, `entity_name`, `entity_id`, `action`, `performed_by_user_id`, `created_at`).

### Module 3: Customer Management
* **`FR-004`**: The system shall create, read, update, and soft-delete archive customer profiles (`id`, `first_name`, `last_name`, `email`, `phone`, `company_id`).
* **`FR-005`**: The system shall validate phone number format (`+971...`) and prevent duplicate customer records.
* **`FR-006`**: The system shall support linking a single customer contact profile to multiple company accounts (`1 Contact` ↔ `N Companies`).
* **`FR-006A`**: The system shall preserve soft-deleted archived customer records to maintain financial ledger history integrity.

### Module 4: Company Account Management
* **`FR-007`**: The system shall store company profiles (`id`, `company_name`, `trade_license_number`, `trn_number`, `address`, `city`).
* **`FR-008`**: The system shall enforce 15-digit numeric validation for UAE Tax Registration Numbers (TRN).
* **`FR-008A`**: The system shall support soft-delete archiving for company records.

### Module 5: Equipment Fleet Inventory
* **`FR-009`**: The system shall maintain registered machinery unit profiles (`id`, `company_id`, `equipment_type`, `brand`, `model`, `serial_number`, `location_notes`).
* **`FR-010`**: The system shall display unit maintenance history timeline drawers powered by `vw_equipment_history`.
* **`FR-010A`**: The system shall enforce unique constraint validation on equipment serial numbers per manufacturer brand.

### Module 6: Service Request Lifecycle
* **`FR-011`**: The system shall capture service requests online from the public website and admin dashboard.
* **`FR-012`**: The system shall assign priority tags (`Low`, `Normal`, `High`, `Emergency`) and auto-generate Reference Codes (`SR-YYYY-XXXX`).
* **`FR-013`**: The system shall enforce the 6-state lifecycle transition rules (`Pending Review` → `Inspection Required` → `Quoted` → `In Progress` → `On Hold` → `Completed`).
* **`FR-014`**: The system shall set `closed_at` timestamp when a service request transitions to `Completed`.

### Module 7: Digital Quotations & Invoicing
* **`FR-015`**: The system shall compile digital quotations with dual line-item binding (Catalog Spare Parts FK OR Custom Free-Text Items).
* **`FR-016`**: The system shall calculate line item totals, subtotal, optional 5% UAE VAT, and AED grand total.
* **`FR-017`**: The system shall support quotation revision chaining via `parent_quotation_id`.
* **`FR-018`**: The system shall generate official downloadable PDF quotation documents.
* **`FR-019`**: The system shall generate locked PDF invoices from approved quotations with payment terms (`Net 30 Days`).

### Module 8: Semi-Automated WhatsApp Dispatch
* **`FR-019A`**: The system shall execute a 6-step semi-automated WhatsApp click-to-chat workflow for quotations and invoices:
  1. System automatically generates quotations and invoices.
  2. System automatically compiles PDF documents.
  3. System automatically prepares a pre-filled WhatsApp message template containing document number, client name, and AED grand total.
  4. System automatically formats the customer's phone number into UAE international format (`971XXXXXXXXX`).
  5. System automatically opens WhatsApp Web (`https://web.whatsapp.com/send?phone=971XXXXXXXXX&text=...`) or native WhatsApp via deep link.
  6. The administrator performs only the final **Send** click inside WhatsApp Web.

### Module 9: Staff Directory & Quick Dispatch
* **`FR-021`**: The system shall display staff names, phone numbers, and service expertise with instant `tel:` call and WhatsApp Web dispatch triggers.

### Module 10: Master Spare Parts Catalogue & WhatsApp Order
* **`FR-022`**: The system shall maintain a master spare parts catalogue (`id`, `part_number`, `part_name`, `price_aed`, `stock_status`, `category`).
* **`FR-023`**: The system shall generate pre-filled WhatsApp Web order request message links on the public website (`https://wa.me/971...?text=...`).

### Module 11: Simplified Public Tracking Portal
* **`FR-024`**: The system shall provide a public lookup portal (`WEB-PG-007`) allowing customers to input Reference Code (`SR-YYYY-XXXX`) and Phone Number, returning a single summary card displaying Request ID, Current Status, Last Updated timestamp, and direct WhatsApp contact link.

### Module 12: Dual Acknowledgements
* **`FR-025`**: The system shall dispatch email confirmation and pre-filled WhatsApp Web link upon service request submission.

---

## 3. Deferred Functional Requirements (Phase 2)

* 🔵 **`FR-029-P2` (Automated Meta WhatsApp Cloud API Gateway)**: Upgrade notification service implementation to Meta WhatsApp Cloud API / Twilio gateway for background automated message delivery without changing core quotation or invoice domain workflows.
* 🔵 **`FR-020-P2` (Admin Web Content CMS)**: Custom admin forms for editing website hero text and service descriptions (Phase 1 public website content will be stored in a simple configuration source rather than a CMS. The exact implementation location will be determined during development).
* 🔵 **`FR-026-P2` (Command Palette)**: Keyboard shortcut command palette.
* 🔵 **`FR-027-P2` (Refurbished Machine Inventory Management)**: Refurbished machine CRUD and stock management.
* 🔵 **`FR-028-P2` (Interactive Charts & Analytics)**: Multi-axis charting dashboards.
