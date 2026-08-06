# 12. Development Architecture

**Document Code:** SRS-DOC-12  
**Project Name:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C  
**Document Status:** 🟢 Approved & Frozen Baseline (Planning Phase Complete)  

---

## 1. Monorepo & Technology Stack

The platform is engineered as a clean monorepo containing a Next.js 14+ frontend application and an ASP.NET Core 8 Web API backend solution.

```
MAGNAVOLT/
├── frontend/                 # Next.js 14+ Web Application (Public Site & Admin Dashboard)
├── backend/                  # ASP.NET Core 8 Web API Solution (C# .NET 8, Clean Architecture)
├── database/                 # SQL DDL Scripts, Migrations & Initial Seed Data
├── assets/                   # Single Source of Truth for Design Assets (logo, images, ui-icons, fonts)
└── docs/                     # Project Documentation Baseline (srs, branding, ui, technical_architecture)
```

---

## 2. Backend Clean Architecture Layers (.NET 8)

1. **`Magnavolt.Api`**: REST Controllers, JWT Middleware, Swagger, Global Exception Handler.
2. **`Magnavolt.Application`**: DTOs, Services, FluentValidation Rules, Mapping Profiles, notification service abstractions.
3. **`Magnavolt.Core`**: Domain Entities (`Customer`, `Company`, `Equipment`, `ServiceRequest`, `Quotation`, `Invoice`, `Part`, `StaffMember`, `AuditLog`), Value Objects, Enums.
4. **`Magnavolt.Infrastructure`**: EF Core DbContext, Repositories, PDF Generator Engine, System Audit Logger, WhatsApp Web click-to-chat service implementation.

---

## 3. WhatsApp Integration Architecture & Phase 2 Migration Readiness

### Phase 1 Implementation
Phase 1 uses a 6-step semi-automated WhatsApp click-to-chat workflow:
1. System automatically generates quotation / invoice record.
2. System automatically compiles PDF document.
3. System automatically prepares a pre-filled WhatsApp message template with document reference and AED grand total.
4. System automatically formats customer phone number into UAE international format (`971XXXXXXXXX`).
5. System automatically generates deep click-to-chat URL (`https://web.whatsapp.com/send?phone=971XXXXXXXXX&text=...`).
6. Administrator performs only the final **Send** click inside WhatsApp Web.

### Architectural Migration Statement
> The notification service shall be designed so that the current WhatsApp Web implementation can later be replaced by the Meta WhatsApp Cloud API without affecting the quotation or invoice workflow.

---

## 4. Engineering Build Order (15-Step Sequence)

```
Step 01: Database DDL & SQL Migrations (13 Tables + 2 Views)
   │
   ▼
Step 02: Entity Framework Core Models, DbContext & Seeding
   │
   ▼
Step 03: JWT Authentication & Protected Security Middleware
   │
   ▼
Step 04: Customer Management Module (Multi-Company Linkage)
   │
   ▼
Step 05: Company Account Management Module (TRN Tax Storage)
   │
   ▼
Step 06: Equipment Fleet & Service History Ledger Module
   │
   ▼
Step 07: Service Request Lifecycle Module
   │
   ▼
Step 08: Digital Quotation Generator Engine (Catalog + Free Text)
   │
   ▼
Step 09: PDF Invoice Generator & Semi-Automated WhatsApp Click-to-Chat Module
   │
   ▼
Step 10: Master Spare Parts Catalog & WhatsApp E-Commerce Module
   │
   ▼
Step 11: Staff Directory & Quick Dispatch Module
   │
   ▼
Step 12: Public Corporate Website (6 Pages + Refurbished Coming Soon + Status Tracking)
   │
   ▼
Step 13: Targeted Status-Transition Audit Logging Module
   │
   ▼
Step 14: End-to-End Automated Testing & Postman API Verification
   │
   ▼
Step 15: Docker Containerization, Nginx SSL, & GCP Deployment
```
