# MAGNAVOLT Technical Services Platform

> **Project Status**: Production-Ready Enterprise Platform. ASP.NET Core 10 Web API backend (`http://localhost:5042`) and React 19 Vite Enterprise B2B Frontend (`http://localhost:3000`) fully integrated with dynamic QuestPDF quotation and invoice engines.

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (Dubai, UAE)  
**Project:** Enterprise Business Platform & Digital Service Management Solution  
**Status:** 🟢 **Production Milestone v4.0**

---

## 🏛️ System Overview

The **MAGNAVOLT Platform** is an enterprise-grade B2B engineering service management system built specifically for commercial industrial machinery, laundry equipment, steam boilers, and electrical control systems servicing major corporate clients across the United Arab Emirates.

### Core Modules:
- **Public B2B Portal & Service Dispatch**: Service request logging, emergency dispatch tracking, equipment fleet management.
- **Service Ticket & Fleet Engine**: Complete lifecycle tracking of industrial job tickets (`PendingReview`, `InspectionRequired`, `InProgress`, `Quoted`, `Completed`).
- **In-Place Quick Fix & Standalone Engine**: Direct rapid service resolution, single-ticket identity preservation, and automatic quotation superseding.
- **Commercial Quotation Engine**: Dynamic quotation generation with OEM spare part catalog lookups, validity terms, structured warranty, and signatory resolution.
- **Financial Billing Snapshot Engine**: Immutable invoice generation capturing permanent commercial, banking, and signatory snapshots (`PreparedBy`, `ReviewedBy`, `ApprovedBy`).
- **Flexible Payment & Settlement**: Immediate full, partial advance, and commercial payment terms with real-time balance reconciliation.
- **Active User Sessions & Security Access Control**: Multi-session tracking, JWT session claims, tab deduplication, and remote administrative revocation.
- **QuestPDF Document Pipeline**: 1:1 pixel-perfect PDF downloads with official dark navy corporate letterhead, gold/white logo branding, and payment remittance details.
- **Company Settings**: Single source of truth for Company Profile, Banking Details, and Commercial Defaults.
- **Spare Parts & Inventory Management**: OEM part stock tracking, category breakdowns, and low-stock alerts.
- **Audit & Governance Logs**: Real-time compliance event tracking for administrative and financial actions.

---

## 📁 Repository Structure

```
MAGNAVOLT LLC-SPC UAE/
├── .agents/                  # Developer & AI Agent Governance Guidelines (AGENTS.md)
├── assets/                   # Master Brand Assets & Logos (Primary, Reverse, Icon, Badges)
├── backend/                  # ASP.NET Core 10 Web API Layered Solution (Magnavolt.sln)
│   ├── src/
│   │   ├── Magnavolt.Api           # API Controllers, JWT Auth, Global Exception Middleware
│   │   ├── Magnavolt.Application   # Application DTOs, Service Interfaces, PDF ViewModels
│   │   ├── Magnavolt.Core          # Domain Entities, Enums, Value Objects
│   │   └── Magnavolt.Infrastructure# EF Core MySql DbContext, QuestPDF Engines, Services
│   └── tools/
│       └── DbReset                 # Safe Database Reset & Baseline Restoration Tool
├── docs/                     # Documentation Baseline
│   ├── branding/             # Brand Guidelines, Color Tokens (#1D293B, #DE9843), Typography
│   ├── srs/                  # Software Requirements Specification (01 to 16)
│   ├── API_REFERENCE.md      # API Endpoint Specifications
│   ├── Business_Workflow.md  # Single Source of Truth Business Workflow & Lifecycle
│   ├── DESIGN_REFERENCE_INDEX.md # Figma & QuestPDF Design Mapping
│   ├── FRONTEND_ARCHITECTURE.md # Frontend Architecture, Design Tokens, & UI Standards
│   ├── FRONTEND_ROADMAP.md      # Completed Frontend Milestones & Quality Gates
│   ├── WORKFLOW_CONTRACT.md     # Critical Workflow Contracts & State Machines
│   └── README.md             # Documentation Hub Index
├── frontend/                 # React 19 + Vite + TypeScript + Tailwind CSS B2B SPA
│   └── src/
│       ├── app/              # Router & Core App Shell
│       ├── components/       # Shared Corporate UI Components & MagnavoltLogo
│       ├── pages/admin/      # Enterprise Admin Module Views
│       ├── pages/technician/ # Field Technician Module Views
│       ├── services/         # Axios API Client & Authentication Storage
│       ├── styles/           # Tailwind CSS Base & Token Layer (index.css)
│       └── types/            # TypeScript DTO Interfaces & Domain Types
├── database/                 # Database Scripts & Keep Marker
├── PROJECT_CONTEXT.md        # Core Project Context & Technical Architecture
├── PROJECT_STATUS.md         # Master System Status & Quality Gate Report
├── README.md                 # System Overview & Execution Guide (THIS FILE)
└── LICENSE                   # Proprietary Software License
```

---

## ⚡ Quick Start & Execution Guide

### 1. Prerequisites
- **.NET 10 SDK**
- **Node.js v20+ & npm**
- **MySQL 8.0+** (Database: `magnavolt_db`)

### 2. Backend API Setup
```bash
# Build backend solution
dotnet build backend/Magnavolt.sln

# Launch ASP.NET Core Web API host
dotnet run --project backend/src/Magnavolt.Api
# API Server runs on http://localhost:5042
```

### 3. Frontend Web Client Setup
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Type-check TypeScript
npx tsc --noEmit

# Launch Vite Dev Server
npm run dev
# Web Application runs on http://localhost:3000
```

### 4. Technical Quality Gate Verification
```bash
# Run backend build
dotnet build backend/Magnavolt.sln

# Run frontend quality gates
cd frontend
npx oxlint && npm run build
```

---

## 💼 Business Workflow Reference

For a complete explanation of the MAGNAVOLT operational lifecycle from customer intake to payment settlement, see [`docs/Business_Workflow.md`](docs/Business_Workflow.md) and [`docs/WORKFLOW_CONTRACT.md`](docs/WORKFLOW_CONTRACT.md).

---

## 📄 License

Proprietary Software — Copyright © 2026 **MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C**. All rights reserved.
