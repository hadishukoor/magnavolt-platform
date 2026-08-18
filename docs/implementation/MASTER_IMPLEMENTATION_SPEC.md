# MAGNAVOLT PLATFORM — MASTER IMPLEMENTATION SPECIFICATION
## Authoritative Architecture, Domain Models, Commercial Engine & Security Specification

**Document Version:** 1.1.0  
**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (Dubai, UAE)  
**Date Updated:** August 15, 2026  
**Source Baseline:** `docs/ARCHITECTURE_AUDIT_TECHNICIAN_PORTAL_COMMERCIAL_WORKFLOW.md`, `docs/srs/`, `docs/Business_Workflow.md`, `docs/ERP_Workflow_Requirement_Traceability.md` (Git Baseline `c45a526`)  
**Status:** AUTHORITATIVE ARCHITECTURAL SPECIFICATION

---

## 1. DOCUMENT AUTHORITY HIERARCHY

To ensure absolute alignment across all engineering phases, AI agents and developers must adhere to the following strict hierarchy of document authority:

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                        DOCUMENT AUTHORITY HIERARCHY                             │
├───────┬─────────────────────────────────────────────────────────────────────────┤
│ Rank  │ Document Tier / Description                                             │
├───────┼─────────────────────────────────────────────────────────────────────────┤
│ 1.    │ Explicitly approved current business requirements (Client directives)   │
│ 2.    │ Current SRS & Business Requirements (docs/srs/, docs/Business_Workflow) │
│ 3.    │ Approved business decisions made after the SRS                          │
│ 4.    │ MASTER_IMPLEMENTATION_SPEC.md (docs/implementation/)                    │
│ 5.    │ IMPLEMENTATION_RULES.md (docs/implementation/)                          │
│ 6.    │ CURRENT_STATE.md (docs/implementation/)                                 │
│ 7.    │ Historical audit and implementation reports (docs/history/, logs)       │
└───────┴─────────────────────────────────────────────────────────────────────────┘
```

> [!IMPORTANT]
> Historical implementation reports describe what occurred during past milestones. They do NOT automatically override current approved requirements. An agent must never cite an old phase report as justification to keep an obsolete behavior when an approved current specification explicitly supersedes it.

---

## 2. PROJECT OVERVIEW & SCOPE

MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C is an engineering and machinery maintenance enterprise based in Dubai & Abu Dhabi, UAE. The platform serves dual purposes:
1. **Public Customer Portal**: Corporate website, services directory, equipment refurbishment showcase, simplified public ticket tracking (`/track`), equipment maintenance booking intake (`/request-service`), and e-commerce spare parts catalog (`/parts`).
2. **Enterprise Operations & ERP**: Administrative management, field technician dispatching, diagnostic logging, quotation generation, tax invoicing, payment tracking, equipment maintenance histories, spare parts inventory control, and consolidated executive financial dashboards.

The objective of this major implementation cycle is to introduce a dedicated **Technician Portal (`/tech/*`)**, an **Authoritative Quotation ➔ Invoice Commercial Lifecycle**, an **Ultra-Fast Quick Fix Engine**, **Dynamic UAE VAT (5%) and Discount Calculators**, **Strict Payment Method Tracking (Cash, Card, Bank Transfer, Cheque, Credit Sale)**, and **Server-Enforced Role-Based Access Control (`Admin` vs `Technician`)** without breaking existing admin, customer, or notification workflows.

---

## 3. TECHNOLOGY STACK & SYSTEM ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           MAGNAVOLT FULL STACK ARCHITECTURE                     │
└─────────────────────────────────────────────────────────────────────────────────┘

     ┌─────────────────────────────────────────────────────────────┐
     │                      FRONTEND SPA (React 18)                │
     │  - Vite 5 + TypeScript 5.7                                  │
     │  - Tailwind CSS (Curated Dark/Light Palette)                │
     │  - Zustand State Management (Auth, Notifications, UI)       │
     │  - TanStack React Query v5 (Data Fetching & Cache)          │
     │  - Lucide React Iconography                                 │
     │  - React Router DOM v6                                      │
     └──────────────┬───────────────────────────────┬──────────────┘
                    │                               │
            Public & Admin APIs             SignalR WebSocket
                    │                               │
                    ▼                               ▼
     ┌─────────────────────────────────────────────────────────────┐
     │                  BACKEND WEB API (ASP.NET Core 10)          │
     │  - C# 13 / .NET 10 Web API                                  │
     │  - JWT Bearer Authentication (HMAC-SHA256)                  │
     │  - ASP.NET Core Authorization Policies                      │
     │  - SignalR Hub (Real-Time Push Notifications)               │
     │  - Web Push Protocol / Service Worker Integration           │
     │  - QuestPDF 2024.12.1 (A4 PDF Document Generation)          │
     │  - BCrypt.Net-Next Password Security                        │
     └──────────────┬───────────────────────────────┬──────────────┘
                    │                               │
             Pomelo EF Core 9/10             Fluent Configurations
                    │                               │
                    ▼                               ▼
     ┌─────────────────────────────────────────────────────────────┐
     │                   RELATIONAL DATABASE (MySQL 8.0)           │
     │  - Monetary Precision: DECIMAL(12, 2)                       │
     │  - Tax & Percent Precision: DECIMAL(5, 2)                   │
     │  - Primary Keys: BIGINT AUTO_INCREMENT                      │
     │  - Strict Foreign Key Cascades & Referential Integrity      │
     └─────────────────────────────────────────────────────────────┘
```

---

## 4. RECONCILED BASELINE BUSINESS REQUIREMENTS (SRS INTEGRATION)

The following foundational business requirements originate from `docs/srs/` and `docs/Business_Workflow.md` and are preserved as core system rules:

### 4.1 Service Request Lifecycle Engine
* **Lifecyle States (`ServiceRequestStatus`)**:
  1. `PendingReview = 1`: Initial customer ticket logged.
  2. `InspectionRequired = 2`: Assigned to lead technician for on-site diagnosis.
  3. `Quoted = 3`: Diagnostic findings logged and commercial quotation issued.
  4. `Approved = 4`: Commercial quotation approved by client.
  5. `InProgress = 5`: Field work actively underway.
  6. `Completed = 6`: Service executed, closed timestamp stamped (`ClosedAt`), and equipment history generated.
  7. `Cancelled = 7`: Administratively voided ticket.
* **Service Priority Tags (`ServicePriority`)**: `Routine = 1`, `High = 2`, `Emergency = 3`.
* **Field Communication**: Technician direct-dial and prefilled WhatsApp dispatch messaging (`CALL TECHNICIAN`, `SEND WORK DETAILS`).

### 4.2 Customer, Corporate Company & Equipment Directory
* **Multi-Company Linkages**: Customer contacts linked to corporate companies (`1 Customer` ↔ `N Companies`), 15-digit UAE TRN tax registration number, and trade license tracking.
* **Equipment Registry & History**: Industrial machinery units (Brand, Model, Serial Number, Physical Bay Location) with automated maintenance history logs (`EquipmentServiceHistory`) populated upon service ticket completion.

### 4.3 Secure Attachments Pipeline
* Accepts maximum 3 files (10MB limit per file, JPG/PNG/PDF) with magic byte validation, GUID filename generation, storage outside webroot (`App_Data/Uploads`), and authenticated admin retrieval.

### 4.4 Master Company Settings Profile
* Single source of truth for:
  - **Company Legal Identity**: Legal Name ("MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C"), Address ("P.O. Box 94821, Dubai & Abu Dhabi"), Contact Phone/Email, TRN (`100492817200003`), Trade License (`CN-1092834`).
  - **Bank Remittance**: Primary Bank (CBD / FAB), Account Name, IBAN, Swift Code.
  - **Commercial Defaults**: Default Payment Terms (Net 30 Days), Default Warranty (90 Days Commercial Warranty), Default Currency (AED), Document Footers.
  - **Master Tax**: Default VAT Rate (5.00%), Is VAT Enabled by Default (true).

---

## 5. AUTHENTICATION & SESSION ARCHITECTURE

### 5.1 Authentication Protocols
1. **Primary Protocol**: Email/Username + BCrypt password authentication (`POST /api/auth/login`).
   - `PasswordHasher.cs` enforces `BCrypt.HashPassword(password, workFactor: 11)`.
   - Generates JWT token signed with HMAC-SHA256.
   - Token claims: `Sub` (`user.Id`), `Name` (`user.Username`), `Email` (`user.Email`), `ClaimTypes.Role` (`user.Role`), `Jti` (`Guid.NewGuid()`).
2. **Access Token Lifespan & Revocation**:
   - Standard access token validity: 60 minutes.
   - Server-side account status check: Active JWT verification verifies `user.IsActive == 1`. If an administrator disables a user (`is_active = 0`), the token is rejected immediately.
3. **Admin Database Allowlist**:
   - Administrator accounts must exist in `users` with `Role == "Admin"` and `IsActive == 1`.
   - Unknown emails or unauthorized logins are rejected with generic credentials errors.
4. **Technician Account Provisioning**:
   - Technicians cannot self-register. Accounts are provisioned exclusively by Administrators.
   - Each technician user must link to an active `StaffMember` entity (`user.StaffMemberId`).

---

## 6. ROLE-BASED ACCESS CONTROL (RBAC) & PERMISSIONS

### 6.1 System Roles
* **`Admin`**: Full organizational, executive, financial, operational, inventory, user, and configuration governance.
* **`Technician`**: Scoped field operations: assigned service tickets, diagnoses, quotation creation, draft invoice editing, catalog spare parts lookup, quick fix execution, payment recording.

### 6.2 Server-Side Authorization Policies
```csharp
// Program.cs
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("RequireAdmin", policy => policy.RequireRole("Admin"));
    options.AddPolicy("RequireTechnicianOrAdmin", policy => policy.RequireRole("Admin", "Technician"));
});
```

### 6.3 Permission Matrix

| Module / Operation | Public Guest | Technician | Administrator |
| :--- | :---: | :---: | :---: |
| **Public Website & Spare Parts Catalog** | ✅ Allowed | ✅ Allowed | ✅ Allowed |
| **Public Service Request & Order Intake** | ✅ Allowed | ✅ Allowed | ✅ Allowed |
| **Executive Financial Dashboard (`GET /api/dashboard/*`)**| ❌ Forbidden | ❌ Forbidden (403)| ✅ Allowed |
| **View Assigned Service Requests** | ❌ Forbidden | ✅ Allowed (Scoped)| ✅ Allowed (All) |
| **View Unassigned / Other Technicians' Requests** | ❌ Forbidden | ❌ Forbidden (403)| ✅ Allowed (All) |
| **Execute Quick Fix Service** | ❌ Forbidden | ✅ Allowed | ✅ Allowed |
| **Record Diagnostic Findings** | ❌ Forbidden | ✅ Allowed (Assigned)| ✅ Allowed |
| **Create Commercial Quotation** | ❌ Forbidden | ✅ Allowed (Assigned)| ✅ Allowed |
| **Approve / Reject Quotation** | ❌ Forbidden | ❌ Forbidden (403)| ✅ Allowed |
| **Generate Draft Invoice from Approved Quotation** | ❌ Forbidden | ✅ Allowed (Assigned)| ✅ Allowed |
| **Edit Draft Invoice Items / Discounts / VAT** | ❌ Forbidden | ✅ Allowed (Draft Only)| ✅ Allowed (Draft Only) |
| **Modify Finalized / Issued Invoices** | ❌ Forbidden | ❌ Forbidden (Locked)| ❌ Forbidden (Locked)|
| **Finalize Commercial Invoice** | ❌ Forbidden | ✅ Allowed (Assigned)| ✅ Allowed |
| **Record Invoice Payment (All Methods)** | ❌ Forbidden | ✅ Allowed (Finalized)| ✅ Allowed |
| **Modify / Delete Historical Payments** | ❌ Forbidden | ❌ Forbidden (403)| ✅ Allowed |
| **Master Spare Parts Catalog Inventory Edit / Stock**| ❌ Forbidden | ❌ Forbidden (403)| ✅ Allowed |
| **Staff Directory & User Account Administration** | ❌ Forbidden | ❌ Forbidden (403)| ✅ Allowed |
| **Company Settings & Bank Remittance Master** | ❌ Forbidden | ❌ Forbidden (403)| ✅ Allowed |
| **Audit Logs Administration** | ❌ Forbidden | ❌ Forbidden (403)| ✅ Allowed |

### 6.4 Object-Level Tenancy (IDOR / BOLA Prevention)
* Technicians are restricted to operational records where `ServiceRequest.AssignedStaffMember.UserId == currentUserId`.
* Attempting to query, edit, or finalize another technician's restricted ticket or draft invoice returns HTTP 403 Forbidden.
* Administrators bypass object tenancy constraints.

---

## 7. MULTI-PATH SERVICE WORKFLOWS

```
═════════════════════════════════════════════════════════════════════════════════
                       MAGNAVOLT SERVICE WORKFLOW PATHS
═════════════════════════════════════════════════════════════════════════════════

  PATH A — STANDARD COMMERCIAL SERVICE (Complex Maintenance / Overhauls)
  ─────────────────────────────────────────────────────────────────────────
  Customer Request (SR-XXXX)
       │
       ▼
  Admin Reviews & Assigns Lead Technician
       │
       ▼
  Technician On-Site Inspection & Diagnostic Logging
       │
       ▼
  Commercial Quotation Prepared (QT-XXXX) [Subtotal, Discount, VAT Toggle]
       │
       ▼
  Customer Approval (Status: Approved)
       │
       ▼
  Draft Invoice Created (INV-XXXX) [Editable Line Items, Parts, Discount, VAT]
       │
       ▼
  Invoice Finalization (Status: Issued, FinalizedAt Stamped, Content Locked)
       │
       ▼
  Payment Recording (Cash / Card / Bank Transfer / Cheque / Credit Sale)
       │
       ▼
  Job Completion & Equipment Service History Recorded

  ─────────────────────────────────────────────────────────────────────────
  PATH B — QUICK FIX SERVICE (Minor / Urgent Field Jobs)
  ─────────────────────────────────────────────────────────────────────────
  Technician Opens "Quick Fix" Screen
       │
       ▼
  Select Customer (or Minimal Customer Creation) + Scope Description
       │
       ▼
  Add Catalog Spare Parts (Optional) + Labor Charge
       │
       ▼
  Apply Discount (Optional) + Toggle UAE VAT (5%)
       │
       ▼
  Select Payment Method (Cash / Card / Bank Transfer / Cheque / Credit Sale)
       │
       ▼
  [COMPLETE & ISSUE QUICK INVOICE] (One-Shot API Call)
       │
       ├─────────────────────────────────────────────────────────────────┐
       ▼                                                                 ▼
  Creates ServiceRequest (Type: QuickFix, Status: Completed)       Creates Invoice (Status: Issued/Paid)
  Creates InvoiceItems (Parts + Labor)                             Records Payment (if Amount > 0)
  Creates EquipmentServiceHistory (if EquipmentId linked)          Updates Real-Time Financial Dashboard
```

### 7.1 Quick Fix Escalation Rule
If a Quick Fix is determined on-site to be complex, the technician clicks **"Escalate to Standard Service"**. The system updates `ServiceRequestType = Standard` and routes the ticket into the standard diagnostic and quotation lifecycle.

---

## 8. COMMERCIAL ENGINE: DISCOUNT, VAT & PAYMENT ARITHMETIC

### 8.1 Authoritative Financial Calculation Sequence
All calculations are server-side and executed with C# `decimal` precision:
```
1. LINE ITEMS TOTAL   = Σ (Quantity × UnitPrice)
2. SUBTOTAL           = LINE ITEMS TOTAL
3. DISCOUNT           = Clamp(DiscountAmount, 0, SUBTOTAL)
4. TAXABLE SUBTOTAL   = SUBTOTAL - DISCOUNT
5. VAT AMOUNT         = IsVatApplied ? Math.Round(TAXABLE SUBTOTAL × (VatRate / 100), 2, MidpointRounding.AwayFromZero) : 0.00
6. GRAND TOTAL        = TAXABLE SUBTOTAL + VAT AMOUNT
7. AMOUNT PAID        = Σ (InvoicePayment.Amount)
8. BALANCE DUE        = Math.Max(0.00, GRAND TOTAL - AMOUNT PAID)
```

### 8.2 UAE VAT Business Rules
* UAE standard rate is **5.00%**, stored in `Company.DefaultVatRate`.
* VAT is optional per transaction via `IsVatApplied` (boolean toggle).
* VAT is calculated strictly on **Taxable Subtotal** (`Subtotal - Discount`), never on the pre-discount amount.
* Snapshotting: Quotations and Invoices record `VatRate` (e.g. 5.00) at time of creation.

### 8.3 Payment Method & Credit Sale Accounting
* **Supported Methods**: `Cash = 1`, `Card = 2`, `BankTransfer = 3`, `Cheque = 4`, `CreditSale = 5`.
* **Credit Sale Accounting Rule**:
  - `Credit Sale` indicates deferred payment under agreed commercial credit terms.
  - Creating a Credit Sale invoice creates an `Invoice` with `GrandTotal = X`, `AmountPaid = 0.00`, `BalanceDue = X`, and `Status = Issued`.
  - **Zero initial `InvoicePayment` is recorded**.
  - Dashboard counts `Invoiced Revenue` (+X), `Cash Received` (+0.00), `Outstanding Due` (+X).
  - When the customer subsequently settles (e.g. AED 3,000 via Bank Transfer), an `InvoicePayment` is recorded, decreasing `BalanceDue` and increasing `Cash Received`.
* **Partial Payments**: All payment methods support partial amounts (`0 < Amount <= BalanceDue`).
* **Payment Security Barrier**: An invoice cannot be marked `Paid` without valid `InvoicePayment` records whose sum equals or exceeds `GrandTotal`.

---

## 9. INVOICE LIFECYCLE & IMMUTABILITY

1. **`Draft = 0`**:
   - Created from approved quotation or created during Quick Fix preparation.
   - Permitted edits: Line items, adding parts from catalog, quantity changes, unit price adjustments, discount, VAT toggle.
2. **`Issued = 1` (Finalized)**:
   - Transitioning to `Issued` records `FinalizedAt = DateTime.UtcNow`.
   - **Immutability Barrier**: Line items, discounts, VAT, and grand totals become permanently immutable. Any subsequent `PUT/PATCH` on items returns HTTP 400 `Invoice.AlreadyFinalized`.
   - Unlocks the "Record Payment" action.
3. **`PartiallyPaid = 2`**: Automatically set when `0 < AmountPaid < GrandTotal`.
4. **`Paid = 3`**: Automatically set when `AmountPaid >= GrandTotal`.
5. **`Overdue = 4`**: Automatically evaluated when `DueDate < UtcNow` and `BalanceDue > 0`.
6. **`Cancelled = 5`**: Administrative voiding; excluded from invoiced revenue and outstanding AR metrics.

---

## 10. FINANCIAL DASHBOARD RECONCILIATION

The Financial Dashboard must strictly reflect database reality with zero frontend-derived figures:
1. **Total Invoiced Revenue**: `Σ (GrandTotal)` where `Status != Cancelled`.
2. **Total Collected Cash**: `Σ (Amount)` from `InvoicePayments` and `SparePartsOrderPayments` filtered by the selected date range.
3. **Total Outstanding Due**: `Σ (BalanceDue)` where `Status != Cancelled`.
4. **Revenue Classification**:
   - Standard Service Revenue (`InvoiceType == Standard`)
   - Quick Fix Revenue (`InvoiceType == QuickFix`)
   - Spare Parts Order Revenue (`SparePartsOrder.TotalAmount`)
5. **Quotation Isolation**: Quotations represent pre-bills and **MUST NEVER** be aggregated into revenue or collected cash totals.

---

## 11. DATABASE SCHEMA CHANGES SPECIFICATION

```sql
-- 1. Relational User-to-Staff Link
ALTER TABLE `users` ADD COLUMN `staff_member_id` BIGINT NULL AFTER `role`;
ALTER TABLE `users` ADD CONSTRAINT `fk_users_staff_members` FOREIGN KEY (`staff_member_id`) REFERENCES `staff_members` (`id`) ON DELETE SET NULL;
ALTER TABLE `staff_members` ADD COLUMN `user_id` BIGINT NULL AFTER `remarks`;
ALTER TABLE `staff_members` ADD CONSTRAINT `fk_staff_members_users` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

-- 2. Master Company VAT Settings
ALTER TABLE `companies` ADD COLUMN `default_vat_rate` DECIMAL(5,2) NOT NULL DEFAULT 5.00 AFTER `default_currency`;
ALTER TABLE `companies` ADD COLUMN `is_vat_enabled_default` TINYINT(1) NOT NULL DEFAULT 1 AFTER `default_vat_rate`;

-- 3. Service Request Type (Standard vs QuickFix)
ALTER TABLE `service_requests` ADD COLUMN `service_type` INT NOT NULL DEFAULT 1 AFTER `reference_code`;

-- 4. Quotations Discount & VAT Fields
ALTER TABLE `quotations` ADD COLUMN `discount_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER `subtotal`;
ALTER TABLE `quotations` ADD COLUMN `taxable_subtotal` DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER `discount_amount`;
ALTER TABLE `quotations` ADD COLUMN `is_vat_applied` TINYINT(1) NOT NULL DEFAULT 0 AFTER `taxable_subtotal`;
ALTER TABLE `quotations` ADD COLUMN `vat_rate` DECIMAL(5,2) NOT NULL DEFAULT 5.00 AFTER `is_vat_applied`;
ALTER TABLE `quotations` ADD COLUMN `vat_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER `vat_rate`;

-- 5. Invoices Direct Service Link, Discount, VAT, Finalization, Nullable QuotationId
ALTER TABLE `invoices` MODIFY COLUMN `quotation_id` BIGINT NULL;
ALTER TABLE `invoices` ADD COLUMN `service_request_id` BIGINT NULL AFTER `quotation_id`;
ALTER TABLE `invoices` ADD CONSTRAINT `fk_invoices_service_requests` FOREIGN KEY (`service_request_id`) REFERENCES `service_requests` (`id`) ON DELETE RESTRICT;
ALTER TABLE `invoices` ADD COLUMN `invoice_type` INT NOT NULL DEFAULT 1 AFTER `service_request_id`;
ALTER TABLE `invoices` ADD COLUMN `discount_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER `subtotal`;
ALTER TABLE `invoices` ADD COLUMN `taxable_subtotal` DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER `discount_amount`;
ALTER TABLE `invoices` ADD COLUMN `is_vat_applied` TINYINT(1) NOT NULL DEFAULT 0 AFTER `taxable_subtotal`;
ALTER TABLE `invoices` ADD COLUMN `vat_rate` DECIMAL(5,2) NOT NULL DEFAULT 5.00 AFTER `is_vat_applied`;
ALTER TABLE `invoices` ADD COLUMN `vat_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER `vat_rate`;
ALTER TABLE `invoices` ADD COLUMN `finalized_at` DATETIME NULL AFTER `issued_at`;

-- 6. Link Invoice Items to Spare Parts Catalog
ALTER TABLE `invoice_items` ADD COLUMN `part_id` BIGINT NULL AFTER `invoice_id`;
ALTER TABLE `invoice_items` ADD CONSTRAINT `fk_invoice_items_parts` FOREIGN KEY (`part_id`) REFERENCES `parts` (`id`) ON DELETE SET NULL;
```

---

## 12. AUDIT LOGGING & SECURITY GOVERNANCE

* All sensitive lifecycle operations record structured `AuditLog` events:
  - `Auth.LoginSuccess`, `Auth.LoginFailure`, `Auth.AccountDisabled`
  - `ServiceRequest.Assigned`, `ServiceRequest.Diagnosed`, `ServiceRequest.Completed`
  - `QuickFix.Created`, `QuickFix.Completed`
  - `Quotation.Created`, `Quotation.Revised`, `Quotation.Approved`
  - `Invoice.CreatedDraft`, `Invoice.ItemsModified`, `Invoice.Finalized`
  - `Payment.Recorded` (captures amount, method, reference, and resulting balance)
* **Zero-Leak Policy**: Passwords, OTPs, JWT tokens, and sensitive financial secrets must NEVER be written to audit logs or console outputs.

---

## 13. MASTER VERIFICATION TEST MATRIX

| Test ID | Category | Scenario | Input Data | Expected Result |
| :--- | :--- | :--- | :--- | :--- |
| **TEST-01** | Security | Unauthenticated Admin Access | Open `/admin/dashboard` | Redirect to `/login` (HTTP 401). |
| **TEST-02** | Security | Technician Admin API Call | `GET /api/dashboard/summary` with Tech JWT | HTTP 403 Forbidden (`RequireAdmin`). |
| **TEST-03** | Security | IDOR Tenancy Breach | Tech A queries ticket assigned to Tech B | HTTP 403 Forbidden. |
| **TEST-04** | Commercial | Quotation Discount + VAT 5% | Subtotal 1,000, Discount 100, VAT ON | Taxable 900, VAT 45, Total 945. Revenue = Unchanged. |
| **TEST-05** | Commercial | Quotation ➔ Draft Invoice Edit | Quotation 945; Invoice adds 100 part | Invoice Taxable 1,000, VAT 50, Total 1,050. |
| **TEST-06** | Financial | Invoice Finalization | Finalize Invoice for 1,050 | Status = Issued, Invoiced = +1,050, Cash = 0, Due = 1,050. |
| **TEST-07** | Payments | Partial Payment (Cash) | Record Cash Payment of 400 | Cash = +400, Balance Due = 650, Status = PartiallyPaid. |
| **TEST-08** | Quick Fix | Quick Fix Full Cash Settlement | Labor 200, Part 100, VAT ON, Cash 315 | ServiceRequest completed, Invoice 315 created, Cash = +315, Due = 0, Status = Paid. |
| **TEST-09** | Credit Sale| Quick Fix Credit Sale | Total 500, Method = Credit Sale | Invoice 500 created, Invoiced = +500, Cash = 0, Due = 500, Status = Issued (Unpaid). |
| **TEST-10** | Credit Sale| Subsequent Credit Sale Settlement | Customer pays 500 via Bank Transfer | Cash = +500, Due = 0, Status = Paid. |
| **TEST-11** | Immutability| Finalized Invoice Edit Attempt | `PUT /api/invoices/{id}` on Issued invoice | HTTP 400 Bad Request (`Invoice.AlreadyFinalized`). |
| **TEST-12** | PDF Parity | QuestPDF Generation | Download PDF for TEST-07 | PDF renders Subtotal, Discount, VAT, Total 1,050, Paid 400, Balance 650. |

---
*End of Master Implementation Specification.*
