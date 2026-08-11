# MAGNAVOLT ERP Commercial & Operational Workflow Traceability Matrix

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (Dubai, UAE)  
**Document Purpose:** Comprehensive requirement traceability matrix mapping commercial service workflows, spare parts order lifecycles, database entity relationships, API endpoints, and implementation readiness.

---

## 1. Service Request Operational Workflow Traceability

| Workflow Requirement | Documentation Source | Existing Implementation | Missing Gaps | Recommended Change |
| :--- | :--- | :--- | :--- | :--- |
| **01. Customer Intake & Ticket Creation** | `docs/Business_Workflow.md` (Sec 1-2) | `ServiceRequest` entity, reference `SR-2026-XXXX`, customer/company auto-resolution, `POST /api/public/inquiry`. | None. | Lock intake; maintain ERP source of truth. |
| **02. Secure Attachment Handling** | OWASP Audit & `Business_Workflow.md` | `ServiceRequestAttachment` entity, `App_Data/Uploads` storage, magic byte checks, authorized admin download. | None. | None. |
| **03. Admin Review & Action** | `docs/Business_Workflow.md` (Sec 2) | `/admin/servicerequests` & `/admin/servicerequests/:id` detail view with full customer/equipment info. | Single-click action buttons (`Accept Ticket`, `Reject`, `Request Info`). | Add structured action bar to `/admin/servicerequests/:id`. |
| **04. Staff / Technician Assignment** | `docs/Business_Workflow.md` (Sec 3) | `AssignedStaffMemberId` FK, `PATCH /api/servicerequests/{id}/assign-staff`, staff modal. | Auto-transitioning status to `InspectionRequired` upon assignment. | Update `AssignStaffAsync` to set status to `InspectionRequired`. |
| **05. On-Site Inspection & Diagnostic Findings** | `docs/Business_Workflow.md` (Sec 4) | `ServiceRequestStatus.InspectionRequired`, `InDiagnosis`, `EquipmentServiceHistory` entity. Schema Extended: `DiagnosticFindings`, `RecommendedScope`, `EstimatedLaborHours`, `DiagnosedAt`. | Diagnostic API/UI actions not implemented yet. | Step 1 Implemented: Entity & DB schema extended. |
| **06. Commercial Quotation Generation** | `docs/Business_Workflow.md` (Sec 5) | `Quotation` entity linked via `ServiceRequestId`, full Quotation Builder (`/admin/quotations/new`), 1:1 PDF rendering. | Deep-link button `GENERATE QUOTATION` from `ServiceRequestDetail.tsx`. | Add quick-create quotation link with pre-filled `ServiceRequestId`. |
| **07. Quotation Customer Approval** | `docs/Business_Workflow.md` (Sec 5) | `QuotationStatus` (`Draft`, `Sent`, `Approved`, `Rejected`), status update API. | Auto-updating `ServiceRequest.Status` to `QuotationApproved` upon quotation approval. | Link Quotation status update handler to update parent `ServiceRequest.Status`. |
| **08. Tax Invoice Generation & Financial Snapshot** | `docs/Business_Workflow.md` (Sec 6) | `Invoice` entity linked via `QuotationId`, `POST /api/invoices`, permanent financial snapshot. Schema Extended: `AmountPaid`, `BalanceDue`. | Invoice payment recording API/UI not implemented yet. | Step 1 Implemented: Entity & DB schema extended. |
| **09. Payment Confirmation & Accounting** | `docs/Business_Workflow.md` (Sec 7) | `InvoiceStatus` (`Issued`, `PartiallyPaid`, `Paid`), Audit Log entry. | Administrative payment recording modal for Invoices. | Add payment recording endpoint and modal for Invoices. |
| **10. Service Execution & Completion** | `docs/Business_Workflow.md` (Sec 8) | `ServiceRequestStatus.Completed`, `ClosedAt` timestamp. | Automatic log entry into `EquipmentServiceHistory` upon completion. | Create `EquipmentServiceHistory` record upon ticket closure. |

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
