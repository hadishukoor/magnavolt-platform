# 11. Admin Dashboard Requirements

**Document Code:** SRS-DOC-11  
**Project Name:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C  
**Document Status:** 🟢 Approved & Frozen Baseline (Planning Phase Complete)  

---

## 1. Overview & Shell Architecture

The Admin Dashboard provides internal operational management capabilities for Magnavolt staff. It is structured with a collapsible left sidebar (`#1D293B`), a fixed top header bar (Logo, Top Search Input Bar, Profile Menu, Audit Logs Link), and a main canvas (`#F8FAFC`).

```
┌─────────────────────────────────────────────────────────────────────────┐
│ Top Header: Logo | Top Search Input Bar | Profile Menu | Audit Logs     │
├───────────────┬─────────────────────────────────────────────────────────┤
│ 📊 Dashboard  │ Main Workspace Canvas (#F8FAFC)                         │
│ 👥 Customers  │                                                         │
│ 🏢 Companies  │                                                         │
│ ⚙️ Equipment  │                                                         │
│ 📝 Requests   │                                                         │
│ 📄 Quotations │                                                         │
│ 🧾 Invoices   │                                                         │
│ 📦 Spare Parts│                                                         │
│ 🧑‍🔧 Staff      │                                                         │
└───────────────┴─────────────────────────────────────────────────────────┘
```

---

## 2. Dashboard View Specifications

### 2.1 `ADM-VW-001`: Lean Overview Dashboard
* **KPI Summary Stat Cards**:
  1. **Pending Requests**: Total count tag.
  2. **Active Quotations**: Total count tag.
  3. **Monthly AED Invoiced**: Total AED figure (`Decimal(12,2)`).
* **Pending Requests Table**: High-priority service request list (`Low`, `Normal`, `High`, `Emergency`).
* **Upcoming Visits List**: Site visit queue sorted chronologically by `preferred_visit_date`.
* **Recent Activity List**: Recent status updates and job logs.
* **Quick Action Buttons**: *"Create Service Request"*, *"Build Quotation"*, *"View Customers"*.

### 2.2 `ADM-VW-002`: Customer Management View (`FR-004`–`FR-006A`)
* Directory table of customer contacts, multi-company account linkage drawer, duplicate phone validation (`+971...`), soft-delete archive actions.

### 2.3 `ADM-VW-003`: Company Account View (`FR-007`–`FR-008A`)
* Client corporate accounts list, Trade License numbers, 15-digit TRN tax number records, soft-delete archiving.

### 2.4 `ADM-VW-004`: Equipment Fleet Inventory View (`FR-009`, `FR-010A`)
* Equipment registered to companies (brand, model, serial number) and unit-level chronological maintenance history timeline drawer (`vw_equipment_history`).

### 2.5 `ADM-VW-005`: Service Request Lifecycle View (`FR-011`–`FR-014`)
* Master request table, priority badges, 6-state transition action buttons (`Pending Review` → `Inspection Required` → `Quoted` → `In Progress` → `On Hold` → `Completed`), and timestamp logging.

### 2.6 `ADM-VW-006`: Quotation Generator View (`FR-015`–`FR-018`)
* Quotation builder modal, line-item table (Catalog Spare Parts FK OR Custom Free-Text), commercial discount AED input, parent revision chaining (`parent_quotation_id`), and official PDF document compilation.

### 2.7 `ADM-VW-007`: Invoice Generator & Semi-Automated WhatsApp Dispatch View (`FR-019`, `FR-019A`)
* **Locked PDF Invoice Generation**: Compiles locked invoice PDF from approved quotation with payment terms (`Net 30 Days`).
* **6-Step Semi-Automated WhatsApp Dispatch Workflow**:
  1. System automatically generates quotation / invoice record.
  2. System automatically compiles PDF document.
  3. System automatically prepares a pre-filled WhatsApp message template containing document number, client name, and AED grand total.
  4. System automatically formats customer phone number into UAE international format (`971XXXXXXXXX`).
  5. System automatically opens WhatsApp Web (`https://web.whatsapp.com/send?phone=971XXXXXXXXX&text=...`) or native WhatsApp via deep link.
  6. Administrator performs only the final **Send** click inside WhatsApp Web.

### 2.8 `ADM-VW-008`: Master Spare Parts Catalog Management View (`FR-022`)
* Spare parts table, stock status tags (`In Stock`/`On Order`), price AED updates, category filters.

### 2.9 `ADM-VW-009`: Staff Directory View (`FR-021`)
* Staff names, phone numbers, and service expertise list with instant click-to-call (`tel:`) and click-to-WhatsApp dispatch action triggers.

### 2.10 `ADM-VW-010`: Targeted Audit Logs View (`FR-003A`)
* Table view listing critical business status transitions (`ServiceRequest`, `Quotation`, `Invoice` status changes) with timestamp, action, entity ID, and performed by user.

---

## 3. Phase 2 Deferred Admin Views

* 🔵 **`ADM-VW-CMS` (Admin Web Content CMS)**: Deferred to Phase 2 (Public website content will be stored in a simple configuration source during Phase 1 rather than a CMS. The exact implementation location will be determined during development).
* 🔵 **`ADM-VW-CMD` (Command Palette)**: Deferred to Phase 2 (Phase 1 uses top header search bar).
* 🔵 **`ADM-VW-CHARTS` (Interactive Analytics Dashboards)**: Deferred to Phase 2 (Phase 1 uses KPI summary stat cards).
