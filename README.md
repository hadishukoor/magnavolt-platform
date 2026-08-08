# MAGNAVOLT Technical Services Platform

> **Project Status**: Stable Production Milestone Complete. ASP.NET Core 10 Web API backend (`http://localhost:5042`) and React Vite Enterprise B2B Frontend (`http://localhost:3000`) fully integrated with dynamic QuestPDF quotation and invoice engines.

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (Dubai, UAE)  
**Project:** Enterprise Business Platform & Digital Service Management Solution  
**Status:** 🟢 **Stable Milestone (v1.5 Enterprise B2B Baseline Complete)**

---

## 🏛️ System Overview

The **MAGNAVOLT Platform** is an enterprise-grade B2B engineering service management system built specifically for commercial industrial machinery, laundry equipment, steam boilers, and electrical control systems servicing major corporate clients across the United Arab Emirates.

### Core Modules:
- **Public B2B Portal & Service Dispatch**: Service request logging, emergency dispatch tracking, equipment fleet management.
- **Service Ticket & Fleet Engine**: Lifecycle tracking of industrial job tickets (`PendingReview`, `Assigned`, `InInspection`, `Completed`).
- **Commercial Quotation Engine**: Dynamic quotation generation with OEM spare part catalog lookups, validity terms, structured warranty, and lead engineer resolution.
- **Financial Billing Snapshot Engine**: Immutable invoice generation capturing permanent commercial, banking, and signatory snapshots (`PreparedBy`, `ReviewedBy`, `ApprovedBy`).
- **QuestPDF Document Pipeline**: 1:1 pixel-perfect PDF downloads with official dark navy corporate letterhead, reverse gold/white logo branding, and payment remittance details.
- **Spare Parts & Inventory Management**: OEM part stock tracking, category breakdowns, and low-stock alerts.
- **Audit & Governance Logs**: Real-time compliance event tracking for administrative actions.

---

## 📂 Repository Structure

```
MAGNAVOLT LLC-SPC UAE/
├── .agents/                  # Developer & AI Agent Governance Guidelines (AGENTS.md)
├── assets/                   # Master Brand Assets & Logos (Primary, Reverse, Icon, Badges)
├── backend/                  # ASP.NET Core 10 Web API Layered Solution (Magnavolt.sln)
│   └── src/
│       ├── Magnavolt.Api           # API Controllers, JWT Auth, Global Exception Middleware
│       ├── Magnavolt.Application   # Application DTOs, Service Interfaces, PDF ViewModels
│       ├── Magnavolt.Core          # Domain Entities, Enums, Value Objects
│       └── Magnavolt.Infrastructure# EF Core MySql DbContext, QuestPDF Engines, Services
├── docs/                     # Documentation Baseline
│   ├── archive/              # Historical milestone reports & handover docs
│   ├── branding/             # Brand Guidelines, Color Tokens (#1D293B, #DE9843), Typography
│   ├── srs/                  # Software Requirements Specification (01 to 16)
│   ├── ui/                   # Figma Layout References & UI Guidelines
│   ├── API_REFERENCE.md      # API Endpoint Specifications
│   ├── Business_Workflow_Overview.md # Business State Machine & Financial Snapshot Workflow
│   ├── DESIGN_REFERENCE_INDEX.md     # Figma & QuestPDF Design Mapping
│   ├── FRONTEND_ARCHITECTURE.md     # Frontend Architecture, Design Tokens, & UI Standards
│   ├── FRONTEND_ROADMAP.md          # Completed Frontend Milestones & Quality Gates
│   └── README.md             # Documentation Hub Index
├── frontend/                 # React 18 + Vite + TypeScript + Tailwind CSS B2B SPA
│   ├── src/
│   │   ├── app/              # Router & Core App Shell
│   │   ├── components/       # Shared Corporate UI Components & MagnavoltLogo
│   │   ├── pages/admin/      # Enterprise Admin Module Views (Dashboard, Quotations, Invoices, etc.)
│   │   ├── services/         # Axios API Client & Authentication Storage
│   │   ├── styles/           # Tailwind CSS Base & Token Layer (index.css)
│   │   └── types/            # TypeScript DTO Interfaces & Domain Types
├── database/                 # Database Scripts & Keep Marker
├── Magnavolt_Solution_Proposal.pdf # Client Solution Proposal Reference
├── PROJECT_STATUS.md         # Master System Status & Quality Gate Report
├── README.md                 # System Overview & Execution Guide (THIS FILE)
└── LICENSE                   # Proprietary Software License
```

---

## ⚡ Quick Start & Execution Guide

### 1. Prerequisites
- **.NET 10 SDK**
- **Node.js v18+ & npm**
- **MySQL 8.0+** (Database: `magnavolt_db`)

### 2. Backend API Setup
```bash
# Navigate to repository root
cd "/Users/hadishukoor/Developer/client-projects/MAGNAVOLT LLC-SPC UAE"

# Build backend solution
dotnet build backend/src/Magnavolt.Api

# Launch ASP.NET Core Web API host
dotnet run --project backend/src/Magnavolt.Api
# API Server runs on http://localhost:5042
```

### 3. Frontend Web Client Setup
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies (if needed)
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
dotnet build backend/src/Magnavolt.Api

# Run frontend quality gates
cd frontend
npx tsc --noEmit && npm run build && npm run lint
```

---

## 🎨 Approved Brand Specifications

- **Primary Navy**: `#1D293B`
- **Accent Gold**: `#DE9843`
- **Background**: `#F8FAFC`
- **Typography**: `Inter` / `Manrope`

---

## 📄 License

Proprietary Software — Copyright © 2026 **MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C**. All rights reserved.
