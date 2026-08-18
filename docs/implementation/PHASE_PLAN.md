# MAGNAVOLT PLATFORM — MASTER IMPLEMENTATION PHASE PLAN
## Phased Implementation Roadmap & Verification Milestones

**Document Version:** 1.0.0  
**Authority:** Approved Engineering Phase Plan  
**Permanent Location:** `docs/implementation/PHASE_PLAN.md`  
**Current Global State:** ALL PHASES PENDING (STRICT READ-ONLY PRE-IMPLEMENTATION STATE)

---

## ROADMAP OVERVIEW

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          PHASED IMPLEMENTATION ROADMAP                          │
├─────────┬───────────────────────────────────────────────┬───────────────────────┤
│ Phase   │ Title                                         │ Current Status        │
├─────────┼───────────────────────────────────────────────┼───────────────────────┤
│ PHASE 1 │ Authentication, RBAC & Identity Foundation    │ 🟢 COMPLETED          │
│ PHASE 2 │ Database Schema & EF Core Migration           │ 🟢 COMPLETED          │
│ PHASE 3 │ Backend Commercial Engine & Quick Fix         │ 🟢 COMPLETED          │
│ PHASE 4 │ Financial Dashboard Reconciliation            │ 🟢 COMPLETED          │
│ PHASE 5 │ QuestPDF Document Upgrades                    │ 🟢 COMPLETED          │
│ PHASE 6 │ Technician Frontend Portal & Quick Fix UI     │ 🟢 COMPLETED          │
│ PHASE 7 │ Admin ERP Upgrades                            │ 🟢 COMPLETED          │
│ PHASE 8 │ Seed Data & Multi-Role Verification           │ 🟢 COMPLETED          │
└─────────┴───────────────────────────────────────────────┴───────────────────────┘
```

---

## PHASE 1 — AUTHENTICATION, RBAC & IDENTITY FOUNDATION

* **Status**: `✅ COMPLETED` (Verified on 2026-08-15, see `verification/PHASE_1_VERIFICATION.md`)
* **Objective**: Establish server-enforced role authorization policies, link `User` and `StaffMember` entities, and update JWT claim generation.
* **Scope**:
  - Update `User.cs` with `StaffMemberId` (FK) and `StaffMember.cs` with `UserId` (FK).
  - Configure ASP.NET Core authorization policies (`RequireAdmin`, `RequireTechnicianOrAdmin`) in `Program.cs`.
  - Update `JwtTokenGenerator.cs` to emit `ClaimTypes.Role` and `staffId` claims.
  - Apply `[Authorize(Policy = "RequireAdmin")]` across admin-only controllers (`CompanyController`, `StaffController`, `AdminSparePartsOrdersController`, `DashboardController`, `PartsController` stock edits).
  - Apply `[Authorize(Policy = "RequireTechnicianOrAdmin")]` across operational controllers (`ServiceRequestsController`, `QuotationsController`, `InvoicesController`).
  - Update `useAuthStore.ts` and `ProtectedRoute.tsx` with role evaluation support (`allowedRoles`).
* **Dependencies**: None.
* **Security Requirements**: Any request to admin-only APIs by non-admin JWTs must return HTTP 403 Forbidden.
* **Tests Required**: Unauthenticated API calls (401), Technician calls to Admin endpoints (403), Admin calls (200 OK).
* **Stop Condition**: Compile backend/frontend, verify zero errors, update documentation, and STOP for user review.

---

## PHASE 2 — DATABASE SCHEMA & EF CORE MIGRATION

* **Status**: `✅ COMPLETED` (Verified on 2026-08-15, see `verification/PHASE_2_VERIFICATION.md`)
* **Objective**: Apply non-breaking, additive database schema modifications to support discounts, VAT (5%), Quick Fix, and part linkage.
* **Scope**:
  - Add `discount_amount`, `taxable_subtotal`, `is_vat_applied`, `vat_rate`, `vat_amount` to `quotations` and `invoices`.
  - Add `default_vat_rate` and `is_vat_enabled_default` to `companies`.
  - Add `service_type` (Enum: `Standard = 1, QuickFix = 2`) to `service_requests`.
  - Add `service_request_id` and make `quotation_id` nullable in `invoices`.
  - Add `part_id` (FK to `parts`) to `invoice_items`.
  - Update `InvoiceStatus` enum with `Draft = 0` and `Cancelled = 5`.
  - Update `PaymentMethod` enum with `CreditSale = 5`.
* **Dependencies**: Phase 1.
* **Stop Condition**: Compile backend, apply migration, verify zero errors, update documentation, and STOP for user review.

---

## PHASE 3 — BACKEND COMMERCIAL ENGINE & QUICK FIX

* **Status**: `✅ COMPLETED` (Verified on 2026-08-15, see `verification/PHASE_3_VERIFICATION.md`)
* **Objective**: Implement server-authoritative commercial calculation arithmetic, quotation lifecycle, draft invoice editing, finalization immutability lock, payment validation, Credit Sale deferred receivables, and Quick Fix backend workflow.
* **Scope**:
  - Implement server-authoritative calculations for Quotations and Invoices:
    `Taxable = Subtotal - Discount`, `VAT = IsVatApplied ? Taxable * (VatRate / 100) : 0`, `GrandTotal = Taxable + VAT`.
  - Implement draft invoice editing (`PUT /api/invoices/{id}/commercial` & `PUT /api/invoices/{id}/items`) with line items, parts from catalog (`PartId`), discount, and VAT.
  - Implement invoice finalization lock (`POST /api/invoices/{id}/finalize`) to lock financial documents into immutable state (`Issued`).
  - Implement payment recording (`POST /api/invoices/{id}/payments`) with method support (`Cash`, `Card`, `Bank Transfer`, `Cheque`, `Credit Sale`), overpayment rejection, and status progression (`Draft` -> `Issued` -> `PartiallyPaid` -> `Paid` -> `Overdue`).
  - Implement Credit Sale rule (deferred AR with `AmountPaid = 0`, `BalanceDue = GrandTotal`, zero fake payments generated).
  - Implement Quick Fix backend direct service request and invoice generation (`POST /api/quickfix`).
* **Dependencies**: Phase 1, Phase 2, Clean Development Database Reset.
* **Stop Condition**: Execute 10 Quality Gates, verify 100% test pass, update documentation, and STOP for user review.
  - Add `PaymentMethod` enum (`Cash = 1, Card = 2, BankTransfer = 3, Cheque = 4, CreditSale = 5`).
  - Generate and verify atomic EF Core migration: `20260816000000_AddSecurityRoleAndCommercialDiscountVatEngine.cs`.
* **Dependencies**: Phase 1.
* **Security Requirements**: Migration must specify safe defaults for existing rows without data loss.
* **Tests Required**: Migration script dry-run, EF Core model snapshot integrity test, database connection test.
* **Stop Condition**: Verify migration applied cleanly, verify zero build errors, and STOP for user review.

---

## PHASE 3 — BACKEND COMMERCIAL ENGINE & QUICK FIX

* **Status**: `NOT STARTED`
* **Objective**: Implement server-side discount and VAT arithmetic, draft invoice editing/finalization, and Quick Fix one-shot execution.
* **Scope**:
  - Implement authoritative financial calculation service (Subtotal, Discount, Taxable Subtotal, VAT 5%, Grand Total, Balance Due).
  - Update `QuotationService.cs` with explicit discount and VAT snapshotting.
  - Update `InvoiceService.cs`:
    - `UpdateDraftInvoiceAsync`: Edit line items, catalog parts, quantities, discounts, and VAT toggle on `Draft` invoices.
    - `FinalizeInvoiceAsync`: Transition `Draft` ➔ `Issued`, stamp `FinalizedAt`, lock content.
    - `RecordPaymentAsync`: Support `PaymentMethod` enum and enforce Credit Sale accounting rules.
  - Implement `TechnicianController.cs`:
    - `GET /api/technician/dashboard`: Operational metrics for assigned technician.
    - `GET /api/technician/jobs`: Scoped assigned service requests.
    - `POST /api/technician/quick-fix`: One-shot execution creating QuickFix ServiceRequest, Invoice, optional Part deductions, optional Payment, and completion.
* **Dependencies**: Phase 1, Phase 2.
* **Security Requirements**: Immutability guard on finalized invoices (`Status != Draft` returns 400). Tenancy guard on technician jobs.
* **Tests Required**: Unit & integration tests for discount/VAT arithmetic, draft invoice editing, finalization lock, Credit Sale zero-payment behavior, and Quick Fix creation.
* **Stop Condition**: Verify all API endpoints, verify zero build errors, and STOP for user review.

---

## PHASE 4 — FINANCIAL DASHBOARD RECONCILIATION & COMMERCIAL DATA INTEGRITY

* **Status**: `✅ COMPLETED` (Verified on 2026-08-15, see `verification/PHASE_4_VERIFICATION.md`)
* **Objective**: Ensure the Financial Dashboard is 100% database-derived, mathematically reconciled, segregated by revenue stream, and protected by RBAC.
* **Scope**:
  - Update `DashboardSummaryDto.cs` and `DashboardService.cs` with server-authoritative consolidated calculations.
  - Exclude Quotations completely from financial revenue, collected cash, and accounts receivable.
  - Exclude Draft and Cancelled invoices/orders completely from revenue and collections.
  - Apply strict payment date filtering (`from`, `to`) against `InvoicePayments.PaymentDate` and `SparePartsOrderPayments.PaymentDate`.
  - Reconcile Credit Sale accounting (pure deferred AR with 0 payments and full balance due).
  - Dynamically query catalog parts table for active count and low-stock alerts.
  - Enforce `[Authorize(Policy = "RequireAdmin")]` across all dashboard endpoints (401 Anon, 403 Tech, 200 Admin).
  - Align frontend `AdminDashboard.tsx` with 2-decimal formatting and zero client drift.
* **Dependencies**: Phase 2, Phase 3.
* **Financial Requirements**: Invariant holds: Invoiced == Received + Outstanding.
* **Tests Required**: Full 12-scenario test suite (Tests A to I + Invariants + RBAC).
* **Stop Condition**: 100% test pass rate, clean development baseline restored, and STOP for user review.

---

## PHASE 5 — QUESTPDF DOCUMENT UPGRADES

* **Status**: `✅ COMPLETED` (Verified on 2026-08-15, see `verification/PHASE_5_VERIFICATION.md`)
* **Objective**: Upgrade QuestPDF document generators for Quotations and Invoices with commercial discounts, UAE VAT (5%), payment methods, and dynamic settlement balances.
* **Scope**:
  - Update `QuotationPdfDocument.cs`, `InvoicePdfDocument.cs`, and `PdfSharedComponents.cs`.
  - Render exact itemized lines: Subtotal, Commercial Discount (-AED), Taxable Amount, UAE VAT (5%), Grand Total, Amount Paid, and Balance Due.
  - Display selected Payment Method (Cash, Card, Bank Transfer, Cheque, Credit Sale) and remittance details.
  - Update `PdfService.cs` ViewModels to map actual partial payments and discount amounts.
  - Implement IDOR tenancy protection on PDF endpoints.
* **Dependencies**: Phase 2, Phase 3, Phase 4.
* **Tests Required**: PDF binary generation tests for standard quotation, discounted invoice with VAT, partially paid invoice, credit sale invoice, quick fix invoice, and IDOR security.
* **Stop Condition**: 100% test pass rate, clean development baseline restored, and STOP for user review.

---

## PHASE 6 — TECHNICIAN FRONTEND PORTAL & QUICK FIX UI

* **Status**: `✅ COMPLETED` (Verified on 2026-08-15, see `verification/PHASE_6_VERIFICATION.md`)
* **Objective**: Build the dedicated field technician operational portal (`/tech/*`) and ultra-fast Quick Fix interface.
* **Scope**:
  - Create `TechnicianLayout.tsx`, `TechnicianTopNav.tsx`, `TechnicianBottomNav.tsx`, and `TechnicianSidebar.tsx` (Jobs, Quick Fix, Quotations, Invoices, Parts Catalog).
  - Implement `TechnicianQuickFix.tsx`: Single-page field interface for rapid customer selection, scope entry, catalog spare parts addition, labor charge, discount, VAT toggle, payment method, instant invoice completion, and PDF download.
  - Implement `TechnicianJobsList.tsx` and `TechnicianJobDetail.tsx`: Scoped assigned tickets, diagnostic logging, 1-click `tel:` and WhatsApp customer actions, and completion.
  - Implement `TechnicianQuotationEditor.tsx` and `TechnicianInvoiceDetail.tsx` (Draft line items editor, commercial terms edit, payment modal).
  - Implement `TechnicianPartsCatalog.tsx`: Read-only spare parts lookup.
  - Update `router.tsx` with `/tech/*` routes guarded by `allowedRoles={['Technician', 'Admin']}`.
  - Login redirection: Technician ➔ `/tech/jobs`.
* **Dependencies**: Phase 1, Phase 3.
* **Security Requirements**: Technicians must not be able to navigate to `/admin/*` routes or call admin backend endpoints (403 Forbidden).
* **Tests Required**: Multi-viewport responsive tests, automated verification suite (13/13 scenarios passed), 0 TypeScript errors, 0 lint warnings/errors, 0 build errors.
* **Stop Condition**: Pass TypeScript build, automated test suite, clean development baseline restored, and STOP for user review.

---

## PHASE 7 — ADMIN ERP UPGRADES

* **Status**: `✅ COMPLETED` (Verified on 2026-08-16, see `verification/PHASE_7_VERIFICATION.md`)
* **Objective**: Upgrade Admin ERP views with reactive commercial components and segregated revenue analytics.
* **Scope**:
  - Update `QuotationDetail.tsx` and `QuotationsList.tsx` with Discount and VAT 5% breakdowns and status alignment.
  - Update `InvoiceDetail.tsx` and `InvoicesList.tsx` with draft editing, finalization lock, Credit Sale notice, payment history ledger, and payment recording modal.
  - Update `ServiceRequestsList.tsx` and `ServiceRequestDetail.tsx` with Quick Fix vs Standard badge & filters, 1-click customer contact actions (`tel:`, WhatsApp), and linked commercial traceability cards.
  - Update `CustomersList.tsx` with direct call, email, and WhatsApp actions.
  - Enforce RBAC security policy (Technicians rejected with 403 Forbidden on Admin APIs).
* **Dependencies**: Phase 3, Phase 4.
* **Tests Required**: Automated integration test suite (`phase7_test.py` 10/10 passed), build quality gates (0 TS errors, 0 lint warnings, 0 build errors).
* **Stop Condition**: Pass TypeScript build, automated integration suite, clean development baseline restored, and STOP for user review.

---

## PHASE 8 — SEED DATA & MULTI-ROLE VERIFICATION

* **Status**: `✅ COMPLETED` (Verified on 2026-08-16, see `verification/PHASE_8_VERIFICATION.md`)
* **Objective**: Seed comprehensive test accounts and scenarios; execute full multi-role end-to-end verification.
* **Scope**:
  - Deterministic authentication and role evaluation across Admin, Technician Ahmed, and Technician Saif.
  - Multi-role verification of public website inquiry ingestion, assigned job diagnosis, quotation creation/approval, draft invoice line editing, commercial terms adjustments, finalization locking, and multi-payment settlements.
  - Quick Fix direct invoicing, Credit Sale deferred receivables, discount boundaries, and UAE 5% VAT calculations.
  - QuestPDF binary document generation for Quotations and Invoices with IDOR tenancy guards.
  - Financial dashboard mathematical parity reconciliation: $\text{TotalInvoiced} = \text{TotalReceived} + \text{TotalOutstanding}$.
  - Post-verification development database restoration to clean zero-transaction baseline.
* **Dependencies**: Phases 1 through 7.
* **Tests Required**: All 10 scenarios in `backend/tools/phase8_test.py` (100% pass rate).
* **Stop Condition**: 100% test pass rate, zero build errors, database restored to clean baseline, and release certification.

---
*End of Phase Plan.*
