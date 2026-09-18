# MAGNAVOLT PLATFORM — MASTER ERP ARCHITECTURE, SECURITY & WORKFLOW PREFLIGHT AUDIT
## Consolidated Audit: Technician Portal, RBAC, Commercial Quotation/Invoice Lifecycle, Quick Fix Engine, Payment Methods & Credit Sales, and Financial Integrity

**Document Reference:** `docs/ARCHITECTURE_AUDIT_TECHNICIAN_PORTAL_COMMERCIAL_WORKFLOW.md`  
**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (Dubai, UAE)  
**Date of Audit:** August 15, 2026  
**Audited Codebase Baseline:** v2.5 Clean Baseline (ASP.NET Core 10 Web API + React 18 Vite SPA + MySQL 8.0)  
**Status:** PRE-IMPLEMENTATION PREFLIGHT AUDIT ONLY — STRICTLY READ-ONLY (ZERO SOURCE CODE MODIFIED)

---

## EXECUTIVE SUMMARY

This master audit document establishes the complete, production-grade architectural and security preflight assessment for the MAGNAVOLT Enterprise Platform. It forensicly audits the entire software ecosystem: Public Customer Portal, Admin ERP, Field Technician Operations, Relational Database Schema, Authentication & Authorization Gateway, Session Lifecycle, Multi-Path Commercial Workflows (Standard Service vs Quick Fix), Dynamic VAT (5%) & Discount Arithmetic, Payment Classifications (including Credit Sales), Cash-Flow Integrity, and Real-Time Notifications.

The primary design principle is **Workload Simplification Without Business System Duplication**:
1. **Reuse Existing Enterprise Infrastructure**: Maximize the reuse of `ServiceRequest`, `Invoice`, `InvoiceItem`, `InvoicePayment`, `Part`, `AuditLog`, `Notification`, `EquipmentServiceHistory`, and `QuestPDF`.
2. **Strict Server-Side Authority**: Enforce all security, role permissions, object-level tenancy, invoice immutability, payment validation, and financial arithmetic strictly in backend application services.
3. **Flawless Financial Integrity**: Ensure Quotations never pollute revenue figures, Credit Sales are never recorded as received cash until collected, and financial dashboard metrics are 100% database-derived and mathematically reconciled.

---

## 1. CURRENT ARCHITECTURE ASSESSMENT

### 1.1 Multi-Layer Overview
* **Frontend SPA**: React 18.3, Vite 5, TypeScript 5, Tailwind CSS, Zustand, TanStack React Query v5, Lucide React icons, React Router DOM v6.
* **Backend API**: ASP.NET Core 10 Web API, Entity Framework Core 9.0.2 / 10.0, Pomelo MySQL Provider, QuestPDF 2024.12.1, BCrypt.Net-Next, System.IdentityModel.Tokens.Jwt, SignalR Hubs, Web Push / Service Workers.
* **Database Engine**: MySQL 8.0 with `decimal(12, 2)` monetary precision, bigint auto-increment primary keys, and strict foreign key relational integrity.

### 1.2 Routing & Layout Structure
* **Public Corporate Website (`/`, `/about`, `/services`, `/parts`, `/refurbished-machines`, `/request-service`, `/contact`)**:
  - Rendered inside `<PublicLayout />` with navigation header and corporate footer.
  - Exposes public catalog browsing and service ticket intake (`/request-service`).
* **Authentication (`/login`)**:
  - Rendered inside `<AuthLayout />`.
* **Admin ERP (`/admin/*`)**:
  - Guarded by `<ProtectedRoute>` and rendered inside `<AdminLayout />` with collapsible `AdminSidebar.tsx` (12 navigation links).
  - Routes: Dashboard, Service Requests, Quotations, Invoices, Master Parts Inventory, Public Parts Orders, Staff Roster, Customer Accounts, Corporate Companies, Machinery Equipment, System Settings, Audit Logs.
  - **Audit Finding**: Currently, only a single monolithic Admin shell exists. There is no dedicated operational layout for field technicians.

---

## 2. CURRENT AUTHENTICATION & SECURITY ASSESSMENT

* **Credentials Verification**: `POST /api/auth/login` receives `username` and `password`.
* **Password Hashing**: `PasswordHasher.cs` uses `BCrypt.Net-Next` with work factor 11 (`BCrypt.HashPassword(password, workFactor: 11)`).
* **Token Issuance**: `JwtTokenGenerator.cs` produces an HMAC-SHA256 signed JWT with 120-minute lifetime.
* **Token Claims**: `JwtRegisteredClaimNames.Sub` (`user.Id`), `JwtRegisteredClaimNames.Name` (`user.Username`), `JwtRegisteredClaimNames.Email` (`user.Email`), `ClaimTypes.Role` (`user.Role`), and `JwtRegisteredClaimNames.Jti` (`Guid.NewGuid()`).
* **Frontend Session Storage**: `useAuthStore.ts` persists `token` and `user` profile in browser `localStorage` (`magnavolt_jwt_token`, `magnavolt_user_info`).
* **Security Weaknesses Identified**:
  1. Hardcoded fallback JWT secret in `JwtTokenGenerator.cs:23` and `DependencyInjection.cs:50`.
  2. No rate-limiting middleware on `POST /api/auth/login` or public intake endpoints.
  3. No active session revocation if `user.IsActive` is set to `false` during an active 120-minute token session.
  4. Storing JWT in `localStorage` is vulnerable to XSS token extraction.

---

## 3. CURRENT RBAC ASSESSMENT

* **Backend Policy State**:
  - `Program.cs` registers JWT authentication with standard signature validation.
  - Protected controllers (`DashboardController`, `CompanyController`, `StaffController`, `QuotationsController`, `InvoicesController`, `ServiceRequestsController`, `AdminSparePartsOrdersController`) use unparameterized `[Authorize]` at the class level.
  - **Critical Defect**: **Zero role-based policies exist in backend APIs**. Any valid JWT token grants full administrative access across all endpoints.
* **Frontend Route Protection**:
  - `ProtectedRoute.tsx` verifies only boolean `isAuthenticated`. It contains no role evaluation.
  - Navigating to `/admin/*` is open to any authenticated user.

---

## 4. CURRENT TECHNICIAN & STAFF ARCHITECTURE

* **`users` Table ([`User.cs`](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/backend/src/Magnavolt.Core/Entities/User.cs))**:
  - Fields: `Id`, `Username`, `Email`, `PasswordHash`, `Role` (string, default `"Admin"`), `IsActive`, `CreatedAt`, `UpdatedAt`.
* **`staff_members` Table ([`StaffMember.cs`](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/backend/src/Magnavolt.Core/Entities/StaffMember.cs))**:
  - Fields: `Id`, `StaffName`, `PhoneNumber`, `Expertise`, `Remarks`, `IsActive`, `CreatedAt`, `UpdatedAt`.
* **Relational Disconnect**:
  - `User` represents login authentication credentials.
  - `StaffMember` represents operational field engineer profiles (`AssignedStaffMemberId`, `PreparedByStaffId`, `ApprovedByStaffId`).
  - **There is currently NO foreign key link between `users` and `staff_members`**. A logged-in technician cannot be programmatically associated with their assigned service tickets.

---

## 5. CURRENT QUOTATION ARCHITECTURE

* **Lifecycle**: `QuotationStatus` (`Draft = 1`, `Sent = 2`, `Approved = 3`, `Rejected = 4`, `Revised = 5`).
* **Creation Logic ([`QuotationService.cs`](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/backend/src/Magnavolt.Infrastructure/Services/QuotationService.cs))**:
  - Requires active `ServiceRequestId`.
  - Iterates items: `grossSubtotal = Σ(Quantity * UnitPrice)`.
  - Sets `grandTotal = grossSubtotal - request.DiscountAmountAed`.
  - Sets `ServiceRequest.Status = ServiceRequestStatus.Quoted`.
* **Approval & Revisions**:
  - Transition to `Approved` sets parent `ServiceRequest.Status = ServiceRequestStatus.InProgress`.
  - Revisions generate child quotation `QT-YYYY-XXXX-R1` with parent FK `ParentQuotationId`.
* **Deficiencies**:
  - **No explicit `DiscountAmount` column** in `quotations` table (derived retroactively via `itemsSum - GrandTotal`).
  - **No VAT columns** (`IsVatApplied`, `VatRate`, `VatAmount`, `TaxableSubtotal`).
  - Quotations are commercial proposals only and are **not** counted in dashboard revenue.

---

## 6. CURRENT INVOICE ARCHITECTURE

* **Lifecycle**: `InvoiceStatus` (`Issued = 1`, `PartiallyPaid = 2`, `Paid = 3`, `Overdue = 4`).
  - Missing enum values: `Draft = 0` and `Cancelled = 5`.
* **Creation Logic ([`InvoiceService.cs`](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/backend/src/Magnavolt.Infrastructure/Services/InvoiceService.cs))**:
  - Requires approved quotation (`quotation.Status == QuotationStatus.Approved`).
  - Rejects if an invoice already exists for that quotation ID.
  - Deep-copies quotation items to `InvoiceItem` records.
  - Sets `Subtotal = quotation.Subtotal`, `GrandTotal = quotation.GrandTotal`, `AmountPaid = 0.00`, `BalanceDue = quotation.GrandTotal`, `Status = InvoiceStatus.Issued`.
* **Deficiencies**:
  - **No pre-finalization editing endpoint**: Line items, quantities, catalog parts, discounts, and tax cannot be edited after creation from a quotation.
  - **No `DiscountAmount`, `TaxableSubtotal`, `IsVatApplied`, `VatRate`, or `VatAmount` columns** in `invoices` table.
  - **`InvoiceItem` lacks `PartId` foreign key** to `Part`.
  - **`Invoice.QuotationId` is currently non-nullable (`long QuotationId`)**, preventing direct invoice creation for Quick Fix jobs without a quotation.

---

## 7. CURRENT PAYMENT ARCHITECTURE

* **Implementation ([`InvoicePayment.cs`](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/backend/src/Magnavolt.Core/Entities/InvoicePayment.cs), [`InvoiceService.RecordPaymentAsync`](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/backend/src/Magnavolt.Infrastructure/Services/InvoiceService.cs#L202-L284))**:
  - Validates `Amount > 0` and `Amount <= BalanceDue`.
  - Appends new `InvoicePayment` row.
  - Updates `invoice.AmountPaid = Σ(Payments)` and `invoice.BalanceDue = GrandTotal - AmountPaid`.
  - Transitions status: `Paid` if `AmountPaid >= GrandTotal`, `PartiallyPaid` if `AmountPaid > 0`, else `Issued`.
* **Payment Method Representation**:
  - Currently stored as an unconstrained string (`public string? PaymentMethod { get; set; }`).
  - No server-side enum validation exists for payment methods.

---

## 8. CURRENT FINANCIAL DASHBOARD CALCULATION ARCHITECTURE

Audit of [`DashboardService.cs`](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/backend/src/Magnavolt.Infrastructure/Services/DashboardService.cs#L39-L103):

| Metric | Current Backend Query / Formula | Flaws Identified |
| :--- | :--- | :--- |
| **Total Service Invoiced** | `invQuery.SumAsync(i => i.GrandTotal)` | ⚠️ Does not filter out `Cancelled` invoices. |
| **Service Amount Received**| `_dbContext.InvoicePayments.SumAsync(p => p.Amount)` | ⚠️ **Critical Flaw**: Sums ALL payments globally across all time, ignoring date filters (`from`, `to`). |
| **Service Outstanding** | `invQuery.SumAsync(i => i.BalanceDue)` | ⚠️ Sums stored column `BalanceDue` rather than dynamic `(GrandTotal - Payments)`. |
| **Spare Parts Value** | `validSpoQuery.SumAsync(o => o.TotalAmount)` | ✅ Filters out cancelled orders. |
| **Spare Parts Received** | `_dbContext.SparePartsOrderPayments.SumAsync(p => p.Amount)` | ⚠️ Sums all payments globally without applying date filters. |
| **Spare Parts Outstanding**| `validSpoQuery.SumAsync(o => o.BalanceDue)` | ✅ Correctly filters out cancelled orders. |
| **Consolidated Cash** | `TotalReceivedAed + TotalPartsReceivedAed` | ⚠️ Inherits date-filter inconsistency. |

---

## 9. CURRENT VAT / TAX SUPPORT

* **Status**: VAT fields were previously removed in migration `20260807155521_RemoveVatFields.cs`.
* **Current State**: Neither `companies`, `quotations`, nor `invoices` have VAT rate or tax calculation columns.
* **Requirement**: Introduce master configurable default VAT rate in `Company` (5.00% default for UAE) and snapshot VAT columns (`IsVatApplied`, `VatRate`, `VatAmount`, `TaxableSubtotal`) in `quotations` and `invoices`.

---

## 10. CURRENT DISCOUNT SUPPORT

* **Status**: Currently passed in `CreateQuotationDto.DiscountAmountAed` but never stored explicitly in a database column.
* **Current State**: Stored only implicitly by deducting from `GrandTotal`. In `Invoice`, discount is completely unrepresented.
* **Requirement**: Add explicit `discount_amount` and `taxable_subtotal` columns to both `quotations` and `invoices` tables.

---

## 11. CURRENT NOTIFICATION ARCHITECTURE

* **Implementation**:
  - `Notification` entity (`RecipientUserId`, `Type`, `Title`, `Message`, `ReferenceType`, `ReferenceId`, `IsRead`, `CreatedAt`).
  - `NotificationService.cs` triggers real-time SignalR broadcasts via `IHubContext<NotificationHub>` and sends browser Web Push notifications via `WebPushService.cs`.
  - Frontend admin bell indicator listens to SignalR events.
* **Preservation Rule**: This notification architecture will be 100% preserved and extended for technician assignments and payment recording.

---

## 12. QUICK FIX INTEGRATION RECOMMENDATION

### 12.1 Architectural Decision: `ServiceRequest` Extension vs Dedicated Entity
* **Evaluation**:
  - Creating a separate `QuickFix` entity, `QuickFixInvoice` table, and `QuickFixPayment` table would duplicate 85% of the existing domain model, break relational reporting, and introduce unnecessary complexity.
* **Recommended Decision**: **Extend `ServiceRequest` with `ServiceRequestType` Enum**:
  ```csharp
  public enum ServiceRequestType
  {
      Standard = 1,
      QuickFix = 2
  }
  ```
* **Quick Fix Operational Flow**:
  ```
  TECHNICIAN SELECTS "QUICK FIX"
        │
        ▼
  Select Existing Customer (or Minimal Customer Creation)
        │
        ▼
  Enter Short Problem & Work Performed Description
        │
        ▼
  Add Spare Parts from Catalog (Optional) + Labor Charge
        │
        ▼
  Apply Discount (Optional) + Toggle UAE VAT (5%)
        │
        ▼
  Select Payment Method (Cash / Card / Bank Transfer / Cheque / Credit Sale)
        │
        ▼
  Enter Initial Payment Amount (Full, Partial, or Zero for Credit Sale)
        │
        ▼
  [GENERATE QUICK INVOICE & COMPLETE]
        │
        ├─────────────────────────────────────────────────────────────────┐
        ▼                                                                 ▼
  Creates ServiceRequest (Type: QuickFix, Status: Completed)       Creates Invoice (Status: Issued/Paid)
  Creates InvoiceItems (Parts + Labor)                             Records InvoicePayment (if Amount > 0)
  Creates EquipmentServiceHistory (if EquipmentId selected)        Updates Financial Dashboard (Real-time)
  ```
* **Optional Escalation**: If a Quick Fix becomes complex during inspection, the technician clicks **"Escalate to Standard Service"**, which switches `ServiceRequestType = Standard` and enables the full diagnosis and quotation workflow.

---

## 13. PAYMENT METHOD RECOMMENDATION

### 13.1 Supported Payment Methods
Introduce a strict, shared C# enum and TypeScript type across all payment models:
```csharp
public enum PaymentMethod
{
    Cash = 1,
    Card = 2,
    BankTransfer = 3,
    Cheque = 4,
    CreditSale = 5
}
```
* **UI Representation**: Standard clean `<select>` dropdown.
* **No External Gateways**: Zero integration with Stripe, Razorpay, or external payment SDKs.
* **Server-Side Validation**: Backend validates incoming payment method integers/strings against the enum; arbitrary strings are rejected with HTTP 400 `Payment.InvalidMethod`.

---

## 14. CREDIT SALE BUSINESS RULE & FINANCIAL BEHAVIOR

* **Definition**: "Credit Sale" represents agreed commercial credit terms where the customer will settle the invoice at a later date.
* **Financial Execution Rules**:
  1. Selecting `Credit Sale` on an invoice creates an `Invoice` with `GrandTotal = X`, `AmountPaid = 0.00`, and `BalanceDue = X`.
  2. Selecting `Credit Sale` **DOES NOT create an `InvoicePayment` record** upon invoice creation.
  3. `Invoice.Status` is set to `Issued` (Unpaid Outstanding).
  4. **Financial Dashboard Impact**:
     - `Total Invoiced Revenue` increases by `X`.
     - `Cash Received` increases by `0.00`.
     - `Total Outstanding Due` increases by `X`.
  5. **Subsequent Collections**: When the customer later settles (e.g. AED 3,000 via Bank Transfer), an `InvoicePayment` is recorded:
     - `Cash Received` increases by `3,000.00`.
     - `Total Outstanding Due` decreases to `2,000.00`.
     - `Invoice.Status` transitions to `PartiallyPaid` (or `Paid` when balance reaches 0.00).

---

## 15. REQUIRED DATABASE CHANGES

```sql
-- 1. Link Users to Staff Members for Role Scoping
ALTER TABLE `users` ADD COLUMN `staff_member_id` BIGINT NULL AFTER `role`;
ALTER TABLE `users` ADD CONSTRAINT `fk_users_staff_members` FOREIGN KEY (`staff_member_id`) REFERENCES `staff_members` (`id`) ON DELETE SET NULL;
ALTER TABLE `staff_members` ADD COLUMN `user_id` BIGINT NULL AFTER `remarks`;
ALTER TABLE `staff_members` ADD CONSTRAINT `fk_staff_members_users` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

-- 2. Master Company VAT Settings
ALTER TABLE `companies` ADD COLUMN `default_vat_rate` DECIMAL(5,2) NOT NULL DEFAULT 5.00 AFTER `default_currency`;
ALTER TABLE `companies` ADD COLUMN `is_vat_enabled_default` TINYINT(1) NOT NULL DEFAULT 1 AFTER `default_vat_rate`;

-- 3. Service Request Type (Standard vs QuickFix)
ALTER TABLE `service_requests` ADD COLUMN `service_type` INT NOT NULL DEFAULT 1 AFTER `reference_code`;

-- 4. Quotations Explicit Discount and VAT Fields
ALTER TABLE `quotations` ADD COLUMN `discount_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER `subtotal`;
ALTER TABLE `quotations` ADD COLUMN `taxable_subtotal` DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER `discount_amount`;
ALTER TABLE `quotations` ADD COLUMN `is_vat_applied` TINYINT(1) NOT NULL DEFAULT 0 AFTER `taxable_subtotal`;
ALTER TABLE `quotations` ADD COLUMN `vat_rate` DECIMAL(5,2) NOT NULL DEFAULT 5.00 AFTER `is_vat_applied`;
ALTER TABLE `quotations` ADD COLUMN `vat_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER `vat_rate`;

-- 5. Invoices Direct Service Link, Discount, VAT, Finalization, and Nullable QuotationId
ALTER TABLE `invoices` MODIFY COLUMN `quotation_id` BIGINT NULL;
ALTER TABLE `invoices` ADD COLUMN `service_request_id` BIGINT NULL AFTER `quotation_id`;
ALTER TABLE `invoices` ADD CONSTRAINT `fk_invoices_service_requests` FOREIGN KEY (`service_request_id`) REFERENCES `service_requests` (`id`) ON DELETE RESTRICT;
ALTER TABLE `invoices` ADD COLUMN `invoice_type` INT NOT NULL DEFAULT 1 AFTER `service_request_id`; -- 1: Standard, 2: QuickFix
ALTER TABLE `invoices` ADD COLUMN `discount_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER `subtotal`;
ALTER TABLE `invoices` ADD COLUMN `taxable_subtotal` DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER `discount_amount`;
ALTER TABLE `invoices` ADD COLUMN `is_vat_applied` TINYINT(1) NOT NULL DEFAULT 0 AFTER `taxable_subtotal`;
ALTER TABLE `invoices` ADD COLUMN `vat_rate` DECIMAL(5,2) NOT NULL DEFAULT 5.00 AFTER `is_vat_applied`;
ALTER TABLE `invoices` ADD COLUMN `vat_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER `vat_rate`;
ALTER TABLE `invoices` ADD COLUMN `finalized_at` DATETIME NULL AFTER `issued_at`;

-- 6. Link Invoice Items to Master Spare Parts Catalog
ALTER TABLE `invoice_items` ADD COLUMN `part_id` BIGINT NULL AFTER `invoice_id`;
ALTER TABLE `invoice_items` ADD CONSTRAINT `fk_invoice_items_parts` FOREIGN KEY (`part_id`) REFERENCES `parts` (`id`) ON DELETE SET NULL;
```

---

## 16. REQUIRED EF CORE CHANGES

* Update `UserConfiguration.cs`, `StaffMemberConfiguration.cs`, `CompanyConfiguration.cs`, `ServiceRequestConfiguration.cs`, `QuotationConfiguration.cs`, `InvoiceConfiguration.cs`, `InvoiceItemConfiguration.cs`.
* Update Enums:
  - `InvoiceStatus`: Add `Draft = 0` and `Cancelled = 5`.
  - `ServiceRequestType`: `Standard = 1`, `QuickFix = 2`.
  - `PaymentMethod`: `Cash = 1`, `Card = 2`, `BankTransfer = 3`, `Cheque = 4`, `CreditSale = 5`.

---

## 17. REQUIRED API CHANGES

### 17.1 New & Updated Endpoints
* **Authentication & Role Policies (`Program.cs`)**:
  - `Policy("RequireAdmin")`: `Role == "Admin"`
  - `Policy("RequireTechnicianOrAdmin")`: `Role == "Admin" || Role == "Technician"`
* **Technician API Controller (`TechnicianController.cs`)**:
  - `GET /api/technician/dashboard`: Operational KPIs for assigned technician.
  - `GET /api/technician/jobs`: Returns service requests where `AssignedStaffMember.UserId == currentUserId`.
  - `POST /api/technician/quick-fix`: One-shot execution endpoint that creates QuickFix ServiceRequest, Invoice, optional Part deductions, optional Payment, and completes the job.
  - `POST /api/technician/invoices/from-quotation`: Creates Draft invoice from approved quotation.
  - `PUT /api/technician/invoices/{id}`: Edits line items, catalog spare parts, discount, and VAT on Draft invoices.
  - `POST /api/technician/invoices/{id}/finalize`: Finalizes Draft invoice and locks content.
  - `POST /api/technician/invoices/{id}/payments`: Records payment with validated `PaymentMethod`.
* **Invoice API Controller (`InvoicesController.cs`)**:
  - Update `RecordPaymentDto` to include `PaymentMethod` (enum) and optional `PaymentReference`.

---

## 18. REQUIRED FRONTEND CHANGES

1. **Routing & Layout Shell (`router.tsx`)**:
   - Create `TechnicianLayout.tsx` and `TechnicianSidebar.tsx`:
     1. `My Assigned Jobs` (`/tech/jobs`)
     2. `Quick Fix Service` (`/tech/quick-fix`)
     3. `Quotations` (`/tech/quotations`)
     4. `Invoices & Billing` (`/tech/invoices`)
     5. `Spare Parts Catalog (Lookup)` (`/tech/parts`)
   - `ProtectedRoute.tsx`: Segregates `/admin/*` (`allowedRoles={['Admin']}`) and `/tech/*` (`allowedRoles={['Technician', 'Admin']}`).
   - Login Redirection: Admin ➔ `/admin/dashboard`; Technician ➔ `/tech/jobs`.
2. **Technician Quick Fix Screen (`frontend/src/pages/technician/TechnicianQuickFix.tsx`)**:
   - Ultra-fast, single-page field form: Customer selector, Machinery selector (optional), Problem & Scope summary, Catalog Spare Parts row adder, Labor Charge input, Discount input, VAT toggle, Payment Method dropdown (`Cash`, `Card`, `Bank Transfer`, `Cheque`, `Credit Sale`), and "Complete & Issue Quick Invoice" button.
3. **Quotation & Invoice Detail Upgrades**:
   - Reactive calculation boxes showing Subtotal, Discount, Taxable Subtotal, VAT (5%), Grand Total, Settlement Progress, and Balance Due.
4. **Admin Dashboard Financial Revenue Classification**:
   - KPI cards for: Total Standard Service Revenue, Total Quick Fix Revenue, Total Spare Parts Revenue, Actual Cash Received, and Total Accounts Receivable (Outstanding).

---

## 19. PERMISSION MATRIX

| Operation | Public Guest | Technician | Administrator |
| :--- | :---: | :---: | :---: |
| **Public Website & Spare Parts Catalog** | ✅ Allowed | ✅ Allowed | ✅ Allowed |
| **Public Service Request & Order Intake** | ✅ Allowed | ✅ Allowed | ✅ Allowed |
| **Executive Financial Dashboard** | ❌ Forbidden | ❌ Forbidden (403)| ✅ Allowed |
| **View Assigned Service Requests** | ❌ Forbidden | ✅ Allowed (Scoped)| ✅ Allowed (All) |
| **Execute Quick Fix Service** | ❌ Forbidden | ✅ Allowed | ✅ Allowed |
| **Create Commercial Quotation** | ❌ Forbidden | ✅ Allowed (Assigned)| ✅ Allowed |
| **Approve / Reject Quotation** | ❌ Forbidden | ❌ Forbidden (403)| ✅ Allowed |
| **Create Draft Invoice from Quotation** | ❌ Forbidden | ✅ Allowed (Assigned)| ✅ Allowed |
| **Edit Draft Invoice Items / Discount / VAT** | ❌ Forbidden | ✅ Allowed (Draft Only)| ✅ Allowed (Draft Only) |
| **Modify Finalized / Issued Invoices** | ❌ Forbidden | ❌ Forbidden (Locked)| ❌ Forbidden (Locked)|
| **Record Invoice Payment (All Methods)** | ❌ Forbidden | ✅ Allowed (Finalized)| ✅ Allowed |
| **Modify / Delete Historical Payments** | ❌ Forbidden | ❌ Forbidden (403)| ✅ Allowed |
| **Master Spare Parts Stock Level Edits** | ❌ Forbidden | ❌ Forbidden (403)| ✅ Allowed |
| **Staff & User Account Management** | ❌ Forbidden | ❌ Forbidden (403)| ✅ Allowed |
| **Company Profile & Bank Settings** | ❌ Forbidden | ❌ Forbidden (403)| ✅ Allowed |
| **Audit Logs Administration** | ❌ Forbidden | ❌ Forbidden (403)| ✅ Allowed |

---

## 20. SECURITY RISKS & MITIGATION MATRIX

| Security Threat | Severity | Mitigation Strategy |
| :--- | :--- | :--- |
| **IDOR / BOLA on Service Requests & Invoices** | High | Service layer enforces tenancy: `sr.AssignedStaffMember.UserId == currentUserId`. |
| **Technician Privilege Escalation to Admin** | Critical | Server-side policy `[Authorize(Policy = "RequireAdmin")]` on all management endpoints. Client `role` payload ignored. |
| **Tampering with Finalized Invoices** | Critical | Server-side guard: `InvoiceService` rejects updates if `Status != InvoiceStatus.Draft`. |
| **Client-Side Calculation Manipulation** | High | Backend calculates all subtotals, discounts, VAT amounts, and grand totals authoritatively. |
| **Payment Overpayment / Tampering** | High | Backend validates `0 < Amount <= BalanceDue`. Prevents marking invoice "Paid" without actual payment record. |
| **Brute-Force Authentication Attacks** | Medium | ASP.NET Core `RateLimiter` middleware configured (5 attempts/min on auth endpoints). |

---

## 21. FINANCIAL RISKS & MITIGATION MATRIX

| Financial Risk | Severity | Mitigation Strategy |
| :--- | :--- | :--- |
| **Quotation Totals Polluting Revenue Dashboard** | High | Enforce strict query rule: Dashboard revenue sums finalized `Invoices` only. Quotations have zero revenue impact. |
| **Credit Sales Recorded as Collected Cash** | Critical | Credit Sales generate an invoice with `AmountPaid = 0` and zero payment records. Cash Received only increases when actual Cash/Transfer payment is recorded. |
| **Rounding Discrepancies Across Web & PDF** | Medium | Standardize C# `Math.Round(amount, 2, MidpointRounding.AwayFromZero)` for all tax and discount arithmetic. |
| **Cancelled Invoice Balances Appearing in AR**| Medium | Update `DashboardService` queries to filter out `Status == InvoiceStatus.Cancelled`. |

---

## 22. DATA MIGRATION RISKS & MITIGATION

* **Risk**: Adding columns `discount_amount`, `taxable_subtotal`, `is_vat_applied`, `vat_rate`, `vat_amount`, and making `quotation_id` nullable.
* **Mitigation**:
  - Migration script provides default values (`discount_amount = 0.00`, `taxable_subtotal = subtotal`, `is_vat_applied = 0`, `vat_rate = 5.00`, `vat_amount = 0.00`).
  - Existing `InvoicePayment.PaymentMethod` string values mapped cleanly to enum equivalents (`"Cash" -> 1`, `"Bank Transfer" -> 3`, etc.).
  - 100% backward compatible with zero historical data loss.

---

## 23. REGRESSION PROTECTION & ZERO-BREAK GUARANTEES

The following verified subsystems must remain completely intact:
1. **Public Website**: Customer catalog (`/parts`), company pages, and public service request form.
2. **Admin ERP Modules**: Roster, companies, equipment, catalog, and audit logs.
3. **Notification Engine**: SignalR `NotificationHub`, admin header bell, and Web Push notifications.
4. **QuestPDF Engine**: QuestPDF generation for quotations and invoices with enhanced totals rendering.

---

## 24. MASTER VERIFICATION TEST MATRIX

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

## 25. RECOMMENDED IMPLEMENTATION SEQUENCE

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                       RECOMMENDED IMPLEMENTATION SEQUENCE                       │
└─────────────────────────────────────────────────────────────────────────────────┘

  PHASE 1: AUTHENTICATION, RBAC & IDENTITY FOUNDATION
  ├── Add staff_member_id FK to User and user_id FK to StaffMember
  ├── Configure ASP.NET Core authorization policies (RequireAdmin, RequireTechnicianOrAdmin)
  └── Update JWT token claims and frontend auth store with role support

  PHASE 2: DATABASE SCHEMA & EF CORE MIGRATION
  ├── Add discount, VAT, and finalization columns to quotations and invoices
  ├── Add service_type to service_requests and make quotation_id nullable on invoices
  ├── Add part_id FK to invoice_items
  └── Generate and verify clean atomic EF Core migration

  PHASE 3: BACKEND COMMERCIAL ENGINE & QUICK FIX ENDPOINTS
  ├── Implement authoritative discount and VAT arithmetic service
  ├── Update InvoiceService with draft editing, catalog part insertion, and locking
  ├── Implement TechnicianController (dashboard, scoped jobs, quick-fix one-shot)
  └── Implement PaymentMethod enum validation and Credit Sale accounting rules

  PHASE 4: FINANCIAL DASHBOARD SERVICE RECONCILIATION
  ├── Correct payment date filtering and exclude cancelled invoices in DashboardService
  └── Segregate revenue metrics: Standard Service vs Quick Fix vs Spare Parts

  PHASE 5: QUESTPDF DOCUMENT GENERATOR UPGRADES
  ├── Update QuotationPdfDocument and InvoicePdfDocument with discount and VAT lines
  └── Add payment method classification and dynamic settlement balance rendering

  PHASE 6: FRONTEND TECHNICIAN PORTAL & QUICK FIX SCREEN
  ├── Build TechnicianLayout, TechnicianSidebar, and route guards
  ├── Implement TechnicianQuickFix.tsx with fast single-page field UX
  └── Implement TechnicianJobs.tsx, TechnicianQuotationBuilder, and TechnicianInvoiceEditor

  PHASE 7: FRONTEND ADMIN ERP UPGRADES
  ├── Upgrade Admin quotation and invoice detail views with discount & VAT components
  └── Update AdminDashboard.tsx with classified revenue cards and credit sale tracking

  PHASE 8: SEED DATA & MULTI-ROLE BROWSER VERIFICATION
  ├── Seed deterministic Admin, Technician, Service Request, and Invoice test data
  └── Execute all 12 test matrix scenarios in real browser session
```

---

## 26. EXPLICIT LIST OF FILES LIKELY TO CHANGE

### Backend Files:
- `backend/src/Magnavolt.Core/Entities/User.cs`
- `backend/src/Magnavolt.Core/Entities/StaffMember.cs`
- `backend/src/Magnavolt.Core/Entities/Company.cs`
- `backend/src/Magnavolt.Core/Entities/ServiceRequest.cs`
- `backend/src/Magnavolt.Core/Entities/Quotation.cs`
- `backend/src/Magnavolt.Core/Entities/Invoice.cs`
- `backend/src/Magnavolt.Core/Entities/InvoiceItem.cs`
- `backend/src/Magnavolt.Core/Entities/InvoicePayment.cs`
- `backend/src/Magnavolt.Core/Enums/InvoiceStatus.cs`
- `backend/src/Magnavolt.Core/Enums/ServiceRequestType.cs` (New)
- `backend/src/Magnavolt.Core/Enums/PaymentMethod.cs` (New)
- `backend/src/Magnavolt.Infrastructure/Data/Configurations/*`
- `backend/src/Magnavolt.Infrastructure/Data/ModelBuilderExtensions.cs`
- `backend/src/Magnavolt.Infrastructure/Services/QuotationService.cs`
- `backend/src/Magnavolt.Infrastructure/Services/InvoiceService.cs`
- `backend/src/Magnavolt.Infrastructure/Services/DashboardService.cs`
- `backend/src/Magnavolt.Infrastructure/Pdf/*`
- `backend/src/Magnavolt.Api/Controllers/TechnicianController.cs` (New)
- `backend/src/Magnavolt.Api/Controllers/InvoicesController.cs`
- `backend/src/Magnavolt.Api/Controllers/QuotationsController.cs`
- `backend/src/Magnavolt.Api/Controllers/DashboardController.cs`
- `backend/src/Magnavolt.Api/Program.cs`

### Frontend Files:
- `frontend/src/app/router.tsx`
- `frontend/src/components/common/ProtectedRoute.tsx`
- `frontend/src/store/useAuthStore.ts`
- `frontend/src/types/auth.types.ts`, `quotation.types.ts`, `invoice.types.ts`, `dashboard.types.ts`
- `frontend/src/layouts/TechnicianLayout.tsx` (New)
- `frontend/src/components/layout/TechnicianSidebar.tsx` (New)
- `frontend/src/pages/technician/TechnicianJobs.tsx` (New)
- `frontend/src/pages/technician/TechnicianQuickFix.tsx` (New)
- `frontend/src/pages/technician/TechnicianQuotationBuilder.tsx` (New)
- `frontend/src/pages/technician/TechnicianInvoiceEditor.tsx` (New)
- `frontend/src/pages/admin/AdminDashboard.tsx`
- `frontend/src/pages/admin/QuotationDetail.tsx`, `QuotationsList.tsx`
- `frontend/src/pages/admin/InvoiceDetail.tsx`, `InvoicesList.tsx`

---

## 27. EXPLICIT LIST OF FILES THAT SHOULD NOT BE TOUCHED

1. **Public Corporate Pages & Services**:
   - `frontend/src/pages/public/*` (`PublicHome.tsx`, `PublicAbout.tsx`, `PublicServices.tsx`, `PublicPartsCatalog.tsx`, `PublicRefurbishedMachines.tsx`, `PublicRequestService.tsx`, `PublicContact.tsx`).
   - `backend/src/Magnavolt.Api/Controllers/Public/*` and `PublicWebsiteService.cs`.
2. **Public Spare Parts Order Processing**:
   - `POST /api/public/parts-orders` intake logic.
3. **Core Visual Branding & Tokens**:
   - `MagnavoltLogo.tsx`, color tokens (`magnavolt-navy`, `magnavolt-accent`), typography tokens.
4. **Directory Foundation Entities**:
   - Fundamental relational schemas of `Customer`, `Company`, `Equipment`, `SparePartsOrder`, and `PushSubscriptionEntity`.

---

## 28. ROLLBACK STRATEGY

* **Database Rollback**:
  - The migration is 100% additive. In the event of a rollback, `dotnet ef database update <PreviousMigration>` safely drops only the new columns without affecting existing relational records.
* **Code Rollback**:
  - All new technician routes are namespaced under `/tech/*` and `/api/technician/*`, ensuring zero interference with existing `/admin/*` operations. Reverting to the previous Git commit restores baseline operations immediately.

---

## 29. FINAL IMPLEMENTATION SCOPE ASSESSMENT

* **Overall Scope**: **MEDIUM-LARGE**
  - **Database Layer**: Medium (Additive columns, nullable FK adjustment, clean migration).
  - **Backend API & Domain**: Medium (Role policies, discount/VAT formulas, draft invoice lifecycle, Quick Fix endpoint, QuestPDF updates).
  - **Frontend SPA**: Medium-Large (New Technician operational portal, Quick Fix form, reactive VAT/discount components, route guard segmentation).

---
*End of Master ERP Architecture, Security & Workflow Preflight Audit.*
