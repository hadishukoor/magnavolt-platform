# MAGNAVOLT — High-Level System Architecture

**Document ID:** `MAGNAVOLT-ARCH-SYS-2026-V1.0`
**Status:** `CURRENT / AUTHORITATIVE`
**Classification:** Canonical Architecture Specification
**Jurisdiction:** Abu Dhabi / Dubai, United Arab Emirates

---

## 1. Architectural Principles & Clean Architecture Pattern

The MAGNAVOLT platform is structured as an enterprise-grade ERP system adhering strictly to **Clean Architecture** principles. Dependencies flow inward toward pure domain entities, ensuring complete decoupling between business rules, application orchestration, presentation layers, and database infrastructure.

```
+-------------------------------------------------------------------------+
|                           CLIENT TIER                                   |
|   React 19 SPA + Vite 8 + Tailwind CSS + Zustand + TanStack Query       |
|   (Desktop 1440px, Tablet 800px, Mobile 390px off-canvas drawer)       |
+-------------------------------------------------------------------------+
                                    │  HTTPS / REST / JSON
                                    ▼
+-------------------------------------------------------------------------+
|                         PRESENTATION / API                              |
|   ASP.NET Core Web API (.NET 10)                                        |
|   - Controllers: Auth, SR, Quotations, Invoices, QuickFix, Finance      |
|   - SignalR Hub: /hubs/notifications (Real-time updates)                |
|   - Middleware: GlobalExceptionMiddleware, ProductionCors, Headers      |
|   - Probes: /healthz (liveness), /readyz (database readiness)           |
+-------------------------------------------------------------------------+
                                    │
                                    ▼
+-------------------------------------------------------------------------+
|                         APPLICATION LAYER                               |
|   Magnavolt.Application (.NET 10)                                       |
|   - Service Interfaces, DTOs, Business Rules, Sequential Numbering      |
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
|   - EF Core 10 / Pomelo MySQL 8 (utf8mb4_unicode_ci)                    |
|   - QuestPDF 2026.7 with embedded Noto Sans & Arabic fonts              |
|   - Authentication: Dynamic JWT Generator & BCrypt Hasher               |
|   - Notification: WebPush VAPID client + SignalR context                |
|   - WhatsApp: Manual deep-link builder (https://wa.me/...)              |
+-------------------------------------------------------------------------+
                                    │
                                    ▼
+-------------------------------------------------------------------------+
|                         DATA STORAGE TIER                               |
|   MySQL 8.0 Server (Persistent Docker Volume: mysql_prod_data)          |
+-------------------------------------------------------------------------+
```

---

## 2. Core Subsystems

### 2.1 Web Application Tier (React 19 SPA)
- **Module Bundling:** Vite 8 compiling modern ES modules into optimized static chunks.
- **Client Routing:** React Router DOM v7 with `DomainGuard` enforcing boundary isolation between the corporate website and operations portal.
- **Server Cache & Synchronization:** TanStack React Query v5 handling optimistic updates, query caching, and query invalidation.
- **UI & Layout:** Tailwind CSS with responsive breakpoints and Lucide React icons.

### 2.2 Backend API Tier (ASP.NET Core .NET 10)
- **Dependency Injection:** Centralized composition root in `DependencyInjection.cs` across Application and Infrastructure layers.
- **Controller Design:** RESTful controllers returning standard `Result<T>` and DTO envelopes.
- **Real-Time WebSockets:** SignalR `NotificationHub` broadcasting alerts to connected Admin and Technician sessions.
- **Health Probes:** Lightweight `/healthz` liveness probe and database-verifying `/readyz` readiness probe.

### 2.3 Document Engine (QuestPDF)
- **In-Memory Generation:** High-performance document rendering producing binary `%PDF-1.4\n%` byte arrays on the fly.
- **Zero Disk Exposure:** PDFs are streamed directly over HTTP responses (`application/pdf`) without permanent file storage.
- **Bilingual Typographic Engine:** Embedded Google Noto Sans and Noto Sans Arabic fonts via Linux `fontconfig` ensuring pixel-perfect English/Arabic text layout.

### 2.4 Data Tier (MySQL 8.0)
- **Character Encoding:** Full `utf8mb4` with `utf8mb4_unicode_ci` collation for multilingual customer data and Arabic descriptions.
- **Atomic Concurrency Locks:** Dedicated `DocumentSequenceService` utilizing MySQL advisory locks (`GET_LOCK` / `RELEASE_LOCK`) to guarantee non-colliding sequential document numbering (`SR-YYYY-XXXX`, `QT-YYYY-XXXX`, `INV-YYYY-XXXX`).
- **Volume Persistence:** Docker named volume `mysql_prod_data` mapped to `/var/lib/mysql`.
