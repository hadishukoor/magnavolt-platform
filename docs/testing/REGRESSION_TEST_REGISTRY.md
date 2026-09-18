# MAGNAVOLT — Regression Test Registry

This registry documents real regression cases identified during the development and stabilization of the MAGNAVOLT Technical Services Platform. Every discovered bug is formally cataloged here with its reproduction scenario, expected behavior, root cause analysis, and permanent automated test reference.

---

## Registry Index

- [REG-001: Service Request Document Status Mismatch](#reg-001-service-request-document-status-mismatch)
- [REG-002: Context Lost When Navigating Back from Quotation](#reg-002-context-lost-when-navigating-back-from-quotation)
- [REG-003: Context Lost When Navigating Back from Invoice](#reg-003-context-lost-when-navigating-back-from-invoice)
- [REG-004: Quick Fix DTO Missing Commercial Invoicing Metadata](#reg-004-quick-fix-dto-missing-commercial-invoicing-metadata)
- [REG-005: Technician Self-Created Service Assignment Forgery](#reg-005-technician-self-created-service-assignment-forgery)
- [REG-006: Terminal State Mutation on Completed / Invoiced Service Requests](#reg-006-terminal-state-mutation-on-completed--invoiced-service-requests)
- [REG-007: Duplicate Inventory Deduction on Invoice Generation](#reg-007-duplicate-inventory-deduction-on-invoice-generation)

---

### REG-001: Service Request Document Status Mismatch
- **Category**: Data Consistency / Single Source of Truth
- **Severity**: Critical
- **Discovered On**: `SR-2026-0008` (Marina Breeze Express Laundromat)
- **Scenario**: A service request with status `Completed` has linked quotation `QT-2026-0004` and invoice `INV-2026-0003`.
- **Failure Example**:
  * Job Card in Technician Feed showed: `Quotation: Not Created` ❌
  * Job Details `/tech/jobs/8` showed: `Quotation: QT-2026-0004 (561.75 AED)` ✓
- **Root Cause**: Frontend job card derived quotation existence via `isServiceRequestQuoted(job.status)`, which evaluated strictly to `false` when status was `Completed`.
- **Permanent Fix**: Added first-class properties `HasQuotation`, `PrimaryQuotationNumber`, `HasInvoice`, `PrimaryInvoiceNumber` to `ServiceRequestDto` and centralized derivation via `getServiceRequestQuotationSummary` and `getServiceRequestInvoiceSummary`.
- **Automated Test Reference**: `backend/tools/test_regression_contracts.py` (Contract 1, Seeded `SR-2026-0008` and Lifecycle tests).

---

### REG-002: Context Lost When Navigating Back from Quotation
- **Category**: Navigation & UX Continuity
- **Severity**: High
- **Discovered On**: `/tech/jobs/:id` $\rightarrow$ `/tech/quotations/:id`
- **Scenario**: Technician or Admin opens a Quotation from a specific Job Details page and clicks the Back button.
- **Failure Example**: Browser navigated to `/tech/quotations` (generic list) instead of returning to originating `/tech/jobs/:id`.
- **Root Cause**: Quotation detail pages used static hardcoded back links without checking router history, query params (`?returnTo=job`), or document relations.
- **Permanent Fix**: Created centralized `resolveDocumentBackNavigation()` with 4-tier fallback hierarchy in `navigationUtils.ts`.
- **Automated Test Reference**: `backend/tools/test_regression_contracts.py` (Contract 2), `frontend/scripts/test_workflow_browser_regression.cjs`.

---

### REG-003: Context Lost When Navigating Back from Invoice
- **Category**: Navigation & UX Continuity
- **Severity**: High
- **Discovered On**: `/admin/servicerequests/:id` $\rightarrow$ `/admin/invoices/:id`
- **Scenario**: Admin or Technician opens an Invoice from a Job Details page and clicks Back.
- **Failure Example**: Browser navigated to `/admin/invoices` or `/tech/invoices` list instead of returning to the ticket.
- **Root Cause**: Invoice pages lacked origin parameter preservation.
- **Permanent Fix**: Integrated `resolveDocumentBackNavigation()` into `TechnicianInvoiceDetail.tsx`, `InvoiceDetail.tsx`, and `CommercialTraceabilityChain.tsx`.
- **Automated Test Reference**: `backend/tools/test_regression_contracts.py` (Contract 2), `frontend/scripts/test_workflow_browser_regression.cjs`.

---

### REG-004: Quick Fix DTO Missing Commercial Invoicing Metadata
- **Category**: API Contract & DTO Completeness
- **Severity**: Medium
- **Discovered On**: `POST /api/quick-fix`
- **Scenario**: Technician executes emergency Quick Fix.
- **Failure Example**: Returned `srDto` in the response payload had `hasInvoice: false`, `primaryInvoiceId: null`, even though the invoice was generated and committed in the database.
- **Root Cause**: Constructor call in `QuickFixService.cs` omitted commercial summary parameters.
- **Permanent Fix**: Updated `QuickFixService.cs` to fully map `HasInvoice = true`, `PrimaryInvoiceId = invoice.Id`, `InvoiceTotalAed = invoice.GrandTotal`, etc.
- **Automated Test Reference**: `backend/tools/test_regression_contracts.py` (Scenario 3 / Quick Fix).

---

### REG-005: Technician Self-Created Service Assignment Forgery
- **Category**: Tenancy & Role-Based Authorization
- **Severity**: Critical
- **Discovered On**: `POST /api/servicerequests` from Technician Portal
- **Scenario**: Technician client transmits a payload with a foreign technician's `assignedStaffMemberId`.
- **Failure Example**: If unvalidated, a technician could assign tickets to other staff or access unassigned pools improperly.
- **Root Cause**: Backend previously trusted incoming `assignedStaffMemberId` without checking whether the caller was in the `Technician` role.
- **Permanent Fix**: `ServiceRequestService.CreateAsync` forcibly sets `assignedStaffId = _currentUserService.StaffMemberId` whenever `_currentUserService.IsTechnician` is true.
- **Automated Test Reference**: `backend/tools/test_regression_contracts.py` (REG-WF-002).

---

### REG-006: Terminal State Mutation on Completed / Invoiced Service Requests
- **Category**: Workflow Integrity & Financial Safety
- **Severity**: High
- **Discovered On**: Completed Service Requests
- **Scenario**: Attempting to record diagnosis, modify status, or add parts to an already completed ticket.
- **Failure Example**: If allowed, completed invoices and historical accounting ledgers would diverge from the service request.
- **Root Cause**: Inconsistent guards in state mutation endpoints.
- **Permanent Fix**: Enforced strict `if (sr.Status == ServiceRequestStatus.Completed) return Result.Failure(AlreadyCompleted)` across all mutating service methods.
- **Automated Test Reference**: `backend/tools/test_regression_contracts.py` (Scenario 5 / Idempotency).

---

### REG-007: Duplicate Inventory Deduction on Invoice Generation
- **Category**: Inventory Safety & Accounting Integrity
- **Severity**: High
- **Discovered On**: `CompleteAndInvoiceAsync`
- **Scenario**: Service request contains catalog spare parts already deducted during work.
- **Failure Example**: Invoicing process could inadvertently execute a second stock decrement if items are treated as new sales.
- **Root Cause**: Missing separation between operational installation stock deduction and financial line item mapping.
- **Permanent Fix**: `CompleteAndInvoiceAsync` maps installed parts to invoice items purely for billing without triggering additional catalog decrements; atomic stock deductions occur strictly at part assignment (`AddPartAsync`).
- **Automated Test Reference**: `backend/tools/test_regression_contracts.py` (REG-WF-006).
