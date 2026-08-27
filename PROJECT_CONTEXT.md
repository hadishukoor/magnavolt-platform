# MAGNAVOLT Platform — Core Project Context & Technical Architecture

## 1. Executive Summary
MAGNAVOLT LLC-SPC UAE is an enterprise-grade field service and equipment lifecycle management platform developed specifically for industrial, commercial laundry, kitchen, marine, and electro-mechanical maintenance in the UAE.

The system is built on a high-throughput, clean architecture backend (.NET 10 Web API + Entity Framework Core + MySQL) and a responsive, high-performance web frontend (React 19 + TypeScript + Vite + Tailwind CSS + React Query + Zustand).

---

## 2. Commercial Workflow Lifecycle & State Machine
The core workflow spans customer request intake, field technician diagnosis, commercial quotation creation/revision, customer approval, technician repair execution, final commercial invoicing, and payment reconciliation.

```
[Service Request: Status 1 (PendingReview) / Status 2 (InspectionRequired)]
       │
       ▼ (Technician Dispatched / Start Work)
[Service Request: Status 4 (InProgress)]
       │
       ├─► [Standard Path] ──► (Quotation Created & Approved) ──► (Complete & Invoice) ──► [Completed (6)]
       │
       └─► [Quick Fix Conversion] ──► (In-Place Conversion) ──► (Supersede Quotes & Issue Invoice) ──► [Completed (6)]
```

### Critical Status Integrity Rule:
- `Status 1 = PendingReview`
- `Status 2 = InspectionRequired`
- `Status 3 = Quoted`
- `Status 4 = InProgress` (Work actively underway; NEVER interpreted as completed)
- `Status 5 = OnHold`
- `Status 6 = Completed` (Job officially finished and invoiced)
- `Status 7 = Cancelled`

---

## 3. Unified Commercial Editing & Cross-Portal Parity
Both the **Admin Portal** (`/admin/quotations/:id`) and **Technician Portal** (`/tech/quotations/:id`) share the **exact same underlying commercial editing engine**:

### Shared `CommercialQuotationEditor` Component
- **Spare Parts & Materials Line Items Table**:
  - Searchable catalog parts dropdown (real-time name/SKU search, showing stock and price).
  - Custom spare part fabrication toggle and custom descriptions.
  - Quantity with step="1" and minimum 1.
  - Unit Price with standardized step="0.01" for accurate decimal AED entries.
  - Live calculated line totals with immediate recalculation.
- **Labor & Technical Services Charges Table**:
  - Inline scope of work description.
  - Inline service charge in AED with step="0.01".
  - Add/remove service rows dynamically.
- **Commercial Pricing & VAT Card**:
  - Parts subtotal (live).
  - Labor subtotal (live).
  - Gross subtotal (live).
  - Commercial discount in AED with step="0.01".
  - Taxable subtotal (live).
  - UAE 5% VAT toggle checkbox with live tax computation.
  - Estimated Grand Total (AED) prominently highlighted.
- **Commercial Parameters & Signatories**:
  - Scope summary, proposal terms, and customer notes.
  - Payment terms (e.g. Net 30 Days) and Warranty configuration.
  - Signatory assignment for Admin roles (Prepared By, Reviewed By, Approved By).

---

## 4. Normal Job → Quick Fix In-Place Conversion
- **In-Place Mutation**: `POST /api/servicerequests/{id}/complete-as-quickfix` converts an existing Service Request in-place without creating duplicate `ServiceRequest` records.
- **Single SR Identity**: Preserves the original `SR-YYYY-XXXX` reference code.
- **Quotation Invalidation**: Automatically transitions pending/active quotations on the ticket to `Revised (5)` with reason "Superseded by Quick Fix conversion".
- **Linked Document Binding**: Creates the final Tax Invoice directly linked to the existing `ServiceRequestId`.
- **Form Safety**: Opening `/tech/quick-fix?serviceRequestId={id}` pre-populates customer and equipment data; abandoning before submission causes zero database changes.

---

## 5. Active User Sessions & Access Control
- **Session Identification**: Every authenticated client session is tracked in `refresh_tokens` via a distinct `SessionId` and embedded in JWT token claims (`sessionId`).
- **Caller Badge Accuracy**: Backend `GetActiveSessionsAsync` dynamically determines `IsCurrent` by matching caller's JWT `sessionId`, eliminating false-positive badges.
- **Administrative Revocation**: Admins can terminate individual sessions or revoke all active sessions for a user directly from `/admin/sessions`.

---

## 6. Official Letterhead Preview — Zoom-to-Fit Mobile Architecture
- **Fixed Canvas Width**: Locked to standard `794px` (210mm A4 width at 96 DPI).
- **Responsive Wrapper (`DocumentPreviewViewport`)**: Dynamically computes `scale = Math.min(1, containerWidth / 794)` using `ResizeObserver`, eliminating horizontal scroll on mobile devices while maintaining true A4 print proportions.
- **Internal Layout Governance**: Zero viewport-dependent media query classes (`md:`, `sm:`, `lg:`, `xl:`) inside document subcomponents, ensuring side-by-side headers and 4-column signature blocks render consistently across all viewports.
