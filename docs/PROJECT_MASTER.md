# PROJECT MASTER DOCUMENT

> **Project Status: Planning Phase Complete (LOCKED BASELINE). Development has not started. Any AI agent working on this repository must not generate application code unless explicitly instructed to begin the implementation phase.**

**Project Name:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C  
**Geography:** United Arab Emirates (UAE)  
**Industry:** Commercial & Industrial Technical Services Platform  
**Document Code:** MASTER-DOC-01  
**Status:** 🟢 Planning Phase Complete & Repository Baseline Locked  

---

## 🔒 Final Repository Freeze Policy

> **PLANNING PHASE IS OFFICIALLY COMPLETE & REPOSITORY BASELINE IS LOCKED**:  
> 1. **No Uninstructed Modifications**: AI agents MUST NOT modify SRS, Branding, UI References, Development Architecture, or Repository Structure unless explicitly instructed.  
> 2. **Single Source of Truth**: Approved documentation is the sole baseline for software implementation.  
> 3. **Change Control Protocol**: Any future proposed change must first identify the affected approved document, explain the impact, and receive explicit approval before altering anything.  
> 4. **No Continuous Redesign**: AI agents must focus exclusively on software implementation according to these approved baseline documents rather than proposing continuous redesigns.

---

## 1. Project Overview

### Business Context
Magnavolt Technical Services L.L.C - S.P.C is a premier technical services entity based in the United Arab Emirates. The company specializes in:
1. **Commercial Laundry Equipment Repair & Maintenance** (washers, barrier washers, tumble dryers, flatwork ironers, steam boilers).
2. **Commercial Laundry & Kitchen Spare Parts Supply**.
3. **Refurbished Machine Inspection & Resale** (Phase 1: Public "Coming Soon" Showcase page; Phase 2: Full Inventory Engine).

### Core Purpose
The goal of Phase 1 is to build a lean, high-performance digital platform that digitizes service management workflows, accelerates quotation and invoice delivery via a 6-step semi-automated WhatsApp Web workflow, establishes a public master spare parts e-commerce catalogue, and provides instant public service request status tracking.

### System Users
* **External Clients (Public Visitors & Customers)**: UAE hotel operators, commercial laundries, facility managers, and hospital maintenance directors seeking technical repairs, spare parts orders via WhatsApp, or real-time request status tracking.
* **Internal Administrators (Staff & Management)**: Authorized Magnavolt administrative and technical support staff operating under unified administrator credentials in Phase 1.

---

## 2. Project Status & Phase Alignment

| Project Dimension | Current Status | Specification / Reference |
|---|---|---|
| **Current Project Phase** | 🟢 **Planning Phase Complete (Baseline Locked)** | **Ready for Implementation** |
| **Branding & Visual Identity** | 🟢 **Approved & Frozen** | Approved logo package (`assets/logo/`), color palette (`#1D293B`, `#E09C47`, `#FFFFFE`), typography (`docs/branding/`) |
| **UI Reference Design** | 🟢 **Approved & Frozen** | Figma UI reference mockups (`MAGNAVOLT_Desktop_UI_v1.0.pdf`, `MAGNAVOLT_Mobile_UI_v1.0.pdf`) |
| **Software Requirements Specification (SRS)** | 🟢 **Approved & Frozen** | Docs `srs/01` through `srs/16` |
| **Database & API Architecture** | 🟢 **Approved & Frozen** | Docs `srs/08` DDL & `srs/09` API specs |
| **Documentation Organization** | 🟢 **Approved & Frozen** | Docs minimal structure (`docs/srs/`, `docs/branding/`, `docs/ui/`, `docs/technical_architecture/`, `docs/releases/`) |
| **Application Software Development** | ⏸️ **Not Started (Strictly Excluded)** | **No application code permitted** |

---

## 3. Tech Stack

| Layer / Subsystem | Technology Choice | Specification Details |
|---|---|---|
| **Frontend Framework** | **Next.js 14+ (App Router)** | React, TypeScript (Strict Mode), SSR/SSG for public pages |
| **Styling & Components** | **Tailwind CSS + shadcn/ui** | Custom theme extending approved brand colors, Lucide icons |
| **State & Data Fetching** | **TanStack Query (React Query)** | Server state caching, optimistic UI updates, mutation hooks |
| **Backend API Framework** | **ASP.NET Core 8 Web API** | C# .NET 8, Clean Architecture, RESTful JSON API controllers |
| **ORM & Data Access** | **Entity Framework Core 8** | Code-First / DbFirst migrations, Repository & Unit of Work |
| **Validation Engine** | **FluentValidation** | Strongly-typed DTO validation rules matching SRS constraints |
| **Authentication & Security** | **JWT Bearer Token** | 8-hour token lifetime, BCrypt password hashing, Auth Middleware |
| **Database Engine** | **MySQL 8.0+** | InnoDB engine, UTF8MB4, `BIGINT AUTO_INCREMENT` PKs, 3NF schemas |
| **Containerization & Web Server**| **Docker + Nginx** | Docker Compose orchestration, Nginx reverse proxy, SSL termination |
| **Production Infrastructure** | **Google Cloud Platform (GCP)** | GCP Compute Engine Linux VM |
| **Development Agent & IDE** | **Claude Code / Gemini Antigravity** | Antigravity IDE agentic workflows |

---

## 4. Source of Truth & Hierarchy Rule

When developing features, resolving ambiguities, or reading documentation, all developers and AI coding agents MUST strictly follow this **Implementation Priority Chain**:

```
1. PROJECT_MASTER.md (Global Governance & Rules)
       ↓
2. Software Requirements Specification (docs/srs/*)
       ↓
3. Development Architecture (docs/srs/12_Development_Architecture.md)
       ↓
4. Database Requirements (docs/srs/08_Database_Requirements.md)
       ↓
5. API Specification (docs/srs/09_API_Specification.md)
       ↓
6. Figma UI Reference (docs/ui/figma/*)
       ↓
7. Code Implementation (frontend/ & backend/ - When Development Begins)
```

### Mandatory Governance Hierarchy Rule
> **STRICT HIERARCHY RULE**:  
> If ANY conflict or discrepancy exists between visual UI designs and the SRS documentation, **THE SRS DOCUMENTATION ALWAYS WINS**.  
> Visual UI reference designs (`docs/ui/figma/*`) are inspirational mockups and MUST NEVER be used to infer business logic, database schemas, field nullability, or functional rules.

---

## 5. Branding & Design System

The root `assets/` folder is the **single source of truth** for all visual design assets, while documentation resides in `docs/branding/`.

### 5.1 Approved Color Palette (`docs/branding/color_palette.md`)

| Token Name | Hex Code | Usage Standard |
|---|---|---|
| **Primary Navy** | `#1D293B` | Headers, primary navigation drawers, primary buttons, major titles |
| **Accent Orange** | `#E09C47` | Action highlights, call-to-action buttons, key status tags, badges |
| **Steel Slate** | `#334155` | Secondary text, borders, table headers, icon accents |
| **Background Light**| `#F8FAFC` | Main canvas background, card background accents |
| **White** | `#FFFFFE` | Card containers, form inputs, modal canvas |

### 5.2 Approved Typography (`docs/branding/typography.md`)
* **Heading Font**: `Manrope` (Google Fonts) — Stored in `assets/fonts/` — Applied to `<h1>` through `<h6>`, hero titles, section headings.
* **Body Font**: `Inter` (Google Fonts) — Stored in `assets/fonts/` — Applied to body copy, form labels, data table cells, button text.

### 5.3 Approved Logo Suite Assets (`assets/logo/`)
* **Primary Logo**: Standard dark logo for light backgrounds (`assets/logo/primary/magnavolt-primary.svg`/`.png`/`.pdf`).
* **Reverse Logo**: White logo for Primary Navy (`#1D293B`) dark headers (`assets/logo/reverse/magnavolt-reverse.svg`/`.png`/`.pdf`).
* **Horizontal Logo**: Compact header navigation variant (`assets/logo/horizontal/magnavolt-horizontal.svg`/`.png`).
* **Icon Only / Favicon**: Square brand emblem for browser tabs (`assets/logo/icon/magnavolt-icon.svg`/`.png`).
* **Master Source**: Single editable master vector (`assets/logo/source/magnavolt-logo-master.svg`).

---

## 6. Design Source & UI Policy

### 6.1 Design Source
The approved UI reference is maintained in **Figma**.

Desktop and Mobile layouts are exported from Figma into `docs/ui/figma/` (`MAGNAVOLT_Desktop_UI_v1.0.pdf` and `MAGNAVOLT_Mobile_UI_v1.0.pdf`).

The UI is a visual reference only.

Business logic is defined exclusively by the **Software Requirements Specification (SRS)** (`docs/srs/*`).

If any difference exists between the UI and the SRS, **the SRS always takes precedence**.

### 6.2 UI Policy
The Figma designs are visual references.

Developers may improve spacing, responsiveness, accessibility, component consistency, and usability without changing the approved business workflow.

Do not infer business logic from the UI. Do not create new features that are not documented in the SRS.

If a conflict exists between Figma and the SRS, **the SRS always wins**.

---

## 7. Phase 1 Approved Scope Summary

The initial delivery of Option 1 includes the following fully specified lean modules:

1. **Authentication & Security Module**: Single administrative staff login via email and password, issuing secure session authentication tokens (`users` table ready for Phase 2 multi-user RBAC).
2. **Lean Admin Dashboard Overview**: Clean KPI summary cards (Pending Requests, Active Quotes, Monthly Invoices in AED), recent activity list view, pending requests table, upcoming site visits list (sorted by `preferred_visit_date`), and quick action buttons.
3. **Customer Management Module**: Customer profile directory, supporting single customer contacts linked to multiple company accounts, duplicate phone number validation (`+971`), and soft-delete archiving (`FR-004`–`FR-006A`).
4. **Company Account Management Module**: Client business accounts, UAE Trade License numbers, and 15-digit TRN tax number records (`FR-007`–`FR-008A`).
5. **Equipment Inventory & Service History Module**: Registered machinery unit profiles with brand, model, serial number (`FR-009`), and unit-level chronological maintenance history timeline drawers (`FR-010A`).
6. **Service Request Lifecycle Module**: Online request capture, priority tags (`Low`, `Normal`, `High`, `Emergency`), status transitions (`Pending Review` → `Inspection Required` → `Quoted` → `In Progress` → `On Hold` → `Completed`), and timestamp logging (`closed_at`).
7. **Quotation Generator Engine**: Quotation builder supporting line item binding from the Master Spare Parts Catalog OR custom free-text items, automatic subtotal, discount AED calculations, AED grand totals, revision chaining (`parent_quotation_id`), and official PDF document compilation.
8. **Invoice Generator Engine**: Automated locked PDF invoice creation from approved quotes with payment terms (`Net 30 Days`).
9. **Semi-Automated WhatsApp Web Dispatch Workflow**:
   1. System automatically generates quotation/invoice records.
   2. System automatically compiles PDF documents.
   3. System automatically prepares a pre-filled WhatsApp message with document reference and AED grand total.
   4. System automatically formats customer phone into UAE international format (`971XXXXXXXXX`).
   5. System automatically opens WhatsApp Web (`https://web.whatsapp.com/send?phone=971XXXXXXXXX&text=...`) or native app via deep link.
   6. Administrator performs only the final **Send** click inside WhatsApp Web.
   7. Architectural Statement: The notification service shall be designed so that the current WhatsApp Web click-to-chat workflow can later be replaced by the Meta WhatsApp Cloud API without affecting the quotation or invoice business workflow.
10. **Master Spare Parts Catalog & WhatsApp E-Commerce**: Public catalogue displaying parts, search filters, stock status tags (`In Stock`/`On Order`), variant selectors, and direct **"Order via WhatsApp"** pre-filled order message generator (`FR-022`, `FR-023`).
11. **Staff Directory & Quick Dispatch Module**: Internal staff directory displaying staff names, phone numbers, and service expertise with instant Call (`tel:`) and WhatsApp click-to-send dispatch triggers (`FR-021`).
12. **Simplified Public Status Tracking**: Public lookup portal (`WEB-PG-007`) allowing customers to check request status using Reference Code (`SR-YYYY-XXXX`) and Phone Number without logging in, displaying a single summary card with Request ID, Current Status, Last Updated timestamp, and direct WhatsApp contact link (`FR-024`).
13. **Public Corporate Website (6 Pages + Refurbished Coming Soon)**: Responsive public pages (Home, About, Services with Before/After gallery, Spare Parts Catalog, Refurbished Sales "Coming Soon" static page, Contact Form, Public Status Tracking), sticky mobile action bar (*"☎ Call"*, *"WhatsApp"*, *"Request Service"*), and floating WhatsApp widget.
14. **Targeted Status-Transition Audit Logging**: Explicit service-level logging recording critical business status transitions (`Service Request` status changes, `Quotation` status changes, `Invoice` status changes) in the `audit_logs` table.

---

## 8. Phase 2 & Deferred Features Section

The following features belong to **Phase 2 / Future Enhancements** and are **EXCLUDED FROM PHASE 1**:

* 🔵 **Automated Meta WhatsApp Cloud API Gateway**: Meta Cloud API / Twilio automated gateway integration. In Phase 2, WhatsApp notification dispatching is upgraded to automated background messaging without altering core quotation or invoice domain workflows.
* 🔵 **Admin Web Content CMS (`ADM-VW-010` / `FR-020`)**: Web CMS forms (Phase 1 public website content will be stored in a simple configuration source rather than a CMS. The exact implementation location will be determined during development).
* 🔵 **Command Palette**: Keyboard shortcut palette (Phase 1 uses standard top header search bar).
* 🔵 **Interactive Charts & Analytics Dashboards**: Multi-axis charting libraries (Phase 1 uses clean KPI summary stat cards).
* 🔵 **Calendar Widgets & Real-time Activity Feeds**: Calendar engines and WebSockets/SignalR (Phase 1 uses clean upcoming visit list view sorted by date).
* 🔵 **Refurbished Machine Inventory Management**: Dedicated database entity, admin CRUD, and machine management workflow (Phase 1 uses public static "Coming Soon" page).
* 🔵 **Notification Center & Push Alerts**: Notification drawer & push alerts (Phase 1 uses static alert banners).
* 🔵 **Multi-User Staff Roles & Permissions (RBAC)**: Multi-user role management (Phase 1 uses a single administrative login credential).
* 🔵 **Advanced Custom Filters & Export Center**: Export center beyond Quotation and Invoice PDF downloads.
* 🔵 **Multi-Currency Support**: USD/EUR billing (Phase 1 is strictly denominated in UAE Dirhams - AED).
* 🔵 **Field Technician Mobile Assignment App**: Real-time GPS technician tracking app.

---

## 9. Monorepo Directory Standards

```
MAGNAVOLT/
├── assets/                   # Single Source of Truth for Design & Media Assets
│   ├── logo/                 # Official logo package
│   │   ├── primary/          # magnavolt-primary.svg / .png / .pdf
│   │   ├── reverse/          # magnavolt-reverse.svg / .png / .pdf
│   │   ├── horizontal/       # magnavolt-horizontal.svg / .png
│   │   ├── icon/             # magnavolt-icon.svg / .png
│   │   ├── source/           # magnavolt-logo-master.svg
│   │   └── README.md
│   ├── images/               # Corporate & equipment brand images
│   ├── ui-icons/             # SVG UI icon sets
│   └── fonts/                # Typography font files (Manrope, Inter)
├── docs/                     # Project Documentation Suite
│   ├── PROJECT_MASTER.md     # Single Master Governance Blueprint (THIS FILE)
│   ├── README.md             # Documentation Hub Index
│   ├── srs/                  # Software Requirements Specification (01 to 16)
│   ├── branding/             # Brand Guidelines Documentation
│   │   ├── brand_guidelines.md # Master brand guide
│   │   ├── color_palette.md   # Color token specifications (#1D293B, #E09C47, #FFFFFE)
│   │   ├── typography.md      # Typography specifications
│   │   └── logo-showcase.png  # Logo showcase preview
│   ├── ui/                   # Figma UI Reference Exports & Guidelines
│   │   ├── figma/            # Official Figma UI Exports & Reference Guide
│   │   │   ├── desktop/      # Desktop layout assets
│   │   │   ├── mobile/       # Mobile layout assets
│   │   │   ├── MAGNAVOLT_Desktop_UI_v1.0.pdf
│   │   │   ├── MAGNAVOLT_Mobile_UI_v1.0.pdf
│   │   │   └── README.md     # Figma Reference Guide
│   │   └── ui_guidelines.md  # UI Guidelines & Policy
│   ├── technical_architecture/# Technical Architecture Diagrams & Specs
│   └── releases/             # Release Archive
│       └── v1.0-planning/    # Planning release archive
├── frontend/                 # Next.js Application (Clean - Pending .gitkeep)
│   └── .gitkeep
├── backend/                  # ASP.NET Core Web API (Clean - Pending .gitkeep)
│   └── .gitkeep
├── database/                 # Database DDL & Seeds (Clean - Pending .gitkeep)
│   └── .gitkeep
├── .gitignore                # Git Exclusions
├── README.md                 # Root Overview & Documentation Guide
└── LICENSE                   # Proprietary Software License
```

---

## 10. Software Engineering & Coding Standards

1. **Clean Architecture Layering**: Strict separation between API, Application, Core Domain, and Infrastructure layers.
2. **Repository & Unit of Work Pattern**: Abstract all EF Core database interactions behind repository interfaces.
3. **DTO Pattern**: Use distinct Request and Response DTOs for all API endpoints. Domain Entities MUST NEVER be exposed directly in API contracts.
4. **Interface Abstractions for External Services**: Abstract WhatsApp notification dispatching behind service interfaces in the Application layer to ensure seamless Phase 2 Meta Cloud API migration readiness.
5. **SOLID Principles**: Single responsibility, open/closed, Liskov substitution, interface segregation, and dependency inversion.
6. **Global Exception Handling Middleware**: Intercept all unhandled server exceptions and map them to standardized JSON error envelopes.
7. **FluentValidation**: Enforce DTO validation rules matching SRS validation constraints before executing service logic.
8. **Meaningful Naming Conventions**: Use PascalCase for C# classes/methods, camelCase for TypeScript/JSON parameters, `snake_case` for database columns/tables.
9. **Zero Magic Numbers & Zero Hardcoded Colors**: Define configuration constants and use Tailwind theme tokens (`bg-magnavolt-navy`, `text-magnavolt-orange`).
10. **Zero Code Duplication**: Extract reusable UI components (tables, badges, modal wrappers) and shared helper utilities.

---

## 11. User Interface (UI) Standards

### Desktop UI Standards (Dashboard & Site)
* **Admin Layout Shell**: Collapsible left sidebar navigation (`#1D293B`), fixed top header bar (with Magnavolt logo, Top Search Input Bar, Profile Menu, Audit Logs Link), breadcrumb trail navigation (`Dashboard > Customers > Profile`), main content canvas (`#F8FAFC`).
* **Data Tables**: Standardized paginated tables with sorting, filter bars, status badges, and action dropdowns.
* **Modal Forms**: Centered slide-in/modal dialogs with clear title, required field indicators (*), client-side validation messages, and loading state buttons.

### Mobile UI Standards (Public Site & Dashboard)
* **Mobile Navigation**: Collapsible slide-out drawer menu triggered by a hamburger icon.
* **Sticky Mobile Action Bar**: Fixed bottom bar on public mobile viewports featuring 3 quick CTA buttons (*"☎ Call"*, *"WhatsApp"*, *"Request Service"*).
* **Floating WhatsApp Widget**: Persistent floating WhatsApp button fixed at the bottom-right corner across all public web pages.
* **Responsive Forms**: 1-column form layouts with large touch targets (min 44px height).

---

## 12. Engineering Development Order

When implementation is explicitly authorized, all engineering tasks MUST follow this exact **15-Step Build Sequence**:

```
Step 01: Database DDL & SQL Migrations (13 Tables + 2 Views)
   │
   ▼
Step 01: Solution & Clean Architecture Foundation [COMPLETED ✅]
   │
   ▼
Step 02: Entity Framework Core Models, DbContext & Seeding [COMPLETED ✅ - v0.1-foundation]
   │
   ▼
Step 03: JWT Authentication & Protected Security Middleware [COMPLETED ✅]
   │
   ▼
Step 04: Service Request Lifecycle Module [COMPLETED ✅ - v0.3-service-request-module]
   │
   ▼
Step 05: Digital Quotation Generator Engine & Pricing Model [COMPLETED ✅ - v0.4-quotation-module]
   │
   ▼
Step 06: Snapshot Invoice Generator & Billing Engine [COMPLETED ✅]
   │
   ▼
Step 07: Master Spare Parts Catalog & Inventory Module [COMPLETED ✅ - v0.5-parts-module]
   │
   ▼
Step 08: Staff Directory & Quick Dispatch Module [COMPLETED ✅ - v0.6-staff-module]
   │
   ▼
Step 09: PDF Document Generation Engine (QuestPDF) [COMPLETED ✅ - v0.7-pdf-engine]
   │
   ▼
Step 10: Communication & Document Delivery APIs (Email + WhatsApp) [COMPLETED ✅ - v0.8-communication-module]
   │
   ▼
Step 11: Public Website APIs & Ticket Tracker (/api/public/*) [COMPLETED ✅ - v0.9-public-api-module]
   │
   ▼
Step 12: Dashboard Analytics & Operational Reporting [COMPLETED ✅ - v0.95-dashboard-module]
   │
   ▼
Step 13: Phase 3A & 3A.5 — Frontend Architecture, UI/UX Planning & Wireframes [COMPLETED ✅ - docs/FRONTEND_WIREFRAMES.md]
   │
   ▼
Step 14: Phase 3B-3L — Admin & Corporate React Frontend Applications (Vite + Tailwind + Shadcn/UI) [PENDING ⏳]
   │
   ▼
Step 15: Docker Containerization, Nginx SSL, & GCP Deployment [PENDING ⏳]
```

---

## 13. AI Rules & Mandatory Execution Constraints

Every AI coding agent (Claude Code, ChatGPT, Gemini, etc.) interacting with this repository MUST strictly obey the following rules:

1. **NO CODE GENERATION IN PLANNING PHASE**: **Do NOT write any application code, placeholder files, or infrastructure scripts during the Planning & Documentation Phase.**
2. **Read Hierarchy Order**: Read `PROJECT_MASTER.md` → Read the relevant SRS document (`docs/srs/*`) → Read `08_Database_Requirements.md` → Read `09_API_Specification.md` → Read `12_Development_Architecture.md` → Read Figma UI Reference (`docs/ui/figma/*`) → Only then write code when implementation is authorized.
3. **No Invented Business Logic**: Never invent unapproved business rules, workflows, or validation constraints.
4. **No Scope Alteration**: Never remove approved Phase 1 features; never add unapproved Phase 2 features.
5. **Immutability of Schemas & Endpoints**: Never rename API endpoint paths, HTTP verbs, database table names, or domain entity column names.
6. **No Undocumented DB Mutations**: Never modify database schemas without updating `docs/srs/08_Database_Requirements.md` and `docs/srs/07_Data_Dictionary.md`.
7. **Strict Branding Compliance**: Always apply approved brand colors (`#1D293B`, `#E09C47`, `#334155`, `#F8FAFC`, `#FFFFFE`) and typography (`Manrope`, `Inter`).
8. **Strict TypeScript Standards**: Always write TypeScript with explicit interfaces matching API DTOs. Never use `any`.

---

## 14. Definition of Done (DoD)

A project feature or engineering module is considered **COMPLETE (Done)** only when ALL of the following criteria are met:

- [ ] **Database Completed**: Relational tables, foreign keys, indexes, and migrations execute cleanly without error.
- [ ] **Backend API Completed**: RESTful API endpoints return correct HTTP status codes and JSON envelopes.
- [ ] **Validation Completed**: FluentValidation and client-side validation enforce all constraints with standard error messages.
- [ ] **UI Completed**: Frontend interfaces render cleanly matching approved brand guidelines and Figma reference layouts.
- [ ] **Responsive Completed**: Interfaces adapt seamlessly to desktop, tablet, and mobile viewports.
- [ ] **System Integrated**: Frontend client calls backend APIs seamlessly with Bearer JWT token handling.
- [ ] **Testing Verified**: Postman API test suites and scenario workflows execute with 100% pass rate.
- [ ] **SRS Aligned**: Feature functionality matches approved SRS requirements exactly.
- [ ] **Branding Verified**: Colors (`#1D293B`, `#E09C47`, `#FFFFFE`), fonts, and logos comply with brand guidelines.
- [ ] **Zero Build & Runtime Errors**: Clean compilation with 0 TypeScript errors, 0 lint warnings, and 0 browser console errors.
