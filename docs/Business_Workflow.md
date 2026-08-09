# MAGNAVOLT Business Workflow

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (Dubai, UAE)  
**Document Purpose:** Definitive operational guide describing the MAGNAVOLT ERP business lifecycle from initial customer request to invoice payment confirmation.

---

## 1. Customer Request

### Operational Process
- **Channels**: A customer (commercial laundry, hotel operations, or industrial facility manager) contacts MAGNAVOLT via phone, email, or direct service request intake.
- **Information Collected**:
  - Customer contact details (First Name, Last Name, Phone, Email)
  - Commercial Client / Company association (e.g. Grand Hyatt Dubai, Emirates Linen Services)
  - Target Equipment specs (Brand, Model, Serial Number, Physical Location / Bay)
  - Problem Description (symptom report, e.g. "Water leak on main wash cycle", "Inverter drive tripping circuit breaker")
  - Preferred Visit Date & Urgency/Priority level (`Normal`, `High`, `Emergency`).

### ERP Record Created
- A new **Customer** record (if first-time client) linked to a **Company** entity.
- Target **Equipment** profile (if newly onboarded machinery).

---

## 2. Service Request

### Operational Process
- **Definition**: A **Service Request** (SR) represents an actionable job ticket generated in response to a customer request.
- **Record Structure**:
  - Unique Reference Code (e.g. `SR-2026-0001`)
  - Status Indicator (`PendingReview`, `InspectionRequired`, `QuotationPending`, `Approved`, `InProgress`, `Completed`, `Cancelled`)
  - Priority Badge (`Normal`, `High`, `Emergency`)
  - Preferred Visit Date
  - Detailed Problem Description.
- **Review & Validation**:
  - The Service Administrator reviews the ticket in the ERP Service Requests Queue to confirm scope validity.

---

## 3. Engineer Assignment

### Operational Process
- **Assignment**: Service Administrator selects a Lead Engineer / Field Specialist from the **Staff Directory** (`GET /api/staff`).
- **Staff Record Fields**: Staff Member Name, Contact Number, Technical Expertise (e.g. "Electrolux Laundry Specialist", "Steam Systems & Ironer Controls"), Remarks.
- **ERP Lifecycle Update**:
  - Service Request status moves to `InspectionRequired`.
  - Assigned Engineer ID is linked to the Service Request ticket (`PATCH /api/servicerequests/{id}/assign-staff`).

---

## 4. Service Investigation

### Operational Process
- **Field Inspection**: The assigned engineer performs on-site diagnostic investigation at the client's facility.
- **Scope & Parts Determination**:
  - Engineer identifies root cause (e.g., worn drum bearing seal, burnt heating element).
  - Engineer lists required OEM spare parts from the **Parts Catalog** (`PRT-ELX-001`, `PRT-GRB-005`) and estimates required labor hours.
- **Handover to Commercial Department**:
  - Diagnostic findings and parts list are submitted into the ERP to prepare the commercial proposal.

---

## 5. Quotation

### Operational Process
- **Purpose**: A **Quotation** (QT) is created to present formal commercial terms, spare parts pricing, and labor costs for client authorization.
- **Data Inheritance**:
  - Inherits Customer, Company, Equipment, and Service Request details automatically.
  - Inherits master defaults from **Company Settings** (Default Payment Terms, Warranty Duration/Unit/Description, Document Footers).
- **Admin Configurable Parameters**:
  - Line Items (Spare Parts from Catalog or custom scope items with quantity and unit price AED).
  - Commercial Discount (AED).
  - Validity Duration (e.g., 30 Days).
  - Scope Summary & Internal Notes.
  - Signatories selected from Staff Directory (`Prepared By`, `Reviewed By`, `Approved By`).
- **Quotation Status Lifecycle**:
  - `Draft` ➔ `Sent` ➔ `Approved` (or `Rejected` / `Revised` ➔ `QT-2026-0001-REV1`).
- **Customer Acceptance**:
  - Client approves quotation terms. Status is set to `Approved` in ERP.

---

## 6. Invoice

### Operational Process
- **Generation Trigger**: Generated exclusively from an `Approved` quotation (`POST /api/invoices`).
- **Snapshot Immutability**:
  - When generated, all financial figures, line items, customer details, scope summary, payment terms, and warranty parameters are snapshot permanently into the Invoice entity.
  - Subsequent edits to the source quotation do NOT alter existing commercial tax invoices.
- **Invoice Specific Fields**:
  - Invoice Number (e.g. `INV-2026-0001`).
  - Due Date (calculated from Payment Terms or set manually).
  - Payment Status (`Unpaid`, `Paid`, `Overdue`, `Cancelled`).
  - Bank Remittance Details (inherits master Company Bank or uses custom Bank Override if configured).

---

## 7. Payment

### Operational Process
- **Tracking & Reconciliation**:
  - Invoices default to `Unpaid Outstanding`.
  - Upon receiving wire transfer or cheque clearance into MAGNAVOLT's corporate bank account, Admin updates status to `Paid` (`PUT /api/invoices/{id}/status`).
- **Audit Event**:
  - Payment confirmation logs an automated Audit Trail entry recording user timestamp and invoice reference.

---

## 8. Complete Workflow Diagram

```
Customer Contact / Issue Report
            │
            ▼
┌─────────────────────────┐
│ 1. Customer & Equipment │
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│  2. Service Request     │  (Status: PendingReview)
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│ 3. Staff Assignment     │  (Assigned Lead Engineer)
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│ 4. Investigation        │  (On-site Diagnostic & Parts Scope)
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│ 5. Commercial Quotation │  (Status: Draft ➔ Sent ➔ Approved)
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│ 6. Tax Invoice Snapshot │  (Generated from Approved Quotation)
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│ 7. Payment Confirmation │  (Status: Paid)
└─────────────────────────┘
```

---

## 9. Implementation Status Summary

| Workflow Stage | Feature | Status |
| :--- | :--- | :--- |
| **Customer & Company** | Customer Directory & Company Master | ✅ Implemented |
| **Equipment Fleet** | Equipment Registry & Location | ✅ Implemented |
| **Service Tickets** | Service Request Creation & Staff Assignment | ✅ Implemented |
| **Commercial Quotation** | Dynamic Quotation Builder, Web/PDF 1:1 Parity, Staff Signatories | ✅ Implemented |
| **Invoice Snapshot** | Permanent Snapshot, Bank Remittance Override, Due Date | ✅ Implemented |
| **Company Settings** | Single Source Master Profile, Banking, Commercial Defaults | ✅ Implemented |
| **Audit Logging** | Commercial Lifecycle Audit Trail | ✅ Implemented |
| **User Access Control** | Role-Based Access Control (Admin/User) | ✅ Implemented |
| **Public Spare Parts Orders** | Public Catalog Intake (`/parts`) & ERP Order Management | ✅ Implemented |
| **Refurbished Machines** | Static Marketing Showcase ("COMING SOON") | ✅ Implemented |
| **Multi-currency / Multi-language** | Multi-lingual Arabic/English Quotations | ⏳ Future / Not Implemented |
| **Automated Payment Gateway** | Online Credit Card Settlement | ⏳ Future / Not Implemented |

---

## 10. Public Spare Parts Order Lifecycle

```
Customer
   │
   ▼
Public Spare Parts Catalog (/parts)
   │
   ▼
Select Part & Click "ORDER PART"
   │
   ▼
Customer Order Form (Details, Qty, Delivery Address, Specs)
   │
   ▼
Submit Order (POST /api/public/parts-orders)
   │
   ▼
ERP creates Spare Parts Order (PO-2026-XXXX) with Price Snapshot
   │
   ▼
Customer Receives "ORDER RECEIVED" Screen
   │
   ▼
Admin Review in ERP (/admin/parts-orders)
   │
   ├───────────────► Optional Admin WhatsApp Notification Deep-Link
   │
   ▼
Order Status: Confirmed ➔ Processing ➔ Ready to Ship ➔ Shipped ➔ Delivered
   │
   ▼
Payment Tracking (Administrative Recording): Pending ➔ Partially Paid ➔ Paid
```

