# MAGNAVOLT Technical Services Platform

> **System Overview**: Production-Ready Enterprise Platform for MAGNAVOLT Technical Services L.L.C - S.P.C. Built with ASP.NET Core 10 Web API (`http://localhost:5042`) and React 19 Vite Enterprise B2B Frontend (`http://localhost:3000`), integrated with QuestPDF document engines and MySQL 8.0 storage.

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C  
**Commercial License:** `CN-6650361`  
**Headquarters:** Musaffah 32, Abu Dhabi, United Arab Emirates  
**Tax Registration (TRN):** Not Registered (Pending FTA Issuance)  
**Project:** Enterprise Business Platform & Digital Service Management Solution  

---

## 🏛️ System Overview

The **MAGNAVOLT Platform** is an enterprise-grade B2B engineering service management system built specifically for commercial industrial machinery, laundry equipment, steam boilers, and electrical control systems servicing corporate clients across the United Arab Emirates.

### Core Modules:
- **Service Request & Field Dispatch**: Complete lifecycle tracking of job tickets (`Draft`, `Assigned`, `InProgress`, `Diagnosed`, `Completed`, `Cancelled`).
- **Field Technician Workspace**: Mobile-first technician job cards, diagnostic logging, and spare parts consumption.
- **In-Place Quick Fix & Standalone Engine**: Direct counter intake, instant labor + parts consumption, and immediate full invoice settlement.
- **Commercial Quotation Engine**: Line-item quotations distinguishing Labor services (lump sum) from Spare Parts, 5% VAT calculation, and validity tracking.
- **Invoicing & Billing**: Sequential tax invoices (`INV-YYYY-XXXX`), direct quotation-to-invoice conversion, and multiple payment allocations.
- **Customer Financial Hub**: Customer Statement of Account (SOA), accounts receivable aging (0-30, 31-60, 61-90, 90+ days), and adjustment logging.
- **QuestPDF Document Pipeline**: Bilingual English/Arabic PDF generation with embedded Google Noto fonts and official corporate letterhead.
- **Security & RBAC**: Stateless JWT auth, role policies (`Admin`, `Technician`), CORS whitelisting, defensive file upload validation.
- **Observability & Health Probes**: Container health endpoints (`/healthz`, `/readyz`), dynamic user audit logs (`AuditLogsController`).

---

## 📁 Repository Structure

```
MAGNAVOLT LLC-SPC UAE/
├── .agents/                  # Developer & AI Agent Governance Guidelines (AGENTS.md)
├── assets/                   # Master Brand Assets & Logos (Primary, Reverse, Icon, Badges)
├── backend/                  # ASP.NET Core 10 Web API Layered Solution (Magnavolt.sln)
│   ├── Dockerfile            # Multi-stage .NET 10 build with fontconfig & ICU
│   ├── src/
│   │   ├── Magnavolt.Api           # API Controllers, Middleware, Health Probes
│   │   ├── Magnavolt.Application   # DTOs, Service Interfaces, Document Sequences
│   │   ├── Magnavolt.Core          # Pure Domain Entities & Enums
│   │   └── Magnavolt.Infrastructure# EF Core MySql, QuestPDF Engines, Auth, Fonts
│   └── tools/                # Master Reconciliation & Verification Test Suites
├── company-profile/          # Preserved Master Corporate Profile (index.html)
├── docs/                     # Canonical Documentation Hub
│   ├── README.md             # Master Documentation Index
│   ├── MASTER_PRODUCTION_REMEDIATION_PLAN.md # Master Remediation Roadmap
│   ├── architecture/         # System topology, frontend, finance hub, workflows
│   ├── database/             # Schema, migrations, sequences, TRN decisions
│   ├── security/             # JWT entropy, RBAC, CORS, file guards
│   ├── deployment/           # Multi-stage Docker, Compose, and production guide
│   ├── operations/           # Backup scripts, restore tests, health probes, DR
│   ├── development/          # Setup guide, test accounts, demo data, checklists
│   ├── testing/              # Test strategy, 20-scenario reconciliation, Puppeteer
│   └── reference/            # Corporate identity, API reference, traceability, SRS
├── frontend/                 # React 19 + Vite + TypeScript + Tailwind CSS B2B SPA
│   ├── Dockerfile            # Multi-stage Node 22 build + NGINX Alpine runtime
│   ├── nginx.conf            # Reverse proxy & WebSocket upgrades
│   └── src/                  # App shell, components, admin & technician views
├── docker-compose.prod.yml   # Production container orchestration
├── scripts/                  # Automated backup scripts (backup-db.sh)
└── README.md                 # System Overview (THIS FILE)
```

---

## ⚡ Quick Start & Execution Guide

### 1. Prerequisites
- **.NET 10 SDK** (version 10.0.302+)
- **Node.js** (v22.x LTS) and `npm`
- **MySQL 8.0+** (Database: `magnavolt_db`)

### 2. Backend API Setup
```bash
# Build backend solution
dotnet build backend/Magnavolt.sln

# Launch ASP.NET Core Web API host
dotnet run --project backend/src/Magnavolt.Api/Magnavolt.Api.csproj
# API Server runs on http://localhost:5042
```

### 3. Frontend Web Client Setup
```bash
cd frontend
npm ci
npm run dev
# Web Application runs on http://localhost:3000
```

### 4. Technical Quality Gate Verification
```bash
# Run backend build
dotnet build backend/Magnavolt.sln

# Run frontend quality gates
cd frontend
npx tsc -b
npm run build
npm run lint
```

---

## 📚 Documentation Reference

For comprehensive technical documentation, architecture specifications, deployment guides, and test runbooks, see [`docs/README.md`](docs/README.md).

---

## 📄 License

Proprietary Software — Copyright © 2026 **MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C**. All rights reserved.
