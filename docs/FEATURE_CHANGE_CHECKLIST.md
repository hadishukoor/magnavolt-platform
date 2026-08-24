# MAGNAVOLT — Feature Change Impact Checklist

Every new feature, workflow enhancement, database migration, or UI modification affecting the MAGNAVOLT platform **MUST** be evaluated against this 16-point checklist before development is considered complete.

---

## 1. Domain & Workflow Boundary Verification
- [ ] **Workflow Touchpoints**: Which existing workflows (`Standard Service`, `Quick Fix`, `Quotation Revisions`, `Invoicing`, `Spare Parts Inventory`) does this change touch?
- [ ] **State Machine Integrity**: Does this feature introduce or alter any lifecycle status? Are all valid and invalid transitions defined in `docs/WORKFLOW_CONTRACT.md`?
- [ ] **Single Source of Truth**: Does the backend database remain the authoritative source of truth for all business states? (No frontend status guesswork or client-only flags).

## 2. API Contract & Data Synchronization
- [ ] **DTO Completeness**: Does `ServiceRequestDto` (and related DTOs) expose all necessary commercial snapshot fields (`HasQuotation`, `HasInvoice`, `QuotationStatus`, `InvoiceStatus`, `BalanceDueAed`)?
- [ ] **Cross-Portal Parity**: Do Admin and Technician portals consume the same factual workflow and document states without discrepancy?
- [ ] **Eager Loading Integrity**: Are relational navigation properties (`Quotations`, `Invoices`, `Customer`, `Equipment`, `Staff`) eagerly loaded in all relevant backend queries?

## 3. Security, Tenancy & Role Enforcement
- [ ] **Technician Role Boundaries**: Is technician self-assignment enforced server-side? Can a technician access or modify another technician's private job data?
- [ ] **Admin Override Auditing**: Are administrative interventions and workflow overrides logged to the immutable `AuditLog` table with user IDs and timestamps?

## 4. Financial & Inventory Safety
- [ ] **Duplicate Document Protection**: Is duplicate generation of Quotations or Invoices prevented at the database/service layer?
- [ ] **Inventory Idempotency**: Are stock deductions atomic and conditional? Does repeated submission or page reload prevent double deduction?
- [ ] **Commercial Snapshots**: Are legal business details, VAT rates, and customer names snapshotted immutably on issued quotations and invoices?

## 5. UI, UX & Navigation Continuity
- [ ] **Contextual Back Navigation**: Does navigation between tickets and child documents preserve origin context using `resolveDocumentBackNavigation()`?
- [ ] **Universal Diagnostic Purple Rule**: Do all diagnostic elements, badges, chips, and buttons use the Purple design system with `<Stethoscope />`?
- [ ] **Highlander Rule for Actions**: Is there exactly one primary CTA competing for attention in mobile viewports?

## 6. Automated Quality & Regression Gates
- [ ] **Regression Test Execution**: Has `python3 backend/tools/test_regression_contracts.py` executed and passed 100%?
- [ ] **Browser Automation Verification**: Have responsive viewports (375px, 390px, 430px, 1440px) passed browser verification with 0 console errors?
- [ ] **New Regression Registration**: If a new bug was discovered during implementation, has it been registered in `docs/REGRESSION_TEST_REGISTRY.md`?
