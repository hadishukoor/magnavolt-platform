# MAGNAVOLT — Comprehensive Documentation Forensic Audit Report

**Audit Type:** Forensic Read-Only Documentation Discovery & Analysis  
**Date of Audit:** August 25, 2026  
**Audited Target:** All repository documentation, SRS specifications, architecture designs, implementation plans, verification reports, test registries, and seeding contracts.  
**Operating Mode:** Strictly Read-Only (0 application code files modified, 0 database records altered, 0 migrations created).

---

## Executive Summary

This forensic audit evaluates all existing MAGNAVOLT platform documentation to establish the foundation for a new, canonical system specification. Over successive development milestones, the system evolved from a single-admin Lean Phase 1 prototype into an enterprise field service ERP featuring dedicated Technician Portals, Quick Fix rapid invoicing, dynamic UAE 5% VAT calculations, multi-payment reconciliation, quotation revision lineage, and standalone commercial proposals (`CQ-YYYY-XXXX`).

Because requirements evolved rapidly during implementation, the documentation currently exhibits:
1. **Multiple Historical Layers**: Initial Lean SRS documents (`docs/srs/`) describe a simplified single-role architecture without technicians, VAT, or partial payments.
2. **Intermediate Specifications**: Preflight audits (`docs/ARCHITECTURE_AUDIT_TECHNICIAN_PORTAL_COMMERCIAL_WORKFLOW.md`) and early master specs (`docs/implementation/MASTER_IMPLEMENTATION_SPEC.md`) specify features that were later updated or purged (e.g., hardcoded `"Net 30 Days"` defaults and 90-day warranty boilerplate).
3. **Current Operational Contracts**: Recent contract files (`docs/WORKFLOW_CONTRACT.md`), test registries (`docs/REGRESSION_TEST_REGISTRY.md`), and canonical test seeders (`clean_and_seed_service_workflow_data.py`, `verify_e2e_regression_suite.js`, `verify_pdf_content_parity.py`) represent the active business invariants.

This report catalogs every documentation asset, evaluates currency, details all contradictions across core business areas, and highlights **UNRESOLVED REQUIREMENTS** that require business clarification.

---

## 1. Complete Documentation Inventory

The following table catalogs all 56 documentation artifacts discovered across the repository:

| File Path | Document Name | Purpose | Main Requirements / Rules Defined | Currency Status | Superseded By / Superseding Context | Key Contradictions / Notes |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| `/.agents/AGENTS.md` | AGENTS Rulebook | Permanent AI & developer quality governance | Mandatory interactive browser verification (Phase 3K+), 0 console errors, multi-viewport tests, commit rules. | **CURRENT** | Active governance | None. Enforces strict testing standards. |
| `/README.md` | Repository Readme | System overview and execution guide | System modules, tech stack (.NET 10 + React 18), quick start, and directory mapping. | **CURRENT** | High-level overview | States database as MySQL (production) while dev uses MySQL/SQLite. |
| `/PROJECT_CONTEXT.md` | Core Project Context | Technical architecture & state machine | 7-state SR enum, quotation revision parent-child copy, inventory delta calculations, zoom-to-fit A4 preview. | **CURRENT** | Active architectural reference | Mentions `paymentTerms` e.g. "Net 30 Days" as example, but actual code allows blank terms. |
| `/PROJECT_STATUS.md` | Master Project Status | Pre-client security & quality milestone | Pre-client audit certification, 22 test suites passing, clean 9-scenario demo dataset, zero git secret leaks. | **PARTIALLY OUTDATED** | Superseded by 12-scenario canonical dataset in Phase 9/10 audit | References 9-scenario dataset instead of the expanded 12-scenario matrix. |
| `/AI_HANDOVER_NEXT_SESSION.md` | AI Handover Report | Session checkpoint & stability report | Commercial calculation integrity, cross-portal action parity, stock delta safety, 100% green build status. | **CURRENT** | Active session handover | None. |
| `/docs/README.md` | Docs Index | Documentation hub overview | High-level index of documentation directories. | **PARTIALLY OUTDATED** | Lacks index entries for newer workflow contracts | Missing links to `WORKFLOW_CONTRACT.md` and commercial quotation docs. |
| `/docs/Business_Workflow.md` | Business Workflow & Financial Architecture | Definitive commercial lifecycle & RBAC matrix | Normal SR vs Quick Fix workflows, lump-sum labor model, invoice generation, partial payments, dashboard reconciliation. | **PARTIALLY OUTDATED** | Superseded by `WORKFLOW_CONTRACT.md` and Phase 3K+ implementations | Line 134 states Technicians are denied invoice creation, whereas `CompleteAndInvoiceModal` allows it. |
| `/docs/WORKFLOW_CONTRACT.md` | Critical Workflow Contract | Authoritative workflow rules & invariants | Admin vs Tech SR creation, terminal state immutability, inventory atomic deduction, 4-tier back navigation, Diagnostic Purple rule. | **CURRENT** | Primary operational source of truth | Aligned with latest system state transitions (`WF-01` to `WF-12`). |
| `/docs/ARCHITECTURE_AUDIT_TECHNICIAN_PORTAL_COMMERCIAL_WORKFLOW.md` | Preflight Architecture & Security Audit | Pre-implementation audit of v2.5 codebase | Preflight gap analysis, proposed RBAC policies, missing VAT columns, missing nullable `QuotationId`. | **HISTORICAL / OUTDATED** | Superseded by Phase 1–8 implementations | Documents pre-implementation gaps (e.g. "No VAT columns") that were resolved in Phase 2. |
| `/docs/PROJECT_UNDERSTANDING_REPORT.md` | Comprehensive Project Understanding | Full system discovery & codebase audit | Multi-tier topology, complete module audit, technology stack analysis, and endpoint mapping. | **CURRENT** | Comprehensive discovery reference | Accurately describes active architecture. |
| `/docs/ERP_Workflow_Requirement_Traceability.md` | ERP Traceability Matrix | Maps requirements to API & DB implementation | Traceability for intake, diagnosis, quotation, invoicing, payments, completion, V1 WhatsApp manual dispatch, Dubai timezone. | **CURRENT** | Operational traceability | None. |
| `/docs/Public_Website_Requirement_Traceability.md` | Public Traceability | Maps public website features to implementation | Public catalog, WhatsApp parts orders, request service form, public tracker (`/track`). | **CURRENT** | Public website specification | None. |
| `/docs/FRONTEND_ARCHITECTURE.md` | Frontend Architecture Spec | React/Vite SPA structure & state design | Component hierarchy, Zustand stores, React Query caching, Tailwind token styling, per-tab session isolation. | **CURRENT** | Frontend technical standard | References React 18 baseline (clean SPA). |
| `/docs/FRONTEND_ROADMAP.md` | Frontend Roadmap & Milestones | Historical log of frontend milestones | Detailed record of Phases 3A through 3K completion. | **HISTORICAL** | Historical milestone record | Preserved as delivery audit evidence. |
| `/docs/FEATURE_CHANGE_CHECKLIST.md` | Feature Change Checklist | 16-point safety checklist before modifying code | Domain boundaries, DTO completeness, IDOR tenancy, inventory idempotency, back navigation, regression gates. | **CURRENT** | Mandatory pre-change checklist | High-value governance document. |
| `/docs/API_REFERENCE.md` | REST API Reference | Backend API endpoint specification | Endpoint schemas, request/response DTOs, query parameters, authorization policies. | **PARTIALLY OUTDATED** | `QuotationsController.cs` and `InvoicesController.cs` | Line 113 states `POST /api/quotations` is Admin-only; actual policy is `RequireTechnicianOrAdmin`. |
| `/docs/REGRESSION_TEST_REGISTRY.md` | Regression Test Registry | Catalog of real bugs (`REG-001` to `REG-007`) | Document status mismatch, back-navigation loss, QuickFix DTO gaps, tech assignment forgery, terminal state mutations. | **CURRENT** | Living regression record | Documents verified fixes and automated test links. |
| `/docs/CLIENT_DEMO_DATASET_GUIDE.md` | Demo Dataset Guide | Guide for client demonstration scenarios | 9-scenario demonstration matrix, mathematical reconciliation, demo credentials. | **PARTIALLY OUTDATED** | Superseded by `clean_and_seed_service_workflow_data.py` (12 scenarios) | Does not include Scenario 10 (Unpaid Terms), Scenario 11 (Admin Override Invoice), or Scenario 12 (Commercial CQ). |
| `/docs/DESIGN_REFERENCE_INDEX.md` | Design Reference Index | Mapping of Figma PDFs to React views | Desktop and mobile design references, brand tokens, design review header mandate. | **CURRENT** | Visual design source of truth | Direct links to approved Figma PDF assets. |
| `/docs/srs/01_Project_Overview.md` | SRS 01: Project Overview | Initial project scope & objectives | Lean Phase 1 scope: Single Admin login, paperless service request digitization, WhatsApp e-commerce. | **HISTORICAL / OUTDATED** | Superseded by `MASTER_IMPLEMENTATION_SPEC.md` | Explicitly places RBAC and multi-user roles out of scope for Phase 1. |
| `/docs/srs/02_Business_Requirements.md` | SRS 02: Business Requirements | Foundational business rules (`BR-001`–`BR-015`) | 6-state SR workflow, quotation generation, locked invoices with Net 30 Days, semi-automated WhatsApp dispatch. | **PARTIALLY OUTDATED** | Superseded by recent audits | Enforces fixed `"Net 30 Days"` terms (`BR-012`) and lacks VAT specification. |
| `/docs/srs/03_System_Domain_Model.md` | SRS 03: Domain Model | Entity catalog & boundary cardinalities | `Company`, `Customer`, `User`, `Equipment`, `ServiceRequest`, `Quotation`, `Invoice`, `Part`, `StaffMember`, `AuditLog`. | **PARTIALLY OUTDATED** | Superseded by Phase 2 schema migrations | Omits `InvoicePayment`, `StockMovement`, `RefreshToken`, and nullable `QuotationId`. |
| `/docs/srs/04_Use_Case_Model.md` | SRS 04: Use Cases | Use cases (`UC-001` to `UC-011`) | Public intake, parts ordering, admin ticket triage, quote compilation, invoice issuance. | **PARTIALLY OUTDATED** | Superseded by Technician use cases | Lacks Technician portal use cases (field diagnosis, quick fix, field payment collection). |
| `/docs/srs/05_Functional_Requirements.md` | SRS 05: Functional Requirements | System functional requirements (`FR-001`–`FR-025`) | Dual line-item quotes, Net 30 locked invoices, public tracker (`FR-024`), staff dispatch. | **PARTIALLY OUTDATED** | Superseded by dynamic commercial engine | Defines fixed Net 30 invoice generation (`FR-019`) and lacks VAT / Quick Fix rules. |
| `/docs/srs/06_System_State_Machine.md` | SRS 06: State Machine | State machines (`SM-001`, `SM-002`, `SM-003`) | SR (6 states), Quotation (4 states), Invoice (3 states). | **OUTDATED** | Superseded by `PROJECT_CONTEXT.md` and `WORKFLOW_CONTRACT.md` | Missing `QuotationStatus.Revised (5)`, `QuotationStatus.Invoiced (6)`, `InvoiceStatus.Draft (0)`, `InvoiceStatus.PartiallyPaid (2)`, `InvoiceStatus.Cancelled (5)`. |
| `/docs/srs/07_Data_Dictionary.md` | SRS 07: Data Dictionary | Physical database attribute definitions | 13 physical tables, column types, defaults, and constraints. | **OUTDATED** | Superseded by active EF Core migrations | Missing VAT columns, `discount_amount`, `part_id` on invoice items, `charge_amount_aed` on labor items, and `invoice_payments` table. |
| `/docs/srs/08_Database_Requirements.md` | SRS 08: Database Requirements | Initial SQL DDL creation scripts | MySQL DDL for initial 13 tables. | **OUTDATED** | Superseded by EF Core Code-First migrations | DDL schema does not reflect current database schema. |
| `/docs/srs/09_API_Specification.md` | SRS 09: API Specification | Initial REST API specification | Endpoint list and JSON envelope standards (`status: success`, `data: {}`). | **PARTIALLY OUTDATED** | Superseded by `docs/API_REFERENCE.md` | Lacks `/api/quickfix`, `/api/invoices/{id}/payments`, `/api/quotations/commercial`, and `/api/auth/refresh`. |
| `/docs/srs/10_Website_Requirements.md` | SRS 10: Website Requirements | Public corporate website specifications | 6 public pages, contact form, services gallery, spare parts catalog, responsive design. | **CURRENT** | Matches live implementation | Accurately describes public website features. |
| `/docs/srs/11_Admin_Dashboard_Requirements.md` | SRS 11: Admin Dashboard | Administrative UI layout requirements | Admin navigation views, summary cards, filter bars, table layouts. | **CURRENT** | Matches live implementation | Layout matches implemented Admin portal. |
| `/docs/srs/12_Development_Architecture.md` | SRS 12: Architecture | Initial technical architecture baseline | ASP.NET Core Web API + React Vite + MySQL. | **CURRENT** | High-level technical architecture | Matches core technology stack. |
| `/docs/srs/15_Requirements_Traceability_Matrix.md` | SRS 15: Traceability Matrix | Bi-directional traceability for Phase 1 | Maps BR, UC, FR, API, and DB elements for Lean Phase 1. | **HISTORICAL** | Historical Lean Phase 1 baseline | Documents original Phase 1 closure. |
| `/docs/srs/16_Project_Roadmap.md` | SRS 16: Project Roadmap | Original multi-phase development roadmap | Phase 1 (Lean Core), Phase 2 (CMS, Automation, RBAC). | **HISTORICAL** | Historical project plan | Many Phase 2 items (RBAC, Quick Fix) were accelerated into Phase 1-8 implementations. |
| `/docs/implementation/MASTER_IMPLEMENTATION_SPEC.md` | Master Implementation Spec | Architectural specification for ERP expansion | System architecture, RBAC, commercial calculations, Quick Fix, VAT, payment methods. | **PARTIALLY OUTDATED** | Superseded by recent boilerplate removal audit | Lines 98–104 state `ServiceRequestStatus.Approved = 4`, and line 119 defines default `"Net 30 Days"` and `"90 Days Commercial Warranty"` boilerplate. |
| `/docs/implementation/IMPLEMENTATION_RULES.md` | Agent Implementation Rules | Mandatory agent development code of conduct | Zero hardcoded numbers, server authority, quotation revenue isolation, credit sale rules, quality gate stops. | **CURRENT** | Core engineering governance | Absolute rules for code and financial safety. |
| `/docs/implementation/CURRENT_STATE.md` | Baseline Current State | Snapshot of architecture as of Aug 15, 2026 | Document classification, resolved preflight gaps, operational module status. | **PARTIALLY OUTDATED** | Updated across Phases 3 to 10 | Captures baseline commit `c45a526` before recent audit and commercial quotation engine. |
| `/docs/implementation/PHASE_PLAN.md` | Implementation Phase Plan | 8-phase implementation plan for ERP upgrade | Breakdown of Phases 1 through 8. | **HISTORICAL** | Completed implementation plan | All 8 phases completed and verified. |
| `/docs/implementation/CHANGELOG.md` | Implementation Changelog | Chronological record of code changes | Log of changes from Phase 1 through Phase 8. | **HISTORICAL** | Historical changelog | Preserved as audit log of engineering steps. |
| `/docs/implementation/verification/README.md` | Verification Governance | Standards for phase verification reports | Required structure, quality gates (GATE-01 to GATE-08), stop condition policy. | **CURRENT** | Active verification standard | Defines standard verification format. |
| `/docs/implementation/verification/PHASE_1_VERIFICATION.md` to `PHASE_8_VERIFICATION.md` | Phase 1–8 Verification Reports | Formal verification sign-offs for Phases 1–8 | File diffs, schema checks, API security, calculation tests, browser QA. | **HISTORICAL** | Historical verification evidence | Preserved verification proof. |
| `/docs/implementation/verification/LOGIN_AND_PORTAL_VERIFICATION.md` | Auth & Portal Verification | Verification of multi-tab login isolation | Per-tab session storage, role redirection, logout cleanup. | **CURRENT** | Authentication verification proof | Verified multi-tab session behavior. |
| `/docs/implementation/verification/MULTI_SESSION_AUTH_VERIFICATION.md` | Multi-Session Auth Verification | Verification of token refresh & concurrent sessions | Persistent refresh tokens, token rotation, multi-device login. | **CURRENT** | Security verification proof | Verified persistent auth. |
| `/docs/implementation/verification/STAFF_DIRECTORY_AUTH_AUDIT.md` | Staff Directory Security Audit | Security audit of staff and user linkage | Reciprocal foreign keys (`users.staff_member_id`, `staff_members.user_id`). | **CURRENT** | Security audit proof | Verified staff account bindings. |
| `/docs/implementation/verification/TECHNICIAN_AVAILABILITY_WORKLOAD_VERIFICATION.md` | Tech Availability Verification | Verification of technician job feeds & workload | Multi-job technician capacity, active ticket feeds, status filters. | **CURRENT** | Operational verification proof | Verified technician workload management. |
| `/docs/testing/MANUAL_TESTING_WORKFLOW.md` | Manual Testing Workflow | Step-by-step manual test guide | Manual test instructions for public forms, admin triage, technician jobs, and invoices. | **CURRENT** | Manual QA guide | Clear end-to-end human testing steps. |
| `/docs/branding/brand_guidelines.md` | Brand Guidelines | Corporate visual identity & messaging | Visual voice, corporate positioning, tone of voice. | **CURRENT** | Branding standard | Aligned with MAGNAVOLT corporate identity. |
| `/docs/branding/color_palette.md` | Color Palette Tokens | Color tokens and hex codes | Navy `#1D293B`, Gold `#E09C47`, Dark Slate `#334155`, Light Slate `#F8FAFC`. | **CURRENT** | Design system token standard | Matches Tailwind CSS configuration. |
| `/docs/branding/typography.md` | Typography Specifications | Font families and hierarchy | `Inter`, `Manrope`, and `Roboto` hierarchy rules. | **CURRENT** | Design system font standard | Matches frontend font imports. |
| `/docs/ui/ui_guidelines.md` | UI Design Guidelines | Component patterns, spacing, accessibility | Form layouts, card styling, table pagination, status pills. | **CURRENT** | Design system UI standard | Matches Radix / Tailwind component styles. |
| `/docs/ui/MAGNAVOLT_IMAGE_REQUIREMENTS.md` | Image Asset Requirements | Image asset specifications | Aspect ratios, resolutions, WebP formats for public services and equipment. | **CURRENT** | Asset specification | Guidelines for public website media. |
| `/frontend/README.md` | Frontend Readme | Frontend developer setup & scripts | Package scripts (`dev`, `build`, `lint`), directory overview. | **CURRENT** | Frontend developer guide | Instructions for running and building frontend. |
| `/business-profile/README.md` | Business Profile Readme | Guide to corporate profile assets | Official company profile documents. | **CURRENT** | Corporate asset guide | Reference for official company materials. |
| `/company-profile/README.md` | Company Profile Readme | Guide to company profile assets | Official company profile collateral. | **CURRENT** | Corporate asset guide | Reference for company profile collateral. |
| `/letterhead/README.md` | Letterhead Readme | Guide to letterhead assets | Official vector letterhead and logo assets. | **CURRENT** | Design asset guide | Reference for official corporate letterheads. |
| `backend/tools/clean_and_seed_service_workflow_data.py` | Canonical 12-Scenario Seeder | Deterministic test dataset seeder | Seeds Scenarios 1–12 (`SR-2026-0001` to `SR-2026-0011`, plus `CQ-2026-0017`), verifies all relational constraints. | **CURRENT** | Primary data seeder & operational contract | Code-level definition of the canonical 12 scenarios. |
| `frontend/scripts/verify_e2e_regression_suite.js` | Transition & E2E Test Suite | Automated end-to-end regression suite | Asserts Journeys 1–4, IDOR isolation, and formal Transition Matrix `WF-01` through `WF-12`. | **CURRENT** | Primary behavioral verification contract | Defines formal state machine transitions. |

---

## 2. Current vs Outdated Documents Classification

### A. Authoritative & Current Documents (Source of Truth)
These documents accurately describe active business rules, data schemas, or governance policies:
1. `/.agents/AGENTS.md` (Mandatory quality gates and browser verification rules)
2. `/docs/WORKFLOW_CONTRACT.md` (Operational state transitions, IDOR security, navigation hierarchy)
3. `/docs/FEATURE_CHANGE_CHECKLIST.md` (Mandatory evaluation checklist for changes)
4. `/docs/REGRESSION_TEST_REGISTRY.md` (Catalog of resolved regressions `REG-001` to `REG-007`)
5. `/docs/DESIGN_REFERENCE_INDEX.md` (Visual design mapping to approved Figma PDFs)
6. `/docs/implementation/IMPLEMENTATION_RULES.md` (Core financial and calculation integrity rules)
7. `/docs/PROJECT_UNDERSTANDING_REPORT.md` (Full system discovery and architecture mapping)
8. `/docs/ERP_Workflow_Requirement_Traceability.md` (Traceability of implemented workflows)
9. `/docs/Public_Website_Requirement_Traceability.md` (Public portal traceability)
10. `/docs/FRONTEND_ARCHITECTURE.md` (Frontend SPA architecture and token standards)
11. `backend/tools/clean_and_seed_service_workflow_data.py` (Canonical 12-scenario operational dataset)
12. `frontend/scripts/verify_e2e_regression_suite.js` (Formal Transition Matrix `WF-01` to `WF-12`)
13. `frontend/scripts/verify_pdf_content_parity.py` (QuestPDF binary parity assertions)

### B. Partially Outdated Documents (Contain Stale Sections)
These documents contain mostly valid context but include specific outdated sections:
1. `/docs/Business_Workflow.md`:
   - *Stale Section:* Line 134 claims technicians cannot generate invoices from quotations.
   - *Current Reality:* Technicians can generate invoices upon job completion via `CompleteAndInvoiceModal`.
2. `/docs/API_REFERENCE.md`:
   - *Stale Section:* Line 113 claims `POST /api/quotations` is Admin-only.
   - *Current Reality:* Policy is `RequireTechnicianOrAdmin` (assigned technicians can create service quotations).
   - *Stale Section:* JSON examples contain hardcoded `"paymentTerms": "Net 30 Days"` and `"warrantyDuration": 90`.
3. `/docs/implementation/MASTER_IMPLEMENTATION_SPEC.md`:
   - *Stale Section:* Lines 98–104 list `ServiceRequestStatus.Approved = 4` and `InProgress = 5`.
   - *Current Reality:* Enum is `InProgress = 4`, `OnHold = 5`, and has no `Approved` status.
   - *Stale Section:* Line 119 specifies default `"Net 30 Days"` and `"90 Days Commercial Warranty"`.
4. `/docs/CLIENT_DEMO_DATASET_GUIDE.md`:
   - *Stale Section:* Documents a 9-scenario dataset.
   - *Current Reality:* Expanded to 12 canonical scenarios including revisions, overrides, unpaid terms, and commercial proposals.
5. `/PROJECT_STATUS.md`:
   - *Stale Section:* References the 9-scenario pre-client demo dataset.

### C. Wholly Outdated / Historical Documents
These documents reflect superseded baseline prototypes or historical phase delivery records:
1. `/docs/srs/01_Project_Overview.md` to `16_Project_Roadmap.md` (Original Lean Phase 1 SRS):
   - Places multi-user RBAC out of scope (single Admin credential).
   - Specifies hardcoded `"Net 30 Days"` invoice generation without VAT.
   - Missing Quick Fix, Quotation Revisions (`Revised = 5`), Partial Payments, and Credit Sales.
2. `/docs/ARCHITECTURE_AUDIT_TECHNICIAN_PORTAL_COMMERCIAL_WORKFLOW.md` (Preflight audit from Aug 15, 2026):
   - Reports pre-implementation deficiencies (e.g. "No VAT columns", "No Technician Portal") that were implemented in Phases 1–8.
3. `/docs/implementation/PHASE_PLAN.md` & `CHANGELOG.md` (Historical phase logs).
4. `/docs/implementation/verification/PHASE_1_VERIFICATION.md` through `PHASE_8_VERIFICATION.md` (Historical milestone proof).

---

## 3. Contradictions Found Across Existing Documentation

### Contradiction 1: Invoice Generation Permissions for Technicians
- **Document A (`docs/Business_Workflow.md` Line 134 & `docs/API_REFERENCE.md`):**
  States: *"Generate Invoice from Quotation: Admin: Allowed, Technician: Denied (Admin Only)."*
- **Document B (`docs/WORKFLOW_CONTRACT.md`, `CompleteAndInvoiceModal.tsx`, `TechnicianJobDetail.tsx`):**
  States: *"Technicians can click `[ GENERATE FINAL INVOICE & COMPLETE JOB ]` on their assigned active jobs to issue the final tax invoice and record field payment settlement."*
- **Impact:** Ambiguity over whether technicians are permitted to issue final invoices independently or must wait for Admin approval.

### Contradiction 2: Service Request State Enum Values & "Approved" Status
- **Document A (`docs/implementation/MASTER_IMPLEMENTATION_SPEC.md` Lines 98–104):**
  Lists: `PendingReview = 1`, `InspectionRequired = 2`, `Quoted = 3`, `Approved = 4`, `InProgress = 5`, `Completed = 6`, `Cancelled = 7`.
- **Document B (`PROJECT_CONTEXT.md`, `ServiceRequestStatus.cs`, `clean_and_seed_service_workflow_data.py`):**
  Lists: `PendingReview = 1`, `InspectionRequired = 2`, `Quoted = 3`, `InProgress = 4`, `OnHold = 5`, `Completed = 6`, `Cancelled = 7`.
- **Impact:** `MASTER_IMPLEMENTATION_SPEC.md` invented an `Approved = 4` status on Service Requests, whereas in actual code, `Approved` exists exclusively on `QuotationStatus` (`QuotationStatus.Approved = 3`), which auto-transitions the parent Service Request to `InProgress (4)`.

### Contradiction 3: Mandatory Customer Approval Gating Before Invoicing
- **Document A (`docs/srs/06_System_State_Machine.md` & `docs/implementation/MASTER_IMPLEMENTATION_SPEC.md` Line 106):**
  States: *"Requires approved quotation (`quotation.Status == QuotationStatus.Approved`) before invoice can be generated."*
- **Document B (`docs/Business_Workflow.md` Line 77):**
  States: *"Direct Quotation $\rightarrow$ Invoice Conversion (No Approval Gating): There is NO mandatory approval gate blocking invoice generation."*
- **Impact:** Contradicts whether an Admin or Technician can invoice a quotation that is in `Draft` or `Sent` status without a formal customer approval click.

### Contradiction 4: Hardcoded Payment Terms & Warranty Boilerplate vs Explicit Entry
- **Document A (`docs/srs/02_Business_Requirements.md` BR-012, `docs/srs/07_Data_Dictionary.md`, `docs/implementation/MASTER_IMPLEMENTATION_SPEC.md` Line 119):**
  States: *"Locked PDF invoice generated from approved quote with payment terms defaulting to `Net 30 Days` and `90 Days Commercial Warranty`."*
- **Document B (`docs/WORKFLOW_CONTRACT.md`, `CompleteAndInvoiceModal.tsx`, `verify_pdf_content_parity.py`):**
  States: *"Zero default payment terms; terms field starts strictly blank. Zero default warranty duration or text; warranty toggle starts unchecked. No warranty or terms section rendered on PDF when absent."*
- **Impact:** Major regression risk if older documentation is referenced to re-introduce automatic `"Net 30 Days"` or 90-day warranty boilerplate.

### Contradiction 5: Quotation Types (Service Quotes vs Standalone Commercial Proposals)
- **Document A (`docs/srs/03_System_Domain_Model.md`, `docs/API_REFERENCE.md`):**
  States: *`service_request_id` is non-nullable; quotations exist strictly as children of service request job tickets (`QT-YYYY-XXXX`).*
- **Document B (`CommercialQuotationEditor.tsx`, `CreateCommercialQuotationDto.cs`, `QuotationType.cs`):**
  States: *Supports `QuotationType.Commercial` (`CQ-YYYY-XXXX`) where `service_request_id = NULL`, customer is selected directly from B2B accounts, VAT is 0% (exempt/export) or 5%, and no technician or equipment ticket is linked.*
- **Impact:** System architecture supports standalone commercial proposals, but core SRS documents do not acknowledge their existence.

### Contradiction 6: Demonstration Dataset Scope (9 Scenarios vs 12 Scenarios)
- **Document A (`docs/CLIENT_DEMO_DATASET_GUIDE.md`, `PROJECT_STATUS.md`):**
  Documents 9 test scenarios (`SR-2026-0001` to `SR-2026-0009`).
- **Document B (`clean_and_seed_service_workflow_data.py`, `verify_workflow_lifecycle_suite.js`):**
  Documents and seeds 12 distinct canonical scenarios (`SR-2026-0001` to `SR-2026-0011`, plus `CQ-2026-0017`).
- **Impact:** Outdated documentation omits coverage for quotation revisions (`SR-2026-0005`), unassigned Admin Overrides (`SR-2026-0007`), unpaid credit terms (`SR-2026-0010`), and commercial proposals (`CQ-2026-0017`).

---

## 4. Deep Forensic Analysis of Core Business Areas

### A. Service Request Workflow
The documented lifecycle spans customer intake through financial settlement:

```
[1. Intake / PendingReview (1)]
       │
       ▼ (Admin assigns staff OR Technician self-creates)
[2. Assigned / InspectionRequired (2)]
       │
       ▼ (Technician clicks 'Start Work')
[3. Active Field Work / InProgress (4)]
       │
       ▼ (Technician records on-site diagnosis & parts)
[4. Diagnosed & Scope Defined]
       │
       ├───────────────────────────────────────────┐
       ▼ (Standard Commercial Proposal)            ▼ (Emergency Repair)
[5. Service Quotation: Quoted (3)]         [Quick Fix Direct Invoice]
       │                                           │ (INV-YYYY-XXXX)
       ├─► (Revise Quote: QT-YYYY-XXXX-R1)         │
       │                                           │
       ▼ (Customer Acceptance)                     │
[6. Quotation: Approved (3)]                       │
       │                                           │
       ▼ (Technician / Admin Completes Job)        │
[7. Final Tax Invoice: Issued / Paid] ◄────────────┘
       │ (INV-YYYY-XXXX)
       ▼ (ClosedAt timestamp stamped)
[8. Service Request: Completed (6)]
       │
       ▼ (Cash / Card / Bank / Cheque / Credit Sale)
[9. Payment Reconciliation & Zero Balance]
```

#### Workflow Invariants Identified:
1. **Mandatory Start Work:** Diagnostic findings and spare parts cannot be logged on a ticket before transitioning to `InProgress (4)`.
2. **Terminal State Immutability:** Once a service request reaches `Completed (6)`, no further diagnoses, parts additions, or status regressions are permitted (`HTTP 409 Conflict`).
3. **Equipment History Logging:** Transition to `Completed (6)` automatically creates an immutable `EquipmentServiceHistory` record for the client machinery unit.

---

### B. Role Responsibilities & Staff Identity Separation
The documentation establishes strict boundaries between authentic user accounts and document signatories:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                AUTHENTIC STAFF IDENTITY SEPARATION                     │
├───────────────────────┬────────────────────────────────────────────────────────────────┤
│ Role / Field          │ Documented Definition & Boundary                               │
├───────────────────────┼────────────────────────────────────────────────────────────────┤
│ **Authenticated User**│ The logged-in JWT user (`CreatedByUserId`) executing the API.  │
│ **Assigned Technician**│ The field engineer assigned to the ticket (`LeadEngineerName`). │
│ **Document Creator**  │ User who generated the document (`PreparedByName`, `Role`).   │
│ **Admin Override**    │ Flag `IsAdminOverride: true` when Admin creates quote on ticket│
│                       │ assigned to someone else or on an unassigned ticket.           │
│ **Signatories**       │ Staff chosen for official stamp blocks (`PreparedByStaffId`,  │
│                       │ `ReviewedByStaffId`, `ApprovedByStaffId`).                     │
└───────────────────────┴────────────────────────────────────────────────────────────────┘
```

#### Documented Role Rules:
1. **Admin (`Role == "Admin"`):**
   - Full organizational governance, technician assignment/reassignment, executive financial dashboard, company settings, staff management, and supervisor override capabilities.
2. **Technician (`Role == "Technician"`):**
   - Field operations only: views assigned tickets (`/tech/jobs`), records diagnoses, adds catalog/custom parts, creates field quotations, executes Quick Fix emergency repairs, completes jobs, and records customer payments in the field.
   - Strictly forbidden from viewing other technicians' tickets (IDOR protection / HTTP 403), accessing executive financial totals, editing master catalog stock, or altering company settings.
3. **Anti-Merge Rule:**
   - Documentation strictly forbids merging `Assigned Technician`, `Created By`, and `Approved By` through fallback logic. If a ticket is unassigned, `LeadEngineerName` must output `"Unassigned"`, not fall back to the Admin's name.

---

### C. Quotation Rules: Service vs Standalone Commercial

```
┌───────────────────────────────────────┬───────────────────────────────────────────────┐
│ Service Quotations (QT-YYYY-XXXX)     │ Standalone Commercial Quotes (CQ-YYYY-XXXX)   │
├───────────────────────────────────────┼───────────────────────────────────────────────┤
│ Linked to `service_requests.id`.      │ `service_request_id = NULL`.                  │
│ Numbered `QT-YYYY-XXXX`.              │ Numbered `CQ-YYYY-XXXX`.                      │
│ Created by Admin or Assigned Tech.    │ Created exclusively by Admin.                 │
│ Requires equipment & problem scope.   │ Pure commercial proposal (b2b supply/project).│
│ Standard UAE 5.00% VAT applied.       │ Supports 0% VAT (exempt/export) or 5% VAT.    │
│ Displays Assigned Lead Engineer.      │ Suppresses Lead Engineer field entirely.      │
│ Invoicing completes Service Request.  │ Invoicing creates standalone Tax Invoice.     │
└───────────────────────────────────────┴───────────────────────────────────────────────┘
```

#### Quotation Lineage & Cardinality Invariants:
1. **Single Family Invariant:** Exactly $\le 1$ quotation family per Service Request. Attempting to create a second independent quote on a ticket with an existing quote is rejected with `HTTP 409 Conflict`.
2. **Single Active Revision:** Revisions chain via `ParentQuotationId` (`QT-2026-0002` $\rightarrow$ `R1` $\rightarrow$ `R2`). Earlier revisions are permanently marked `QuotationStatus.Revised (5)`. Exactly $\le 1$ revision is active at any time.
3. **Superseded Invariant:** Invoicing a superseded revision (`Status == Revised`) is strictly blocked with `HTTP 400 Bad Request`.
4. **Quotation Revenue Isolation:** Quotations are commercial proposals only and are **never** aggregated into Invoiced Revenue or Accounts Receivable on financial dashboards.

---

### D. Invoice Rules: Direct, Quoted & Settlement Modes

#### Documented Invoicing Triggers:
1. **From Quotation:** Admin or Technician clicks `Generate Final Invoice & Complete Job` on active quotation. Deep-copies all line items with 100% mathematical fidelity.
2. **From Quick Fix:** Technician submits rapid emergency repair, generating Service Request + Final Tax Invoice atomically.

#### Settlement Modes & Payment Rules:
1. **Collect Payment Now:**
   - Omits payment terms string (no `"Immediate Settlement"` string stored in terms).
   - Generates an `InvoicePayment` row immediately (`Cash`, `CreditCard`, `BankTransfer`, `Cheque`).
   - Invoice status becomes `Paid (3)` with `BalanceDue = 0.00 AED`.
2. **Invoice on Terms / Unpaid (Credit Sale):**
   - Payment terms field starts **completely blank**.
   - Preset pills (`Net 15 Days`, `Net 30 Days`, `Net 60 Days`, `Due upon receipt`) operate purely as click helpers.
   - Generates **0** `InvoicePayment` rows.
   - Invoice status becomes `Issued (1)` with `BalanceDue = GrandTotal AED`.
3. **Duplicate Prevention:**
   - Exactly $\le 1$ final tax invoice per Service Request. Subsequent generation attempts are rejected with `HTTP 409 Conflict` (`ServiceRequest.AlreadyInvoiced`).

---

### E. Document & PDF Parity Rules
Requirements governing the QuestPDF reporting pipeline:
1. **1:1 Data & Math Parity:** Browser letterhead preview (`794px` zoom-to-fit canvas) and downloaded QuestPDF vector PDF must render identical line items, subtotals, discounts, VAT amounts, and grand totals.
2. **Two-Section Line Item Itemization:**
   - **Spare Parts Section:** Rendered with `Item Description`, `Qty`, `Unit Price (AED)`, and `Line Total (AED)`.
   - **Labor Charges Section:** Rendered with `Scope Description` and `Lump-Sum Charge (AED)`. (Strictly NO hourly rates, NO fake `Qty = 1`, and NO fake unit prices).
3. **Zero Unsupported Boilerplate:**
   - If `paymentTerms` is null or blank, omit payment terms section completely.
   - If `hasWarranty` is false, omit warranty terms block completely (zero default 90-day warranty text).
4. **Official Corporate Branding:**
   - Header must render official dark navy `#1D293B` background, gold `#E09C47` badge accents, official `<MagnavoltLogo />`, UAE TRN `100456789000003`, and Trade License `CN-6650361`.

---

## 5. Missing Business Rules (Gaps in Current Documentation)

The forensic audit identified the following business logic gaps where documentation is silent or incomplete:

1. **Quotation Expiration & Cancellation Lifecycle:**
   - Documentation specifies `validityDays` (default 30 days) and `validUntil` timestamps, but does not define automated expiration behavior. What happens when `DateTime.UtcNow > validUntil`? Does the quotation auto-expire? Can an expired quotation still be approved or invoiced?
2. **Invoice Cancellation & Credit Notes (Refunds):**
   - `InvoiceStatus.Cancelled (5)` exists in the enum, but there are no documented business rules for voiding an issued invoice, issuing formal UAE FTA Credit Notes, or returning consumed stock to inventory when a completed job is cancelled.
3. **Customer Rejection & Dispute Resolution:**
   - When a quotation transitions to `Rejected (4)`, documentation states a revision can be created, but does not define what happens to the parent Service Request if the customer refuses all revisions. Does the ticket transition to `Cancelled` or `OnHold`?
4. **Technician Commission / Labor Cost Tracking:**
   - Documentation defines customer-facing lump-sum labor charges in AED, but does not define internal technician labor costs, hourly rates, or commission tracking for profitability analysis.
5. **Multi-Currency Support:**
   - System standardizes strictly on `AED`, but corporate settings include `currencyCode`. Documentation does not specify whether foreign currencies (USD, EUR, SAR) will ever be supported or how exchange rates would be handled.

---

## 6. Missing Workflow Definitions

1. **Unassigned Ticket Admin Override Workflow:**
   - Implemented in code (`IsAdminOverride: true` on `SR-2026-0007`), but missing a formal step-by-step workflow document explaining when an Admin is expected to create a quote without dispatching a field technician.
2. **Commercial Quotation (`CQ-YYYY-XXXX`) Workflow:**
   - Fully implemented in `CommercialQuotationEditor.tsx` and `seed_al_sarab_commercial_quotation.py`, but missing from `docs/Business_Workflow.md` and `docs/srs/`.
3. **Partial Payment Receipt Dispatch:**
   - Documentation explains recording partial payments (`POST /api/invoices/{id}/payments`), but does not specify whether partial payment receipts (e.g. advance deposit receipts) should generate a downloadable PDF or trigger a WhatsApp confirmation.

---

## 7. Missing Role Definitions

1. **Dispatcher / Service Coordinator Role:**
   - Current system has only `Admin` and `Technician`. However, in commercial operations, dispatchers assign tickets without managing executive financial settings. Documentation does not define whether sub-roles within Admin are planned.
2. **Lead Technician vs Assisting Technician:**
   - Service requests support a single `AssignedStaffMemberId`. For complex industrial machinery overhauls requiring 2–3 technicians, documentation does not define multi-technician assignment rules.
3. **Signatory Roles (`ReviewedBy` and `ApprovedBy`):**
   - Signatory profiles are selected from `staff_members`, but documentation does not define formal approval hierarchy rules (e.g., quotations over 10,000 AED requiring Managing Director sign-off).

---

## 8. Missing Data Integrity Rules

1. **Maximum Quotation Revisions Limit:**
   - Chaining is supported indefinitely (`-R1`, `-R2`, `-R3`...), but no maximum revision threshold or archive rule is documented.
2. **Overpayment & Advance Credit Balance Handling:**
   - Overpayments are rejected by backend (`Amount > BalanceDue`), but documentation does not specify how client credit balances (unapplied deposits) should be tracked across multiple invoices.
3. **Orphaned Draft Invoices during Revision:**
   - `PROJECT_CONTEXT.md` states draft invoices auto-relink to new revisions, but does not define cleanup rules for abandoned draft invoices if a quotation revision is rejected.

---

## 9. Recommended Documentation Structure

To establish an authoritative, single source of truth for the MAGNAVOLT platform, the documentation should be reorganized into a clean, hierarchical structure:

```
docs/
├── CANONICAL_SYSTEM_SPECIFICATION.md   # Tier 1: Single Source of Truth Master Specification
├── business/
│   ├── WORKFLOW_SERVICE_REQUESTS.md    # Normal Service Request Lifecycle & State Machine
│   ├── WORKFLOW_QUICK_FIX.md          # Rapid Emergency Quick Fix Workflow
│   ├── WORKFLOW_COMMERCIAL_QUOTES.md  # Standalone B2B Commercial Quotations (CQ)
│   ├── INVOICING_AND_PAYMENTS.md      # Invoicing, Terms, Partial Payments & AR
│   └── RBAC_AND_ROLES.md              # Role Matrix, Staff Identity & Tenancy
├── technical/
│   ├── ARCHITECTURE_AND_STACK.md      # .NET 10 API + React 18 SPA Architecture
│   ├── DATABASE_SCHEMA_AND_MODELS.md  # EF Core Entities, DDL, Constraints & Indexes
│   ├── API_SPECIFICATION.md           # REST Endpoints, DTOs & Error Envelopes
│   └── DOCUMENT_PARITY_AND_PDF.md     # QuestPDF Pipeline, A4 Preview & UAE VAT
├── quality/
│   ├── REGRESSION_REGISTRY.md         # Living registry of bugs & verified fixes
│   ├── CANONICAL_TEST_DATASET.md      # 12-Scenario Master Verification Matrix
│   └── VERIFICATION_GOVERNANCE.md     # Mandatory Quality Gates & Browser Testing
└── archive/                           # Historical baseline SRS & preflight audits
    ├── srs/                           # Initial Lean Phase 1 SRS (Historical)
    └── history/                       # Past phase reports (Phases 1–8)
```

---

## 10. List of Unresolved Requirements (Questions That Cannot Be Answered from Documentation)

The following questions represent ambiguous or contradictory requirements in the existing documentation and must be resolved by business stakeholders before drafting the Canonical System Specification:

### ❓ UNRESOLVED REQUIREMENT 1: Technician Invoicing Authority
> **Question:** In the standard service workflow, is a field technician permitted to generate the final Tax Invoice and complete the job independently via the mobile portal (`Complete & Invoice Modal`), or must invoice generation be strictly restricted to Administrators after administrative review?

### ❓ UNRESOLVED REQUIREMENT 2: Quotation Approval Gating
> **Question:** Can an Administrator or Technician convert a quotation directly into a Tax Invoice while it is in `Draft` or `Sent` status, or is explicit customer approval (`QuotationStatus.Approved`) a mandatory hard prerequisite before an invoice can be created?

### ❓ UNRESOLVED REQUIREMENT 3: Service Request State after All Quotations are Rejected
> **Question:** If a client rejects all quotation revisions (`QuotationStatus.Rejected`), what is the authoritative terminal state of the parent Service Request? Does it automatically transition to `Cancelled`, return to `InspectionRequired`, or remain in `Quoted` awaiting administrative decision?

### ❓ UNRESOLVED REQUIREMENT 4: Quotation Expiration Invariant
> **Question:** When a quotation exceeds its validity period (`validUntil` / `validityDays = 30`), does the system lock it against customer approval and invoice generation, or does it remain open until manually superseded or rejected?

### ❓ UNRESOLVED REQUIREMENT 5: Multi-Technician Team Assignments
> **Question:** Does the business model require assigning multiple technicians to a single industrial service ticket, or is single lead engineer assignment (`AssignedStaffMemberId`) permanently sufficient for all MAGNAVOLT operations?

### ❓ UNRESOLVED REQUIREMENT 6: Invoice Cancellation & Credit Notes Policy
> **Question:** When an issued Tax Invoice needs to be voided or adjusted post-finalization, what is the formal legal procedure? Should the system support official UAE FTA-compliant Credit Notes, or is administrative status cancellation (`Status = Cancelled`) sufficient?

### ❓ UNRESOLVED REQUIREMENT 7: Credit Sale Payment Due Date Calculation
> **Question:** When a user selects payment terms (e.g. `Net 30 Days`), should the system automatically compute and store a calendar `paymentDueDate = issuedAt + 30 days`, or should `paymentDueDate` remain an optional manual input?

---

*End of Documentation Forensic Audit Report.*
