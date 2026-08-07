# 02. Business Requirements

**Document Code:** SRS-DOC-02  
**Project Name:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C  
**Document Status:** 🟢 Approved & Frozen Baseline (Planning Phase Complete)  

---

## 1. High-Level Business Domain Goals

1. **Service Digitization**: Transition paper-based commercial laundry and kitchen equipment repair requests into a structured 6-state digital lifecycle engine.
2. **Accelerated Sales & Billing**: Issue official PDF commercial quotations and locked invoices in UAE Dirhams (AED) with commercial pricing totals.
3. **WhatsApp E-Commerce**: Provide a public master spare parts catalogue with pre-filled WhatsApp Web click-to-send ordering capabilities.
4. **Semi-Automated WhatsApp Dispatch**: Automatically prepare quotations, invoices, locked PDF documents, pre-filled WhatsApp messages, and customer phone formatting, launching WhatsApp Web for single-click final administrator dispatch.
5. **Phase 1 Lean Operational Efficiency**: Establish core operations using right-sized authentication, targeted audit logging, and static public content while deferring complex CMS editors and automated gateways to Phase 2.

---

## 2. Business Requirements Summary

### Module 1: Public Website & Client Acquisition
* **`BR-001`**: The system shall provide a public corporate website showcasing services, spare parts catalogue with WhatsApp ordering, a Refurbished Machines "Coming Soon" showcase page, and online service request submission.
* **`BR-002`**: The system shall provide a simplified public tracking portal (`WEB-PG-007`) allowing clients to check job status using Reference Code and Phone Number.
* **`BR-003`**: The system shall feature a persistent sticky mobile action bar (*"☎ Call"*, *"WhatsApp"*, *"Request Service"*) and floating WhatsApp button on public views.

### Module 2: Authentication & Operational Security
* **`BR-004`**: The system shall provide single administrative staff login issuing secure session authentication tokens and password hashing.

### Module 3: Customer & Company Account Management
* **`BR-005`**: The system shall manage customer contact profiles linked to multiple company accounts (`1 Contact` ↔ `N Companies`).
* **`BR-006`**: The system shall store client company business details including UAE Trade License numbers and 15-digit TRN tax numbers.
* **`BR-007`**: The system shall support soft-delete archiving for customer and company records to preserve financial audit integrity.

### Module 4: Registered Equipment Inventory & Timeline Ledger
* **`BR-008`**: The system shall maintain registered machinery unit profiles (brand, model, serial number) for each company.
* **`BR-009`**: The system shall provide a unit-level chronological maintenance history timeline drawer (`vw_equipment_history`).

### Module 5: Service Request Lifecycle Management
* **`BR-010`**: The system shall enforce a 6-state lifecycle workflow (`Pending Review` → `Inspection Required` → `Quoted` → `In Progress` → `On Hold` → `Completed`) with transition guard rules, priority tags, and timestamp logging (`closed_at`).

### Module 6: Commercial Quotations & Invoicing Engine
* **`BR-011`**: The system shall compile digital quotations with dual line-item binding (Catalog Spare Parts FK OR Custom Free-Text Items), commercial pricing calculations, revision chaining (`parent_quotation_id`), and PDF downloads.
* **`BR-012`**: The system shall generate locked PDF invoices from approved quotations with payment terms (`Net 30 Days`).
* **`BR-013` (Semi-Automated WhatsApp Dispatch)**: The system shall provide a semi-automated WhatsApp Web click-to-chat workflow where:
  1. System automatically generates quotations and invoices.
  2. System automatically compiles PDF documents.
  3. System automatically prepares a pre-filled WhatsApp message with document details and AED grand total.
  4. System automatically formats the customer's international phone number (`+971...`).
  5. System automatically opens WhatsApp Web (`https://web.whatsapp.com/send?phone=...&text=...`) or native WhatsApp app via deep link.
  6. The administrator performs only the final **Send** click inside WhatsApp.
  7. The notification service shall be designed so that the current WhatsApp Web click-to-chat workflow can later be replaced by the Meta WhatsApp Cloud API without affecting the quotation or invoice business workflow.

### Module 7: Staff Directory & Targeted Audit Logging
* **`BR-014` (Simplified Audit Logging)**: The system shall record critical business status transitions (`ServiceRequest`, `Quotation`, `Invoice` status changes) in an immutable `audit_logs` table (`FR-003A`).
* **`BR-015` (Staff Directory)**: The system shall display internal staff names, phone numbers, and service expertise with instant `tel:` call and WhatsApp dispatch triggers (`FR-021`).

---

## 3. Phase 2 & Deferred Business Requirements

The following requirements belong to **Phase 2 / Future Enhancements**:

* 🔵 **`BR-016-P2` (Automated Meta WhatsApp Cloud API Gateway)**: Upgrade notification dispatch to Meta WhatsApp Cloud API / Twilio gateway for background automated message delivery without changing core quotation or invoice domain workflows.
* 🔵 **`BR-017-P2` (Admin Web Content CMS)**: Custom admin forms for editing website hero banners and service text (Phase 1 public website content will be stored in a simple configuration source rather than a CMS. The exact implementation location will be determined during development).
* 🔵 **`BR-018-P2` (Command Palette)**: Keyboard-driven quick command palette.
* 🔵 **`BR-019-P2` (Interactive Charts & Analytics)**: Multi-axis charting dashboards.
* 🔵 **`BR-020-P2` (Refurbished Machine Inventory Management)**: Refurbished machine CRUD and stock management.
* 🔵 **`BR-021-P2` (Multi-User Staff Roles & Permissions)**: Multi-user role management.
