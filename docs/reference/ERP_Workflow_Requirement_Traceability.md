# MAGNAVOLT ERP Commercial & Operational Workflow Traceability Matrix

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (Dubai, UAE)  
**Document Purpose:** Comprehensive requirement traceability matrix mapping commercial service workflows, spare parts order lifecycles, database entity relationships, API endpoints, and implementation readiness.

---

## 1. Service Request Operational Workflow Traceability

| Workflow Requirement | Documentation Source | Existing Implementation | Missing Gaps | Recommended Change |
| :--- | :--- | :--- | :--- | :--- |
| **01. Customer Intake & Ticket Creation** | `docs/Business_Workflow.md` (Sec 1-2) | `ServiceRequest` entity, reference `SR-2026-XXXX`, customer/company auto-resolution, `POST /api/public/inquiry`. | None. | Lock intake; maintain ERP source of truth. |
| **02. Secure Attachment Handling** | OWASP Audit & `Business_Workflow.md` | `ServiceRequestAttachment` entity, `App_Data/Uploads` storage, magic byte checks, authorized admin download. | None. | None. |
| **03. Admin Review & Action** | `docs/Business_Workflow.md` (Sec 2) | `/admin/servicerequests` & `/admin/servicerequests/:id` detail view with full customer/equipment info. Next Operational Action Bar with Accept Ticket / Reject controls. | Step 2 Implemented: Admin Action Bar active. | Step 2 Implemented. |
| **04. Staff / Technician Assignment** | `docs/Business_Workflow.md` (Sec 3) | `AssignedStaffMemberId` FK, `PATCH /api/servicerequests/{id}/assign-staff`, staff modal. Server auto-transitions status to `InspectionRequired`. Technician Communication Actions — `CALL TECHNICIAN` and `SEND WORK DETAILS` via dynamically generated WhatsApp message using current ServiceRequest and assigned technician data. | Step 2 Implemented: Server-side status transition active & technician contact actions enabled. | Step 2 Implemented. |
| **05. On-Site Inspection & Diagnostic Findings** | `docs/Business_Workflow.md` (Sec 4) | `POST /api/servicerequests/{id}/diagnosis`, `RecordDiagnosisDto`, server timestamp `DiagnosedAt`, DB persistence, admin diagnosis card & modal. | Step 3 Quotation link pending. | Step 2 Implemented: Diagnosis API & UI active. |
| **06. Commercial Quotation Generation** | `docs/Business_Workflow.md` (Sec 5) | `Quotation` entity linked via `ServiceRequestId`, full Quotation Builder (`/admin/quotations`), 1:1 PDF rendering, diagnostic scope prefill (`RecommendedScope` + `DiagnosticFindings`), `GENERATE COMMERCIAL QUOTATION ➔` action button on `ServiceRequestDetail.tsx`. | Step 3 Implemented. | Step 3 Implemented. |
| **07. Quotation Customer Approval** | `docs/Business_Workflow.md` (Sec 5) | `QuotationStatus` (`Draft`, `Sent`, `Approved`, `Rejected`), status update API. Automatic server-side cascade of parent `ServiceRequest.Status` to `InProgress` upon quotation approval. | Step 3 Implemented. | Step 3 Implemented. |
| **08. Tax Invoice Generation & Financial Snapshot** | `docs/Business_Workflow.md` (Sec 6) | `Invoice` entity linked via `QuotationId`, `POST /api/invoices`, permanent financial snapshot. `InvoicePayment` entity, `AmountPaid` and `BalanceDue` atomic calculation, `POST /api/invoices/{id}/payments`. | Step 4 Implemented. | Step 4 Implemented. |
| **09. Payment Confirmation & Accounting** | `docs/Business_Workflow.md` (Sec 7) | `InvoiceStatus` (`Issued = 1`, `PartiallyPaid = 2`, `Paid = 3`, `Overdue = 4`), Audit Log entry, Payment Modal & Payment Receipts Ledger on `InvoiceDetail.tsx`. | Step 4 Implemented. | Step 4 Implemented. |
| **10. Service Execution & Completion** | `docs/Business_Workflow.md` (Sec 8) | `ServiceRequestStatus.Completed`, `ClosedAt` timestamp, `POST /api/servicerequests/{id}/complete`, automatic `EquipmentServiceHistory` record creation upon ticket closure. | Step 4 Implemented. | Step 4 Implemented. |

---

## 2. Spare Parts Order Operational Workflow Traceability

| Workflow Requirement | Documentation Source | Existing Implementation | Missing Gaps | Recommended Change |
| :--- | :--- | :--- | :--- | :--- |
| **01. Public Catalog Order Intake** | `docs/Business_Workflow.md` (Sec 10) | `/parts` modal, `POST /api/public/parts-orders`, reference `PO-2026-XXXX`. | None. | None. |
| **02. Historical Price Snapshot** | `docs/Business_Workflow.md` (Sec 10) | `SparePartsOrderItem` locks `UnitPrice`, `PartNumber`, `PartName`, `Quantity`. | None. | None. |
| **03. Order Fulfillment Lifecycle** | `docs/Business_Workflow.md` (Sec 10) | `SparePartsOrderStatus` (`New`, `Confirmed`, `Processing`, `ReadyToShip`, `Shipped`, `Delivered`). | None. | None. |
| **04. Payment Recording & Reconciliation** | `docs/Business_Workflow.md` (Sec 10) | `SparePartsOrderPayment` entity, `POST /api/admin/parts-orders/{id}/payments`. | None. | None. |
| **05. Admin Management UI** | `docs/Business_Workflow.md` (Sec 10) | `/admin/parts-orders` & `/admin/parts-orders/:id` with status controls & WhatsApp deep-link. | None. | None. |

---

## 3. Architecture & Separation Principles

1. **Intake Tier vs. Operational ERP Tier**: Public intake forms capture customer problem reports without exposing internal ERP status mechanics.
2. **Snapshot Immutability**: All financial transactions (Spare Parts Orders, Invoices) lock prices and terms permanently at issuance time.
3. **Traceable Entity Chain**: `ServiceRequest` ➔ `Quotation` ➔ `Invoice` ➔ `Payment` ➔ `EquipmentServiceHistory`.

---

## 4. V1 Document Sharing & Timezone Governance

### A. V1 WhatsApp Document Sharing Workflow (Manual Attachment)
- **Workflow Philosophy**: Strictly human-in-the-loop manual process.
- **Step 1**: User clicks `[ Download PDF ]` (Official Quotation / Tax Invoice PDF downloaded locally).
- **Step 2**: User clicks `[ WhatsApp ]` or `[ Share via WhatsApp ]` (Opens customer WhatsApp chat with preformatted message).
- **Step 3**: User manually attaches the downloaded PDF and clicks send.
- **Missing Phone Protection**: If customer WhatsApp number is missing or invalid, system surfaces a clear warning toast: *"Customer WhatsApp number is not available."*
- **Message Templates**:
  - *Quotation*: `Hello {customerName},\n\nYour MAGNAVOLT commercial quotation {quotationNumber} has been prepared for AED {amount}.\n\nPlease find the quotation PDF attached.\n\nThank you,\nMAGNAVOLT Technical Services L.L.C - S.P.C`
  - *Standard Invoice*: `Hello {customerName},\n\nYour MAGNAVOLT invoice {invoiceNumber} has been generated for AED {amount}.\n\nPlease find the invoice PDF attached.\n\nThank you,\nMAGNAVOLT Technical Services L.L.C - S.P.C`
  - *Quick Fix Invoice*: `Hello {customerName},\n\nYour MAGNAVOLT Quick Fix service invoice {invoiceNumber} has been generated for AED {amount}.\n\nPlease find the invoice PDF attached.\n\nThank you,\nMAGNAVOLT Technical Services L.L.C - S.P.C`

### B. UAE Timezone Presentation Standard
- **Timezone Identifier**: `Asia/Dubai` (UTC+04:00).
- **Storage Standard**: Canonical UTC timestamps stored in database (`DateTime.UtcNow`).
- **Client Presentation**: Explicit timezone conversion via `Intl.DateTimeFormat` configured with `timeZone: 'Asia/Dubai'` in `frontend/src/utils/dateUtils.ts`.
- **Date & Time Column**: Admin Service Requests table and Technician portal feeds display structured Date + UAE Time (e.g. `18 Aug 2026 \n 06:30 PM VISIT` or `19 Aug 2026 \n 03:57 AM · Logged`).

---

## 5. Authentication Security & Login State Governance

### A. Strict Zero Pre-filled Credentials Policy
- **Initial Form State**: The production login form opens with strictly empty strings (`username: ''`, `password: ''`).
- **No Hardcoded Defaults**: Hardcoded demo credentials, default passwords, and pre-populated state are strictly forbidden in client-side code bundles.
- **Browser Password Manager Interoperability**: Form elements provide canonical `autoComplete="username"` and `autoComplete="current-password"` attributes, allowing user-managed password managers to operate without application pre-population.

### B. Storage & Memory Hygiene
- **No Plaintext Password Storage**: Plaintext passwords are never persisted in Zustand stores, `localStorage`, `sessionStorage`, cookies, or console telemetry logs.
- **Session Purge on Logout**: Upon logout, `clearTabSession()` immediately purges active session tokens and encryption keys from browser memory. Returning to `/login` maintains completely empty input fields.

