# MAGNAVOLT Technical Services Platform

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C
**Trade License:** `CN-6650361` (Abu Dhabi Department of Economic Development)
**Headquarters:** Musaffah 32, Abu Dhabi, United Arab Emirates
**Status:** `PRODUCTION DEPLOYED & VERIFIED` (September 2026)
**Production Domains:**
- Public Corporate Website: [https://magnavoltuae.com](https://magnavoltuae.com)
- Internal Operations Portal: [https://app.magnavoltuae.com](https://app.magnavoltuae.com)

---

## 1. Project Overview & Commercial Purpose

The **MAGNAVOLT Platform** is an enterprise-grade B2B field service and lifecycle management system built specifically for commercial industrial machinery, laundry equipment, steam boilers, marine equipment, and electrical automation control systems servicing corporate clients across the United Arab Emirates.

### Core Modules:
- **Service Request & Field Dispatch:** End-to-end ticket tracking (`Draft`, `Assigned`, `InProgress`, `Completed`, `Cancelled`).
- **Field Technician Workspace:** Mobile-first job cards, diagnostic logging, and spare parts allocation.
- **In-Place Quick Fix Engine:** Rapid counter intake, instant labor + parts consumption, and direct invoice conversion.
- **Commercial Quotation Engine:** Itemized quotations separating Labor from Spare Parts with optional 5% UAE VAT.
- **Tax Invoicing & Billing:** Sequential invoices (`INV-YYYY-XXXX`), partial payments, and advance receipts.
- **Customer Financial Hub:** Customer Statement of Account (SOA), accounts receivable aging (0-30, 31-60, 61-90, 90+ days).
- **QuestPDF Document Pipeline:** Bilingual English/Arabic PDF generation with embedded Google Noto fonts.
- **Security & RBAC:** Stateless JWT authentication, role policies (`Admin`, `Technician`), and CORS whitelisting.

---

## 2. Current Technology Stack

| Tier | Technologies | Role in System |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS, TanStack Query 5, Zustand 5, Lucide | Single Page Application (SPA) with DomainGuard |
| **Backend API** | ASP.NET Core 10 (.NET 10), C# 13, Clean Architecture | High-throughput RESTful API & SignalR WebSockets |
| **Data & ORM** | MySQL 8.0, Entity Framework Core 10 (`Pomelo.EntityFrameworkCore.MySql`) | Persistent relational database with advisory sequence locks |
| **Document Engine** | QuestPDF 2026.7, Linux `fontconfig`, Google Noto Sans / Arabic | On-the-fly bilingual PDF streaming (Zero disk persistence) |
| **Infrastructure** | DigitalOcean VPS (Ubuntu 24.04 LTS), Docker Engine 29, Nginx, Let's Encrypt | Reverse-proxy container topology with TLS termination |

---

## 3. Repository Structure

```
MAGNAVOLT LLC-SPC UAE/
├── .agents/                  # Developer & AI agent governance guidelines (AGENTS.md)
├── assets/                   # Master Brand Assets (Logos, Icons, Badges)
├── backend/                  # ASP.NET Core 10 Web API layered solution (Magnavolt.sln)
│   ├── Dockerfile            # Multi-stage .NET 10 build with fontconfig & ICU
│   ├── src/                  # Clean Architecture: Api, Application, Core, Infrastructure
│   └── tools/                # Reconciliation & verification test suites
├── company-profile/          # Authoritative HTML master company profile
├── docs/                     # Canonical Documentation Hub (20 master documents)
│   ├── README.md             # Master documentation index & role navigation
│   ├── architecture/         # System topology, repository structure, data flows
│   ├── requirements/         # Business & system requirements
│   ├── development/          # Developer onboarding & comprehensive testing guides
│   ├── deployment/           # Production deployment & operations runbooks
│   ├── operations/           # Operations guide, backups, troubleshooting, post-prod monitoring
│   ├── security/             # Canonical security model & governance rules
│   ├── database/             # Database schema, entities, and migration guide
│   ├── branding/             # Brand guidelines, colors, typography, corporate identity
│   ├── ui/                   # UI design system & Figma asset mapping
│   └── reference/            # REST API reference and project history
├── frontend/                 # React 19 + Vite + TypeScript Single Page Application
│   ├── Dockerfile            # Multi-stage Node 22 build + NGINX Alpine runtime
│   ├── nginx.conf            # Container reverse proxy & WebSocket upgrade config
│   └── src/                  # Application code, router, components, layouts, pages
├── backups/                  # Gzip compressed database backups & SHA-256 checksums
├── scripts/                  # Automated backup utility (backup-db.sh)
├── docker-compose.prod.yml   # Production container orchestration
├── PROJECT_STATUS.md         # Implementation & verification status matrix
└── README.md                 # System overview & entry point (THIS FILE)
```

---

## 4. Local Development Entry Point

### Prerequisites:
- **.NET 10 SDK** (v10.0.302+)
- **Node.js** (v22.x LTS) & `npm`
- **MySQL 8.0+** running on `127.0.0.1:3306`

### Running Backend:
```bash
cd backend
dotnet restore Magnavolt.sln
dotnet run --project src/Magnavolt.Api/Magnavolt.Api.csproj
# Backend API runs on http://localhost:5042
```

### Running Frontend:
```bash
cd frontend
npm ci
npm run dev
# Web application runs on http://localhost:3000
```

For complete onboarding, seed credentials, and test data, see [`docs/development/DEVELOPMENT_GUIDE.md`](docs/development/DEVELOPMENT_GUIDE.md).

---

## 5. Production Architecture Summary

The production system runs on a DigitalOcean VPS (`139.59.36.223`, Ubuntu 24.04 LTS, BLR1 region):
- **Host Nginx** owns public ports 80 and 443 with Let's Encrypt SSL/TLS certificates.
- **Frontend Container** (`magnavolt-prod-frontend`) listens on loopback `127.0.0.1:8080`, serving the React 19 SPA and reverse-proxying `/api/` and `/hubs/`.
- **Backend API Container** (`magnavolt-prod-backend`) listens on loopback `127.0.0.1:5042`.
- **MySQL Database Container** (`magnavolt-prod-mysql`) listens on loopback `127.0.0.1:3306` with persistent storage in `mysql_prod_data`.
- **Domain Separation:** Enforced by `DomainGuard.tsx` between the public site (`magnavoltuae.com`) and internal operations portal (`app.magnavoltuae.com`).

For complete infrastructure specifications, see [`docs/deployment/PRODUCTION_DEPLOYMENT.md`](docs/deployment/PRODUCTION_DEPLOYMENT.md).

---

## 6. Canonical Documentation Index

The complete documentation is organized into **19 authoritative documents** in `docs/`:

| Domain | Canonical Documents |
| :--- | :--- |
| **Architecture** | [`ARCHITECTURE.md`](docs/architecture/ARCHITECTURE.md) • [`APPLICATION_STRUCTURE.md`](docs/architecture/APPLICATION_STRUCTURE.md) • [`DATA_FLOW.md`](docs/architecture/DATA_FLOW.md) |
| **Requirements** | [`BUSINESS_REQUIREMENTS.md`](docs/requirements/BUSINESS_REQUIREMENTS.md) • [`SYSTEM_REQUIREMENTS.md`](docs/requirements/SYSTEM_REQUIREMENTS.md) |
| **Development** | [`DEVELOPMENT_GUIDE.md`](docs/development/DEVELOPMENT_GUIDE.md) • [`TESTING_GUIDE.md`](docs/development/TESTING_GUIDE.md) |
| **Deployment** | [`PRODUCTION_DEPLOYMENT.md`](docs/deployment/PRODUCTION_DEPLOYMENT.md) • [`DEPLOYMENT_OPERATIONS.md`](docs/deployment/DEPLOYMENT_OPERATIONS.md) |
| **Operations** | [`OPERATIONS_GUIDE.md`](docs/operations/OPERATIONS_GUIDE.md) • [`BACKUP_AND_RECOVERY.md`](docs/operations/BACKUP_AND_RECOVERY.md) • [`TROUBLESHOOTING.md`](docs/operations/TROUBLESHOOTING.md) |
| **Security** | [`SECURITY.md`](docs/security/SECURITY.md) |
| **Database** | [`DATABASE_GUIDE.md`](docs/database/DATABASE_GUIDE.md) |
| **Branding & UI** | [`BRAND_GUIDELINES.md`](docs/branding/BRAND_GUIDELINES.md) • [`UI_DESIGN_SYSTEM.md`](docs/ui/UI_DESIGN_SYSTEM.md) |
| **Reference** | [`API_REFERENCE.md`](docs/reference/API_REFERENCE.md) • [`DESIGN_REFERENCE_INDEX.md`](docs/reference/DESIGN_REFERENCE_INDEX.md) • [`PROJECT_HISTORY.md`](docs/reference/PROJECT_HISTORY.md) |

To navigate by role, consult [`docs/README.md`](docs/README.md).

---

## 7. Operational & Security Governance

> [!WARNING]
> **Strict Secret Protection:** Never commit `.env` files, passwords, JWT secrets, VAPID private keys, or SSH Deploy keys to Git. Production secrets reside exclusively on the server at `/opt/magnavolt/.env` with `0600` permissions. Never expose ports 3306 or 5042 to the public internet.

---

## 8. License

Proprietary Software — Copyright © 2026 **MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C**. All rights reserved.
