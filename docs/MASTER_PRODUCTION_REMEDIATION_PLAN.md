# MAGNAVOLT Technical Services L.L.C - S.P.C
# Master Production Remediation & Pre-Deployment Implementation Plan
**Document ID:** `MAGNAVOLT-PROD-PLAN-2026-V1.1`  
**Status:** `NOT STARTED (PLANNING ONLY)`  
**Target Platform:** Production Cloud Hosting (UAE Jurisdiction — Abu Dhabi / Dubai)  
**Creation Date:** March 2026  
**Canonical File:** `docs/MASTER_PRODUCTION_REMEDIATION_PLAN.md`

---

## 1. Executive Summary & Purpose

### 1.1 Objective
This master document establishes the **single canonical engineering roadmap** to remediate, harden, and verify the existing MAGNAVOLT ERP platform. Its purpose is to ensure that the application satisfies measurable production-readiness criteria, maintains a robust security posture, conforms to statutory formatting and accounting standards, and provides operational reliability across all business domains **BEFORE** commencing automated WhatsApp integration.

### 1.2 Execution Mandate & Non-Destructive Invariant
```
+---------------------------------------------------------------------------------------+
|                                STRICT SAFETY DIRECTIVE                                |
|  1. PLANNING ONLY: No application source code, configuration, database schema, or     |
|     data is modified during the creation or review of this roadmap.                   |
|  2. NO DESTRUCTIVE DATABASE ACTIONS: No tables dropped, no data deleted, no blind     |
|     migration resets. Existing historical records must be 100% preserved.             |
|  3. EXISTING FUNCTIONALITY PROTECTED: Admin portal, technician portal, manual        |
|     WhatsApp deep links, PDF downloads, and public website remain fully operational.   |
+---------------------------------------------------------------------------------------+
```

### 1.3 Transition Architecture
```
+---------------------------------------------------------------------------------------+
|                                 TRANSITION ARCHITECTURE                               |
|                                                                                       |
|   CURRENT STATE                                                                       |
|   [Unsafe Migration Startup Hack, Committed JWT Secret, Email Null Crashes,           |
|    CountAsync()+1 Numbering Collisions, Missing Linux PDF Fonts, Unbounded Queries]    |
|                                         ↓                                             |
|   PHASE 0: BASELINE & SAFETY CAPTURE                                                  |
|                                         ↓                                             |
|   PHASE 1: CRITICAL PRODUCTION BLOCKERS (P0 Remediation)                              |
|                                         ↓                                             |
|   PHASE 2: DATABASE & DATA INTEGRITY STANDARDIZATION                                  |
|                                         ↓                                             |
|   PHASE 3: AUTHENTICATION & SECURITY HARDENING                                        |
|                                         ↓                                             |
|   PHASE 4: DOCUMENT & PDF ENGINE PRODUCTIONIZATION (Linux/Arabic)                     |
|                                         ↓                                             |
|   PHASE 5: BACKEND RELIABILITY, AUDIT & PERFORMANCE HARDENING                         |
|                                         ↓                                             |
|   PHASE 6: FRONTEND PRODUCTION CONFIGURATION & BUILD VALIDATION                       |
|                                         ↓                                             |
|   PHASE 7: OBSERVABILITY, BACKUP & INFRASTRUCTURE READINESS                           |
|                                         ↓                                             |
|   PHASE 8: STAGING DEPLOYMENT & VERIFICATION                                          |
|                                         ↓                                             |
|   PHASE 9: COMPREHENSIVE END-TO-END UAT & QUALITY GATES                               |
|                                         ↓                                             |
|   PHASE 10: PRODUCTION GO-LIVE READINESS GATE                                         |
|                                         ↓                                             |
|   PHASE 11: FUTURE WHATSAPP AUTOMATION (Isolated Meta Cloud API Delivery)             |
+---------------------------------------------------------------------------------------+
```

---

## 2. Project Architecture & Current Baseline

### 2.1 Technology Architecture Found in Codebase
The application is structured as a Clean Architecture solution targeting **.NET 10 (`net10.0`)** with a decoupled Single Page Application (SPA) frontend:

| Component | Technology | Version | Location / Namespace |
| :--- | :--- | :--- | :--- |
| **API Gateway / Host** | ASP.NET Core Web API | 10.0.302 SDK / `net10.0` | `backend/src/Magnavolt.Api` |
| **Application Layer** | C# Class Library | `net10.0` | `backend/src/Magnavolt.Application` |
| **Domain Layer** | C# Domain Entities / Enums | `net10.0` | `backend/src/Magnavolt.Core` |
| **Infrastructure** | EF Core 9.0.2 / Pomelo MySQL 9.0.0 | `net10.0` | `backend/src/Magnavolt.Infrastructure` |
| **PDF Document Engine** | QuestPDF / SkiaSharp | 2026.7.2 | `Magnavolt.Infrastructure.Pdf` |
| **Frontend Client** | React 19 / TypeScript 5.9 / Vite 8 | React 19.2.8 / Vite 8.2.0 | `frontend/src` |
| **Styling & Icons** | Tailwind CSS / Lucide React | Tailwind 3.4 / Lucide 1.30 | `frontend/src` |
| **Client State** | Zustand / TanStack Query | Zustand 5.0 / Query 5.101 | `frontend/src/store`, `services` |
| **Target Database** | MySQL Server / MariaDB | 8.0.36+ (`utf8mb4`) | Configurable Cloud / Managed MySQL |

### 2.2 Core Business Domains & Active Workflows
1. **Customer Management:** Commercial & residential accounts, contact directories, multiple service locations.
2. **Service Requests:** Ticket intake (`SR-YYYY-XXXX`), diagnostic assessment, scope recommendation, status lifecycle (`Draft`, `Assigned`, `Diagnosed`, `Completed`, `Cancelled`).
3. **Field Dispatching:** Technician assignment, staff availability rosters, mobile dispatch actions.
4. **Quotation Engine:** Service quotations (`QT-YYYY-XXXX`) and Commercial quotations (`CQ-YYYY-XXXX`), 16-item line item calculation, 5% UAE VAT, revisions, status approval.
5. **Invoicing & Billing:** Unified FTA tax invoices (`INV-YYYY-XXXX`), quotation conversion, direct commercial supply invoices, payment status tracking (`Draft`, `Issued`, `PartiallyPaid`, `Paid`, `Overdue`, `Cancelled`).
6. **QuickFix Counter Service:** Walk-in intake, instant labor + parts consumption, immediate cash settlement, auto-generated settled invoice.
7. **Spare Parts & Inventory:** Stock movements, minimum threshold alerts, warehouse restocking, scrap/disposal logging.
8. **Financial Hub:** Customer Statement of Account (SOA), accounts receivable aging, payment allocation, manual adjustments.
9. **Document Delivery:** Manual WhatsApp deep-link generation (`https://wa.me/`), transactional SMTP email with PDF attachment.

---

## 3. Investigation & Finding Verification

Every issue was evaluated against current source code to determine real operational status.

### Summary of Findings
- **P0 (Critical Blockers — Must fix before any deployment):** **4 Issues**
- **P1 (High Severity — Must fix before production go-live):** **7 Issues**
- **P2 (Important Hardening — Fix before or immediately after go-live):** **5 Issues**
- **P3 (Code Hygiene & Deferred Improvements):** **4 Issues**

---

### Category A: Database, EF Core & Migrations
| Finding ID | Title | Verified Code Location | Current Status | Root Cause & Reality Check |
| :--- | :--- | :--- | :--- | :--- |
| **P0-1** | Fresh Database Startup Crash via Migration Table Tampering | `backend/src/Magnavolt.Api/Program.cs:55-85, 113-132` | **CONFIRMED** | `Program.cs` explicitly executes raw `INSERT IGNORE` for 13 past migrations into `__EFMigrationsHistory`, causing `dbContext.Database.Migrate()` to skip foundational table creation. Subsequent raw DDL (`ALTER TABLE invoices...`, `CREATE UNIQUE INDEX... ON invoices`) immediately crashes the process on an empty database. |
| **P1-1** | Document Numbering Race Condition & Non-Atomic Sequences | `QuotationService.cs:105, 371`, `InvoiceService.cs:104, 356`, `ServiceRequestService.cs:66, 927, 1345`, `QuickFixService.cs:273, 332` | **CONFIRMED** | All sequential document numbers rely on `CountAsync() + 1`. Under concurrent creation, duplicate keys are generated, triggering database unique index constraint violations (`UX_invoices_invoice_number`). |
| **P2-5** | Direct Commercial Invoice Inventory Decoupling | `InvoiceService.cs:329-336, 417-420` | **CONFIRMED** | `CreateCommercialInvoiceAsync` accepts line items with `partId` but never decrements `parts.stock_quantity` and never writes to `stock_movements`. |
| **P3-2** | Unreferenced Raw SQL Tables Created on Startup | `Program.cs:100-112, 136-174` | **CONFIRMED** | Tables `financial_opening_balances`, `credit_notes`, `credit_note_items`, `debit_notes`, `debit_note_items` are created via raw SQL in `Program.cs`, but no corresponding EF Core entities exist. |

---

### Category B: Production Database Configuration
| Finding ID | Title | Verified Code Location | Current Status | Root Cause & Reality Check |
| :--- | :--- | :--- | :--- | :--- |
| **P0-2** | Missing Database Connection String in Production Configuration | `backend/src/Magnavolt.Api/appsettings.json:1-30`, `Magnavolt.Infrastructure/DependencyInjection.cs:19-20` | **CONFIRMED** | `appsettings.json` completely omits `ConnectionStrings:DefaultConnection`. `DependencyInjection.cs` provides an unsafe fallback to `Server=localhost;Port=3306;Database=magnavolt_db;User=root;Password=;`. In production, the API fails to connect or attempts root unauthenticated localhost connection. |

---

### Category C: JWT, Authentication & Session Security
| Finding ID | Title | Verified Code Location | Current Status | Root Cause & Reality Check |
| :--- | :--- | :--- | :--- | :--- |
| **P0-3** | Committed Development JWT Secret Key in Version Control | `appsettings.json:23`, `Magnavolt.Infrastructure/Authentication/JwtTokenGenerator.cs:25` | **CONFIRMED** | `appsettings.json` contains `Magnavolt_Development_Super_Secret_Key_2026_Minimum_32_Bytes_Long!`. Anyone with repository access can forge administrative JWT tokens. |
| **P1-5** | 100-Year Refresh Token Expiration & Plaintext LocalStorage | `AuthenticationService.cs:87, 193`, `frontend/src/store/useAuthStore.ts:31-45` | **CONFIRMED** | `AuthenticationService.cs` explicitly generates refresh tokens with `DateTime.UtcNow.AddYears(100)`, ignoring `appsettings.json` (`RefreshTokenExpiryDays: 14`). Frontend stores both access token and 100-year refresh token in `localStorage`. |
| **P2-6** | Hardcoded User Attribution (`UserId = 1`) in Audit Logging | `EmailService.cs:84, 161`, `WhatsAppUrlService.cs:57, 112` | **CONFIRMED** | Notifications services record audit entries using hardcoded `PerformedByUserId = 1` rather than resolving the caller via `ICurrentUserService.UserId`. |

---

### Category D: Email Service
| Finding ID | Title | Verified Code Location | Current Status | Root Cause & Reality Check |
| :--- | :--- | :--- | :--- | :--- |
| **P0-4** | Guaranteed NullReferenceException in Email Dispatch | `backend/src/Magnavolt.Infrastructure/Notifications/EmailService.cs:52, 120` | **CONFIRMED** | Line 52 navigates `quotation.ServiceRequest.Customer.Email` (crashes on Commercial Quotations where `ServiceRequest == null`). Line 120 navigates `invoice.Quotation.ServiceRequest.Customer.Email` (crashes on Commercial Invoices and QuickFix Invoices where `Quotation == null`). Triggers HTTP 500. |

---

### Category E: QuestPDF & Document Engine
| Finding ID | Title | Verified Code Location | Current Status | Root Cause & Reality Check |
| :--- | :--- | :--- | :--- | :--- |
| **P1-2** | Hardcoded macOS Paths, Missing Linux Fonts & Unshaped Arabic | `backend/src/Magnavolt.Infrastructure/Pdf/PdfSharedComponents.cs:70-75, 122-123`, `InvoicePdfDocument.cs:26`, `QuotationPdfDocument.cs:26` | **CONFIRMED** | `PdfSharedComponents.cs` contains hardcoded developer paths (`/Users/hadishukoor/...`). All documents default to `"Arial"` and `"Courier"`. Standard Linux containers lack Microsoft TrueType fonts. No Arabic font or text shaping is registered, causing Arabic customer text and legal headers to render as garbled glyphs or blank boxes (`□□□`). |

---

### Category F: CORS & HTTP Security
| Finding ID | Title | Verified Code Location | Current Status | Root Cause & Reality Check |
| :--- | :--- | :--- | :--- | :--- |
| **P1-3** | Wildcard CORS Enabled Globally | `backend/src/Magnavolt.Api/Program.cs:12-20` | **CONFIRMED** | CORS policy `"AllowAll"` uses `AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod()` without restricting origins in production. |
| **P3-4** | Missing Standard Security Headers | `backend/src/Magnavolt.Api/Program.cs:175-200` | **CONFIRMED** | Kestrel pipeline lacks HSTS, `X-Content-Type-Options`, `X-Frame-Options`, and `Referrer-Policy`. |

---

### Category G: Performance & Database Queries
| Finding ID | Title | Verified Code Location | Current Status | Root Cause & Reality Check |
| :--- | :--- | :--- | :--- | :--- |
| **P1-4** | Unbounded In-Memory Database Materialization | `backend/src/Magnavolt.Infrastructure/Services/FinancialService.cs:137-145` | **CONFIRMED** | `GetAllAccountsAsync` executes `_dbContext.Invoices.AsNoTracking().ToListAsync()` and `_dbContext.ServiceRequests.AsNoTracking().ToListAsync()`, loading all historical records into server RAM to calculate balances in C# loops. Guaranteed severe memory spike and OOM risk under production scale. |

---

### Category H: Dependencies & Target Framework
| Finding ID | Title | Verified Code Location | Current Status | Root Cause & Reality Check |
| :--- | :--- | :--- | :--- | :--- |
| **P1-7** | Transitive Vulnerability in Newtonsoft.Json 10.0.3 | `Magnavolt.Infrastructure.csproj:30` via `WebPush 1.0.12` | **CONFIRMED** | Build emits `NU1903`: `Newtonsoft.Json 10.0.3` has high severity vulnerability GHSA-5crp-9r3c-p9vr. |
| *Note* | *.NET 10 Framework Status* | `Magnavolt.Api.csproj:4`, Host `dotnet --version` = `10.0.302` | **OUTDATED IN AUDIT** | An older audit claimed .NET 10 is an unreleased preview. Host verification confirms official release .NET SDK `10.0.302` is running. `net10.0` is valid and builds with 0 errors. |

---

### Category I: Frontend Production Configuration
| Finding ID | Title | Verified Code Location | Current Status | Root Cause & Reality Check |
| :--- | :--- | :--- | :--- | :--- |
| **P1-6** | Silent Fallback to Localhost & Missing Build-Time Validation | `frontend/src/services/apiClient.ts:8`, `frontend/vite.config.ts` | **CONFIRMED** | `apiClient.ts` falls back to `http://localhost:5042` when `VITE_API_BASE_URL` is unset. Zero `.env` files exist in the repository. If built without env flags, the production client calls the user's localhost. |

---

### Category J: File Upload Security
| Finding ID | Title | Verified Code Location | Current Status | Root Cause & Reality Check |
| :--- | :--- | :--- | :--- | :--- |
| **P2-7** | Missing Size Limits and MIME Whitelist on Service Request Uploads | `backend/src/Magnavolt.Api/Controllers/ServiceRequestsController.cs:258-283` | **CONFIRMED** | `UploadAttachment` uses GUID filenames (safe from path traversal) but enforces NO file size limit and NO MIME/extension whitelist, allowing arbitrary large or unverified files. (In contrast, `PartsController.cs:140-150` enforces 5MB limit and image extension whitelist). |

---

### Category K: Customer CRUD Operations
| Finding ID | Title | Verified Code Location | Current Status | Root Cause & Reality Check |
| :--- | :--- | :--- | :--- | :--- |
| **P2-3** | Missing Customer Update & Soft-Delete Endpoints | `backend/src/Magnavolt.Api/Controllers/CustomersController.cs:1-86` | **CONFIRMED** | `CustomersController` provides `GetAll`, `Search`, `GetById`, and `QuickCreate`, but NO `PUT` (update) and NO `DELETE` (archive) endpoint exists. Customer contact typos cannot be corrected via API/UI. |

---

### Category L: Manual WhatsApp Workflow & Phone Normalization
| Finding ID | Title | Verified Code Location | Current Status | Root Cause & Reality Check |
| :--- | :--- | :--- | :--- | :--- |
| **P2-1** | WhatsApp Link Text Claims PDF Attached & Phone Cleaning Gaps | `backend/src/Magnavolt.Infrastructure/Notifications/WhatsAppUrlService.cs:46, 103, 128-142` | **CONFIRMED** | Message text states "Please find the PDF attached", but `wa.me` cannot attach files. `CleanPhoneNumber` fails on 9-digit UAE numbers entered without leading `0` (e.g., `501234567` is not converted to `971501234567`) and leaves landlines (`02...`, `04...`) unconverted. |

---

## 4. Current vs Target State Architecture

```
+-----------------------------------------------------------------------------------------------------------------------------------+
| DOMAIN                     | CURRENT STATE                                       | TARGET PRODUCTION STATE                                |
+----------------------------+-----------------------------------------------------+--------------------------------------------------------+
| Database Startup           | Program.cs hacks __EFMigrationsHistory and runs     | Clean EF Core migrations run automatically via         |
|                            | raw DDL, crashing fresh database on boot.           | MigrateAsync(). Program.cs has zero raw DDL hacks.     |
+----------------------------+-----------------------------------------------------+--------------------------------------------------------+
| Database Connection        | Missing in appsettings.json; silently falls back    | Configured via environment variable; API fails fast    |
|                            | to root@localhost:3306 with empty password.         | on startup if connection string is missing or invalid. |
+----------------------------+-----------------------------------------------------+--------------------------------------------------------+
| JWT Authentication         | Hardcoded 32-byte secret committed in git;          | Cryptographic 64-byte secret injected via env var;     |
|                            | Refresh tokens expire in 100 years.                 | Refresh tokens expire in 14 days with proper rotation.  |
+----------------------------+-----------------------------------------------------+--------------------------------------------------------+
| Document Emails            | NullReferenceException on commercial documents;     | Null-safe recipient resolution; fallback to customer   |
|                            | hardcoded UserId=1 in audit logs.                   | profile email; audit logs caller user ID.              |
+----------------------------+-----------------------------------------------------+--------------------------------------------------------+
| Document Numbering         | Non-atomic CountAsync()+1; duplicate number crashes | Atomic database sequence table with row-level locks;   |
|                            | during concurrent quotation/invoice creation.       | Concurrency-safe, sequential, year-aware allocation.   |
+----------------------------+-----------------------------------------------------+--------------------------------------------------------+
| QuestPDF Engine            | Hardcoded /Users/... macOS paths; system Arial font;| Packaged Unicode fonts; verified Arabic text shaping;  |
|                            | Linux container crashes; corrupted Arabic text.     | Runs reliably in Linux container; visual parity kept.  |
+----------------------------+-----------------------------------------------------+--------------------------------------------------------+
| CORS & Security            | Wildcard AllowAnyOrigin() enabled globally.         | Strict origin whitelist; unauthorized browser origins  |
|                            |                                                     | denied cross-origin access; standard security headers. |
+----------------------------+-----------------------------------------------------+--------------------------------------------------------+
| Financial Hub Queries      | ToListAsync() loads all invoices into server RAM;   | EF Core SQL projections with GROUP BY and SUM();       |
|                            | severe memory spike and OOM risk.                   | Zero unbounded in-memory dataset materialization.      |
+----------------------------+-----------------------------------------------------+--------------------------------------------------------+
| Frontend Client API        | Silently defaults to http://localhost:5042;         | Production build FAILS if VITE_API_BASE_URL missing;   |
|                            | allows build without production API target.         | 0 developer localhost fallbacks in production bundle.  |
+----------------------------+-----------------------------------------------------+--------------------------------------------------------+
| File Uploads               | ServiceRequest attachment upload has no size limit  | Enforced 10MB limit; whitelist MIME validation;        |
|                            | or extension restrictions.                          | Isolated storage directory outside webroot.            |
+----------------------------+-----------------------------------------------------+--------------------------------------------------------+
| Manual WhatsApp Links      | Claims PDF attached; misses 9-digit UAE numbers.    | Clean text matching click-to-chat capabilities;        |
|                            |                                                     | Robust UAE mobile & landline normalization (+971).     |
+-----------------------------------------------------------------------------------------------------------------------------------+
```

---

## 5. Detailed Issue Register (P0 through P3)

```
================================================================================
ISSUE ID: P0-1
Domain: Database & EF Core Startup
Priority: P0 — MUST FIX BEFORE ANY PRODUCTION DEPLOYMENT
Status: CONFIRMED
Evidence: backend/src/Magnavolt.Api/Program.cs:55-85, 113-132
Root Cause: Manual INSERT IGNORE into __EFMigrationsHistory followed by raw DDL commands.
Production Consequence: Total startup failure on any fresh MySQL production database (Table 'invoices' doesn't exist).
Required Change:
  1. Remove all manual raw SQL table creation and migration history inserts from Program.cs.
  2. Baseline existing migration classes to ensure clean application on fresh database.
  3. Ensure Program.cs calls only dbContext.Database.MigrateAsync().
Exact Files Affected:
  - backend/src/Magnavolt.Api/Program.cs
  - backend/src/Magnavolt.Infrastructure/Data/MagnavoltDbContext.cs
  - backend/src/Magnavolt.Infrastructure/Migrations/*
Database Impact: None on existing tables; enables clean schema creation on fresh databases.
Configuration Impact: None.
Security Impact: High (removes unmanaged raw DDL from application bootstrap).
Regression Risk: Low if migrations are verified on staging first.
Acceptance Criteria: A completely blank MySQL database boots the API and all foundational tables are created without errors.
Verification Method: Spin up clean MySQL container, run dotnet run, verify table schema.
Dependencies: None.
Rollback Considerations: Revert Program.cs changes if necessary.
================================================================================
```

```
================================================================================
ISSUE ID: P0-2
Domain: Production Database Configuration
Priority: P0 — MUST FIX BEFORE ANY PRODUCTION DEPLOYMENT
Status: CONFIRMED
Evidence: backend/src/Magnavolt.Api/appsettings.json:1-30, DependencyInjection.cs:19-20
Root Cause: ConnectionStrings section omitted from appsettings.json; fallback to root@localhost.
Production Consequence: Inability to connect to cloud database; fallback to unauthenticated local connection.
Required Change:
  1. Add standard ConnectionStrings:DefaultConnection structure to appsettings.json with placeholder.
  2. Update DependencyInjection.cs to throw InvalidOperationException on startup if DefaultConnection is null/empty.
  3. Disallow fallback to root@localhost in non-Development environments.
Exact Files Affected:
  - backend/src/Magnavolt.Api/appsettings.json
  - backend/src/Magnavolt.Infrastructure/DependencyInjection.cs
Database Impact: None.
Configuration Impact: Mandatory environment variable ConnectionStrings__DefaultConnection in production.
Security Impact: Critical (prevents running with development or unauthenticated credentials).
Regression Risk: Zero.
Acceptance Criteria: Application throws descriptive exception on boot if ConnectionStrings__DefaultConnection is missing.
Verification Method: Run backend with empty connection string; confirm immediate fail-fast termination.
Dependencies: None.
Rollback Considerations: Standard config rollback.
================================================================================
```

```
================================================================================
ISSUE ID: P0-3
Domain: JWT & Authentication Secrets
Priority: P0 — MUST FIX BEFORE ANY PRODUCTION DEPLOYMENT
Status: CONFIRMED
Evidence: backend/src/Magnavolt.Api/appsettings.json:23, JwtTokenGenerator.cs:25
Root Cause: Committed development JWT secret in git repository.
Production Consequence: Total compromise of authentication; forgery of Admin JWT tokens.
Required Change:
  1. Replace committed secret in appsettings.json with a generic template placeholder.
  2. Implement startup validation in Program.cs ensuring JwtSettings:Secret is at least 64 characters and NOT the default dev secret.
  3. Document mandatory injection of JwtSettings__Secret via production environment variables.
Exact Files Affected:
  - backend/src/Magnavolt.Api/appsettings.json
  - backend/src/Magnavolt.Infrastructure/Authentication/JwtTokenGenerator.cs
  - backend/src/Magnavolt.Api/Program.cs
Database Impact: None.
Configuration Impact: Mandatory JwtSettings__Secret environment variable.
Security Impact: Critical (restores cryptographic integrity of user sessions).
Regression Risk: Low; existing tokens invalidated upon key rotation.
Acceptance Criteria: API refuses to start in Production if default dev secret is detected.
Verification Method: Set ASPNETCORE_ENVIRONMENT=Production with default secret; verify startup abort.
Dependencies: None.
Rollback Considerations: Secret re-injection.
================================================================================
```

```
================================================================================
ISSUE ID: P0-4
Domain: Email Notification Engine
Priority: P0 — MUST FIX BEFORE ANY PRODUCTION DEPLOYMENT
Status: CONFIRMED
Evidence: backend/src/Magnavolt.Infrastructure/Notifications/EmailService.cs:52, 120
Root Cause: Null-navigation chains on optional relationships (quotation.ServiceRequest, invoice.Quotation).
Production Consequence: HTTP 500 server crash whenever emailing commercial quotations or commercial/QuickFix invoices.
Required Change:
  1. Refactor SendQuotationEmailAsync to null-coalesce recipient:
     request.OverrideRecipientEmail ?? quotation.ServiceRequest?.Customer?.Email ?? quotation.Customer?.Email.
  2. Refactor SendInvoiceEmailAsync to null-coalesce recipient:
     request.OverrideRecipientEmail ?? invoice.Quotation?.ServiceRequest?.Customer?.Email ?? invoice.Customer?.Email ?? invoice.ServiceRequest?.Customer?.Email.
  3. Return a clean Result.Failure if no email address can be resolved rather than throwing NullReferenceException.
Exact Files Affected:
  - backend/src/Magnavolt.Infrastructure/Notifications/EmailService.cs
Database Impact: None.
Configuration Impact: None.
Security Impact: Eliminates unhandled exception stack trace leakage.
Regression Risk: Zero.
Acceptance Criteria: Calling email endpoints on commercial quotations and direct invoices returns 200/400 cleanly, never 500.
Verification Method: Unit/integration test sending email for quotation without ServiceRequestId.
Dependencies: None.
Rollback Considerations: Simple code revert.
================================================================================
```

```
================================================================================
ISSUE ID: P1-1
Domain: Document Numbering & Sequential Integrity
Priority: P1 — MUST FIX BEFORE PRODUCTION GO-LIVE
Status: CONFIRMED
Evidence: QuotationService.cs:105, 371, InvoiceService.cs:104, 356, ServiceRequestService.cs:66, 927, 1345, QuickFixService.cs:273, 332
Root Cause: Sequence numbers computed via non-atomic CountAsync() + 1.
Production Consequence: Duplicate document numbers generated under concurrent requests, causing unhandled UX_invoices_invoice_number constraint violation crashes and sequence corruption.
Required Change:
  1. Introduce a dedicated sequence generator entity and table: document_sequences (SequenceType, Year, CurrentValue).
  2. Execute atomic increment using raw SQL or pessimistic row locking:
     UPDATE document_sequences SET current_value = current_value + 1 WHERE sequence_type = @type AND year = @year;
     SELECT current_value FROM document_sequences WHERE sequence_type = @type AND year = @year;
  3. Wrap in existing transaction to guarantee unique, sequential, year-aware allocation.
  4. Clarification on Gaps vs Duplicates: The requirement is unique, sequential, year-aware, concurrency-safe, correctly formatted, and transactionally consistent document numbering. Zero gaps under every failure scenario is not an absolute system invariant unless mandated by specific statutory rules, but sequence generation must never produce duplicate or out-of-order document identifiers.
Exact Files Affected:
  - backend/src/Magnavolt.Core/Entities/DocumentSequence.cs (NEW)
  - backend/src/Magnavolt.Infrastructure/Data/Configurations/DocumentSequenceConfiguration.cs (NEW)
  - backend/src/Magnavolt.Infrastructure/Services/DocumentSequenceService.cs (NEW)
  - backend/src/Magnavolt.Application/Common/Interfaces/IDocumentSequenceService.cs (NEW)
  - backend/src/Magnavolt.Infrastructure/Services/QuotationService.cs
  - backend/src/Magnavolt.Infrastructure/Services/InvoiceService.cs
  - backend/src/Magnavolt.Infrastructure/Services/ServiceRequestService.cs
  - backend/src/Magnavolt.Infrastructure/Services/QuickFixService.cs
Database Impact: New table document_sequences with seed records for existing year sequence baselines.
Configuration Impact: None.
Security Impact: High (prevents race conditions and invoice number collision denial of service).
Regression Risk: Medium; sequence formatting must exactly match existing patterns (INV-YYYY-XXXX, QT-YYYY-XXXX).
Acceptance Criteria: 50 concurrent invoice creation requests generate 50 strictly unique document numbers in sequential order with 0 duplicate-key failures.
Verification Method: Run parallel integration test spawning 50 concurrent invoice generation tasks.
Dependencies: P0-1 (Database migrations).
Rollback Considerations: Sequence table can be seeded from MAX() of existing tables if needed.
================================================================================
```

```
================================================================================
ISSUE ID: P1-2
Domain: QuestPDF & Document Engine
Priority: P1 — MUST FIX BEFORE PRODUCTION GO-LIVE
Status: CONFIRMED
Evidence: PdfSharedComponents.cs:70-75, 122-123, InvoicePdfDocument.cs:26, QuotationPdfDocument.cs:26
Root Cause: Hardcoded local macOS developer filesystem paths; reliance on unbundled system Arial fonts; unverified Arabic font registration and text shaping on Linux.
Production Consequence: PDF generation failure or missing images in Linux Docker containers; corrupted, reversed, or blank box (□□□) rendering of Arabic customer details and legal titles.
Required Change:
  1. Remove all /Users/hadishukoor/... paths.
  2. State requirement as packaged Unicode fonts, reliable Arabic shaping/fallback, Linux compatibility, and visual parity with existing MAGNAVOLT PDFs.
  3. Confirm exact QuestPDF API and font-registration implementation against the currently installed package version (QuestPDF 2026.7.2) during implementation.
  4. Configure QuestPDF default styles with font fallback chain supporting English and Arabic text.
  5. Resolve logo and seal SVG assets strictly from AppContext.BaseDirectory / wwwroot.
Exact Files Affected:
  - backend/src/Magnavolt.Infrastructure/Pdf/PdfSharedComponents.cs
  - backend/src/Magnavolt.Infrastructure/Pdf/PdfService.cs
  - backend/src/Magnavolt.Infrastructure/Pdf/QuotationPdfDocument.cs
  - backend/src/Magnavolt.Infrastructure/Pdf/InvoicePdfDocument.cs
  - backend/src/Magnavolt.Infrastructure/Pdf/CustomerSoaPdfDocument.cs
  - backend/src/Magnavolt.Infrastructure/Magnavolt.Infrastructure.csproj (Asset bundling)
Database Impact: None.
Configuration Impact: None.
Security Impact: Prevents information leakage via filesystem path errors.
Regression Risk: Low; visual styling must be verified against existing Grand Continental Hotel sample (CQ-2026-0002).
Acceptance Criteria: PDF generation succeeds inside a minimal Linux Alpine/Debian Docker container, rendering clean Arabic and English text with official digital seal and full visual parity.
Verification Method: Build Docker container, execute PDF generation endpoint, inspect rendered binary.
Dependencies: None.
Rollback Considerations: Revert font registration logic.
================================================================================
```

```
================================================================================
ISSUE ID: P1-3
Domain: CORS & HTTP Security
Priority: P1 — MUST FIX BEFORE PRODUCTION GO-LIVE
Status: CONFIRMED
Evidence: backend/src/Magnavolt.Api/Program.cs:12-20
Root Cause: Global AllowAnyOrigin() CORS policy.
Production Consequence: Allows arbitrary malicious web origins to perform cross-origin requests.
Required Change:
  1. Configure environment-driven CORS policy:
     In Production, read Cors:AllowedOrigins from configuration.
  2. Allow AllowCredentials() only with explicit authorized origins.
  3. Retain localhost origins for Development environment only.
Exact Files Affected:
  - backend/src/Magnavolt.Api/Program.cs
  - backend/src/Magnavolt.Api/appsettings.json
Database Impact: None.
Configuration Impact: Mandatory Cors:AllowedOrigins setting.
Security Impact: High (mitigates unauthorized cross-origin API abuse).
Regression Risk: High if production origin is misconfigured (frontend blocked from calling API).
Acceptance Criteria: Authorized production origins receive the correct CORS headers (Access-Control-Allow-Origin, Allow-Credentials) and unauthorized browser origins do not receive permission to perform cross-origin API calls.
Verification Method: Test cross-origin API requests from unauthorized origin (verify rejection/no CORS headers) and authorized production origin (verify valid headers).
Dependencies: None.
Rollback Considerations: Adjust allowed origins in configuration without rebuilding.
================================================================================
```

```
================================================================================
ISSUE ID: P1-4
Domain: Performance & Database Query Hardening
Priority: P1 — MUST FIX BEFORE PRODUCTION GO-LIVE
Status: CONFIRMED
Evidence: backend/src/Magnavolt.Infrastructure/Services/FinancialService.cs:137-145
Root Cause: ToListAsync() loads entire invoices and service_requests tables into web server RAM.
Production Consequence: Massive memory spike and Out-Of-Memory (OOM) process termination as records scale.
Required Change:
  1. Rewrite GetAllAccountsAsync to perform aggregation inside MySQL via EF Core LINQ GroupBy and Sum().
  2. Implement database-level pagination (Skip / Take) for account listings.
  3. Avoid loading unrelated entity graphs into memory.
Exact Files Affected:
  - backend/src/Magnavolt.Infrastructure/Services/FinancialService.cs
Database Impact: None.
Configuration Impact: None.
Security Impact: Prevents Denial of Service via memory exhaustion.
Regression Risk: Low; calculated account balances must match existing SOA values.
Acceptance Criteria: API response time remains < 100ms when database contains 50,000 invoices; RAM usage remains flat.
Verification Method: Benchmark query execution with 10,000 synthetic invoice rows.
Dependencies: None.
Rollback Considerations: Code revert.
================================================================================
```

```
================================================================================
ISSUE ID: P1-5
Domain: Session Security & Refresh Token Lifecycle
Priority: P1 — MUST FIX BEFORE PRODUCTION GO-LIVE
Status: CONFIRMED
Evidence: AuthenticationService.cs:87, 193, useAuthStore.ts:31-45
Root Cause: Hardcoded DateTime.UtcNow.AddYears(100) refresh token expiry. Tokens stored in plain localStorage.
Production Consequence: Stolen refresh tokens grant perpetual administrative access; violation of security best practices.
Required Change:
  1. Enforce JwtSettings:RefreshTokenExpiryDays (14 days) in AuthenticationService.cs for both login and rotation.
  2. Implement refresh token revocation upon explicit logout or password change.
  3. Retain current localStorage architecture for current release to avoid frontend breaking changes, but enforce token rotation and absolute 14-day expiry.
Exact Files Affected:
  - backend/src/Magnavolt.Infrastructure/Authentication/AuthenticationService.cs
Database Impact: None (refresh_tokens table already has ExpiresAt column).
Configuration Impact: Verify JwtSettings:RefreshTokenExpiryDays is set to 14.
Security Impact: Critical (limits session hijack exposure window).
Regression Risk: Medium; users will need to re-authenticate after 14 days of inactivity.
Acceptance Criteria: Refresh tokens stored in DB have ExpiresAt set to 14 days from creation; expired tokens rejected on refresh.
Verification Method: Test token refresh with expired token; verify 401 Unauthorized.
Dependencies: None.
Rollback Considerations: Extend expiry days via configuration if needed.
================================================================================
```

```
================================================================================
ISSUE ID: P1-6
Domain: Frontend Production API Configuration & Build Guard
Priority: P1 — MUST FIX BEFORE PRODUCTION GO-LIVE
Status: CONFIRMED
Evidence: frontend/src/services/apiClient.ts:8, frontend/vite.config.ts
Root Cause: Silent fallback to http://localhost:5042 when VITE_API_BASE_URL is unset; no build failure check.
Production Consequence: Built production bundle sends API calls to end-user's local machine; application completely non-functional in production.
Required Change:
  1. Production builds MUST FAIL when VITE_API_BASE_URL is missing or empty. A console.error alone is insufficient.
  2. Implement build-time preflight validation in vite.config.ts or pre-build script that aborts npm run build with a non-zero exit code if VITE_API_BASE_URL is missing or points to localhost during production builds.
  3. Create .env.production.example documenting required build arguments.
  4. Verify the final production bundle contains no developer localhost API fallback strings.
Exact Files Affected:
  - frontend/src/services/apiClient.ts
  - frontend/vite.config.ts
  - frontend/.env.production.example (NEW)
Database Impact: None.
Configuration Impact: Mandatory VITE_API_BASE_URL at frontend build time.
Security Impact: Prevents traffic leakage to unencrypted localhost endpoints.
Regression Risk: Zero.
Acceptance Criteria: Running npm run build without VITE_API_BASE_URL exits with non-zero error; verified production bundle contains 0 localhost:5042 strings.
Verification Method: Execute build with unset VITE_API_BASE_URL (confirm failure); execute with valid URL and grep dist/assets/*.js for localhost.
Dependencies: None.
Rollback Considerations: Re-build frontend with correct env var.
================================================================================
```

```
================================================================================
ISSUE ID: P1-7
Domain: Dependency Vulnerability Remediation
Priority: P1 — MUST FIX BEFORE PRODUCTION GO-LIVE
Status: CONFIRMED
Evidence: backend/src/Magnavolt.Infrastructure/Magnavolt.Infrastructure.csproj:30
Root Cause: Transitive dependency WebPush 1.0.12 pulls vulnerable Newtonsoft.Json 10.0.3 (GHSA-5crp-9r3c-p9vr).
Production Consequence: Known security vulnerability flag in production compliance scans; potential DoS.
Required Change:
  1. Add direct PackageReference to Newtonsoft.Json Version="13.0.3" in Magnavolt.Infrastructure.csproj to override transitive reference.
  2. Verify dotnet build succeeds with 0 security warnings.
Exact Files Affected:
  - backend/src/Magnavolt.Infrastructure/Magnavolt.Infrastructure.csproj
Database Impact: None.
Configuration Impact: None.
Security Impact: Resolves high-severity CVE.
Regression Risk: Very low; WebPush operates cleanly with modern Newtonsoft.Json.
Acceptance Criteria: dotnet build completes with 0 warnings.
Verification Method: Run dotnet build backend/Magnavolt.sln; verify NU1903 is gone.
Dependencies: None.
Rollback Considerations: Package version revert.
================================================================================
```

```
================================================================================
ISSUE ID: P2-1
Domain: Manual WhatsApp Deep Links & Phone Formatting
Priority: P2 — IMPORTANT HARDENING / PRE-LAUNCH
Status: CONFIRMED
Evidence: backend/src/Magnavolt.Infrastructure/Notifications/WhatsAppUrlService.cs:46, 103, 128-142
Root Cause: Pre-filled text claims "PDF attached" (unsupported by wa.me); phone cleaner drops 9-digit UAE numbers.
Production Consequence: Customer confusion regarding missing PDF attachment; phone numbers failing to open chat.
Required Change:
  1. Update message templates to remove "Please find the PDF attached" and replace with:
     "Your quotation / invoice has been generated. You may download your document from your customer portal or contact us directly."
  2. Enhance CleanPhoneNumber to handle 9-digit UAE numbers (5XXXXXXXX -> 9715XXXXXXXX) and landlines (02XXXXXXX -> 9712XXXXXXX, 04XXXXXXX -> 9714XXXXXXX).
Exact Files Affected:
  - backend/src/Magnavolt.Infrastructure/Notifications/WhatsAppUrlService.cs
Database Impact: None.
Configuration Impact: None.
Security Impact: None.
Regression Risk: Low; manual deep links remain 100% functional.
Acceptance Criteria: Clicking WhatsApp action on 9-digit and landline numbers opens correct wa.me link with accurate message text.
Verification Method: Unit tests for phone numbers: 0501234567, 501234567, 026781234, +971501234567.
Dependencies: None.
Rollback Considerations: Revert string changes.
================================================================================
```

```
================================================================================
ISSUE ID: P2-2
Domain: Company Profile & TRN Consistency
Priority: P2 — IMPORTANT HARDENING / PRE-LAUNCH
Status: CONFIRMED
Evidence: CompanyService.cs:22-38, ClientCompanyService.cs:33-40, InvoiceService.cs:115
Root Cause: Hardcoded TRN discrepancies across services (100492837100003 vs 100492817200003); "Dubai" vs "Abu Dhabi" mismatches.
Production Consequence: Inconsistent legal tax credentials displayed across generated documents.
Required Change:
  1. Consolidate official corporate profile into a single authoritative database record in companies table (Id = 1):
     Name: MAGNAVOLT Technical Services L.L.C - S.P.C
     TRN: Authoritative TRN from corporate trade license
     Address: Musaffah 32, Abu Dhabi, UAE
     Bank: RAK Bank, IBAN: AE100400000039375724001
  2. Ensure all PDF documents and services query company Id = 1 rather than relying on disparate hardcoded fallbacks.
Exact Files Affected:
  - backend/src/Magnavolt.Infrastructure/Services/CompanySettingsService.cs
  - backend/src/Magnavolt.Infrastructure/Services/ClientCompanyService.cs
  - backend/src/Magnavolt.Infrastructure/Services/InvoiceService.cs
Database Impact: Update companies row 1 with official coordinates.
Configuration Impact: None.
Security Impact: Legal and tax compliance.
Regression Risk: Low.
Acceptance Criteria: All quotations, tax invoices, and SOA documents display identical, verified Abu Dhabi coordinates and TRN.
Verification Method: Generate quotation and invoice PDFs; inspect rendered company header.
Dependencies: None.
Rollback Considerations: Database update.
================================================================================
```

```
================================================================================
ISSUE ID: P2-3
Domain: Customer Management Capabilities
Priority: P2 — IMPORTANT HARDENING / PRE-LAUNCH
Status: CONFIRMED
Evidence: backend/src/Magnavolt.Api/Controllers/CustomersController.cs:1-86
Root Cause: Missing PUT (Update) and DELETE (Archive) endpoints in CustomersController.
Production Consequence: Inability to correct typos in customer name, phone, email, or TRN via UI.
Required Change:
  1. Add UpdateCustomerAsync endpoint (PUT /api/customers/{id}) with UpdateCustomerDto.
  2. Add ArchiveCustomerAsync endpoint (DELETE /api/customers/{id}) performing soft-delete (IsArchived = true).
Exact Files Affected:
  - backend/src/Magnavolt.Api/Controllers/CustomersController.cs
  - backend/src/Magnavolt.Application/Common/Interfaces/ICustomerService.cs
  - backend/src/Magnavolt.Infrastructure/Services/CustomerService.cs
Database Impact: None (IsArchived column already exists on customers table).
Configuration Impact: None.
Security Impact: Gated by [Authorize(Policy = "RequireTechnicianOrAdmin")].
Regression Risk: Low.
Acceptance Criteria: Admin can edit customer name and email, and soft-delete customer via API.
Verification Method: Execute PUT /api/customers/{id} with updated phone; verify update in DB.
Dependencies: None.
Rollback Considerations: Remove controller action.
================================================================================
```

```
================================================================================
ISSUE ID: P2-4
Domain: System Audit Logs Querying & Pagination
Priority: P2 — IMPORTANT HARDENING / PRE-LAUNCH
Status: CONFIRMED
Evidence: DashboardController.cs:33-38, frontend/src/pages/admin/AuditLogsList.tsx:24
Root Cause: Audit logs view queries dashboard recent activity endpoint hardcoded to limit=50.
Production Consequence: Operators cannot inspect historical audit records beyond the last 50 events.
Required Change:
  1. Introduce dedicated AuditLogsController (GET /api/audit-logs) with pagination (page, pageSize), date filters (from, to), and entity search.
  2. Update frontend AuditLogsList.tsx to support pagination controls.
Exact Files Affected:
  - backend/src/Magnavolt.Api/Controllers/AuditLogsController.cs (NEW)
  - backend/src/Magnavolt.Application/Common/Interfaces/IAuditLogService.cs
  - backend/src/Magnavolt.Infrastructure/Services/AuditLogService.cs
  - frontend/src/pages/admin/AuditLogsList.tsx
Database Impact: None (audit_logs table already indexed by CreatedAt).
Configuration Impact: None.
Security Impact: Improves forensic auditability.
Regression Risk: Low.
Acceptance Criteria: Audit log page supports navigating beyond first 50 entries with date range filtering.
Verification Method: Test query with page=2, pageSize=25.
Dependencies: None.
Rollback Considerations: Revert UI changes.
================================================================================
```

```
================================================================================
ISSUE ID: P2-7
Domain: File Upload Security
Priority: P2 — IMPORTANT HARDENING / PRE-LAUNCH
Status: CONFIRMED
Evidence: backend/src/Magnavolt.Api/Controllers/ServiceRequestsController.cs:258-283
Root Cause: Service request attachment upload lacks file size limit and MIME/extension whitelist.
Production Consequence: Exposure to disk exhaustion and potential upload of unverified executable payloads.
Required Change:
  1. Enforce maximum file size of 10MB (file.Length > 10 * 1024 * 1024).
  2. Enforce extension whitelist: .pdf, .jpg, .jpeg, .png, .webp, .docx.
  3. Validate content type header against allowed MIME types.
Exact Files Affected:
  - backend/src/Magnavolt.Api/Controllers/ServiceRequestsController.cs
Database Impact: None.
Configuration Impact: None.
Security Impact: Prevents denial of service and file upload vulnerabilities.
Regression Risk: Zero.
Acceptance Criteria: Uploading a .exe file or a file > 10MB returns 400 Bad Request.
Verification Method: Attempt upload with large file and rejected extension.
Dependencies: None.
Rollback Considerations: Code revert.
================================================================================
```

```
================================================================================
ISSUE ID: P3-1
Domain: Code Hygiene
Priority: P3 — NON-BLOCKING IMPROVEMENT / DEFERRED
Status: CONFIRMED
Evidence: backend/magnavolt.db
Root Cause: Orphaned 0-byte SQLite database artifact left over from initial prototyping.
Production Consequence: Minor clutter; developer confusion.
Required Change: Delete backend/magnavolt.db from repository and ensure *.db is in .gitignore.
Exact Files Affected: backend/magnavolt.db (DELETE)
Database Impact: Zero.
Configuration Impact: None.
Security Impact: None.
Regression Risk: Zero.
Acceptance Criteria: File removed from repository.
Verification Method: git status.
Dependencies: None.
Rollback Considerations: None.
================================================================================
```

```
================================================================================
ISSUE ID: P3-3
Domain: Client Session Idle Timeout
Priority: P3 — NON-BLOCKING IMPROVEMENT / DEFERRED
Status: CONFIRMED
Evidence: frontend/src/store/useAuthStore.ts
Root Cause: No client-side activity listener to clear tokens after prolonged user inactivity.
Production Consequence: Workstations left unattended remain logged in until access token expires.
Required Change: Add an idle timer (e.g. 30 minutes of no user interaction) in frontend layout that triggers logout.
Exact Files Affected: frontend/src/components/layout/AppLayout.tsx
Database Impact: None.
Configuration Impact: None.
Security Impact: Physical security enhancement.
Regression Risk: Low.
Acceptance Criteria: User is logged out after 30 minutes of complete inactivity.
Verification Method: Test idle timer in browser.
Dependencies: None.
Rollback Considerations: Code revert.
================================================================================
```

---

## 6. Implementation Phasing & Dependency Graph

```
================================================================================
PHASE 0: Baseline & Safety Capture
  ├── Capture Git branch, commit SHA, build & test baseline
  └── Output: BASELINE_AUDIT_STATE.json
       ↓
PHASE 1: Critical Production Blockers (P0 Remediation)
  ├── P0-1: Remove Program.cs migration tampering & repair DB migration runner
  ├── P0-2: Fix connection string configuration & fail-fast startup check
  ├── P0-3: Externalize JWT secret & validate minimum entropy
  └── P0-4: Fix EmailService null-navigation crash on commercial documents
       ↓
PHASE 2: Database & Data Integrity Standardization
  ├── P1-1: Implement atomic DocumentSequenceService (concurrency-safe numbers)
  ├── P2-5: Reconcile commercial invoice items with inventory & stock movements
  └── Clean up unreferenced SQL DDL scripts
       ↓
PHASE 3: Authentication & Security Hardening
  ├── P1-5: Enforce 14-day refresh token expiry & clean token revocation
  ├── P1-3: Restrict production CORS to verified domain origins
  ├── P2-6: Fix hardcoded UserId=1 audit attribution across services
  └── P2-7: Enforce file upload size limits (10MB) & extension whitelist
       ↓
PHASE 4: Document & PDF Engine Productionization
  ├── P1-2: Remove hardcoded /Users/... macOS developer paths
  ├── Package embedded Unicode fonts (Noto Sans / Noto Sans Arabic or equivalent)
  ├── Configure text shaping for bilingual English/Arabic invoices
  └── Verify QuestPDF rendering inside Linux Docker container
       ↓
PHASE 5: Backend Reliability, Audit & Performance Hardening
  ├── P1-4: Rewrite FinancialService.GetAllAccountsAsync to use SQL aggregations
  ├── P1-7: Upgrade Newtonsoft.Json to 13.0.3 (resolve GHSA vulnerability)
  ├── P2-2: Consolidate official corporate profile & TRN in database
  ├── P2-3: Add Customer Update & Archive endpoints
  └── P2-4: Add paginated Audit Logs API endpoint & frontend pagination
       ↓
PHASE 6: Frontend Production Configuration & Build Guard
  ├── P1-6: Build fails fast if VITE_API_BASE_URL missing; eliminate localhost fallback
  ├── Create .env.production.example template
  └── P2-1: Update manual WhatsApp deep-link templates & UAE phone cleaner
       ↓
PHASE 7: Observability, Backups & Infrastructure Readiness
  ├── Configure Serilog JSON structured logging with TraceId
  ├── Implement /healthz (liveness) and /readyz (readiness with DB ping)
  ├── Document MySQL automated backup & PITR binlog procedure
  └── Prepare production Dockerfile & reverse-proxy Nginx configuration
       ↓
PHASE 8: Staging Deployment & Multi-Platform Verification
  ├── Deploy backend to staging Linux environment
  ├── Deploy frontend to staging web host
  └── Execute staging smoke tests & migration verification on clean database
       ↓
PHASE 9: Comprehensive End-to-End UAT & Quality Gates
  ├── Execute full business workflow test matrix & security verification tests
  ├── Verify Grand Continental Hotel quotation CQ-2026-0002 math & PDF layout
  └── Validate manual WhatsApp deep-link generation across all document types
       ↓
PHASE 10: Production Go-Live Readiness Gate
  ├── Sign off all readiness checklist criteria (P0=0, P1=0)
  └── Authorize production cutover
       ↓
PHASE 11: FUTURE — WhatsApp Automation Phase (Isolated Architecture)
  └── Implement Meta WhatsApp Business Cloud API (Post-Launch)
================================================================================
```

---

## 7. Execution Batches (Implementation Details)

To ensure controlled execution, implementation will be executed in **7 distinct batches**.

---

### Batch 1: Critical Blockers (P0 Remediation)
- **Scope:** Resolve startup crashes, configuration gaps, and email null crashes.
- **Files Affected:**
  - `backend/src/Magnavolt.Api/Program.cs`
  - `backend/src/Magnavolt.Api/appsettings.json`
  - `backend/src/Magnavolt.Infrastructure/DependencyInjection.cs`
  - `backend/src/Magnavolt.Infrastructure/Notifications/EmailService.cs`
  - `backend/src/Magnavolt.Infrastructure/Authentication/JwtTokenGenerator.cs`
- **Key Changes:**
  1. Remove lines 55–132 from `Program.cs`. Replace with clean `await dbContext.Database.MigrateAsync();`.
  2. Add `ConnectionStrings` section to `appsettings.json`. Update `DependencyInjection.cs` to throw if connection string is missing in Production.
  3. Replace committed secret with placeholder and validate secret length $\ge 64$ in Production.
  4. Fix null-safe navigation in `EmailService.cs:52, 120`.
- **Verification:**
  - `dotnet build backend/Magnavolt.sln`
  - Run against empty MySQL database; confirm all foundational tables create cleanly.
  - Execute quotation email test with commercial quotation DTO; confirm 0 null reference exceptions.
- **Completion Condition:** API boots on fresh database, validates config, and emails commercial documents without HTTP 500.

---

### Batch 2: Database Sequences & Data Integrity (P1-1, P2-5)
- **Scope:** Replace naive `CountAsync() + 1` with atomic database sequence generation.
- **Files Affected:**
  - `backend/src/Magnavolt.Core/Entities/DocumentSequence.cs` (NEW)
  - `backend/src/Magnavolt.Infrastructure/Data/Configurations/DocumentSequenceConfiguration.cs` (NEW)
  - `backend/src/Magnavolt.Application/Common/Interfaces/IDocumentSequenceService.cs` (NEW)
  - `backend/src/Magnavolt.Infrastructure/Services/DocumentSequenceService.cs` (NEW)
  - `backend/src/Magnavolt.Infrastructure/Services/QuotationService.cs`
  - `backend/src/Magnavolt.Infrastructure/Services/InvoiceService.cs`
  - `backend/src/Magnavolt.Infrastructure/Services/ServiceRequestService.cs`
  - `backend/src/Magnavolt.Infrastructure/Services/QuickFixService.cs`
  - `backend/src/Magnavolt.Infrastructure/Data/MagnavoltDbContext.cs`
- **Key Changes:**
  1. Create `document_sequences` table via clean EF Core migration.
  2. Implement atomic `GetNextSequenceAsync(SequenceType type, int year)` using atomic database increment.
  3. Update `QuotationService`, `InvoiceService`, and `ServiceRequestService` to consume the sequence service within existing transactions.
- **Verification:**
  - Execute parallel integration script generating 30 invoices concurrently; assert 0 duplicate numbers and correct sequential allocation.
- **Completion Condition:** Concurrency-safe document numbering across all workflows.

---

### Batch 3: Security & Session Hardening (P1-3, P1-5, P2-7)
- **Scope:** Secure refresh token lifecycles, configure CORS, and restrict file uploads.
- **Files Affected:**
  - `backend/src/Magnavolt.Infrastructure/Authentication/AuthenticationService.cs`
  - `backend/src/Magnavolt.Api/Program.cs`
  - `backend/src/Magnavolt.Api/Controllers/ServiceRequestsController.cs`
- **Key Changes:**
  1. Change refresh token expiry from `AddYears(100)` to `AddDays(14)`.
  2. Update CORS to enforce origin matching from `Cors:AllowedOrigins` in Production.
  3. Enforce 10MB limit and extension whitelist on service request attachments.
- **Verification:**
  - Test refresh token expiration; verify 14-day expiry in database.
  - Test cross-origin request from unauthorized domain; verify rejection.
  - Attempt upload of `.exe` and 15MB file; verify 400 Bad Request.
- **Completion Condition:** All security audit items pass automated verification.

---

### Batch 4: PDF Engine Productionization & Linux/Arabic Support (P1-2)
- **Scope:** Enable QuestPDF to render reliably in Linux containers with full Arabic support and visual parity.
- **Files Affected:**
  - `backend/src/Magnavolt.Infrastructure/Pdf/PdfSharedComponents.cs`
  - `backend/src/Magnavolt.Infrastructure/Pdf/PdfService.cs`
  - `backend/src/Magnavolt.Infrastructure/Pdf/QuotationPdfDocument.cs`
  - `backend/src/Magnavolt.Infrastructure/Pdf/InvoicePdfDocument.cs`
  - `backend/src/Magnavolt.Infrastructure/Pdf/CustomerSoaPdfDocument.cs`
  - `backend/src/Magnavolt.Infrastructure/Magnavolt.Infrastructure.csproj`
- **Key Changes:**
  1. Remove hardcoded `/Users/hadishukoor/...` paths.
  2. Package Unicode fonts supporting Latin and Arabic scripts as assets.
  3. Register fonts globally in `PdfService` initialization using the appropriate QuestPDF API confirmed against version `2026.7.2`.
  4. Configure document default text style to use Unicode fonts with reliable Arabic text shaping and fallback.
- **Verification:**
  - Build and execute inside Linux Docker container (`mcr.microsoft.com/dotnet/aspnet:10.0-alpine` or `bookworm-slim`).
  - Generate quotation PDF for Grand Continental Hotel (`CQ-2026-0002`); verify clean layout, vector seal, and Arabic rendering.
- **Completion Condition:** Document generation verified on Linux container runtime with full visual parity.

---

### Batch 5: Performance, Audit & Dependency Upgrades (P1-4, P1-7, P2-2, P2-3, P2-4)
- **Scope:** Optimize financial queries, resolve package vulnerability, and add missing customer/audit APIs.
- **Files Affected:**
  - `backend/src/Magnavolt.Infrastructure/Services/FinancialService.cs`
  - `backend/src/Magnavolt.Infrastructure/Magnavolt.Infrastructure.csproj`
  - `backend/src/Magnavolt.Api/Controllers/CustomersController.cs`
  - `backend/src/Magnavolt.Api/Controllers/AuditLogsController.cs` (NEW)
  - `backend/src/Magnavolt.Infrastructure/Services/CompanySettingsService.cs`
- **Key Changes:**
  1. Rewrite `FinancialService.GetAllAccountsAsync` using SQL LINQ projections.
  2. Add `Newtonsoft.Json 13.0.3` to override vulnerable transitive dependency.
  3. Implement `PUT /api/customers/{id}` and `DELETE /api/customers/{id}` (soft-delete).
  4. Add paginated `GET /api/audit-logs` controller.
- **Verification:**
  - `dotnet build` confirms 0 vulnerabilities.
  - Verify account balance query execution plan in MySQL.
- **Completion Condition:** Fast financial queries, clean dependency graph, complete customer management.

---

### Batch 6: Frontend Configuration, Build Guard & Manual WhatsApp Polish (P1-6, P2-1)
- **Scope:** Enforce production build failure if API base URL is missing; eliminate localhost fallbacks; refine WhatsApp formatting.
- **Files Affected:**
  - `frontend/src/services/apiClient.ts`
  - `frontend/vite.config.ts`
  - `frontend/.env.production.example` (NEW)
  - `frontend/src/pages/admin/AuditLogsList.tsx`
  - `backend/src/Magnavolt.Infrastructure/Notifications/WhatsAppUrlService.cs`
- **Key Changes:**
  1. Implement build preflight validation in `vite.config.ts` ensuring `npm run build` exits with non-zero error if `VITE_API_BASE_URL` is missing.
  2. Remove developer localhost fallback strings from production bundle.
  3. Enhance `WhatsAppUrlService.CleanPhoneNumber` for 9-digit UAE numbers and landlines.
  4. Update WhatsApp message text to remove "PDF attached" promise.
  5. Connect frontend `AuditLogsList.tsx` to new paginated endpoint.
- **Verification:**
  - Run `npm run build` without env var (verify build aborts). Run with env var; verify bundle contains 0 `localhost:5042` references.
  - Verify generated WhatsApp URLs format phone numbers accurately for +971.
- **Completion Condition:** Hardened frontend build pipeline and polished manual WhatsApp links.

---

### Batch 7: Observability, Backups & Container Deployment (Phase 7–10)
- **Scope:** Containerization, health checks, backup scripts, and staging verification.
- **Files Affected:**
  - `backend/src/Magnavolt.Api/Program.cs` (Health check endpoints)
  - `Dockerfile` (NEW)
  - `docker-compose.prod.yml` (NEW)
  - `scripts/backup-db.sh` (NEW)
- **Key Changes:**
  1. Add `/healthz` and `/readyz` endpoints with EF Core database check.
  2. Create production multi-stage Dockerfile for .NET 10 API.
  3. Create automated MySQL backup script with client-side encryption.
  4. Execute full UAT test matrix on staging.
- **Completion Condition:** All quality gates pass; system marked READY FOR PRODUCTION.

---

## 8. Database Safety & Migration Strategy

### 8.1 Strict Migration Safety Invariants (Zero Destructive Operations)
1. **Never drop existing tables or columns:** All migration steps must be additive or backward-compatible.
2. **Never truncate or delete business data:** Historical quotations, invoices, service requests, and customers must remain intact.
3. **Never blindly edit, reset, delete, or regenerate `__EFMigrationsHistory`:** The migration history table reflects schema lineage and must not be tampered with.
4. **Mandatory Schema Comparison:** Before any migration-history reconciliation is applied, compare EF Core migration snapshots and model metadata against the actual live database schema (`information_schema.tables`, `columns`, `indexes`).
5. **Mandatory Pre-Migration Database Backup:** A verified logical backup (`mysqldump`) must be executed immediately before running migrations in any environment.
6. **Mandatory Pre-Deployment Testing on Database Copy:** All migrations must be tested against a cloned staging copy of the production database before executing on production.
7. **Dual Migration Verification:** Both fresh-database initialization (empty DB) and existing-database incremental upgrade tests are required.

### 8.2 Environment Handling Protocol
```
+---------------------------------------------------------------------------------------+
|                               ENVIRONMENT HANDLING MATRIX                             |
+---------------------+-----------------------------------------------------------------+
| ENVIRONMENT         | EXECUTION STRATEGY                                              |
+---------------------+-----------------------------------------------------------------+
| 1. Fresh Database   | - dbContext.Database.MigrateAsync() applies all migrations      |
|    (New Cloud DB)   |   sequentially from initial migration forward.                  |
|                     | - Creates all foundational tables, foreign keys, and indexes.   |
|                     | - Result: Clean schema without raw SQL startup hacks.           |
+---------------------+-----------------------------------------------------------------+
| 2. Staging Database | - Restore production snapshot onto staging database copy.       |
|    (Replica Test)   | - Run dotnet ef database update.                                |
|                     | - Verify pending migrations apply without data corruption.      |
+---------------------+-----------------------------------------------------------------+
| 3. Existing Dev DB  | - Inspect __EFMigrationsHistory; reconcile any missing history  |
|    (Current Data)   |   entries only after verifying physical table structure.        |
|                     | - Apply pending migrations without touching existing rows.       |
+---------------------+-----------------------------------------------------------------+
| 4. Production DB    | - Mandatory backup prior to deployment (mysqldump).             |
|    (Live Operations)| - Apply migrations via automated deployment pipeline.           |
|                     | - If migration fails, transaction rolls back automatically.     |
+---------------------+-----------------------------------------------------------------+
```

### 8.3 Rollback & Recovery Protocol
1. EF Core relational migrations execute within a database transaction; failed migrations roll back automatically.
2. In the event of an unrecoverable failure:
   ```bash
   # Restore verified pre-migration snapshot
   mysql -u magnavolt_admin -p magnavolt_db < /backups/pre_deployment_snapshot.sql
   ```
3. Revert deployment image to previous release tag.

---

## 9. Comprehensive Production Verification Test Matrix

Every test must be executed and signed off during Phase 9 UAT.

### 9.1 Functional & Business Workflow Tests

| Domain | Test ID | Description | Inputs / Action | Expected Result | Status |
| :--- | :---: | :--- | :--- | :--- | :---: |
| **Authentication** | `TC-AUTH-01` | Admin Login | Valid admin email & password | 200 OK, JWT returned, refresh token stored (14-day expiry) | `PENDING` |
| | `TC-AUTH-02` | Technician Login | Valid technician email & password | 200 OK, Technician role claims, active status verified | `PENDING` |
| | `TC-AUTH-03` | Invalid Credentials | Incorrect password | 401 Unauthorized, generic error message | `PENDING` |
| | `TC-AUTH-04` | Token Refresh | Valid refresh token, expired JWT | 200 OK, new access token issued, refresh token rotated | `PENDING` |
| | `TC-AUTH-05` | Revoked Token | Re-using old rotated refresh token | 401 Unauthorized, session revoked | `PENDING` |
| | `TC-AUTH-06` | Explicit Logout | `POST /api/auth/logout` | 200 OK, refresh token marked Revoked in DB | `PENDING` |
| | `TC-AUTH-07` | RBAC Isolation | Technician calls `POST /api/company` | 403 Forbidden | `PENDING` |
| **Service Request**| `TC-SR-01` | Create SR | Valid customer, title, description | 201 Created, formatted `SR-2026-XXXX` assigned | `PENDING` |
| | `TC-SR-02` | Assign Staff | Assign technician ID | 200 OK, status changes to `Assigned`, audit logged | `PENDING` |
| | `TC-SR-03` | File Attachment | Upload 2MB JPG photo | 200 OK, stored with GUID, secure download URL | `PENDING` |
| **Quotation** | `TC-QT-01` | Grand Continental Hotel | 16 line items, Subtotal AED 4,197.00 | 201 Created, subtotal matches 4,197.00, 5% VAT calculated | `PENDING` |
| | `TC-QT-02` | Commercial Quotation | Direct client quotation (no SR) | 201 Created, formatted `CQ-2026-XXXX` | `PENDING` |
| | `TC-QT-03` | Concurrent Creation | 30 simultaneous quotation creations | 30 unique numbers generated, 0 duplicate key failures | `PENDING` |
| | `TC-QT-04` | Quotation PDF | `GET /api/quotations/{id}/pdf` | Clean binary PDF stream, Unicode fonts, vector seal rendered | `PENDING` |
| | `TC-QT-05` | Email Quotation | Commercial quotation email dispatch | 200 OK, recipient resolved from client email, 0 null crashes | `PENDING` |
| | `TC-QT-06` | Manual WhatsApp | Click WhatsApp share on quotation | Opens `wa.me/971...` with clean message, phone normalized | `PENDING` |
| **Invoicing** | `TC-INV-01` | Convert from Quotation | Approved quotation ID | 201 Created, line items cloned, quotation status `Invoiced` | `PENDING` |
| | `TC-INV-02` | Commercial Invoice | Direct corporate invoice | 201 Created, unified `INV-2026-XXXX` series, VAT 5% | `PENDING` |
| | `TC-INV-03` | Concurrent Creation | 50 simultaneous invoice creations | 50 unique sequential invoice numbers, 0 failures | `PENDING` |
| | `TC-INV-04` | Invoice PDF | `GET /api/invoices/{id}/pdf` | Official "TAX INVOICE", TRN, bilingual headers, RAK Bank | `PENDING` |
| | `TC-INV-05` | Email Invoice | QuickFix / Commercial invoice email | 200 OK, null-safe recipient resolution, 0 crashes | `PENDING` |
| **QuickFix** | `TC-QF-01` | QuickFix Intake & Cash | Walk-in customer, parts + labor | 200 OK, atomic transaction, stock decremented, invoice Paid | `PENDING` |
| **Inventory** | `TC-STK-01` | Stock Movement | Restock part by 50 units | 200 OK, `stock_movements` record created, stock updated | `PENDING` |
| | `TC-STK-02` | Low Stock Alert | Stock drops below threshold | Dashboard low stock alert triggered | `PENDING` |
| **Financial Hub** | `TC-FIN-01` | Customer SOA | Customer with 5 invoices & 3 payments | 200 OK, debits, credits, and balance match to exact fils | `PENDING` |
| | `TC-FIN-02` | All Accounts Aging | High invoice count in database | 200 OK, response < 100ms, SQL aggregation, flat RAM | `PENDING` |
| **Configuration** | `TC-CFG-01` | Fail Fast Missing DB | Unset `ConnectionStrings__DefaultConnection`| Application terminates on boot with descriptive error | `PENDING` |
| | `TC-CFG-02` | Fail Fast Dev Secret | `ASPNETCORE_ENVIRONMENT=Production` with dev key | Application terminates on boot, refusing insecure secret | `PENDING` |
| | `TC-CFG-03` | Fail Fast Frontend Build | Unset `VITE_API_BASE_URL` in `npm run build` | Build aborts with non-zero exit code | `PENDING` |

---

### 9.2 Explicit Security & Authorization Verification Tests

| Security Test ID | Test Category | Action / Attack Vector | Expected Security Behavior | Status |
| :--- | :--- | :--- | :--- | :---: |
| `TC-SEC-01` | Authentication Bypass | Calling protected API (`GET /api/quotations`) with no `Authorization` header | 401 Unauthorized | `PENDING` |
| `TC-SEC-02` | Privilege Escalation | Calling Admin-only endpoint (`POST /api/company` or `POST /api/parts/upload-image`) using Technician JWT | 403 Forbidden | `PENDING` |
| `TC-SEC-03` | Object-Level Authorization (IDOR) | Technician requesting or modifying a Service Request/Customer outside authorized operational scope | 403 Forbidden or 404 NotFound (tenant isolation) | `PENDING` |
| `TC-SEC-04` | Token Tampering | Supplying JWT with modified payload claims or altered cryptographic signature | 401 Unauthorized (signature validation failure) | `PENDING` |
| `TC-SEC-05` | Expired Access Token | Supplying JWT whose `exp` claim is in the past without refreshing | 401 Unauthorized (`token_expired` challenge) | `PENDING` |
| `TC-SEC-06` | Expired Refresh Token | Calling `/api/auth/refresh` with refresh token past its 14-day expiry | 401 Unauthorized; session terminated | `PENDING` |
| `TC-SEC-07` | Revoked Refresh Token | Attempting to reuse an already rotated or explicitly revoked refresh token | 401 Unauthorized; invalidates active session family | `PENDING` |
| `TC-SEC-08` | Unauthorized Attachment Access | Attempting to download service request attachment without valid authenticated session | 401 Unauthorized / 403 Forbidden | `PENDING` |
| `TC-SEC-09` | Oversized File Upload | Uploading attachment file $> 10\text{ MB}$ to `/api/service-requests/{id}/attachments` | 400 Bad Request (Payload Too Large) | `PENDING` |
| `TC-SEC-10` | Disallowed Upload File Type | Uploading `.exe`, `.sh`, `.php`, or non-whitelisted MIME type attachment | 400 Bad Request (File extension not permitted) | `PENDING` |

---

## 10. Phase 11 — Future WhatsApp Automation Architecture

```
================================================================================
CRITICAL DIRECTIVE:
DO NOT IMPLEMENT THIS PHASE DURING PRODUCTION REMEDIATION.
This specification defines the target architecture to ensure current remediation
work maintains forward compatibility without creating conflicting patterns.
================================================================================
```

### 10.1 High-Level Architecture
The future WhatsApp automation system will transition MAGNAVOLT from manual click-to-chat deep links to an **automated, server-to-server delivery pipeline** utilizing the official **Meta WhatsApp Business Cloud API**.

```
+---------------------------------------------------------------------------------------+
|                               FUTURE WHATSAPP AUTOMATION FLOW                         |
|                                                                                       |
|  [Operator clicks "Send WhatsApp" / Trigger Event]                                    |
|                         ↓                                                             |
|  [Document Service generates PDF in memory (Byte Array)]                              |
|                         ↓                                                             |
|  [WhatsApp Media Client uploads binary to Meta Graph API Media Endpoint]              |
|                         ↓                                                             |
|  [Meta returns media_id]                                                              |
|                         ↓                                                             |
|  [WhatsApp Message Service dispatches approved Bilingual Template Message]            |
|    - Recipient 1: Customer WhatsApp Number                                            |
|    - Recipient 2: MAGNAVOLT Operations Dispatch Number                                |
|                         ↓                                                             |
|  [System creates Delivery Log in database: State = Sending]                           |
|                         ↓                                                             |
|  [Meta Webhook Controller receives delivery status updates (sent, delivered, read)]   |
|                         ↓                                                             |
|  [Delivery State Machine transitions: Sent / Partial / Failed]                       |
+---------------------------------------------------------------------------------------+
```

### 10.2 Core Architectural Principles
1. **No Public Unauthenticated Document URLs:**  
   The system will **NEVER** expose sensitive tax invoices or quotations via public unauthenticated URLs to facilitate WhatsApp delivery. PDFs will be uploaded directly as media binaries to Meta's encrypted media endpoint from server memory.
2. **Provider Abstraction:**  
   WhatsApp delivery will be implemented behind a domain interface:
   ```csharp
   public interface IWhatsAppAutomationService
   {
       Task<Result<WhatsAppDeliveryResultDto>> SendQuotationDocumentAsync(long quotationId, CancellationToken ct);
       Task<Result<WhatsAppDeliveryResultDto>> SendInvoiceDocumentAsync(long invoiceId, CancellationToken ct);
   }
   ```
   This ensures the ERP domain remains completely decoupled from Meta-specific Graph API SDKs.
3. **Dual Recipient Delivery & State Machine:**  
   Every document dispatch will target both the **Customer** and the **Internal Admin**:
   - `NotSent`: Default state.
   - `Sending`: Uploaded to provider, awaiting webhook receipt.
   - `Sent`: Both customer and admin received the message.
   - `Partial`: Exactly one recipient succeeded; retry action targets **only the failed recipient**.
   - `Failed`: Both deliveries failed.
4. **Deterministic Server-Controlled Idempotency:**  
   Dispatch requests will enforce a deterministic, server-controlled delivery identity based on document, recipient, and operation attempt semantics (e.g. `{DocumentType}:{DocumentId}:{RecipientType}:{AttemptIndex}`). This prevents accidental duplicate sends caused by repeated UI clicks, rapid retries, or network timeouts.
5. **Preservation of Manual WhatsApp Deep Links:**  
   The existing manual `wa.me` deep-link functionality will be retained in the UI as a permanent fallback mechanism if automated delivery encounters Meta API outages or balance limits.
6. **Zero Client Disruption:**  
   The client's existing WhatsApp Business account and phone number will be integrated directly via Meta Business Manager without deleting existing chats or disrupting current operations.
7. **No Full Chat Inbox Required:**  
   The system will not build a full WhatsApp two-way chat messenger. It will focus strictly on transactional document delivery and delivery receipt tracking.

---

## 11. Production Configuration & Secrets Specification

### 11.1 Configuration Files Structure
- `backend/src/Magnavolt.Api/appsettings.json`: Contains generic structure, logging levels, and template placeholders. **ZERO production secrets.**
- `backend/src/Magnavolt.Api/appsettings.Development.json`: Local development defaults for offline debugging.
- `backend/src/Magnavolt.Api/appsettings.Production.json`: Production overrides reading from environment variables.

### 11.2 Production Environment Variables Specification
The production host must inject the following environment variables.  
*(Note: Domains and SMTP hosts below are **EXAMPLES / PLACEHOLDERS** and will be finalized upon infrastructure provisioning).*

```bash
# ==============================================================================
# 1. DATABASE CONFIGURATION (Managed Cloud MySQL 8.0+ / Configurable Provider)
# ==============================================================================
ConnectionStrings__DefaultConnection="Server=db.magnavolt.internal;Port=3306;Database=magnavolt_db;User=magnavolt_app;Password=<STRONG_DATABASE_PASSWORD>;SslMode=Required;DefaultCommandTimeout=30;"

# ==============================================================================
# 2. JWT SECURITY (Cryptographically Secure Key, Min 64 Characters)
# ==============================================================================
JwtSettings__Secret="<SECURE_RANDOM_GENERATED_64_CHAR_HEX_STRING_HERE>"
JwtSettings__Issuer="https://api.magnavolt.ae"         # EXAMPLE / PLACEHOLDER
JwtSettings__Audience="https://app.magnavolt.ae"       # EXAMPLE / PLACEHOLDER
JwtSettings__AccessTokenExpiryMinutes="15"
JwtSettings__RefreshTokenExpiryDays="14"

# ==============================================================================
# 3. CROSS-ORIGIN ISOLATION (CORS)
# ==============================================================================
Cors__AllowedOrigins__0="https://app.magnavolt.ae"     # EXAMPLE / PLACEHOLDER
Cors__AllowedOrigins__1="https://admin.magnavolt.ae"   # EXAMPLE / PLACEHOLDER

# ==============================================================================
# 4. TRANSACTIONAL EMAIL DISPATCHER (Configurable SMTP Relay)
# ==============================================================================
SmtpSettings__Host="smtp.sendgrid.net"                  # EXAMPLE / PLACEHOLDER
SmtpSettings__Port="587"
SmtpSettings__SenderEmail="billing@magnavolt.ae"        # EXAMPLE / PLACEHOLDER
SmtpSettings__SenderName="MAGNAVOLT Technical Services L.L.C - S.P.C"
SmtpSettings__Username="apikey"
SmtpSettings__Password="<SMTP_PRODUCTION_CREDENTIALS>"

# ==============================================================================
# 5. PUBLIC WEBSITE & APPLICATION COORDINATES
# ==============================================================================
PublicUrls__ApiBase="https://api.magnavolt.ae"         # EXAMPLE / PLACEHOLDER
PublicUrls__WebBase="https://app.magnavolt.ae"         # EXAMPLE / PLACEHOLDER

# ==============================================================================
# 6. FRONTEND BUILD VARIABLE (Injected during npm run build in CI/CD)
# ==============================================================================
VITE_API_BASE_URL="https://api.magnavolt.ae"           # EXAMPLE / PLACEHOLDER
```

---

## 12. Backup, Disaster Recovery & Infrastructure

### 12.1 Mandatory Backup Requirements
- **Automated Regular Backups:** Database snapshots executed on a scheduled daily basis.
- **Off-Site Protection:** Backups replicated to an independent, geographically separated cloud storage location.
- **Encryption:** All database dumps encrypted at rest and during transit.
- **Retention Schedule:** Retain daily snapshots for a minimum of 30 days.
- **Periodic Restore Testing:** Rehearse database recovery onto a staging/test environment at regular intervals.
- **Disaster Recovery Documentation:** Clear step-by-step instructions for rebuilding services from clean images and restoring the latest database snapshot.

### 12.2 Proposed Target Metrics (Subject to Business SLA Confirmation)
- **Proposed Recovery Point Objective (RPO):** $< 1\text{ hour}$ (target transaction log frequency).
- **Proposed Recovery Time Objective (RTO):** $< 2\text{ hours}$ (target recovery elapsed time).
*(Note: Final RPO and RTO SLAs will be formalized based on chosen cloud infrastructure tiers and operational budgets).*

---

## 13. Deferred Work (Not Required for This Release)

The following items have been reviewed and classified as **non-blocking enhancements** to be implemented post-launch:

1. **Frontend Monolithic Bundle Splitting (P3):** While splitting the 2MB bundle into route-level chunks via `React.lazy()` reduces initial payload size, the current bundle builds with 0 TypeScript/lint errors and functions reliably. Kept as deferred unless staging performance testing demonstrates an actual production-impacting latency issue.
2. **Client-Side Idle Session Timeout (P3):** Automated 30-minute idle logout adds physical security polish but does not block operational workflows. Access tokens already expire in 15 minutes.
3. **Advanced Financial Credit/Debit Note Modules (P3):** Full UI and backend services for formal Credit Notes and Debit Notes (currently unused tables in DB). Standard invoice cancellations and balance adjustments suffice for launch.
4. **Meta WhatsApp Cloud API Automation (Phase 11):** Explicitly scheduled for implementation *after* production platform remediation.

---

## 14. Master Production Readiness Checklist

Before marking the application **PRODUCTION READY**, every gate below must be satisfied:

### Functional & Quality Gates
- [ ] **P0 Defects:** 0 Open (`P0-1`, `P0-2`, `P0-3`, `P0-4` verified resolved)
- [ ] **P1 Defects:** 0 Open (`P1-1` through `P1-7` verified resolved)
- [ ] **Backend Build:** `dotnet build backend/Magnavolt.sln` completes with 0 Errors and 0 Warnings
- [ ] **Frontend TypeScript:** `tsc -b` completes with 0 Errors
- [ ] **Frontend Lint:** `oxlint` completes with 0 Errors across all frontend files
- [ ] **Frontend Production Build:** `npm run build` succeeds without localhost dependencies and fails fast if `VITE_API_BASE_URL` is missing

### Database & Security Gates
- [ ] **Migration Reliability:** Blank database boot test succeeds with 0 manual DDL hacks
- [ ] **Existing Database Upgrade:** Migrations apply cleanly to cloned copy of existing database with 0 data loss
- [ ] **Document Numbering:** Concurrency test (50 parallel creations) proves unique sequential allocation with 0 duplicate key crashes
- [ ] **JWT Key Externalization:** Production secret key verified $\ge 64$ characters, injected via environment variable
- [ ] **CORS Isolation:** Cross-origin preflight verified restricted to production domains
- [ ] **File Upload Guard:** Service request uploads enforce 10MB limit and MIME whitelist
- [ ] **Audit Trail Attribution:** All audit records capture actual authenticated `UserId`
- [ ] **Security Test Suite:** All 10 explicit security tests (`TC-SEC-01` through `TC-SEC-10`) pass cleanly

### Document & Deployment Gates
- [ ] **Linux Font Verification:** QuestPDF generates clean PDF inside Linux Alpine/Debian Docker container
- [ ] **Arabic Text Shaping:** Arabic customer details and legal headers render cleanly without disjoint glyphs
- [ ] **Zero Localhost Fallbacks:** Production frontend bundle verified free of `localhost:5042` strings
- [ ] **Zero Hardcoded Paths:** Backend code verified free of `/Users/...` developer paths
- [ ] **Health Check Endpoints:** `/healthz` and `/readyz` return 200 OK with database connection status
- [ ] **Automated Backups:** Scheduled logical backup and off-site replication configured
- [ ] **Manual WhatsApp Verification:** Existing click-to-chat deep links verified working across all document types
- [ ] **Staging UAT Sign-Off:** Full business workflow matrix completed and verified on staging host

---

## 15. Implementation Status

```
================================================================================
CURRENT STATUS: NOT STARTED (PLANNING ONLY)
Review Phase: Master Implementation Plan Revised per Review Guidelines
Next Action: Awaiting final stakeholder sign-off. DO NOT modify application code
             or database until explicit authorization is granted.
================================================================================
```
