# MAGNAVOLT — Repository Structure & Application Layout

**Document ID:** `MAGNAVOLT-ARCH-STRUCT-2026-V1.0`
**Status:** `CURRENT / AUTHORITATIVE`
**Classification:** Canonical Architectural Layout

---

## 1. Top-Level Repository Directory Map

```
MAGNAVOLT LLC-SPC UAE/
├── .agents/                                   # AI Agent and Engineering Governance rules (AGENTS.md)
├── assets/                                    # Master branding visual assets (Logos, Icons, Badges)
│   └── branding/logos/                        # SVG and high-resolution PNG brand assets
├── backend/                                   # ASP.NET Core 10 Web API Layered Solution (Magnavolt.sln)
│   ├── Dockerfile                             # Multi-stage .NET 10 runtime with fontconfig & ICU
│   ├── src/                                   # Clean Architecture source projects
│   │   ├── Magnavolt.Api/                     # Controllers, Middleware, SignalR Hubs, Health Probes
│   │   ├── Magnavolt.Application/             # CQRS handlers, DTOs, Service Interfaces
│   │   ├── Magnavolt.Core/                    # Pure Domain Entities, Enums, and Value Objects
│   │   └── Magnavolt.Infrastructure/          # EF Core Data, QuestPDF Engines, BCrypt, Auth, Fonts
│   └── tools/                                 # Verification scripts, database seeders & test suites
├── company-profile/                           # Preserved Master Corporate Profile (index.html)
├── docs/                                      # Canonical Documentation Hub
│   ├── README.md                              # Master documentation index & role navigation
│   ├── architecture/                          # Architecture, repository structure, data flows
│   ├── requirements/                          # Business and technical requirements
│   ├── development/                           # Developer onboarding, setup, and testing guides
│   ├── deployment/                            # Production deployment & operations runbooks
│   ├── operations/                            # Operations guide, backups, troubleshooting
│   ├── security/                              # Canonical security model and governance
│   ├── database/                              # Schema, entities, and migration guide
│   ├── branding/                              # Authoritative branding guidelines & corporate identity
│   ├── ui/                                    # UI design system & Figma asset mapping
│   └── reference/                             # API reference and consolidated project history
├── frontend/                                  # React 19 + Vite + TypeScript Single Page Application
│   ├── Dockerfile                             # Multi-stage Node 22 build + NGINX Alpine runtime
│   ├── nginx.conf                             # Reverse proxy, SPA routing, and WebSocket upgrades
│   ├── package.json                           # NPM dependencies and scripts
│   └── src/                                   # React application source code
│       ├── app/                               # App shell, router, providers, DomainGuard
│       ├── components/                        # Shared UI components (tables, modals, forms, layout)
│       ├── layouts/                           # AdminLayout, TechnicianLayout, PublicLayout, AuthLayout
│       ├── pages/                             # Admin, Technician, Public, and Error page modules
│       ├── services/                          # Axios API clients and query hooks
│       └── styles/                            # Global CSS and Tailwind utility definitions
├── backups/                                   # Database backup archives (.sql.gz & .sha256)
├── scripts/                                   # Maintenance & automated backup scripts (backup-db.sh)
├── docker-compose.prod.yml                    # Production container composition
├── PROJECT_STATUS.md                          # Live implementation status matrix
└── README.md                                  # Primary repository overview
```

---

## 2. Directory Responsibilities & Layer Boundaries

### 2.1 Backend Solution (`backend/`)
- **`Magnavolt.Core`:** The innermost domain layer. Has zero external dependencies. Contains entities (`ServiceRequest`, `Quotation`, `Invoice`, `Part`, `Customer`, `Company`, `StaffMember`, `AuditLog`, `StockMovement`, `DocumentSequence`), domain enums (`ServiceRequestStatus`, `QuotationStatus`), and domain errors.
- **`Magnavolt.Application`:** Defines business contracts, interfaces (`IPdfService`, `IDocumentSequenceService`, `IWhatsAppUrlService`), DTOs, and validation logic. Depends only on `Core`.
- **`Magnavolt.Infrastructure`:** Implements external concerns: Entity Framework Core MySQL database context (`MagnavoltDbContext`), migrations, QuestPDF document renderers (`QuotationPdfDocument`, `InvoicePdfDocument`), password hashing, and notification clients. Depends on `Application` and `Core`.
- **`Magnavolt.Api`:** Entry point ASP.NET Core web host. Manages HTTP routing, controllers, authorization policies (`RequireAdmin`, `RequireTechnician`), SignalR WebSockets, global exception handling, and health probes (`/healthz`, `/readyz`).

### 2.2 Frontend Application (`frontend/`)
- **`src/app/`:** Application initialization, routing tree (`router.tsx`), query client providers (`providers.tsx`), and client-side domain guard (`DomainGuard.tsx`).
- **`src/layouts/`:** Shell structures: `AdminLayout` (sidebar, topbar, active sessions), `TechnicianLayout` (mobile job feed navigation), `PublicLayout` (marketing header, footer, corporate navigation), and `AuthLayout`.
- **`src/pages/`:** Route components isolated by persona:
  - `pages/admin/`: Dashboard, Service Requests, Quotation Editor, Invoices, Financial Hub, Parts Management, Staff, Audit Logs, Settings.
  - `pages/technician/`: Technician Jobs Feed, QuickFix In-Place Converter, Technician Quotes, Parts Catalog.
  - `pages/public/`: Public Homepage, About Us, Services Overview, Parts Catalog, Request Service Intake, Contact Us.
  - `pages/errors/`: 403 Forbidden, 404 Not Found, 500 Server Error.
- **`src/services/`:** Type-safe API client wrappers communicating with `/api/*` endpoints.

---

## 3. Dependency & Modification Rules

1. **Inward Dependencies:** `Core` must never reference `Infrastructure` or `Api`.
2. **Controller Cleanliness:** Controllers must remain thin, delegating business operations to application services and CQRS handlers.
3. **No Direct Database Access in UI:** The frontend communicates strictly via HTTP REST endpoints and SignalR WebSockets; zero direct database connections exist.
