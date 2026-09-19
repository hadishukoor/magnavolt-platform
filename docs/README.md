# MAGNAVOLT Platform Documentation Index

**System:** MAGNAVOLT Technical Services L.L.C - S.P.C  
**Document ID:** `MAGNAVOLT-DOC-INDEX-2026-V1.0`  
**Status:** `CURRENT / AUTHORITATIVE`  
**Jurisdiction:** Abu Dhabi / Dubai, United Arab Emirates  

---

## 1. Documentation Structure & Map

The MAGNAVOLT engineering documentation is organized into logical functional directories:

```
docs/
├── README.md                                  # Canonical documentation index
├── MASTER_PRODUCTION_REMEDIATION_PLAN.md      # Master remediation plan & engineering history
├── architecture/
│   ├── system_overview.md                     # Clean Architecture, .NET 10 & React 19 topology
│   ├── FRONTEND_ARCHITECTURE.md               # Frontend SPA structure & state management
│   ├── FINANCIAL_HUB_ARCHITECTURE.md          # Accounts receivable aging, SOA & finance hub
│   ├── Business_Workflow.md                   # Core intake, diagnosis, and service workflows
│   └── WORKFLOW_CONTRACT.md                   # Invariants & lifecycle state machine rules
├── database/
│   └── schema_and_migrations.md               # Tables, sequences, migrations, and TRN decisions
├── security/
│   └── security_architecture.md               # JWT entropy, RBAC, CORS, and file upload guards
├── deployment/
│   ├── PRODUCTION_DEPLOYMENT_DOCUMENTATION.md   # Canonical production deployment & infrastructure guide
│   └── docker_and_production.md                 # Multi-stage Docker, Compose, and production guide
├── operations/
│   ├── backup_and_recovery.md                 # Backup automation, restore tests, and DR runbook
│   ├── health_and_observability.md            # /healthz, /readyz probes, and audit logging
│   └── troubleshooting.md                     # Operational error resolution and runbooks
├── development/
│   ├── setup_guide.md                         # Developer environment setup & test accounts
│   ├── CLIENT_DEMO_DATASET_GUIDE.md           # Client demo seed scripts & verification data
│   ├── FEATURE_CHANGE_CHECKLIST.md            # Safe feature implementation checklist
│   └── FRONTEND_ROADMAP.md                    # Frontend implementation progress & history
├── testing/
│   ├── test_strategy_and_verification.md      # E2E reconciliation, security, and restore tests
│   ├── REGRESSION_TEST_REGISTRY.md            # Regression test suite catalog
│   └── MANUAL_TESTING_WORKFLOW.md             # Manual QA and browser inspection protocols
└── reference/
    ├── corporate_identity.md                  # Authoritative company data & Trade License
    ├── api_reference.md                       # REST API endpoints and payload specifications
    ├── ERP_Workflow_Requirement_Traceability.md # ERP requirements matrix
    ├── Public_Website_Requirement_Traceability.md# Public website requirements matrix
    ├── DESIGN_REFERENCE_INDEX.md              # Figma and UI design asset mapping
    ├── srs/                                   # Original Software Requirements Specification
    └── historical_reports/                    # Preserved historical phase & audit reports
```

---

## 2. Current Implementation Status Matrix

| System Domain | Feature / Component | Status | Measurable Verification |
| :--- | :--- | :--- | :--- |
| **Authentication** | Dynamic JWT & Refresh Tokens | **VERIFIED** | Passwords hashed, refresh rotation working, fail-fast on weak production secrets verified. |
| **Authorization** | Role-Based Access Control (RBAC) | **VERIFIED** | Enforces `RequireAdmin` & `RequireTechnician`. HTTP 401 and 403 response guards verified. |
| **Network Security** | CORS Whitelisting | **VERIFIED** | Allowed origins receive header; disallowed origins receive `None`. |
| **HTTP Security** | Defensive Response Headers | **VERIFIED** | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`. |
| **File Uploads** | Defensive Upload Validation | **VERIFIED** | 10MB limit enforced, extension whitelist enforced (`.pdf`, `.png`, etc.), `.exe` blocked. |
| **Sequential Numbers** | Atomic Document Sequences | **VERIFIED** | `document_sequences` table with year-aware concurrency-safe locks (`QT`, `INV`, `SR`). |
| **Corporate Coordinates** | Official License & Location | **VERIFIED** | Commercial License `CN-6650361`, `Musaffah 32, Abu Dhabi`, Phone `+971 55 962 0032`. |
| **Tax Registration (TRN)**| Statutory TRN Status | **VERIFIED ABSENT** | Company has not received TRN. Zero fake TRNs displayed or populated. |
| **PDF Generation** | QuestPDF Document Engine | **VERIFIED** | Valid `%PDF-1.4\n%` binary documents generated on host and Linux Docker container with Noto fonts. |
| **Container Topology** | Multi-Stage Docker Builds | **VERIFIED** | `magnavolt-backend:staging` and `magnavolt-frontend:staging` built, health probes pass. |
| **Database Operations** | Automated Backup & Restore | **VERIFIED** | Automated backup script created; live restore verified with 100% row match across 9 tables. |
| **Client Workflows** | 20-Scenario Reconciliation | **VERIFIED** | Intake, diagnosis, custom parts, quotes, direct invoices, partial payments, SOA verified. |
| **Browser Interface** | Headless Chrome Puppeteer QA | **VERIFIED** | 0 console errors, 0 runtime exceptions across desktop, tablet, and mobile off-canvas drawer. |
| **Banking Coordinates** | Official Bank Account & IBAN | **CLIENT VERIFICATION REQUIRED** | RAK Bank, IBAN `AE100400000039375724001` configured in database; pending client sign-off. |
| **Infrastructure** | Production Cloud Host Setup | **DEPLOYMENT REQUIRED** | Production host provisioning, SSL certificate installation, and DNS records configuration. |
| **WhatsApp Automation** | Meta Cloud API Webhook Integration | **FUTURE / DEFERRED** | Intentionally isolated for subsequent phase. Current manual WhatsApp links remain fully operational. |

---

## 3. Preserved External Master Document

- **File:** `company-profile/index.html`
- **Role:** The external HTML company profile is the authoritative corporate source for company legal name, Commercial License (`CN-6650361`), workshop address, and phone numbers.
- **Rule:** This file must **never** be deleted, moved, or modified during cleanup.
