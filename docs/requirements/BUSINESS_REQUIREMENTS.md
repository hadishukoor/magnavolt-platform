# MAGNAVOLT — Business Requirements & Commercial Domain Model

**Document ID:** `MAGNAVOLT-REQ-BUS-2026-V1.0`
**Status:** `CURRENT / AUTHORITATIVE`
**Classification:** Canonical Business Specification
**Jurisdiction:** Abu Dhabi / Dubai, United Arab Emirates
**Entity Name:** MAGNAVOLT Technical Services L.L.C - S.P.C
**Commercial License:** `CN-6650361` (Abu Dhabi Department of Economic Development)

---

## 1. Executive Summary & Commercial Purpose

MAGNAVOLT Technical Services L.L.C - S.P.C is a premier commercial engineering and electro-mechanical service provider in the United Arab Emirates. The company specializes in the inspection, diagnostic assessment, preventive maintenance, overhaul, and component-level repair of heavy industrial machinery, commercial laundry systems, steam boilers, marine equipment, and electrical automation control panels.

The MAGNAVOLT Platform is an integrated B2B service management and enterprise operational platform designed to automate and formalize the commercial lifecycle between MAGNAVOLT, its corporate clients, administrative personnel, and field technicians.

---

## 2. Core Business Problems Solved

1. **Unstructured Service Intakes:** Eliminates ad-hoc phone calls and lost paper tickets by centralizing service requests across public intake portals and authenticated technician entries.
2. **Technician Field Dispatch & Diagnostics:** Equips technicians with mobile-responsive job feeds, equipment history tracking, and structured diagnostic logging.
3. **Strict Quotation Governance:** Enforces statutory commercial quotations that separate labor services from physical spare parts, preventing billing discrepancies.
4. **Fast-Track Quick Fixes:** Solves rapid counter/walk-in repairs via an in-place conversion engine that immediately generates an invoice without administrative overhead.
5. **UAE Tax & Statutory Compliance:** Accurately manages UAE 5% Value Added Tax (VAT) calculations while strictly acknowledging MAGNAVOLT's current statutory non-VAT registered status (`TRN: NULL`).
6. **Accounts Receivable Transparency:** Manages customer Statements of Account (SOA), tracking payment allocations, advances, debit notes, credit notes, and 30/60/90+ day aging buckets.

---

## 3. User Roles & Access Boundaries

The platform strictly isolates capabilities into two primary authenticated user roles:

| Dimension | Administrator (`Admin`) | Field Service Technician (`Technician`) |
| :--- | :--- | :--- |
| **Primary Scope** | Full operational, financial, staff, and system management. | Field job execution, diagnostics, ticket quotations, and invoices. |
| **Service Requests** | Create, view all, assign technicians, reassign, cancel, complete. | View assigned jobs, create field tickets, log diagnostics, complete jobs. |
| **Quotations** | Create standard & commercial quotes, edit, approve, delete. | Create diagnostic quotes, edit draft quotes on assigned tickets. |
| **Invoicing & Billing** | Generate commercial invoices, record payments, manage SOA. | Complete jobs via QuickFix, view invoices on assigned tickets. |
| **Financial Ledgers** | Full access to SOA, Aging Ledgers, adjustments, credit notes. | **STRICTLY BLOCKED** (HTTP 403 Forbidden). |
| **Inventory & Parts** | Full inventory control, stock adjustments, purchase orders. | Search parts catalog, check stock availability, consume parts. |
| **Staff & Sessions** | Directory management, password resets, active session termination. | View personal profile, manage personal password. |
| **Audit Logs** | Immutable system-wide audit trail with user attribution. | **STRICTLY BLOCKED** (HTTP 403 Forbidden). |

---

## 4. Authoritative Corporate Identity & Legal Coordinates

All legal documents, quotations, invoices, letterheads, and public profiles must strictly adhere to these corporate coordinates:

- **Legal Entity:** `MAGNAVOLT Technical Services L.L.C - S.P.C`
- **Trade License Number:** `CN-6650361` (Commercial License, Abu Dhabi DED)
- **Tax Registration Number (TRN):** `NULL` (Confirmed non-VAT registered; no synthetic TRNs permitted)
- **Official Address:** `Musaffah 32, Abu Dhabi, United Arab Emirates`
- **Official Phone:** `+971 55 962 0032`
- **Official Email:** `admin@magnavoltuae.com`
- **Banking Coordinates:**
  - Bank: `RAK Bank` (Ras Al Khaimah National Bank)
  - Account Name: `Magnavolt Technical Services LLC - S.P.C`
  - Account Number: `0393735724001`
  - IBAN: `AE100400000039375724001`
  - Branch: `Mussaffah, Abu Dhabi`

---

## 5. Domain Bifurcation & Commercial Confidentiality

The platform strictly segregates public marketing from internal operations:

```
https://magnavoltuae.com / https://www.magnavoltuae.com
└── PUBLIC CORPORATE WEBSITE
    ├── Company overview & technical services presentation
    ├── Public industrial spare parts showcase (non-confidential catalog)
    ├── Customer service intake & contact inquiry forms
    └── Zero exposure of internal ERP terminology, margins, or ledgers

https://app.magnavoltuae.com
└── INTERNAL OPERATIONS PORTAL
    ├── Admin ERP & financial ledgers
    ├── Field Technician job card dispatch & execution
    └── Protected by client-side DomainGuard and server-side JWT RBAC
```

---

## 6. Scope Boundaries: Current Implementation vs. Future Expansion

### Current Implemented Scope (Production Baseline)
- Complete Service Request lifecycle from intake to completion.
- Commercial Quotation builder with labor vs. spare parts segregation.
- Tax Invoices with partial payment tracking, advance deposits, and SOA aging.
- Standalone and in-place Quick Fix repair conversion.
- Automated QuestPDF document generation in English/Arabic with embedded Noto fonts.
- Manual WhatsApp URL generation (`https://wa.me/...`) with pre-composed context.
- Dual-domain routing with `DomainGuard` and strict production CORS whitelisting.

### Future / Planned Scope (Deferred to Subsequent Phases)
- **Automated WhatsApp Integration:** Meta Cloud API webhook integration via a dedicated corporate automation number.
- **Customer Self-Service Portal:** Direct customer authentication to view live ticket progress and pay online.
- **Payment Gateway Integration:** Direct UAE Payment Gateway (e.g., Stripe UAE, Network International) integration.
