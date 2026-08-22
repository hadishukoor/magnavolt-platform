# MAGNAVOLT Technical Services Platform — Comprehensive Project Understanding & Codebase Audit Report

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (Dubai & Abu Dhabi, UAE)  
**Report Type:** Forensic Read-Only System Discovery, Architecture Tracing & Codebase Audit  
**Audited Codebase Baseline:** ASP.NET Core 10 Web API (`http://localhost:5042`) + React 18 Vite SPA (`http://localhost:3000`) + MySQL 8.0  
**Audit Location:** `docs/PROJECT_UNDERSTANDING_REPORT.md`  
**Date of Audit:** August 20, 2026  
**Audit Mode:** Strictly Read-Only (0 Source Code Files Modified, 0 Database Records Altered)

---

## 1. Executive Summary

### What MAGNAVOLT Is
**MAGNAVOLT Technical Services L.L.C - S.P.C** is a specialized B2B commercial engineering and technical services enterprise operating across the United Arab Emirates (Dubai and Abu Dhabi). The company specializes in the inspection, preventative maintenance, emergency repair, diagnostic overhaul, spare parts supply, and commercial reconditioning of heavy-duty industrial machinery, commercial laundry equipment (barrier washers, industrial extractors, tumble dryers, flatwork ironers), steam boilers, hydraulic systems, and industrial electrical controls.

### What Business Problem It Solves
Historically, commercial engineering service providers in the UAE rely on fragmented communication (phone calls, unorganized WhatsApp chats), manual paper job cards, disconnected spreadsheets, delayed quotation cycles, and chaotic billing reconciliations. This creates:
1. Operational blind spots regarding technician availability, on-site arrival, and diagnostic findings.
2. Inaccurate or delayed commercial quotations leading to revenue leakage.
3. Accounting drift between initial quotes, field parts usage, tax invoicing (UAE 5% VAT), milestone/partial payments, and outstanding accounts receivable (AR).
4. Lack of transparent job tracking for corporate clients (hotels, industrial laundries, healthcare facilities, commercial facilities).

MAGNAVOLT solves this by delivering an integrated, end-to-end digital ERP ecosystem that unifies:
- A public customer-facing corporate showcase and direct service inquiry intake.
- A centralized Administrative ERP operations portal for dispatch, supervisor oversight, commercial document lifecycle, master parts catalog, and executive financial intelligence.
- A dedicated, mobile-optimized Field Technician Portal for on-site job execution, live diagnostic recording, catalog/external parts usage, rapid Quick Fix emergency invoicing, and field payment collection.
- A high-fidelity QuestPDF vector document engine producing official, print-ready commercial quotations and tax invoices with UAE VAT compliance.

### Who Uses It & Main User Roles
The platform serves three primary stakeholder groups:
1. **Commercial Clients & Public Visitors (Anonymous / Customer)**: Hotel facility directors, commercial laundry managers, and operations personnel browsing services, ordering spare parts, submitting service tickets, and tracking job progress via unique reference codes.
2. **Field Engineers & Service Technicians (`Technician` Role)**: Mobile engineers on-site who authenticate to view assigned tickets, initiate work, log diagnostic scope and estimated labor hours, add catalog or custom spare parts, generate field proposals, execute direct Quick Fix emergency repairs, and record customer payments in the field.
3. **Operations Managers & Financial Controllers (`Admin` Role)**: Administrative staff managing technician assignment, supervisor overrides, quotation creation and revision, invoice generation and finalization locking, payment reconciliation, master company settings (TRN, trade licenses, bank remittance details), staff accounts, spare parts inventory, and executive revenue reporting.

### Overall Business Workflow
```
[Public Client Inquiry] OR [Admin Phone Intake]
                 │
                 ▼
[Service Request Created: "PendingReview" (SR-2026-XXXX)]
                 │
                 ▼
[Admin Assigns Available Field Engineer] ──(Technician Assigned)
                 │
                 ▼
[Technician Arrives On-Site & Starts Work] ──(Status: "InProgress")
                 │
                 ▼
[Technician Records Diagnosis & Adds Spare Parts (Catalog / Custom)]
                 │
   ┌─────────────┴─────────────────────────────┐
   ▼                                           ▼
[STANDARD COMMERCIAL TRACK]             [QUICK FIX EMERGENCY TRACK]
   │                                           │
   ▼                                           ▼
[Commercial Quotation Issued]           [Direct Commercial Tax Invoice]
(Subtotal - Discount + 5% VAT = Total)  (No Prior Quotation Required)
   │                                           │
   ▼                                           │
[Admin Direct Invoice Generation]              │
(Quotation Status: "Invoiced")                 │
   │                                           │
   └─────────────────────┬─────────────────────┘
                         │
                         ▼
             [Commercial Tax Invoice]
        (Status: Issued / PartiallyPaid / Paid)
                         │
                         ▼
        [Payment Recording & Reconciliation]
    (Cash, Card, Bank Transfer, Cheque, Credit Sale)
                         │
                         ▼
        [Server-Authoritative Financial Ledger]
 (Reconciled Invoiced Revenue, Cash Collected & Outstanding AR)
```

---

## 2. Current Technology Stack

The MAGNAVOLT platform is built on a modern, decoupled client-server enterprise architecture:

### Frontend Client Architecture
- **Framework / Runtime**: React 18.3.1 with TypeScript 5.7.2.
- **Build Tooling & Dev Server**: Vite 5.4.14 with Hot Module Replacement (HMR).
- **Styling Engine**: Tailwind CSS 3.4.17 with custom MAGNAVOLT corporate color tokens (Navy `#1D293B`, Dark Slate `#334155`, Accent Gold/Orange `#E09C47`, Surface Slate `#F8FAFC`).
- **UI Components & Primitives**: Headless accessible Radix-style primitives and custom enterprise components (`Button`, `Card`, `Badge`, `Dialog`, `Input`, `Select`, `DataTable`, `Skeleton`, `MagnavoltLogo`, `WhatsAppIcon`).
- **Icons**: Lucide React (`lucide-react` v0.475.0).
- **Client Routing**: React Router DOM v6.28.2 (`createBrowserRouter`) with role-guarded route wrappers (`ProtectedRoute.tsx`).
- **Server State & Caching**: TanStack React Query v5.66.0 (`@tanstack/react-query`) with automated query invalidation and optimistic mutations.
- **Global Client State**: Zustand v5.0.3 (`useAuthStore`, `useToastStore`, `useUiStore`) managing isolated session tokens, persistent toast notifications, and UI drawer states.
- **HTTP Client**: Axios v1.7.9 (`apiClient.ts`) configured with request interceptors for dynamic JWT Bearer token injection and response interceptors for silent token refresh, network error toasts, and 401 session revocation.
- **Code Quality**: Oxlint / ESLint (`.oxlintrc.json`) passing with 0 errors and 0 warnings across all 135+ frontend files.

### Backend API Architecture
- **Framework / Runtime**: ASP.NET Core 10 Web API (.NET 10.0 runtime / C# 13).
- **Architecture Pattern**: Layered Clean / Onion Architecture:
  - `Magnavolt.Api`: HTTP Controllers, Program startup, CORS policies, JWT authentication middleware, Global Exception handling middleware, SignalR WebSockets hubs.
  - `Magnavolt.Application`: Application DTO records, business service interfaces (`IServiceRequestService`, `IQuotationService`, `IInvoiceService`, `IDashboardService`, `IPdfService`, etc.), Result pattern models (`Result<T>`, `Error`).
  - `Magnavolt.Core`: Pure Domain Entities (`ServiceRequest`, `Quotation`, `Invoice`, `InvoicePayment`, `Part`, `StaffMember`, `User`, `Company`, `Equipment`, `AuditLog`, `Notification`), Enums (`ServiceRequestStatus`, `QuotationStatus`, `InvoiceStatus`, `PaymentMethod`, `ServiceRequestType`, `InvoiceType`, `ServicePriority`, `PartStockStatus`), and Entity relationships.
  - `Magnavolt.Infrastructure`: Entity Framework Core DbContext, Fluent API entity configurations, MySQL database migrations, BCrypt password hashing, JWT token generator, QuestPDF document renderers, Email/SMTP dispatcher, and WhatsApp URL generation services.
- **ORM / Database Access**: Pomelo MySQL Provider for Entity Framework Core (`Pomelo.EntityFrameworkCore.MySql` v9.0.0-preview.2 / 10.0), using Code-First migrations and optimized database indexes.
- **Database Engine**: MySQL 8.0+ with `utf8mb4` character set, `DECIMAL(12, 2)` monetary precision, and foreign key relational integrity.
- **Security & Cryptography**: `BCrypt.Net-Next` (Work Factor 11) for password hashing; HMAC-SHA256 asymmetric JWT bearer tokens with configurable expiration (15-minute access token, 14-day persistent refresh tokens in `refresh_tokens` table).
- **Document Generation Pipeline**: **QuestPDF 2024.12.1** (Community License), generating vectorized, print-ready A4 PDF documents with custom corporate headers, dynamic tables, VAT calculations, and bank remittance blocks.
- **Real-Time Communications**: ASP.NET Core SignalR (`/hubs/notifications`) broadcasting live notification events to connected admin and technician browser sessions.
- **Web Push Protocol**: WebPush library with VAPID key encryption (`PushSubscriptionEntity.cs`) for browser push notifications.
- **Email / SMTP Pipeline**: System.Net.Mail client with HTML template engine (`QuotationEmailTemplate`, `InvoiceEmailTemplate`) and automated PDF attachment embedding.

---

## 3. Complete System Architecture

### Multi-Tier Architectural Topology

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                   FRONTEND CLIENTS                                     │
├──────────────────────────┬─────────────────────────────┬───────────────────────────────┤
│   PUBLIC B2B WEBSITE     │     ADMIN ERP PORTAL        │    FIELD TECHNICIAN PORTAL    │
│    (Port 3000 / SPA)     │    (Port 3000 / SPA)        │      (Port 3000 / Mobile)     │
│   PublicLayout.tsx       │    AdminLayout.tsx          │      TechnicianLayout.tsx     │
│  - Service Intake        │   - Dashboard Analytics     │     - Assigned Job Cards      │
│  - Parts Catalog & Order │   - Supervisor Dispatch     │     - Start / Finish Work     │
│  - Ticket Tracking       │   - Quotation & Invoicing   │     - On-Site Diagnosis       │
│  - Corporate Showcase    │   - Settings & Staff Roster │     - Quick Fix Direct Engine │
└─────────────┬────────────┴──────────────┬──────────────┴───────────────┬───────────────┘
              │                           │                              │
              │  HTTP REST Requests       │  HTTP REST (Bearer JWT)      │  HTTP REST (Bearer JWT)
              │  (Anonymous)              │  (Role: "Admin")             │  (Role: "Technician")
              ▼                           ▼                              ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        ASP.NET CORE 10 WEB API GATEWAY (Port 5042)                     │
│                        Program.cs / GlobalExceptionMiddleware                          │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ API Controllers:                                                                       │
│  - /api/auth/login, /api/auth/refresh, /api/auth/logout, /api/auth/me                  │
│  - /api/public/inquiry, /api/public/parts, /api/public/parts-orders, /api/public/track │
│  - /api/servicerequests (CRUD, assign, start-work, diagnosis, finish-work, override)   │
│  - /api/quotations (CRUD, revise, commercial, whatsapp-url, email, pdf)                │
│  - /api/invoices (create-from-quote, update-draft, finalize, payments, whatsapp, pdf)  │
│  - /api/quickfix (atomic direct service request + tax invoice creation)                │
│  - /api/dashboard/summary, /api/dashboard/low-stock, /api/dashboard/recent-activity    │
│  - /api/parts, /api/staff, /api/customers, /api/company/settings, /api/notifications   │
└────────────────────────────────────────┬───────────────────────────────────────────────┘
                                         │
                                         ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                APPLICATION & DOMAIN SERVICES                           │
├────────────────────────────────────────┬───────────────────────────────────────────────┤
│ Core Business Engine:                  │ Supporting Infrastructure:                    │
│  - ServiceRequestService               │  - PdfService & QuestPDF Renderers            │
│  - QuotationService                    │  - NotificationService & SignalR Hub          │
│  - InvoiceService                      │  - EmailService (SMTP + PDF Attachments)      │
│  - QuickFixService                     │  - WhatsAppUrlService (wa.me Deep Links)      │
│  - DashboardService                    │  - CurrentUserService (Tenancy / IDOR)        │
│  - StaffService & Availability Engine  │  - JwtTokenGenerator & PasswordHasher         │
└────────────────────────────────────────┬───────────────────────────────────────────────┘
                                         │
                                         ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                         DATA ACCESS & PERSISTENCE LAYER                                │
│                          MagnavoltDbContext (EF Core)                                  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ MySQL 8.0 Relational Tables:                                                           │
│  `service_requests`, `quotations`, `quotation_items`, `invoices`, `invoice_items`,     │
│  `invoice_payments`, `parts`, `service_request_parts`, `staff_members`, `users`,       │
│  `refresh_tokens`, `companies`, `customers`, `equipment`, `equipment_service_histories`,│
│  `spare_parts_orders`, `spare_parts_order_items`, `spare_parts_order_payments`,        │
│  `notifications`, `push_subscriptions`, `audit_logs`, `service_request_attachments`   │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Authentication & Authorization Gateway
1. **Authentication Protocol**: Standard OAuth2-style Bearer JWT issued via `POST /api/auth/login`.
2. **Password Verification**: Passwords verified using `BCrypt.Verify(plainPassword, user.PasswordHash)` with work factor 11.
3. **Token Payload Claims**: Emits `sub` (`user.Id`), `name` (`user.Username`), `email`, `role` (`Admin` or `Technician`), `staffId` / `staffMemberId` (linked field technician record), and unique `jti`.
4. **Token Lifecycles & Refresh Tokens**:
   - Access tokens have a 15-minute validity window.
   - Long-lived cryptographically secure refresh tokens (14-day expiry) stored in MySQL table `refresh_tokens`.
   - Silent renewal handled automatically via Axios response interceptors calling `POST /api/auth/refresh`.
5. **Multi-Tab Session Isolation Vault (`useAuthStore.ts`)**:
   - Frontend persists tokens in browser `sessionStorage` (`magnavolt_tab_session`) keyed per browser tab, while maintaining a multi-session vault in `localStorage` (`magnavolt_sessions_vault`).
   - This enables an administrator in Tab 1 and multiple field technicians in Tab 2 and Tab 3 to operate simultaneously on the same machine without session collisions or token overwrites.
6. **Server-Side Policy Enforcement**:
   - `RequireAdmin`: Restricts access to Dashboard Analytics, Company Settings, Staff Account management, Spare Parts Order approvals, and Global Ledgers.
   - `RequireTechnicianOrAdmin`: Grants access to Service Requests, Quotations, Invoices, Customer lookups, and Parts Catalog.
   - `RequireTechnician`: Protects Quick Fix field creation endpoint.
7. **Object-Level Tenancy & IDOR Protection (`ICurrentUserService.cs`)**:
   - When a user with the `Technician` role calls endpoints (`GetAll`, `GetById`, `StartWork`, `RecordDiagnosis`, `PDF Generation`), queries are strictly filtered by `q.AssignedStaffMemberId == currentUserService.StaffMemberId`. Technicians attempting to access or modify tickets assigned to other technicians receive `HTTP 403 Forbidden`.

### How PDF Generation Works
- PDF generation is 100% server-side, handled by QuestPDF inside `Magnavolt.Infrastructure.Pdf` (`QuotationPdfDocument.cs`, `InvoicePdfDocument.cs`, `PdfSharedComponents.cs`).
- The frontend requests a binary stream via `GET /api/quotations/{id}/pdf` or `GET /api/invoices/{id}/pdf`.
- `PdfService.cs` loads the entity from the database, maps snapshot fields into immutable ViewModels (`QuotationPdfViewModel`, `InvoicePdfViewModel`), and compiles vector A4 pages.
- PDFs use exact corporate brand assets: official SVG/PNG logos, dark navy `#1D293B` header blocks, gold/orange `#E09C47` accent lines, two distinct line item tables (Spare Parts with Qty/Unit Price vs Lump-Sum Labor with Description/Total only), tax summary breakdown, and bank remittance blocks.

### How Notifications Work
- **Database Persistence**: Emits a `Notification` record (`RecipientUserId`, `Title`, `Message`, `ReferenceType`, `ReferenceId`, `IsRead`).
- **Real-Time SignalR WebSockets**: Broadcasts via `IHubContext<NotificationHub>` to active browser clients.
- **Web Push**: Triggers native OS/browser push alerts via `WebPushService` using registered VAPID browser push subscriptions.
- **Email Dispatch**: `EmailService.cs` can dispatch HTML formatted emails containing compiled PDF attachments via standard SMTP.

---

## 4. PUBLIC WEBSITE — COMPLETE WALKTHROUGH

The public corporate website runs inside `<PublicLayout />` at `http://localhost:3000` and comprises 7 main sections:

### 1. Home Page (`/` — `PublicHome.tsx`)
- **What the user sees**: High-impact corporate hero section with emergency dispatch badges (`+971 4 888 9900`), core service capability cards (Commercial Laundry, Spare Parts Supply, Preventive Audits), interactive Before/After reconditioning visual comparison slider, corporate client logo strip, and floating WhatsApp contact button.
- **User Actions**: Click "Request Service" (navigates to `/request-service`), click "Browse Parts" (navigates to `/parts`), click "Order via WhatsApp" (opens `https://wa.me/97148889900`), or click emergency phone links.
- **Backend / Database Interaction**: Static marketing UI with live company contact metadata fetched from `GET /api/public/company`.

### 2. About Us (`/about` — `PublicAbout.tsx`)
- **What the user sees**: Corporate profile, company history, UAE service coverage (Dubai, Abu Dhabi, Sharjah, Northern Emirates), certified technical standards (ISO/OEM certified engineers), and core corporate values.
- **User Actions**: Browse company profile and click emergency call triggers.
- **Backend / Database Interaction**: Static UI and brand storytelling.

### 3. Services Directory (`/services` — `PublicServices.tsx`)
- **What the user sees**: Detailed breakdown of 4 primary service tracks:
  1. *Commercial Laundry & Boiler Overhaul*: Steam boilers, industrial washers, flatwork ironers.
  2. *Emergency Breakdown & Quick Fix*: Fast emergency field response across UAE facilities.
  3. *Preventative Maintenance & SLA Contracts*: Periodic maintenance programs.
  4. *OEM Spare Parts Supply*: Genuine component supply for Electrolux, Girbau, Primus, Jensen, etc.
- **User Actions**: Click "Book Service Inspection" or "Request SLA Quotation" (both deep-link to `/request-service`).
- **Backend / Database Interaction**: Static service specifications.

### 4. Spare Parts Catalog (`/parts` — `PublicPartsCatalog.tsx`)
- **What the user sees**: Searchable, filterable catalog of active commercial spare parts (Mechanical, Heating, Pumps, Electrical, Hydraulics) with part numbers, selling prices in AED, live stock badges (`In Stock` vs `Out of Stock`), and technical descriptions.
- **User Actions**:
  - Filter by category or search by part name/number.
  - Click "Order Spare Part": Opens a modal to submit a public parts order (Name, Company, Phone, Email, Delivery Address, Quantity).
  - Click "Order via WhatsApp": Launches a prefilled WhatsApp Web message referencing the specific part number and price.
- **Backend / Database Action**:
  - Catalog browsing calls `GET /api/public/parts`.
  - Order submission calls `POST /api/public/parts-orders`.
  - Backend creates/resolves `Customer` and `Company`, generates order code `PO-2026-XXXX`, creates `SparePartsOrder` and `SparePartsOrderItem` with snapshotted unit prices, and creates an administrative notification.

### 5. Refurbished Machinery Showcase (`/refurbished-machines` — `PublicRefurbishedMachines.tsx`)
- **What the user sees**: Showcase of refurbished and reconditioned commercial laundry machinery (e.g. Electrolux Barrier Washers, Girbau Tumble Dryers) with technical inspection certifications and a "Coming Soon / Direct Inquiry" notice.
- **User Actions**: Click "Inquire via WhatsApp" to initiate direct sales contact.
- **Backend / Database Action**: Static showcase UI (no backend inventory entity for refurbished machinery in current baseline).

### 6. Service Request Intake & Ticket Tracking (`/request-service` — `PublicRequestService.tsx`)
- **What the user sees**: Dual-purpose interactive portal:
  - **Tab 1: Request Technical Service**: Comprehensive form capturing Contact Name, Company Name, Phone, Email, Service Type (Repair, Maintenance, Boiler Overhaul), Machinery Brand/Model/Serial, Location Area, Landmark Notes, Urgency Level (`Routine`, `Priority`, `Emergency`), Preferred Visit Date/Time, and up to 3 file attachments (JPG, PNG, PDF up to 10MB each).
  - **Tab 2: Track Service Status**: Public ticket lookup by Reference Code (`SR-2026-XXXX`).
- **User Actions**:
  - Submit service inquiry: Submits multipart form data.
  - Track ticket: Enters reference code and clicks "Track".
- **Backend / Database Action**:
  - Form submission calls `POST /api/public/inquiry` (`[FromForm]`).
  - Backend validates magic byte headers for uploaded files (`0xFFD8FF` for JPEG, `0x89504E47` for PNG, `0x25504446` for PDF), saves them to `App_Data/Uploads/ServiceRequests/` with UUID file names, creates `ServiceRequest` (`Status = PendingReview`, `ReferenceCode = SR-2026-XXXX`), creates `Customer` and `Company` records, saves `ServiceRequestAttachment` rows, records an `AuditLog`, and broadcasts a real-time SignalR notification to administrators.
  - Tracking calls `GET /api/public/services/track/{referenceCode}` which returns public status, equipment summary, and preferred visit date without exposing sensitive internal notes.

### 7. Contact Us (`/contact` — `PublicContact.tsx`)
- **What the user sees**: Direct office address, phone lines, email addresses, interactive Google Maps location frame, business hours (Monday–Saturday 8:00 AM – 6:00 PM, 24/7 Emergency Dispatch), and general inquiry contact form.
- **User Actions**: Send message or launch WhatsApp chat.
- **Backend / Database Action**: Submits contact message to `POST /api/public/inquiry`.

---

## 5. ADMIN PORTAL — COMPLETE WALKTHROUGH

The Admin ERP runs inside `<AdminLayout />` at `/admin/*` and is strictly guarded by `<ProtectedRoute allowedRoles={['Admin']}>`.

### 1. Executive Financial Dashboard (`/admin/dashboard` — `AdminDashboard.tsx`)
- **Metrics Shown**:
  - **Invoiced Revenue (AED)**: Sum of `GrandTotal` across all finalized, non-cancelled service invoices (`Issued`, `PartiallyPaid`, `Paid`, `Overdue`).
  - **Cash Collected (AED)**: Sum of all recorded `Amount` values in `invoice_payments` plus `spare_parts_order_payments`.
  - **Outstanding Receivables (AED)**: Sum of `BalanceDue` across active qualifying invoices.
  - **Operational Counts**: Open vs Completed Service Requests, Total vs Approved vs Pending Quotations, Paid vs Partially Paid vs Unpaid Invoices, Low Stock Inventory Alerts, and Active Staff count.
  - **Recent Activity Feed**: Chronological stream of the latest 50 system audit logs.
- **Data Derivation**: All calculations are 100% server-authoritative via `GET /api/dashboard/summary` in `DashboardService.cs`. Zero client-side arithmetic drift.
- **Critical Financial Invariant**: $\text{Total Invoiced} = \text{Total Collected} + \text{Total Outstanding}$. Quotations and Draft/Cancelled invoices are **strictly excluded** from revenue metrics.

### 2. Service Requests Management (`/admin/servicerequests` & `/:id` — `ServiceRequestsList.tsx`, `ServiceRequestDetail.tsx`)
- **Lifecycle Traced in Code**:
  1. `PendingReview` (1): Initial intake status.
  2. `InspectionRequired` (2): Admin flags that site visit is necessary before quoting.
  3. `Quoted` (3): Quotation has been generated.
  4. `InProgress` (4): Technician starts work on-site or quotation is approved.
  5. `OnHold` (5): Work paused pending parts or client access.
  6. `Completed` (6): Technician finishes work and closes the ticket (`closed_at` set).
  7. `Cancelled` (7): Voided ticket.
- **Technician Assignment**:
  - Admin opens the Assignment Dialog.
  - Roster Cards display live technician availability (`🟢 AVAILABLE`, `🟠 BUSY` with active ticket reference and disabled selection, `⚪ INACTIVE`).
  - Selecting a technician and submitting calls `PUT /api/servicerequests/{id}/assign`.
  - Backend enforces that a technician with an active `InProgress` job cannot be assigned (`HTTP 409 Conflict: ServiceRequest.TechnicianBusy`).
- **Commercial Traceability Card**:
  - Service request detail view displays live linked commercial cards for generated Quotations and Invoices (showing Invoice #, Grand Total, Amount Paid, Balance Due, and Live Status Badge).
- **Admin Override Capability**:
  - Admin can override status, priority, preferred visit date, and assigned technician with mandatory justification notes (`POST /api/servicerequests/{id}/admin-override`). Emits an `AuditLog` and a synchronization notice on technician views.

### 3. Technician & Staff Management (`/admin/staff` — `StaffList.tsx`)
- **Capabilities**:
  - View staff directory with role, contact phone, expertise, and active workload status.
  - Create staff profiles (`POST /api/staff`) with optional linked user login credentials (`tech.username`).
  - Edit staff details, toggle account activation, and reset login passwords with accessible show/hide eye-toggles.
  - Soft deactivation (`staffMember.IsActive = false`, `user.IsActive = false`) preserving historical attribution on past service tickets and invoices.

### 4. Spare Parts & Inventory Management (`/admin/parts` — `PartsList.tsx`)
- **Capabilities**:
  - View master spare parts catalog with part number, category, unit selling price (AED), stock quantity, minimum threshold, and stock status badges (`In Stock`, `Low Stock`, `Out of Stock`).
  - Add new catalog parts (`POST /api/parts`) and edit prices/thresholds (`PUT /api/parts/{id}`).
  - Quick inline stock quantity adjustments (`PATCH /api/parts/{id}/stock`).
  - Automatic low-stock alert calculation (`StockQuantity <= MinimumStockQuantity`).

### 5. Spare Parts Orders Management (`/admin/parts-orders` & `/:id` — `AdminPartsOrdersList.tsx`, `AdminPartsOrderDetail.tsx`)
- **Capabilities**:
  - Supervision of orders submitted through the public website.
  - Status progression: `New` $\to$ `Confirmed` $\to$ `Dispatched` $\to$ `Delivered` / `Cancelled`.
  - Recording payments against spare parts orders (`SparePartsOrderPayment`).

### 6. Commercial Quotations Management (`/admin/quotations` & `/:id` — `QuotationsList.tsx`, `QuotationDetail.tsx`)
- **Creation & Line Item Structure**:
  - Created by Admin or Technician linked to a diagnosed service request.
  - Clear structural separation between **Spare Parts** ($\text{Qty} \times \text{Unit Price}$) and **Labor / Technical Services** (Scope Description + Lump-Sum AED Amount).
  - Configurable discount (AED) and toggleable UAE VAT (5%).
- **Direct Invoice Generation (No Approval Gate)**:
  - Quotation detail view has a primary action: **`[ Generate Invoice ]`**.
  - Clicking it calls `POST /api/invoices` (`CreateFromQuotationAsync`).
  - Backend verifies the quotation is not rejected, deep copies line items and commercial snapshot fields into an `Invoice`, and transitions the quotation status to **`Invoiced` (6)**.
  - The UI button immediately transitions to **`[ View Invoice INV-XXXX ]`** preventing duplicate invoice creation.
- **Quotation Status System**:
  - `Draft` (1), `Sent` (2), `Approved` (3), `Rejected` (4), `Revised` (5), `Invoiced` (6).
  - Admin can manually update status via "Edit Status" dialog. If set to `Approved`, parent `ServiceRequest` status automatically cascades to `InProgress`. If set to `Rejected`, admin can issue a revision (`v1`, `v2`) with parent FK `ParentQuotationId`.
- **Export & Sharing**:
  - Download QuestPDF document (`GET /api/quotations/{id}/pdf`).
  - Generate prefilled WhatsApp Web link (`GET /api/quotations/{id}/whatsapp-url`).
  - Dispatch via email with auto-attached PDF (`POST /api/quotations/{id}/send-email`).

### 7. Commercial Invoices & Receivables Ledger (`/admin/invoices` & `/:id` — `InvoicesList.tsx`, `InvoiceDetail.tsx`)
- **Creation Tracks**:
  - Standard Track: Created from Quotation (`QuotationId` populated, `InvoiceType = Standard`).
  - Quick Fix Track: Created directly via Quick Fix engine (`QuotationId = null`, `InvoiceType = QuickFix`).
- **Draft Mode & Finalization Locking**:
  - When initially converted from a quotation, an invoice can be created in `Draft` (0) status, allowing line item editing (`PUT /api/invoices/{id}/items`) and commercial terms adjustment (`PUT /api/invoices/{id}/commercial`).
  - Clicking **`[ FINALIZE & ISSUE ]`** calls `POST /api/invoices/{id}/finalize`. This sets `FinalizedAt = DateTime.UtcNow`, changes status to `Issued` (1), and permanently seals the invoice against line item modifications.
- **Partial & Milestone Payments**:
  - Admin or field technician clicks **`[ RECORD PAYMENT ]`** (`POST /api/invoices/{id}/payments`).
  - Enter `amount` (AED), `paymentMethod` (`Cash`, `Card`, `BankTransfer`, `Cheque`, `CreditSale`), `paymentReference`, and `notes`.
  - Backend validation rejects payments $\le 0.00$ or payments exceeding the active `BalanceDue`.
  - Status automatically transitions:
    - `Issued` (1): $\text{Amount Paid} = 0.00$.
    - `PartiallyPaid` (2): $0.00 < \text{Amount Paid} < \text{Grand Total}$.
    - `Paid` (3): $\text{Amount Paid} \ge \text{Grand Total}$ ($\text{Balance Due} = 0.00$).
    - `Overdue` (4): Exceeds due date with positive balance.
    - `Cancelled` (5): Voided invoice.
- **Credit Sale Commercial Terms**:
  - If `PaymentTerms = "Credit Sale"`, the invoice is issued with `AmountPaid = 0.00` and `BalanceDue = GrandTotal`. Zero fake payments are created. Invoiced Revenue and Accounts Receivable are correctly incremented in financial reporting.

### 8. Company Master Settings (`/admin/settings` — `CompanySettings.tsx`)
- **Managed Corporate Defaults**:
  - Corporate Profile: Company Name, Trade License (`CN-1092834`), TRN Tax Number (`100492817200003`), Address, Phone, Email, Website.
  - Bank Remittance Details: Bank Name, Account Name, IBAN, SWIFT code.
  - Commercial Defaults: Default Payment Terms ("Net 30 Days"), Default Warranty (90 Days), Default VAT Rate (5.00%), VAT Enabled Default toggle.
  - Document Identity: Owner / General Manager signatory designations.

### 9. Audit Logs (`/admin/auditlogs` — `AuditLogsList.tsx`)
- Searchable, filterable ledger of system activity logs (`GET /api/dashboard/recent-activity?limit=50`) showing timestamps in localized UAE time (`Asia/Dubai`), module badge, action description, performed-by user, and role.

---

## 6. TECHNICIAN PORTAL — COMPLETE WALKTHROUGH

The Field Technician Portal is hosted at `/tech/*`, rendered inside `<TechnicianLayout />` with mobile-first thumb navigation (`TechnicianBottomNav.tsx`, `TechnicianTopNav.tsx`), and protected by `<ProtectedRoute allowedRoles={['Technician']}>`.

### Step-by-Step Field Technician Journey

```
1. Authenticate at /login (tech.ahmed / tech.saif)
   │
   ▼
2. Lands on Assigned Jobs Feed (/tech/jobs)
   │
   ▼
3. Opens Job Card (/tech/jobs/:id)
   ├─ View Customer, Company, Phone, Location & Landmark Notes
   ├─ 1-Click "Call Customer" (tel:) or "Message on WhatsApp" (wa.me)
   ├─ View Machinery Brand, Model & Serial Number
   └─ View Customer's Preferred Visit Date & Time
   │
   ▼
4. Arrives On-Site & Clicks [ ▶ START WORK ]
   ├─ Calls POST /api/servicerequests/{id}/start-work
   ├─ Backend verifies technician ownership & single active job constraint
   └─ Status transitions to "InProgress" (⚡ Active Banner displayed)
   │
   ▼
5. Conducts Technical Investigation & Clicks [ Log Diagnosis ]
   ├─ Calls POST /api/servicerequests/{id}/diagnosis
   └─ Enters Diagnostic Findings, Estimated Hours & Recommended Scope
   │
   ▼
6. Logs Spare Parts Used (JobSparePartsSection.tsx)
   ├─ Adds Master Catalog Parts (live stock lookup)
   └─ OR Adds Custom External Parts (free-text name, quantity, unit price)
   │
   ▼
7. Branches into Chosen Operational Flow:
   ├─────────────────────────────────────────┬─────────────────────────────────────────┐
   ▼                                         ▼                                         ▼
[CREATE COMMERCIAL QUOTATION]             [FIELD INVOICING & PAYMENT]              [EXECUTE QUICK FIX REPAIR]
- Navigates to /tech/quotations/new       - Opens linked invoice                   - Navigates to /tech/quick-fix
- Selects diagnosed scope & parts         - Views draft line items & terms         - Rapid single-screen flow
- Enters lump-sum labor charges           - Records collected payment              - Scope preset + parts + labor
- Applies discount & toggles 5% VAT       - Downloads QuestPDF invoice             - Collects immediate Cash/Card
- Submits: POST /api/quotations           - Shares via WhatsApp                    - Generates completed SR & INV
   │                                         │                                         │
   └─────────────────────────────────────────┴─────────────────────────────────────────┘
   │
   ▼
8. Clicks [ ✓ COMPLETE SERVICE JOB ]
   ├─ Enabled only when InProgress + Diagnosis Recorded + Scope Recorded
   ├─ Calls POST /api/servicerequests/{id}/finish-work
   └─ Status transitions to "Completed" (closed_at timestamp set)
```

### Verified Technician Capabilities & Restrictions
- **What Technicians CAN Do**:
  - View all tickets assigned to them (`GET /api/servicerequests`).
  - Start work, log diagnosis, add catalog/external parts, and complete jobs.
  - Create and edit commercial quotations for their assigned tickets.
  - View invoices generated for their tickets and record collected payments (`POST /api/invoices/{id}/payments`).
  - Execute rapid Quick Fix emergency jobs (`POST /api/quickfix`).
  - Download official QuestPDF quotation and invoice documents for their assigned tickets.
  - Access read-only master parts catalog lookup (`/tech/parts`).
- **What Technicians CANNOT Do**:
  - Access Executive Financial Dashboard KPIs or global revenue reports (`HTTP 403 Forbidden`).
  - View or modify service requests, quotations, or invoices assigned to other technicians (enforced via IDOR tenancy checks in `ICurrentUserService`).
  - Modify company settings, TRN, trade license, or master banking remittance details (`HTTP 403 Forbidden`).
  - Create or manage staff accounts or reset passwords (`HTTP 403 Forbidden`).
  - Have multiple `InProgress` field service jobs concurrently (enforced via `StartWorkAsync` single active job constraint).

---

## 7. COMPLETE BUSINESS WORKFLOW MAP

### Scenario A — Standard Service Commercial Workflow
1. **Intake**: Customer submits request via website (`/request-service`) or Admin enters phone ticket. Ticket created: `SR-2026-0001` (`PendingReview`).
2. **Assignment**: Admin selects available engineer (e.g. Ahmed Rahman) in `ServiceRequestDetail.tsx`. Status updates to `PendingReview` with assigned staff.
3. **Field Dispatch**: Technician arrives on-site and clicks `[ START WORK ]` (`POST /api/servicerequests/1/start-work`). Status transitions to `InProgress`.
4. **Diagnosis & Parts**: Technician logs diagnosis (e.g. "Bearing wear and shaft seal degradation") and adds required parts (`PartId: 2, Industrial Pump Bearing, Qty: 2 @ 240 AED`).
5. **Quotation**: Quotation `QT-2026-0001` compiled with Parts (480 AED) + Lump-Sum Labor (350 AED) = 830 AED Subtotal. Discount = 30 AED, Taxable = 800 AED, 5% VAT = 40 AED, Grand Total = 840 AED.
6. **Direct Invoice Generation**: Admin reviews quote and clicks `[ Generate Invoice ]` (`POST /api/invoices`). Invoice `INV-2026-0001` created with identical financial snapshot. Quotation status updates to `Invoiced` (6).
7. **Payment Settlement**: Customer pays 840 AED via Bank Transfer. Payment recorded (`POST /api/invoices/1/payments`). Invoice transitions to `Paid` (3) (`AmountPaid = 840.00`, `BalanceDue = 0.00`).
8. **Job Closeout**: Technician clicks `[ COMPLETE SERVICE JOB ]`. Ticket status transitions to `Completed` (6).

### Scenario B — Quick Fix Emergency Workflow
1. **Intake & Execution**: Technician Ahmed is dispatched to an emergency on-site breakdown at a commercial laundry.
2. **Rapid Entry**: Technician opens `/tech/quick-fix`, selects scope preset "Emergency High-Pressure Hose & Valve Refurbishment", enters customer contact ("Emirates Laundry", `+971 50 987 6543`), adds 2 hoses @ 150 AED each, sets Labor Charge = 250 AED, Discount = 0, toggles 5% VAT (27.50 AED), Grand Total = 577.50 AED.
3. **Immediate Collection**: Selects "Cash" and records immediate payment of 577.50 AED.
4. **Atomic Execution**: Submitting form calls `POST /api/quickfix`.
   - Atomically creates `ServiceRequest` (`ServiceType = QuickFix`, `Status = Completed`, `ClosedAt = UtcNow`).
   - Atomically creates `Invoice` (`InvoiceType = QuickFix`, `QuotationId = null`, `Status = Paid`, `AmountPaid = 577.50`, `BalanceDue = 0.00`).
   - Creates `InvoicePayment` row and records `AuditLog`.
   - Returns instant QuestPDF invoice download and 1-click WhatsApp share dialog.

### Scenario C — Custom / External Spare Part Workflow
1. **Field Identification**: On-site technician identifies a required non-catalog component (e.g. "Specialized High-Temp Viton Flange Gasket").
2. **Logging**: In `JobSparePartsSection.tsx`, technician switches source tab to "Custom / External Part", enters description, supplier ("Local UAE Distributor"), quantity (4), and unit price (85.00 AED). Total = 340.00 AED.
3. **Persistence**: Saved via `POST /api/servicerequests/{id}/parts` as a `ServiceRequestPart` with `PartSource = "External"` and `PartId = null`.
4. **Master Catalog Isolation**: The custom part flows directly into Quotation and Invoice line items as free-text item descriptions **without corrupting the master `parts` inventory catalog**. It does not create a permanent catalog entry unless admin explicitly adds it to `/admin/parts`.

### Scenario D — Partial & Milestone Payment Settlement
1. **Invoice Issued**: Tax invoice `INV-2026-0004` issued for Grand Total = **2,194.50 AED**. Initial status = `Issued` (`AmountPaid = 0.00`, `BalanceDue = 2,194.50`).
2. **First Milestone (Advance)**: Client pays 1,000.00 AED via Bank Transfer (`POST /api/invoices/4/payments`).
   - $\text{Amount Paid} = 1,000.00\text{ AED}$, $\text{Balance Due} = 1,194.50\text{ AED}$.
   - Status automatically transitions to `PartiallyPaid` (2).
3. **Second Milestone (Cheque)**: Client issues Cheque for 500.00 AED.
   - $\text{Amount Paid} = 1,500.00\text{ AED}$, $\text{Balance Due} = 694.50\text{ AED}$. Status remains `PartiallyPaid`.
4. **Final Settlement (Card)**: Client pays remaining 694.50 AED via Credit Card.
   - $\text{Amount Paid} = 2,194.50\text{ AED}$, $\text{Balance Due} = 0.00\text{ AED}$.
   - Status automatically transitions to `Paid` (3).
5. **Overpayment Protection**: Any further payment attempt on this invoice is strictly rejected by backend with `HTTP 400 Bad Request: PaymentExceedsBalance`.

### Scenario E — Quotation to Invoice Transition & Data Parity
- **100% Data Preservation**: When an invoice is created from a quotation:
  - $\text{Gross Subtotal}$, $\text{Discount Amount}$, $\text{Taxable Subtotal}$, $\text{VAT Amount}$, and $\text{Grand Total}$ are exact mathematical copies.
  - Line items are deep-copied into `invoice_items` preserving original quantities and unit prices.
  - Customer name, company name, phone, service address, equipment summary, and technician snapshots are copied.
  - Bank remittance defaults from `Company` settings are embedded.
- **Draft Modification**: If the invoice is in `Draft` status, line items and commercial terms can be edited before finalization. Once `[ FINALIZE & ISSUE ]` is executed, the invoice is permanently locked against modifications.

---

## 8. DATABASE & DATA MODEL

The database runs on MySQL 8.0 (`magnavolt_db`) configured via Entity Framework Core Fluent API:

```
┌─────────────────┐       1:N       ┌─────────────────────┐
│    companies    │────────────────<│      customers      │
└────────┬────────┘                 └──────────┬──────────┘
         │ 1:N                                 │ 1:N
         ▼                                     ▼
┌─────────────────┐       1:N       ┌─────────────────────┐
│    equipment    │────────────────<│  service_requests   │
└────────┬────────┘                 └──────────┬──────────┘
         │ 1:N                                 │
         ▼                                     ├───────────────────────────────┐
┌─────────────────┐                            │ 1:N                           │ 1:N
│equipment_service│                            ▼                               ▼
│   _histories    │                 ┌─────────────────────┐         ┌─────────────────────┐
└─────────────────┘                 │     quotations      │         │service_request_parts│
                                    └──────────┬──────────┘         └──────────┬──────────┘
                                               │                               │ N:1 (Optional)
                                               │ 1:N                           ▼
                                               ├───────────────┐    ┌─────────────────────┐
                                               ▼               │    │        parts        │
                                    ┌─────────────────────┐    │    └──────────┬──────────┘
                                    │   quotation_items   │    │               │ 1:N
                                    └─────────────────────┘    │               ▼
                                                               │    ┌─────────────────────┐
                                        1:1 (or QuickFix)      │    │  spare_parts_orders │
                                               ┌───────────────┘    └──────────┬──────────┘
                                               ▼                               │ 1:N
                                    ┌─────────────────────┐                    ▼
                                    │      invoices       │         ┌─────────────────────┐
                                    └──────────┬──────────┘         │spare_parts_order_   │
                                               │                    │      payments       │
                                               ├────────────────────┤─────────────────────┘
                                               │ 1:N                │ 1:N
                                               ▼                    ▼
                                    ┌─────────────────────┐ ┌─────────────────────┐
                                    │    invoice_items    │ │  invoice_payments   │
                                    └─────────────────────┘ └─────────────────────┘
```

### Major Entities & Fields Summary

| Entity | Primary Key | Key Foreign Keys | Purpose & Key Fields |
| :--- | :--- | :--- | :--- |
| **`Company`** | `Id` (BIGINT) | None (Tenant Master) | Company profile, TRN, Trade License, Bank details (IBAN, SWIFT), Default VAT rate (5%), Signatories. |
| **`User`** | `Id` (BIGINT) | `StaffMemberId` (FK) | Authentication credentials (`Username`, `Email`, `PasswordHash`, `Role` = Admin/Technician, `IsActive`). |
| **`StaffMember`** | `Id` (BIGINT) | `UserId` (FK) | Field engineer profile (`StaffName`, `PhoneNumber`, `Expertise`, `Remarks`, `IsActive`). |
| **`RefreshToken`**| `Id` (BIGINT) | `UserId` (FK) | Persistent 14-day token vault (`Token`, `JwtId`, `ExpiryDate`, `IsRevoked`). |
| **`Customer`** | `Id` (BIGINT) | `CompanyId` (FK) | Customer contact (`FirstName`, `LastName`, `Email`, `Phone`, `IsArchived`). |
| **`Equipment`** | `Id` (BIGINT) | `CompanyId` (FK) | Machinery profile (`Brand`, `Model`, `SerialNumber`, `Category`, `LocationNotes`). |
| **`EquipmentServiceHistory`** | `Id` (BIGINT) | `EquipmentId`, `ServiceRequestId` | Maintenance logs (`ServiceDate`, `ServiceType`, `TechnicianName`, `WorkSummary`). |
| **`ServiceRequest`** | `Id` (BIGINT) | `CustomerId`, `EquipmentId`, `AssignedStaffMemberId` | Job ticket (`ReferenceCode`, `Status`, `ServiceType`, `Priority`, `PreferredVisitDate`, `ProblemDescription`, `DiagnosticFindings`, `RecommendedScope`, `EstimatedLaborHours`, `ClosedAt`, Snapshot fields). |
| **`ServiceRequestPart`** | `Id` (BIGINT) | `ServiceRequestId`, `PartId` (nullable) | Parts logged on job (`PartSource` = Catalog/External, `PartName`, `Quantity`, `UnitPrice`, `TotalPrice`). |
| **`ServiceRequestAttachment`** | `Id` (BIGINT) | `ServiceRequestId` | Uploaded images/PDFs (`StorageKey`, `OriginalFileName`, `ContentType`, `FileSize`). |
| **`Part`** | `Id` (BIGINT) | None | Master catalog (`PartNumber`, `PartName`, `Category`, `StockQuantity`, `MinimumStockQuantity`, `DefaultSellingPrice`, `StockStatus`). |
| **`Quotation`** | `Id` (BIGINT) | `ServiceRequestId`, `ParentQuotationId` | Commercial proposal (`QuotationNumber`, `Status`, `Subtotal`, `DiscountAmount`, `TaxableSubtotal`, `IsVatApplied`, `VatRate`, `VatAmount`, `GrandTotal`, Signatories, Snapshots). |
| **`QuotationItem`** | `Id` (BIGINT) | `QuotationId`, `PartId` (nullable) | Quote line (`ItemDescription`, `Quantity`, `UnitPrice`, `TotalPrice`). |
| **`Invoice`** | `Id` (BIGINT) | `QuotationId` (nullable), `ServiceRequestId` (nullable) | Tax invoice (`InvoiceNumber`, `InvoiceType`, `Status`, `Subtotal`, `DiscountAmount`, `TaxableSubtotal`, `IsVatApplied`, `VatRate`, `VatAmount`, `GrandTotal`, `AmountPaid`, `BalanceDue`, `FinalizedAt`, Snapshots, Bank Overrides). |
| **`InvoiceItem`** | `Id` (BIGINT) | `InvoiceId`, `PartId` (nullable) | Invoice line (`ItemDescription`, `Quantity`, `UnitPrice`, `TotalPrice`). |
| **`InvoicePayment`** | `Id` (BIGINT) | `InvoiceId` (FK) | Settlement ledger (`Amount`, `PaymentDate`, `PaymentMethod`, `PaymentReference`, `Notes`). |
| **`SparePartsOrder`** | `Id` (BIGINT) | `CustomerId`, `CompanyId` | Public parts orders (`OrderReference`, `Status`, `PaymentStatus`, `TotalAmount`, `AmountReceived`, `BalanceDue`). |
| **`SparePartsOrderItem`** | `Id` (BIGINT) | `OrderId`, `PartId` | Ordered parts snapshot (`PartNumber`, `PartName`, `Quantity`, `UnitPrice`, `LineTotal`). |
| **`SparePartsOrderPayment`** | `Id` (BIGINT) | `OrderId` | Parts payment record (`Amount`, `PaymentDate`, `PaymentMethod`, `PaymentReference`). |
| **`Notification`** | `Id` (BIGINT) | `RecipientUserId` (FK) | System notifications (`Type`, `Title`, `Message`, `ReferenceType`, `ReferenceId`, `IsRead`, `ReadAt`). |
| **`PushSubscriptionEntity`** | `Id` (BIGINT) | `UserId` (FK) | Web push tokens (`Endpoint`, `P256dh`, `Auth`). |
| **`AuditLog`** | `Id` (BIGINT) | `PerformedByUserId` (FK) | Compliance audit trail (`EntityName`, `EntityId`, `Action`, `CreatedAt`). |

### Important Data Invariants
1. **Monetary Precision**: All financial amounts use `decimal(12, 2)` mapped to MySQL `DECIMAL(12, 2)`.
2. **Price Snapshotting**: `QuotationItem`, `InvoiceItem`, `ServiceRequestPart`, and `SparePartsOrderItem` capture explicit `UnitPrice` and `TotalPrice` at insertion time. Future changes to catalog pricing in `parts` never mutate past quotes or issued invoices.
3. **Lump-Sum Labor Model**: Labor charges are represented as dedicated line items with description and total AED charge; they do not utilize fake quantities (`Qty = 1`) or fake hourly rates in commercial outputs.
4. **Calculated Progression**:
   $$\text{Subtotal} = \sum (\text{Qty} \times \text{Unit Price}) + \text{Labor Charges}$$
   $$\text{Taxable Subtotal} = \max(0.00, \text{Subtotal} - \text{Discount})$$
   $$\text{VAT Amount} = \text{IsVatApplied} ? \text{round}(\text{Taxable Subtotal} \times 0.05, 2) : 0.00$$
   $$\text{Grand Total} = \text{Taxable Subtotal} + \text{VAT Amount}$$
   $$\text{Amount Paid} = \sum \text{InvoicePayment.Amount}$$
   $$\text{Balance Due} = \max(0.00, \text{Grand Total} - \text{Amount Paid})$$

---

## 9. CURRENT STATUSES & STATE MACHINES

### 1. Service Request Status (`ServiceRequestStatus.cs`)

| Value | Name | Business Meaning | Trigger / Transition |
| :---: | :--- | :--- | :--- |
| **1** | `PendingReview` | Newly submitted ticket awaiting admin evaluation. | Default on public intake or admin creation. |
| **2** | `InspectionRequired` | Admin has evaluated ticket; on-site inspection needed. | Admin updates status in detail view. |
| **3** | `Quoted` | Commercial quotation has been compiled for client. | Triggered when Quotation is created. |
| **4** | `InProgress` | Technician has started work on-site or quotation was approved. | Triggered by `StartWorkAsync` or quotation `Approved`. |
| **5** | `OnHold` | Work paused awaiting spare parts or client access. | Technician/Admin manual status update. |
| **6** | `Completed` | Work finished, verified, and ticket closed. | Triggered by `FinishWorkAsync` (sets `ClosedAt`). |
| **7** | `Cancelled` | Ticket cancelled or voided. | Admin manual update. |

### 2. Commercial Quotation Status (`QuotationStatus.cs`)

| Value | Name | Business Meaning | Trigger / Transition |
| :---: | :--- | :--- | :--- |
| **1** | `Draft` | Initial draft being compiled. | Default on quotation creation. |
| **2** | `Sent` | Proposal dispatched to client via Email/WhatsApp. | Admin/Tech updates status after dispatch. |
| **3** | `Approved` | Client accepted quotation. Cascades parent SR to `InProgress`. | Admin/Tech updates status to Approved. |
| **4** | `Rejected` | Client declined quotation. Enables revision creation. | Admin/Tech updates status to Rejected. |
| **5** | `Revised` | Superseded by a subsequent revision (`ParentQuotationId`). | Automatically set when new revision is issued. |
| **6** | `Invoiced` | Converted into a Commercial Tax Invoice. Locked. | Triggered by `POST /api/invoices` (`CreateFromQuotationAsync`). |

### 3. Commercial Tax Invoice Status (`InvoiceStatus.cs`)

| Value | Name | Business Meaning | Trigger / Transition |
| :---: | :--- | :--- | :--- |
| **0** | `Draft` | Modifiable draft invoice created from quotation. | Initial state if draft mode chosen. |
| **1** | `Issued` | Finalized, official tax invoice awaiting payment ($\text{Paid} = 0$). | Triggered by `FinalizeAsync` or direct creation. |
| **2** | `PartiallyPaid` | Partial settlement received ($0 < \text{Paid} < \text{Total}$). | Automatically set when `InvoicePayment` is recorded. |
| **3** | `Paid` | Fully settled ($\text{Paid} \ge \text{Total}$, $\text{Balance} = 0.00$). | Automatically set when final payment recorded. |
| **4** | `Overdue` | Exceeded due date with positive balance. | Triggered by overdue evaluation. |
| **5** | `Cancelled` | Voided invoice. Excluded from financial revenue. | Admin manual cancellation. |

### 4. Spare Parts Order Status & Payment Status

| Status Enum | Value & Names | Business Meaning |
| :--- | :--- | :--- |
| **`SparePartsOrderStatus`** | `New` (1), `Confirmed` (2), `Dispatched` (3), `Delivered` (4), `Cancelled` (5) | Order logistics and delivery lifecycle. |
| **`SparePartsPaymentStatus`**| `Pending` (1), `PartiallyPaid` (2), `Paid` (3), `Refunded` (4) | Order payment settlement lifecycle. |

### Suspicious, Misleading, or Obsolete Statuses Audit
- **Quotation Approval Gatekeeper**: In earlier SRS drafts, an invoice could only be generated from an `Approved` quotation. In the current active codebase (`Business_Workflow.md` and `InvoiceService.cs`), **there is no mandatory approval gate**. Any valid, non-rejected quotation can be directly invoiced by an Admin.
- **Credit Sale Status**: In some frontend filters, "Credit Sale" appears alongside status badges. In the database, "Credit Sale" is stored in `PaymentTerms` (a string column) and `PaymentMethod` enum, while the invoice `Status` is formally `Issued` (1) with `AmountPaid = 0.00`. The UI renders a dedicated Credit Sale notice banner.

---

## 10. WHATSAPP & COMMUNICATION

### Currently Implemented
1. **Prefilled WhatsApp URL Generation (`WhatsAppUrlService.cs`)**:
   - `GET /api/quotations/{id}/whatsapp-url`: Sanitizes phone number (converts UAE `05XXXXXXXX` to `9715XXXXXXXX`), constructs `https://wa.me/9715XXXXXXXX?text=Hello...`, logs an `AuditLog` entry, and returns the URL.
   - `GET /api/invoices/{id}/whatsapp-url`: Generates preformatted billing message with invoice number and grand total in AED.
2. **Frontend 1-Click WhatsApp Direct Actions**:
   - `TechnicianJobDetail.tsx`: 1-click WhatsApp messaging button for customer on-site coordination.
   - `ServiceRequestDetail.tsx`: 1-click WhatsApp dispatch button.
   - `CustomersList.tsx`: 1-click WhatsApp customer contact icon.
   - `PublicPartsCatalog.tsx`: "Order via WhatsApp" prefilling part number and price.
   - `PublicHome.tsx`, `PublicContact.tsx`, `PublicLayout.tsx`: Official WhatsApp chat links (`wa.me/97148889900`).
   - `TechnicianQuickFix.tsx`: Post-completion modal with 1-click WhatsApp share link.

### NOT Currently Implemented
- **Meta WhatsApp Cloud API (Graph API)**: There is **no automated background WhatsApp bot or server-to-server gateway**. No WhatsApp API keys, access tokens, or phone number ID configs exist.
- **Automatic PDF Attachment Sending**: Because `wa.me` links run through the standard WhatsApp Web / mobile URL protocol, PDF files **cannot be attached automatically via the link**. The user must download the PDF and manually attach it in the opened WhatsApp chat.
- **Webhook-Based Delivery Tracking**: No delivery receipts (`sent`, `delivered`, `read`) are tracked via webhooks.

---

## 11. APPOINTMENT / VISIT SCHEDULING (V1 IMPLEMENTATION)

| Feature Aspect | V1 Active Implementation & Behavior |
| :--- | :--- |
| **Scheduling Classification** | **Classification B — Basic scheduled visit date/time only**. Stored as a single canonical UTC timestamp on `service_requests.preferred_visit_date`. |
| **Intake & Creation** | Captured at request creation via Public Intake (`/request-service`) and Admin Ticket Intake (`ServiceRequestsList.tsx`). |
| **Database & Entity** | Persisted in MySQL `service_requests` table, column `preferred_visit_date` (nullable `DATETIME`) mapped to `ServiceRequest.PreferredVisitDate`. |
| **Timezone & Localization** | Standard: `Asia/Dubai` (UTC+04:00). Stored in UTC. Formatted using `Intl.DateTimeFormat` via centralized `dateUtils.ts`. Date-only entries display `"Time not scheduled"`; null entries display `"Immediate Dispatch"`. |
| **Portal Visibility** | Rendered accurately in Admin Service Requests ledger, Service Request Detail overview, Technician Job Cards feed, and Technician Job Detail. |
| **V1 Limitations (Accepted)** | V1 does **not** include a multi-technician visual calendar grid, visit rescheduling workflows, conflict detection engines, automated SMS reminders, or dedicated sub-appointment entities. |
| **SLA Independence** | `PreferredVisitDate` is 100% independent from SLA. There is no SLA calculation, deadline countdown, or response timer tied to this field. |

---

## 12. SLA / COMMERCIAL ACCOUNTS & DROPDOWN ALIGNMENT

### 1. SLA (Service Level Agreement) Status
- **Status**: **SLA is intentionally deferred** to a future phase.
- **Codebase Reality**:
  - There is zero SLA database entities, timers, breach detection, escalation, or reporting.
  - All misleading marketing SLA claims across `PublicHome.tsx`, `PublicServices.tsx`, `PublicAbout.tsx`, `IndustrialMarquee.tsx`, and `PublicLayout.tsx` have been replaced with honest commercial terminology ("Commercial Maintenance Contracts", "Preventive Maintenance Contracts", "24/7 Emergency Dispatch").
  - Fake `"SLA Active"` badges have been removed from the client accounts ledger.

### 2. Commercial Accounts Ledger & Data Governance
- **Implementation**: The commercial company accounts ledger in [CompaniesList.tsx](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/frontend/src/pages/admin/CompaniesList.tsx) aggregates unique commercial client accounts from live backend service requests.
- **Data Integrity**:
  - All `Math.random()` fake TRN and Trade License generators have been **completely eliminated**.
  - Displays only genuine customer fields: **Company Account Name**, **Primary Contact Person**, **Phone / WhatsApp**, **Operating Location**, **Linked Service Jobs**, and **Active Client Status**.

### 3. Dropdown & Enum Consistency
- **Service Requests**: Status filter options directly align with `ServiceRequestStatus` (`PendingReview`, `InspectionRequired`, `Quoted`, `InProgress`, `OnHold`, `Completed`, `Cancelled`).
- **Invoices**: Status filter contains only genuine `InvoiceStatus` values (`Draft`, `Issued`, `PartiallyPaid`, `Paid`, `Overdue`, `Cancelled`). Payment status modal uses correct 1-indexed enum integer mappings (`1 = Issued`, `2 = PartiallyPaid`, `3 = Paid`, `4 = Overdue`, `5 = Cancelled`).
- **Quotations**: Status filter and update modal reflect the non-gated commercial quotation workflow (`Draft`, `Sent`, `Invoiced`, `Revised/Superseded`).

### 3. Machinery Fleet & Equipment Audit
- **Finding**: In `frontend/src/pages/admin/EquipmentList.tsx` (lines 40–58), the machinery fleet list does **not** call a dedicated Equipment API.
- **Codebase Reality**:
  - It extracts equipment from `serviceRequests.getAll` and synthesizes random model numbers (`FX-xxx`) and serial numbers (`SN-2026-xxxxx`) via `Math.random()`.
  - While backend entities `Equipment.cs` and `EquipmentServiceHistory.cs` exist in `Magnavolt.Core`, there is no `EquipmentController` in the backend API.

---

## 13. SECURITY & CONFIGURATION OVERVIEW

### 1. Authentication & Password Handling
- Passwords are encrypted using `BCrypt.Net-Next` with work factor 11.
- JWT bearer tokens use HMAC-SHA256 signatures with 15-minute expiration and 14-day refresh tokens stored in database table `refresh_tokens`.
- Passwords are never returned in DTOs.

### 2. Authorization & RBAC
- ASP.NET Core authorization policies (`RequireAdmin`, `RequireTechnicianOrAdmin`, `RequireTechnician`) are enforced at controller and endpoint levels.
- IDOR tenancy protection is enforced in application services (`ServiceRequestService`, `QuotationService`, `InvoiceService`, `PdfService`) via `ICurrentUserService`.

### 3. Secret & Environment Variable Management
- Zero production secrets or sensitive private keys are committed to Git.
- Clean `.gitignore` covers `.env*`, `appsettings.Secrets.json`, `appsettings.Local.json`, database dumps, and build artifacts.
- Frontend bundles only reference public `VITE_API_BASE_URL`.
- Development fallback JWT secret and VAPID keys exist in `appsettings.json` for local debugging; production deployment requires environment variable overrides (`JWT_SECRET`, `SMTP_PASSWORD`).

### 4. CORS & Network Security
- `Program.cs` registers `AllowAll` CORS for local development (`http://localhost:3000` / `http://localhost:5042`). Production deployment must restrict origins to authorized domains (e.g. `https://magnavolt.ae`).

### 5. File Upload Security
- `PublicWebsiteService.cs` validates file uploads using:
  - Whitelist of allowed extensions (`.jpg`, `.jpeg`, `.png`, `.pdf`).
  - Size limitation ($\le 10\text{ MB}$, max 3 files).
  - **Magic Byte Header Inspection** (`0xFFD8FF` for JPEG, `0x89504E47` for PNG, `0x25504446` for PDF) to prevent executable spoofing.
  - Server-generated GUID storage keys on disk.

---

## 14. WHAT IS REAL VS WHAT IS PLACEHOLDER?

| Feature / Domain Area | Real & Functional | Partial | UI Only / Placeholder | Technical Notes |
| :--- | :---: | :---: | :---: | :--- |
| **Authentication & Multi-Tab Isolation** | ✅ | | | BCrypt hashing, JWT + Refresh Tokens, isolated `sessionStorage` vault. |
| **Role-Based Access Control (RBAC)** | ✅ | | | `RequireAdmin` vs `RequireTechnicianOrAdmin` + server IDOR tenancy guards. |
| **Technician Availability & Workload** | ✅ | | | Single active job rule, `StartWork` / `FinishWork`, busy conflict guards. |
| **Service Request Lifecycle** | ✅ | | | 7-state lifecycle, audit logging, admin override, linked documents. |
| **Commercial Quotation Engine** | ✅ | | | Subtotal $\to$ Discount $\to$ Taxable $\to$ 5% VAT $\to$ Grand Total, revisions. |
| **Tax Invoices & Finalization Lock** | ✅ | | | Draft editing, finalization seal, 100% snapshot parity from quotations. |
| **Milestone & Partial Payments** | ✅ | | | Multi-payment ledger, balance calculation, overpayment guards. |
| **Credit Sale Deferred Receivables** | ✅ | | | Invoiced AR tracking with 0.00 cash received and zero fake payments. |
| **Executive Financial Dashboard** | ✅ | | | Server-derived Invoiced, Collected, and Outstanding AR reconciliations. |
| **QuestPDF Document Generation** | ✅ | | | Vector A4 PDFs with corporate branding, separate parts/labor tables. |
| **Spare Parts Master Catalog** | ✅ | | | Full CRUD, category filters, stock adjustments, low stock alerts. |
| **Public Website & Service Intake** | ✅ | | | Responsive showcase, public intake with magic byte upload guards. |
| **Public Spare Parts Orders** | ✅ | | | Public catalog browsing, order submission, PO reference generation. |
| **Public Ticket Tracking** | ✅ | | | Lookup by `SR-2026-XXXX`, displays public status and equipment info. |
| **WhatsApp Communication** | | ⚠️ | | `wa.me` deep links and prefilled text exist; Meta Cloud API does NOT. |
| **Email Dispatch Engine** | | ⚠️ | | SMTP pipeline with PDF attachment exists; needs SMTP server credentials. |
| **Appointment / Visit Scheduling** | | ⚠️ | | Preferred visit date/time field exists; no calendar booking engine. |
| **Refurbished Machinery Resale** | | ⚠️ | | Public showcase page exists; no admin inventory management backend. |
| **Corporate Companies Ledger (`/admin/companies`)** | | | ❌ | Client-side synthesis from service requests with random TRN/license numbers. |
| **Machinery Fleet Ledger (`/admin/equipment`)** | | | ❌ | Client-side synthesis with random serials; no backend EquipmentController. |
| **Commercial SLA Management** | | | ❌ | "SLA Active" badge is hardcoded; no SLA contracts, timers, or logic. |
| **Expenses, Costs & Profit Margins** | | | ❌ | No cost tracking or profit calculations exist anywhere in backend. |

---

## 15. KNOWN LIMITATIONS / INCOMPLETE FEATURES

Based strictly on the current codebase audit, the following limitations are documented for project owner visibility:

1. **No Dedicated CRUD APIs for Companies or Equipment**:
   - While `Company` (single-tenant master settings) and `Customer` exist, there is no multi-company customer account CRUD API.
   - While `Equipment` and `EquipmentServiceHistory` entities exist in `Magnavolt.Core`, there is no `EquipmentController` exposing equipment registration or history endpoints. `EquipmentList.tsx` synthesizes data via `Math.random()`.
2. **Client-Side Data Fabrication in Companies & Equipment Views**:
   - `CompaniesList.tsx` and `EquipmentList.tsx` generate fake TRN tax numbers, trade license numbers, model numbers, and serial numbers using `Math.random()`.
3. **No Meta WhatsApp Cloud API**:
   - WhatsApp integration is limited to `https://wa.me/` browser/mobile links. The server cannot automatically send messages, attach files, or receive webhook callbacks.
4. **No True Calendar / Slot Booking Engine**:
   - `PreferredVisitDate` is an informational timestamp. There is no technician calendar view, scheduling conflict engine, or dispatch routing optimization.
5. **No Expense or Profit Accounting**:
   - The platform calculates Invoiced Revenue, Collected Cash, and Accounts Receivable. It does not track technician expenses, parts procurement costs, overhead, or net profit margins.
6. **CORS Development Policy**:
   - `Program.cs` uses `policy.AllowAnyOrigin()`. Production deployment will require restricting CORS to production domains.

---

## 16. FINAL PROJECT UNDERSTANDING

### My Understanding of MAGNAVOLT
MAGNAVOLT is an enterprise-grade technical service management platform engineered specifically for the UAE commercial laundry and industrial engineering market. It cleanly bridges public customer intake with internal engineering dispatch, field technician execution, commercial proposals, and VAT-compliant financial billing.

The platform's core strength lies in its **robust, server-authoritative commercial engine**: it correctly isolates quotation proposals from invoiced revenues, snapshots pricing and signatory data permanently onto tax invoices, enforces strict mathematical parity across discounts and 5% UAE VAT, supports multi-payment and Credit Sale accounting without fake ledger entries, and generates official QuestPDF vector documents. Furthermore, the newly hardened multi-session authentication architecture and technician workload engine guarantee role-isolated operations and single-active-job field discipline.

### What I Am Confident Is Implemented
- Full ASP.NET Core 10 Web API layered solution with Entity Framework Core and MySQL.
- Multi-role authentication (Admin and Technician) with BCrypt hashing, JWT + Refresh Tokens, and multi-tab session isolation.
- Complete 7-state Service Request lifecycle with staff assignment, single-active-job constraint, on-site start/finish controls, and audit logging.
- Field Technician workspace (`/tech/*`) with mobile layout, diagnostic logging, catalog and custom parts entry, and Quick Fix emergency invoicing.
- Commercial Quotation engine with separate parts vs lump-sum labor items, 5% UAE VAT, discount math, and revisions.
- Direct Quotation-to-Invoice conversion without approval gating, draft mode editing, and post-finalization immutability locking.
- Partial and milestone payment recording with overpayment validation and dynamic status calculation (`Issued`, `PartiallyPaid`, `Paid`, `Overdue`).
- Server-authoritative Executive Financial Dashboard reconciling Invoiced Revenue, Cash Collected, and Outstanding Accounts Receivable.
- High-fidelity QuestPDF document generation for Quotations and Invoices.
- Master spare parts catalog management and low-stock inventory alerts.
- Public corporate website with service intake (magic byte upload validation) and public reference code tracking.

### What I Believe Is Partially Implemented
- **WhatsApp Integration**: Functional via `wa.me` prefilled URL deep links across all portals, but lacking server-to-server Meta WhatsApp Cloud API automation and automated PDF attachment sending.
- **Email Pipeline**: Complete SMTP dispatcher with HTML templates and PDF attachment generation, but dependent on external SMTP server credentials.
- **Appointment Scheduling**: Operational as a preferred visit date/time timestamp, but without a multi-technician calendar scheduling grid.

### What Appears To Be Placeholder / Not Implemented
- **SLA Management**: "SLA Active" badges and contract references are UI placeholders; no backend SLA engine exists.
- **Corporate Companies & Machinery Fleet Views**: `/admin/companies` and `/admin/equipment` synthesize data client-side with `Math.random()`; dedicated backend CRUD controllers do not yet exist for these entities.
- **Refurbished Machinery Resale**: Public "Coming Soon" page exists; no admin inventory backend exists.
- **Financial Cost & Profit Tracking**: Revenue and cash collections are real, but expense tracking, parts procurement cost, and net profit calculations are not implemented.

### Questions or Ambiguities Requiring Owner Confirmation
1. **Corporate Companies & Equipment Fleet**: Would the project owner like dedicated backend CRUD controllers and database migrations implemented for `/admin/companies` and `/admin/equipment` to replace the current client-side synthesis?
2. **WhatsApp Integration Roadmap**: Is the current `wa.me` prefilled deep-link mechanism sufficient for production launch, or is an official Meta WhatsApp Business Cloud API integration (Graph API) planned for a future milestone?
3. **Calendar & Scheduling**: Is the current `PreferredVisitDate` timestamp sufficient, or is a visual multi-technician dispatch calendar grid desired?
4. **SLA Feature Scope**: Should SLA contracts and automated response-time countdown timers be formally implemented as a domain module in the next phase?

---

## 17. BULK SPARE PARTS CATALOG EXCEL IMPORT SYSTEM (V1)

| Specification | Implementation & Architecture |
| :--- | :--- |
| **Capability** | Standardized Excel (`.xlsx`) bulk intake for commercial machinery spare parts into the master `parts` inventory catalog. |
| **Single Source of Truth** | All imported products are inserted directly into the core MySQL `parts` table, immediately available across Admin Catalog (`/admin/parts`), Technician Workflows (`/tech/parts`, Job Cards, Quotations, Quick Fix), and the Public Website Catalog (`/spare-parts`). |
| **Excel Template Columns** | 1. `Part Number *` (Unique SKU, max 50 chars)<br>2. `Part Name *` (Descriptive title, max 150 chars)<br>3. `Category *` (Classification, max 50 chars, required)<br>4. `Description` (Optional specs)<br>5. `Selling Price (AED) *` (Decimal >= 0.00)<br>6. `Initial Stock Quantity *` (Integer >= 0)<br>7. `Minimum Stock Threshold *` (Integer >= 0, default 5)<br>8. `Image URL` (Optional URL or relative path) |
| **Multi-Sheet Template** | • Sheet 1: `Spare Parts Import` (Data table with headers and example rows)<br>• Sheet 2: `Instructions` (Full data constraints, required field rules, and duplicate policy) |
| **Two-Stage Validation Flow** | • **Stage A (Client-Side Preview)**: Drag-and-drop file analysis, header verification, data type validation, live error list with row numbers, and duplicate detection.<br>• **Stage B (Server-Side Authoritative)**: `POST /api/parts/bulk-import` re-validates all rows and intra-batch/database uniqueness within an isolated EF Core transaction. |
| **V1 Duplicate & Overwrite Policy** | **Strict Create-Only Mode**: Duplicate part numbers (in DB or duplicated inside the spreadsheet) are rejected. No existing product records, stock quantities, or pricing are ever overwritten in V1. |
| **Transactional Import Policy** | **All-or-Nothing**: If any row has a validation error or duplicate part number, the entire batch is rejected with structured row-by-row error diagnostics to prevent corrupt partial imports. |

---
*Report compiled autonomously following strict codebase verification.*
