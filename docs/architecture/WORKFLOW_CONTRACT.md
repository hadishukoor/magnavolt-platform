# MAGNAVOLT — Critical Workflow Contract & Single Source of Truth

This document establishes the **authoritative and non-negotiable workflow rules**, data integrity guarantees, state derivation standards, inventory safety protocols, and contextual navigation contracts for the MAGNAVOLT platform.

---

## 1. Service Request Creation & Assignment Rules

### 1.1 Admin-Created Service Requests
- Administrators can log Service Requests from `/admin/servicerequests` for any existing or new customer/company.
- Administrators can assign any active certified field technician at creation time or later via `/api/servicerequests/{id}/assign`.
- If created with an assigned technician, the initial workflow status is `InspectionRequired` (or `PendingReview` if unassigned).
- Creation source is permanently tagged as `AdminPortal`.

### 1.2 Technician Self-Created Service Requests
- Technicians can log field services directly from `/tech/jobs` or Quick Fix `/tech/quick-fix`.
- **Backend Security & Tenancy Enforcement**: The backend explicitly ignores any manually supplied `AssignedStaffMemberId` in the request payload and strictly binds the ticket to the authenticated technician's `StaffMemberId`.
- Creation source is permanently tagged as `TechnicianPortal`.
- The ticket immediately appears in the technician's assigned field feed and the Admin live operations feed with the `Tech Intake` badge.

### 1.3 Reassignment Rules
- Only administrators can reassign tickets.
- Reassignment updates `service_requests.assigned_staff_member_id` and emits an immutable `AuditLog` entry.
- Once reassigned, the ticket transitions to the new technician's active feed; the previous technician loses modification rights.

---

## 2. Workflow Lifecycle & State Transition Contracts

### 2.1 Standard Field Service Lifecycle
```text
[1. Intake / Created] 
       ↓ (Staff Assigned)
[2. Inspection Required] 
       ↓ (Technician Clicks 'Start Work')
[3. In Progress] 
       ↓ (Diagnostic Findings & Scope Recorded)
[4. Diagnosed] 
       ↓ (Commercial Quotation Issued)
[5. Quoted] 
       ↓ (Create Final Invoice & Complete Job)
[6. Completed] 
       ↓ (Point of Sale / Terms Settlement)
[7. Paid / Settled]
```

### 2.2 Quick Fix Rapid Service Lifecycle (Standalone)
```text
[Technician Opens Quick Fix]
       ↓ (Selects/Creates Customer, Enters Issue & Scope, Adds Parts + Labor)
[Executes Quick Fix Submission]
       ↓ (Atomic Transaction: Creates Service Request + Final Invoice + Immediate/Deferred Payment)
[Status: Completed & Invoiced]
```
- Quick Fix deliberately bypasses the intermediate formal proposal stage (`Quotation = null`), issuing the authoritative final Tax Invoice (`INV-YYYY-XXXX`) immediately upon submission.

### 2.3 Normal Job → Quick Fix In-Place Conversion Lifecycle
```text
[Existing Normal Service Request (e.g. SR-2026-0032)]
       ↓ (Technician clicks 'Convert to Quick Fix Job' in Job Detail)
[Navigates to /tech/quick-fix?serviceRequestId=32]
       ↓ (Form pre-fills customer, equipment, and contact details from SR-2026-0032)
[Technician records final scope, installed parts, labor, VAT, and payment mode]
       ↓ (Submits POST /api/servicerequests/32/complete-as-quickfix)
[Atomic In-Place Update on SR-2026-0032]
       ├─► ServiceType updated to QuickFix (2)
       ├─► Status transitioned to Completed (6)
       ├─► Active Quotations transitioned to Revised (5) with note "Superseded by Quick Fix conversion"
       └─► Final Tax Invoice generated and linked directly to SR-2026-0032
[Post-Completion Modal: Click 'Close & View Job' ──► Navigates back to /tech/jobs/32]
```

#### Key Guarantees for In-Place Conversion:
1. **Single Ticket Identity**: Converting an existing job (`SR-2026-0032`) does **not** create a second `ServiceRequest` entity. It updates `SR-2026-0032` in-place and links the new Quick Fix `Invoice` directly to it.
2. **Quotation Superseding**: Any active/pending quotations on the original Service Request are transitioned to `Revised` (`Status = 5`), preventing duplicate invoice generation.
3. **Non-destructive Navigation**: Clicking "Convert to Quick Fix Job" only navigates with URL parameters. Abandoning or navigating away without submitting causes zero database mutations.
4. **Standalone Quick Fix Support**: Creating a standalone Quick Fix from scratch remains fully functional without a pre-existing ticket.

### 2.4 Terminal State Immutability
- Completed tickets (`Status == Completed`) cannot be reverted, re-opened, or transitioned back to `InProgress`, `PendingReview`, or `InspectionRequired`.
- Re-submitting a diagnosis or adding parts to a completed service request is strictly rejected by the backend with `HTTP 409 Conflict` (`ServiceRequest.AlreadyCompleted`).

---

## 3. Unified Payment & Settlement Protocol

Both Normal Service completion and Quick Fix jobs support flexible on-site and commercial billing terms:

1. **Immediate Full Payment (`Full`)**:
   - Customer pays total invoice amount immediately via Cash, Credit Card, Bank Transfer, or Cheque.
   - Creates an `InvoicePayment` record for 100% of the total amount.
   - Invoice marked as `Status = Paid (3)`, `AmountPaid = TotalAmount`, `BalanceDue = 0.00`.
2. **Partial Advance Payment (`Partial`)**:
   - Customer pays an upfront deposit/advance in AED.
   - Creates an `InvoicePayment` record for the entered partial amount.
   - Invoice marked as `Status = PartiallyPaid (2)`, with live calculated `BalanceDue`.
3. **Credit / Commercial Payment Terms (`Terms`)**:
   - Customer receives the service on agreed credit terms (e.g. Net 30 Days).
   - Zero payment recorded at completion time.
   - Invoice marked as `Status = Issued / Unpaid (1)`, `AmountPaid = 0.00`, `BalanceDue = TotalAmount`.

---

## 4. Document Integrity & Single Source of Truth

### 4.1 Synchronized Document Visibility Guarantee
> **Contract Rule**: If a Quotation or Invoice exists in the database for a Service Request, **ALL views, cards, detail pages, tables, and portals MUST consistently report its existence and authoritative status.**

- **Job Cards** (`JobCard.tsx`, `ServiceRequestsList.tsx`):
  * Quotation chip MUST display `"Draft"`, `"Approved"`, or `"Invoiced"` (NEVER `"Not Created"` when a quotation entity is linked).
  * Invoice chip MUST display `"✓ Paid"`, `"Partial"`, `"Unpaid"`, or `"✓ Closed"` matching the authoritative invoice balance due.
- **Job Details** (`TechnicianJobDetail.tsx`, `ServiceRequestDetail.tsx`):
  * Linked Documents widgets and `CommercialTraceabilityChain` must render direct links with live grand totals and settlement status.

### 4.2 Immutable Commercial Snapshots
- Quotations and Invoices snapshot client legal names, TRN, trade license numbers, billing addresses, and equipment models at the exact moment of document issuance.
- Subsequent edits to CRM customer records do NOT alter historical invoices or tax compliance certificates.

---

## 5. Inventory Reservation & Stock Deduction Protocols

### 5.1 Conditional Atomic Deduction
- Adding a catalog spare part to a Service Request executes an atomic SQL deduction:
  ```sql
  UPDATE `parts` 
  SET `stock_quantity` = `stock_quantity` - {qty}, `updated_at` = UTC_TIMESTAMP() 
  WHERE `id` = {partId} AND `stock_quantity` >= {qty} AND `is_active` = 1;
  ```
- If available inventory is insufficient, the transaction rolls back immediately with `Part.InsufficientStock`.

### 5.2 Stock Adjustment & Removal
- **Quantity Update**: Delta difference (`newQty - oldQty`) is calculated and applied atomically.
- **Part Removal**: Full quantity is returned to the master catalog (`stock_quantity = stock_quantity + {qty}`).
- Every stock change creates an auditable record in the `stock_movements` ledger (`QuantityBefore`, `QuantityDelta`, `QuantityAfter`, `PerformedByUserId`, `Reason`).

### 5.3 Invoicing & Completion Idempotency
- When `CompleteAndInvoiceAsync` or `CompleteAsQuickFixAsync` runs, parts already installed on the service request are mapped to Invoice items without deducting inventory a second time.
- Duplicate submission protection rejects subsequent invoice generation attempts on already-invoiced tickets with `ServiceRequest.AlreadyInvoiced`.

---

## 6. Context-Aware Navigation Contract

### 6.1 Hierarchical Fallback Resolution
When navigating between parent entities (Jobs/Tickets) and child documents (Quotations/Invoices), the application maintains origin context through a **4-tier fallback hierarchy**:

```text
Tier 1: React Router State (`location.state.from`)
          ↓ (If empty / refreshed)
Tier 2: URL Query Parameter (`?returnTo=job&serviceRequestId=:id`)
          ↓ (If direct link / bookmarked)
Tier 3: Document Relational Link (`/tech/jobs/:serviceRequestId`)
          ↓ (If unlinked standalone document)
Tier 4: Safe Module Ledger Fallback (`/tech/quotations` or `/tech/invoices`)
```

### 6.2 Navigation Priority Matrix
| Current Location | Action | Target Destination |
| :--- | :--- | :--- |
| `/tech/jobs/8` $\rightarrow$ Open Quotation | Click Back (`<ChevronLeft />`) | `/tech/jobs/8` |
| `/tech/jobs/8` $\rightarrow$ Open Invoice | Click Back (`<ChevronLeft />`) | `/tech/jobs/8` |
| `/admin/servicerequests/8` $\rightarrow$ Open Quotation | Click Back (`<ChevronLeft />`) | `/admin/servicerequests/8` |
| `/admin/servicerequests/8` $\rightarrow$ Open Invoice | Click Back (`<ChevronLeft />`) | `/admin/servicerequests/8` |
| `/tech/quick-fix` $\rightarrow$ Complete In-Place (SR #32) | Click "Close & View Job" | `/tech/jobs/32` |
| `/tech/quick-fix` $\rightarrow$ Complete Standalone (SR #55) | Click "Close & View Job" | `/tech/jobs/55` |
| Direct `/tech/quotations/4` (No origin) | Click Back | `/tech/quotations` |
| Direct `/admin/invoices/3` (No origin) | Click Back | `/admin/invoices` |

---

## 7. Active User Sessions & Security Access Control

### 7.1 Server-Side Session Tracking
- Every authenticated browser tab/device is tracked in `refresh_tokens` with an explicit `SessionId` (`session-{username}-{guid}`).
- JWT Access Tokens embed `new Claim("sessionId", sessionId)` in their payload.
- Server-side `CurrentUserService` resolves `SessionId` directly from the authenticated JWT token.

### 7.2 Tab Continuity & Deduplication
- Re-authenticating or refreshing a token from the same browser tab maintains session continuity without creating duplicate active records.
- Logging in from a new browser or device establishes an independent, distinct active session record.

### 7.3 Accurate Current Session Identification
- `GetActiveSessionsAsync` evaluates `IsCurrent` by matching `r.SessionId` against `_currentUserService.SessionId`, ensuring only the caller's specific browser tab displays the `"This Session"` badge.

### 7.4 Remote Revocation & Governance
- Administrators can terminate individual active sessions or revoke all active sessions for a user directly from `/admin/sessions`.
- Revoked tokens immediately reject subsequent API calls and trigger automatic frontend logout.

---

## 8. UI & Action Governance Rules

### 8.1 Universal Diagnostic Purple Rule
- Any button, badge, timeline step, icon, or chip representing or initiating "Diagnosis" MUST use the Purple design system:
  * Primary Buttons: `bg-purple-600 hover:bg-purple-700 text-white shadow-purple-200`
  * Status Badges: `bg-purple-50 text-purple-800 border-purple-300`
  * Icon: Lucide `<Stethoscope className="text-purple-600" />`

### 8.2 Highlander Rule for Actions
- On mobile viewports (375px, 390px, 430px), only ONE primary action button may compete for user attention at any given time.
- The sticky bottom docking bar (`fixed bottom-0 left-0 right-0 z-40`) serves as the single source of truth for the next primary operational step.
