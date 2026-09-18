# MAGNAVOLT System Architecture Overview

**Document ID:** `MAGNAVOLT-ARCH-OVERVIEW-2026-V1.0`  
**Status:** `CURRENT / AUTHORITATIVE`  
**Target Environment:** Linux / Docker / Cloud Infrastructure (UAE Region)  

---

## 1. Architectural Philosophy & Pattern

The MAGNAVOLT platform is structured as an enterprise-grade ERP system adhering strictly to **Clean Architecture** principles and domain-driven separation of concerns.

```
+-------------------------------------------------------------------------+
|                           CLIENT TIER                                   |
|   React 19 SPA + Vite 8 + Tailwind CSS + Zustand + TanStack Query       |
|   (Desktop 1440px, Tablet 800px, Mobile 390px responsive)              |
+-------------------------------------------------------------------------+
                                    │  HTTPS / REST / JSON
                                    ▼
+-------------------------------------------------------------------------+
|                         PRESENTATION / API                              |
|   ASP.NET Core Web API (.NET 10)                                        |
|   - Controllers: Auth, SR, Quotations, Invoices, QuickFix, Finance      |
|   - SignalR Hub: Real-time notifications                               |
|   - Middleware: Exception handling, CORS whitelist, Security headers    |
|   - Probes: /healthz (liveness), /readyz (DB connection readiness)      |
+-------------------------------------------------------------------------+
                                    │
                                    ▼
+-------------------------------------------------------------------------+
|                         APPLICATION LAYER                               |
|   Magnavolt.Application (.NET 10)                                       |
|   - Service Interfaces, DTOs, Business Rules, Sequential Numbering     |
+-------------------------------------------------------------------------+
                                    │
                                    ▼
+-------------------------------------------------------------------------+
|                           DOMAIN LAYER                                  |
|   Magnavolt.Core (.NET 10)                                              |
|   - Pure Entities: ServiceRequest, Quotation, Invoice, Part, Sequence   |
|   - Enums: ServiceStatus, QuotationStatus, InvoicePaymentStatus         |
+-------------------------------------------------------------------------+
                                    │
                                    ▼
+-------------------------------------------------------------------------+
|                       INFRASTRUCTURE LAYER                              |
|   Magnavolt.Infrastructure (.NET 10)                                    |
|   - EF Core 9 / Pomelo MySQL 9 (utf8mb4_unicode_ci)                     |
|   - QuestPDF 2026.7 with embedded Noto Sans & Noto Sans Arabic fonts    |
|   - Authentication: Dynamic JWT Generator & Password Hasher             |
|   - Transactional Email: SMTP Service                                   |
|   - WhatsApp: Manual deep-link builder (wa.me)                          |
+-------------------------------------------------------------------------+
                                    │
                                    ▼
+-------------------------------------------------------------------------+
|                         DATA STORAGE TIER                               |
|   MySQL 8.0 Server (Persistent Docker Volume / Managed Cloud Database)  |
+-------------------------------------------------------------------------+
```

---

## 2. Core Implemented Subsystems

### 2.1 Service Request & Field Intake (`SR-YYYY-XXXX`)
- **Intake Modes:** Admin intake, technician mobile field creation, and public website request form.
- **Workflow State Machine:** `Draft` → `Assigned` → `InProgress` → `Diagnosed` → `Completed` / `Cancelled`.
- **Diagnostic Engine:** Technicians record machine symptoms, root causes, and recommended corrective actions.
- **Parts Consumption:** Attaches both central catalog spare parts and custom/external parts with real-time stock balance tracking.

### 2.2 Quotation Engine (`QT-YYYY-XXXX`)
- **Document Model:** Line-item breakdown distinguishing Labor services (lump sum) from Spare Parts (unit quantity × price).
- **Taxation & Discounts:** Strict UAE 5% VAT calculations, custom lump-sum discount deductions, and net taxable totals.
- **Traceability:** Linked bidirectionally to parent Service Request.

### 2.3 Invoicing & Billing (`INV-YYYY-XXXX`)
- **Direct Conversion:** Ability to convert quotations directly to invoices upon client approval or authorization.
- **QuickFix Counter Service:** Walk-in intake with instant labor + parts consumption and immediate full settlement.
- **Settlement Lifecycle:** `Draft` → `Issued` → `PartiallyPaid` → `Paid` → `Overdue` / `Cancelled`.
- **Multiple Payments:** Supports partial deposits, multiple installments, and tracking of remaining balance.

### 2.4 Financial Hub & Account SOA
- **Customer Statement of Account (SOA):** Consolidated invoice and payment ledger per customer account.
- **Accounts Receivable Aging:** Real-time calculation of outstanding balances across 0-30, 31-60, 61-90, and 90+ day buckets.
- **Financial Adjustments:** Audit-logged balance adjustments and credit note allocation.

### 2.5 QuestPDF Document Engine
- **Cross-Platform Linux Compatibility:** Uses QuestPDF with SkiaSharp. Embeds TrueType font assets (`NotoSans-Regular.ttf`, `NotoSans-Bold.ttf`, `NotoSansArabic-Regular.ttf`, `NotoSansArabic-Bold.ttf`) natively in `Magnavolt.Infrastructure/Fonts/`.
- **Typography:** Fully renders English and Arabic bilingual text without system font dependencies.
- **Statutory Formatting:** Formatted per UAE commercial standards; displays Commercial License `CN-6650361`. TRN display is dynamically suppressed when null/empty.

### 2.6 WhatsApp Communication System
- **Current Implementation:** **Manual WhatsApp Deep-Link Generator** (`WhatsAppUrlService`). Generates formatted click-to-chat links (`https://wa.me/<phone>?text=<encoded_message>`) containing service ticket details, diagnostic findings, quotations, and invoice links.
- **Future / Deferred:** WhatsApp Cloud API automated message dispatch via Webhooks (intentionally isolated for future release).

---

## 3. Technology Stack & Runtime Matrix

| Component | Technology | Version | Key Dependencies |
| :--- | :--- | :--- | :--- |
| **Runtime SDK** | .NET SDK | 10.0.302 | C# 13 language features |
| **Web API Framework**| ASP.NET Core | 10.0 | Kestrel, SignalR |
| **ORM / Data Access** | Entity Framework Core | 9.0.2 / Pomelo 9.0.0 | MySQL Connector, Connection Pooling |
| **Database Engine** | MySQL Server | 8.0.36+ | `utf8mb4_unicode_ci` |
| **PDF Generation** | QuestPDF | 2026.7.2 | SkiaSharp, Native Noto Fonts |
| **Frontend Framework**| React | 19.2.8 | TypeScript ~6.0.2 |
| **Build Tooling** | Vite | 8.2.0 | Rolldown engine, PostCSS, Autoprefixer |
| **UI & Styling** | Tailwind CSS | 3.4.19 / Lucide 1.30 | Responsive Mobile-First Grid |
| **State & Query** | Zustand / TanStack Query | Zustand 5.0 / Query 5.101 | Persistent storage, Cache invalidation |
| **Container Engine** | Docker / Docker Compose | 27.0+ | Linux Alpine / Debian Bookworm |
| **Web Server Proxy** | NGINX | Alpine 1.27+ | Reverse Proxy, WebSocket Upgrades |
