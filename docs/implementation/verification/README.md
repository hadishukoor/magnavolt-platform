# MAGNAVOLT PLATFORM — VERIFICATION & QUALITY GOVERNANCE
## Permanent Verification Standards, Testing Protocol & Phase Sign-Off Instructions

**Document Version:** 1.0.0  
**Permanent Location:** `docs/implementation/verification/README.md`

---

## 1. PURPOSE & APPLICABILITY

This directory contains formal verification records for every engineering phase executed in the MAGNAVOLT Enterprise Platform. No phase may be marked as complete or merged without passing all technical, visual, security, and financial quality gates documented herein.

---

## 2. MANDATORY PHASE VERIFICATION REPORT STRUCTURE

Upon completing any phase in `docs/implementation/PHASE_PLAN.md`, the executing agent must generate a dedicated verification document named `PHASE_X_VERIFICATION.md` in this directory containing the following standard sections:

```markdown
# MAGNAVOLT PLATFORM — PHASE [X] VERIFICATION REPORT
## [Phase Title]

* **Phase Identifier**: PHASE [X]
* **Git Baseline Commit**: [Commit Hash]
* **Verification Date**: [YYYY-MM-DD]
* **Verification Status**: PASSED / FAILED

---

### 1. SUMMARY OF IMPLEMENTED CHANGES
* High-level summary of implemented domain logic, components, or migrations.

### 2. EXPLICIT LIST OF MODIFIED & CREATED FILES
* Detailed file-by-file breakdown grouped by Backend, Frontend, and Database.

### 3. DATABASE SCHEMA & MIGRATION VERIFICATION
* Migration name and SQL DDL verification results.
* Default value preservation check for historical records.

### 4. API CONTRACT & SECURITY POLICY VERIFICATION
* Endpoints modified or introduced.
* Role-based authorization policies enforced (`[Authorize(Policy = "...")]`).
* Tenancy checks executed to prevent IDOR / BOLA vulnerabilities.

### 5. FINANCIAL & BUSINESS LOGIC PARITY VERIFICATION
* Server-side calculation verification (Subtotal, Discount, Taxable Subtotal, VAT 5%, Grand Total).
* Quotation isolation verification (0 impact on revenue).
* Credit Sale verification (Billed = +X, Cash Received = 0, Outstanding = +X).
* Payment recording verification (`AmountPaid`, `BalanceDue`).

### 6. TECHNICAL QUALITY GATES
* **C# / Backend**: `dotnet build` (0 errors, 0 warnings).
* **TypeScript**: `npx tsc --noEmit` (0 errors).
* **Frontend Build**: `npm run build` (0 errors, clean production bundle).
* **Linter**: `npm run lint` (0 warnings, 0 errors).

### 7. MULTI-VIEWPORT INTERACTIVE BROWSER VERIFICATION
* **Desktop (1440 × 900)**: Rendered layout, interactions, forms, modals.
* **Tablet (800 × 1024)**: Responsive sidebar and grid collapse.
* **Mobile (390 × 844)**: Off-canvas navigation drawer, touch targets, field form usability.
* **Console Health**: **0 uncaught browser console errors**.
* **Network Inspection**: HTTP 200/201/204 status codes, valid JSON payloads.
* **Branding Consistency**: Official `<MagnavoltLogo />` rendered with zero generic fallbacks.

### 8. REGRESSION VERIFICATION RESULTS
* Public website (`/`, `/parts`, `/services`, `/request-service`).
* Admin ERP existing modules (`/admin/*`).
* Real-time notifications (SignalR & Web Push).
* QuestPDF document generation for Quotations and Invoices.

### 9. KNOWN LIMITATIONS & PENDING DECISIONS
* Any non-blocking limitations or pending business approvals.

### 10. ROLLBACK INSTRUCTIONS
* Step-by-step instructions to revert code and database if required.

### 11. MANDATORY STOP CONDITION
* Confirmation that execution is stopped awaiting user review before subsequent phase initiation.
```

---

## 3. MASTER QUALITY GATES SUMMARY TABLE

| Gate Identifier | Check Type | Minimum Pass Requirement |
| :--- | :--- | :--- |
| **GATE-01** | Backend Compilation | `dotnet build` passes with 0 warnings and 0 errors. |
| **GATE-02** | Static Type Check | `npx tsc --noEmit` passes with 0 TypeScript errors. |
| **GATE-03** | Frontend Build | `npm run build` generates clean production assets with 0 errors. |
| **GATE-04** | Code Linting | `npm run lint` passes with 0 warnings or errors. |
| **GATE-05** | Browser Console | 0 uncaught exceptions or error logs during browser navigation. |
| **GATE-06** | Financial Parity | All monetary figures match server-side deterministic rounding. |
| **GATE-07** | Security Policy | Protected APIs reject unauthorized or wrong-role requests with 401/403. |
| **GATE-08** | Visual QA | Compliant with MAGNAVOLT design tokens and responsive breakpoints. |

---
*End of Verification Standards.*
