# MAGNAVOLT PLATFORM — STRICT IMPLEMENTATION RULES FOR AGENTS
## Permanent Code of Conduct, Development Governance & Integrity Rules

**Document Version:** 1.0.0  
**Target:** Antigravity AI Engineering Agents & Human Developers  
**Authority:** Mandatory & Non-Negotiable Across All Development Cycles  
**Permanent Location:** `docs/implementation/IMPLEMENTATION_RULES.md`

---

## 1. CORE FINANCIAL & CALCULATION INTEGRITY

1. **Zero Hardcoded Financial Figures**: Never hardcode monetary totals, tax rates, revenue figures, balances, or discounts in frontend or backend code for presentation. All metrics must originate dynamically from database records and authoritative backend services.
2. **Authoritative Calculation Sequence**: All commercial totals (Subtotal, Discount, Taxable Subtotal, VAT Amount, Grand Total, Amount Paid, Balance Due) must be computed on the server side using 2-decimal deterministic rounding (`Math.Round(amount, 2, MidpointRounding.AwayFromZero)`). Never trust client-supplied calculated totals.
3. **Quotation Revenue Isolation**: A quotation is strictly a pre-bill and commercial proposal. Quotations **MUST NEVER** be aggregated into invoiced revenue, cash received, or outstanding accounts receivable figures.
4. **Separation of Invoiced Revenue vs Cash Received**:
   - `Invoiced Revenue` = Authoritative billed value of finalized invoices (`Issued`, `PartiallyPaid`, `Paid`, `Overdue`).
   - `Cash Received` = Physical cash, card, bank transfer, or cheque money actually settled via valid `InvoicePayment` or `SparePartsOrderPayment` records.
5. **Credit Sale Accounting Strictness**:
   - `Credit Sale` indicates commercial credit terms (deferred payment). It is **NOT** a credit-card payment or gateway transaction.
   - Creating a Credit Sale invoice must **NEVER** automatically generate an `InvoicePayment` record.
   - Credit Sales must appear as `Invoiced Revenue` and `Outstanding Balance Due`, with `Cash Received = 0.00` until actual settlement payments are recorded.
6. **Payment Proof Mandate**: Only legitimate, database-persisted `InvoicePayment` rows increase `AmountPaid`. An invoice cannot be marked `Paid` without payment records totaling or exceeding the grand total.
7. **Mathematical Balance Parity**: `BalanceDue` must strictly equal `Math.Max(0.00, GrandTotal - Σ(Payments))`. Negative balances or overpayments must be rejected server-side.
8. **Configurable UAE VAT Engine**: UAE VAT is standard 5.00% by default, configurable in `Company.DefaultVatRate`. VAT must be applied strictly to `Taxable Subtotal` (`Subtotal - Discount`), never to the pre-discount amount.

---

## 2. SECURITY, AUTHENTICATION & ACCESS CONTROL

9. **Backend Server-Side Authority**: Frontend hiding or disabling of sidebar links, buttons, or navigation tabs is **NOT** security. Every protected API endpoint must enforce role policies (`RequireAdmin`, `RequireTechnicianOrAdmin`) and tenancy boundaries on the server.
10. **Role Privilege Boundaries**: Field technicians must never receive administrator privileges. Technicians are strictly forbidden from accessing executive financial dashboards, company settings, staff rosters, master spare-parts stock edits, user provisioning, or audit log management.
11. **Object-Level Tenancy (IDOR / BOLA Prevention)**: In addition to role checks, backend services must verify that a technician is explicitly assigned to the target operational record (`ServiceRequest.AssignedStaffMember.UserId == currentUserId`). Cross-technician unauthorized access must return HTTP 403 Forbidden.
12. **Invoice Immutability Barrier**: Once an invoice transitions from `Draft` to `Issued` (finalized), line items, spare parts, quantities, prices, discounts, and VAT rates are permanently locked. Modifying finalized invoices must be rejected with HTTP 400 `Invoice.AlreadyFinalized`.
13. **Zero Secrets in Source Code**: Never hardcode JWT secrets, database connection strings, or SMTP credentials in C#, TypeScript, or Git-tracked files. Secrets must be loaded strictly from environment configuration.
14. **Zero-Leak Audit Logging**: Never log passwords, OTP values, JWT tokens, or credit card information into audit logs, database tables, or console streams.

---

## 3. DOMAIN ARCHITECTURE & CODE INTEGRITY

15. **Preservation of Verified Baseline**: Never casually rewrite, delete, or refactor existing working modules (Public Website, Service Request intake, Spare Parts Orders, SignalR Hubs, Web Push, QuestPDF engine) unless explicitly instructed by the authorized phase.
16. **Extension Over Duplication**: Maximize the reuse of existing entities (`ServiceRequest`, `Invoice`, `InvoiceItem`, `InvoicePayment`, `EquipmentServiceHistory`, `Part`). Do not create duplicate entities (e.g. `QuickFixInvoice`, `QuickFixPayment`) when domain extension (`ServiceRequestType`, `InvoiceType`) solves the requirement cleanly.
17. **No Unapproved Third-Party Dependencies**: Do not install external payment gateways (Stripe, Razorpay, PayPal), unnecessary SDKs, or heavy microservice frameworks. Keep the architecture lean, monolithic, and robust.
18. **Atomic Relational Schema Migrations**: Every database change must be delivered as a clean, reversible, non-breaking EF Core migration with safe default values for existing records.
19. **Scope Isolation**: During the implementation of any given phase, do not touch or modify unrelated files, pages, or controllers.

---

## 4. AGENT OPERATIONAL WORKFLOW & PHASE GOVERNANCE

20. **Phase Execution Protocol**: Every implementation phase must follow this sequence without exception:
    - **Step A: Preflight Inspection**: Verify active codebase state and read phase requirements.
    - **Step B: Implementation**: Apply targeted code changes strictly within approved phase scope.
    - **Step C: Technical Quality Gates**:
      - `npx tsc --noEmit` (0 TypeScript errors required)
      - `npm run build` (0 build errors required)
      - `dotnet build` (0 C# build errors or warnings required)
      - `npm run lint` (0 lint warnings/errors required)
    - **Step D: Multi-Viewport Browser Verification**: Test UI across Desktop (1440px), Tablet (800px), and Mobile (390px) with zero console errors.
    - **Step E: Verification Report**: Update `docs/implementation/CHANGELOG.md` and `docs/implementation/verification/`.
    - **Step F: MANDATORY STOP CONDITION**: Stop execution and request user review before proceeding.
21. **No Automatic Phase Cascading**: Never begin a subsequent phase automatically. Always stop, report completion, and wait for explicit user authorization.
22. **Conflict Resolution**: If a user request or code discovery conflicts with `MASTER_IMPLEMENTATION_SPEC.md`, **STOP** immediately and report the discrepancy. Do not make unauthorized assumptions.
23. **Zero Hallucination Verification**: Never claim a feature is working or complete unless it has been verified via static compilation and real interactive browser inspection.

---
*End of Implementation Rules.*
