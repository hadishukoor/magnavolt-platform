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

### 2.2 Quick Fix Rapid Service Lifecycle
```text
[Technician Opens Quick Fix]
       ↓ (Selects/Creates Customer, Enters Issue & Scope, Adds Parts + Labor)
[Executes Quick Fix Submission]
       ↓ (Atomic Transaction: Creates Service Request + Final Invoice + Immediate/Deferred Payment)
[Status: Completed & Invoiced]
```
- Quick Fix deliberately bypasses the intermediate formal proposal stage (`Quotation = null`), issuing the authoritative final Tax Invoice (`INV-YYYY-XXXX`) immediately upon submission.

### 2.3 Terminal State Immutability
- Completed tickets (`Status == Completed`) cannot be reverted, re-opened, or transitioned back to `InProgress`, `PendingReview`, or `InspectionRequired`.
- Re-submitting a diagnosis or adding parts to a completed service request is strictly rejected by the backend with `HTTP 409 Conflict` (`ServiceRequest.AlreadyCompleted`).

---

## 3. Document Integrity & Single Source of Truth

### 3.1 Synchronized Document Visibility Guarantee
> **Contract Rule**: If a Quotation or Invoice exists in the database for a Service Request, **ALL views, cards, detail pages, tables, and portals MUST consistently report its existence and authoritative status.**

- **Job Cards** (`JobCard.tsx`, `ServiceRequestsList.tsx`):
  * Quotation chip MUST display `"Draft"`, `"Approved"`, or `"Invoiced"` (NEVER `"Not Created"` when a quotation entity is linked).
  * Invoice chip MUST display `"✓ Paid"`, `"Partial"`, `"Unpaid"`, or `"✓ Closed"` matching the authoritative invoice balance due.
- **Job Details** (`TechnicianJobDetail.tsx`, `ServiceRequestDetail.tsx`):
  * Linked Documents widgets and `CommercialTraceabilityChain` must render direct links with live grand totals and settlement status.

### 3.2 Immutable Commercial Snapshots
- Quotations and Invoices snapshot client legal names, TRN, trade license numbers, billing addresses, and equipment models at the exact moment of document issuance.
- Subsequent edits to CRM customer records do NOT alter historical invoices or tax compliance certificates.

---

## 4. Inventory Reservation & Stock Deduction Protocols

### 4.1 Conditional Atomic Deduction
- Adding a catalog spare part to a Service Request executes an atomic SQL deduction:
  ```sql
  UPDATE `parts` 
  SET `stock_quantity` = `stock_quantity` - {qty}, `updated_at` = UTC_TIMESTAMP() 
  WHERE `id` = {partId} AND `stock_quantity` >= {qty} AND `is_active` = 1;
  ```
- If available inventory is insufficient, the transaction rolls back immediately with `Part.InsufficientStock`.

### 4.2 Stock Adjustment & Removal
- **Quantity Update**: Delta difference (`newQty - oldQty`) is calculated and applied atomically.
- **Part Removal**: Full quantity is returned to the master catalog (`stock_quantity = stock_quantity + {qty}`).
- Every stock change creates an auditable record in the `stock_movements` ledger (`QuantityBefore`, `QuantityDelta`, `QuantityAfter`, `PerformedByUserId`, `Reason`).

### 4.3 Invoicing & Completion Idempotency
- When `CompleteAndInvoiceAsync` runs, parts already installed on the service request are mapped to Invoice items without deducting inventory a second time.
- Duplicate submission protection rejects subsequent invoice generation attempts on already-invoiced tickets with `ServiceRequest.AlreadyInvoiced`.

---

## 5. Context-Aware Navigation Contract

### 5.1 Hierarchical Fallback Resolution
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

### 5.2 Navigation Priority Matrix
| Current Location | Action | Target Destination |
| :--- | :--- | :--- |
| `/tech/jobs/8` $\rightarrow$ Open Quotation | Click Back (`<ChevronLeft />`) | `/tech/jobs/8` |
| `/tech/jobs/8` $\rightarrow$ Open Invoice | Click Back (`<ChevronLeft />`) | `/tech/jobs/8` |
| `/admin/servicerequests/8` $\rightarrow$ Open Quotation | Click Back (`<ChevronLeft />`) | `/admin/servicerequests/8` |
| `/admin/servicerequests/8` $\rightarrow$ Open Invoice | Click Back (`<ChevronLeft />`) | `/admin/servicerequests/8` |
| Direct `/tech/quotations/4` (No origin) | Click Back | `/tech/quotations` |
| Direct `/admin/invoices/3` (No origin) | Click Back | `/admin/invoices` |

---

## 6. UI & Action Governance Rules

### 6.1 Universal Diagnostic Purple Rule
- Any button, badge, timeline step, icon, or chip representing or initiating "Diagnosis" MUST use the Purple design system:
  * Primary Buttons: `bg-purple-600 hover:bg-purple-700 text-white shadow-purple-200`
  * Status Badges: `bg-purple-50 text-purple-800 border-purple-300`
  * Icon: Lucide `<Stethoscope className="text-purple-600" />`

### 6.2 Highlander Rule for Actions
- On mobile viewports (375px, 390px, 430px), only ONE primary action button may compete for user attention at any given time.
- The sticky bottom docking bar (`fixed bottom-0 left-0 right-0 z-40`) serves as the single source of truth for the next primary operational step.
