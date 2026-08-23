# MAGNAVOLT Platform — Core Project Context & Technical Architecture

## 1. Executive Summary
MAGNAVOLT LLC-SPC UAE is an enterprise-grade field service and equipment lifecycle management platform developed specifically for industrial, commercial laundry, kitchen, marine, and electro-mechanical maintenance in the UAE.

The system is built on a high-throughput, clean architecture backend (.NET 10 Web API + Entity Framework Core + SQLite/PostgreSQL) and a responsive, high-performance web frontend (React 19 + TypeScript + Vite + Tailwind CSS + React Query).

---

## 2. Commercial Workflow Lifecycle & State Machine
The core workflow spans customer request intake, field technician diagnosis, commercial quotation creation/revision, customer approval, technician repair execution, final commercial invoicing, and payment reconciliation.

```
[Service Request: Status 1 (PendingReview) / Status 2 (InspectionRequired)]
       │
       ▼ (Technician Dispatched / Start Work)
[Service Request: Status 4 (InProgress)]
       │
       ▼ (Diagnosis Recorded & Scope Defined)
[Commercial Quotation: Draft / Sent (QT-2026-XXXX)]
       │
       ├─► (Revise Quotation: Versioned Immutability QT-2026-XXXX-R1, -R2...)
       │     └─► (Auto-synchronizes linked draft invoices if present)
       │
       ▼ (Customer Approves Quotation)
[Commercial Quotation: Approved (Status 3)]
       │
       ▼ (Repair Executed & Final Invoice Issued)
[Commercial Invoice: Issued (INV-2026-XXXX)] ──► [Direct / Fast Completion]
       │
       ▼ (Service Request: Status 6 (Completed))
[Commercial Invoice: Paid (Status 3)] ◄─── (Cash / Bank Transfer / Card / Cheque)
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
- **Form State Protection**:
  - `loadedQuotationIdRef` protection preventing React Query background refetches from overwriting active in-progress edits.
  - 100% pre-population of all existing line items, custom parts, labor items, discounts, VAT, and notes.

---

## 4. Quotation Revision & Invoice Synchronization Rules
1. **Parent-Child Snapshot Copy**: When a quotation is revised via `POST /api/quotations/{id}/revise`, the original quotation record is marked as `Status = Revised (5)`.
2. **Revision Numbering**: A new quotation record is inserted with `ParentQuotationId = originalQuotation.Id`, generating an incremented revision identifier (`QT-2026-0043-R1`, `QT-2026-0043-R2`, etc.).
3. **Draft Invoice Synchronization**: If a quotation has a linked invoice in `Draft (0)` status (`FinalizedAt == null`), revising the quotation automatically relinks the invoice to the new revision and updates all invoice line items, subtotal, discount, VAT, and grand total.
4. **Finalized/Paid Invoice Protection**: If a quotation is linked to an `Issued`, `PartiallyPaid`, or `Paid` invoice (or `FinalizedAt != null`), it is commercially locked against silent modification to preserve historical financial integrity.

---

## 5. Inventory Stock Delta Management
- **Stock Allocations & Movements**: Tracked transactionally with immutable `StockMovement` ledger records (`MovementType = JobConsumption` / `JobPartAdjustment`).
- **Atomic Delta Calculations**: Modifying a part quantity from $Q_1$ to $Q_2$ applies only the delta $\Delta = Q_2 - Q_1$ rather than re-deducting the full quantity.
- **Stock Guard**: Validates `Requested Quantity <= Available Quantity` before persistence, preventing negative inventory balances.

---

## 6. Official Letterhead Preview — Zoom-to-Fit Mobile Architecture
- **Fixed Canvas Width**: Locked to standard `794px` (210mm A4 width at 96 DPI).
- **Responsive Wrapper (`DocumentPreviewViewport`)**: Dynamically computes `scale = Math.min(1, containerWidth / 794)` using `ResizeObserver`, eliminating horizontal scroll on mobile devices while maintaining true A4 print proportions.
- **Internal Layout Governance**: Zero viewport-dependent media query classes (`md:`, `sm:`, `lg:`, `xl:`) inside document subcomponents, ensuring side-by-side headers and 4-column signature blocks render consistently across all viewports.
