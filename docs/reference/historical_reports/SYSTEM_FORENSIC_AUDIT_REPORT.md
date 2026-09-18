# MAGNAVOLT PLATFORM — COMPLETE SYSTEM FORENSIC AUDIT REPORT
**Document Reference:** `SYS-AUD-2026-001`  
**Audit Type:** Read-Only Forensic System & Architecture Audit  
**Audit Date:** August 25, 2026  
**Auditor:** Antigravity Forensic Engineering  
**Scope:** Full Stack (ASP.NET Core 9 Backend, EF Core / MySQL Database, React 19 / TypeScript Frontend, QuestPDF Document Engine, Public Website)

---

## 1. EXECUTIVE SUMMARY

### 1.1 Scope & Methodology
A comprehensive, strictly **read-only forensic audit** was conducted across the entire codebase of the MAGNAVOLT LLC-SPC UAE commercial machinery service and ERP platform. The audit verified:
1. **Actual Frontend Implementation:** Route configurations, state stores, mutation hooks, form handlers, modals, and interactive event triggers across Admin, Technician, and Public portals.
2. **Actual Backend Implementation:** ASP.NET Core controllers, application service layers, Entity Framework Core query configurations, transactional boundaries, and authentication/authorization policies.
3. **Database Schema & Relational Integrity:** Migration scripts, indexes, foreign keys, unique constraints, and stock movement ledger invariants.
4. **Commercial Workflow & State Machines:** Ticket intake, assignment, diagnostics, quotation generation, revision hierarchy, final invoicing, payment settlement, and inventory allocation.
5. **Document Rendering & Parity:** QuestPDF server-authoritative binary generation vs. React clientside letterhead preview components.
6. **Documentation & Specification Concordance:** Actual code behavior compared against `PROJECT_CONTEXT.md`, `PROJECT_STATUS.md`, `DOCUMENTATION_FORENSIC_AUDIT.md`, and Figma/PDF design specifications.

---

### 1.2 Issue Severity Breakdown

| Severity Level | Count | Definition |
| :--- | :---: | :--- |
| **P0 — Critical** | **2** | Security vulnerability, broken authentication/authorization (RBAC/IDOR), or complete blocking of primary operational workflows. |
| **P1 — High** | **6** | Core workflow violation, data loss risk, disconnected API integrations, or faked/simulated database records. |
| **P2 — Medium** | **4** | Functional discrepancy, document rendering parity gap, missing edge-case validation, or duplicate UI representations. |
| **P3 — Low** | **3** | Minor visual inconsistency, date formatting variations, or non-blocking usability defect. |
| **P4 — Cosmetic** | **2** | Micro-copy mismatch, redundant status badge styling, or minor padding misalignment. |
| **Total Issues Identified** | **17** | **Full inventory detailed in Section 4** |

---

### 1.3 High-Level System Health Evaluation

```
+-------------------------------------------------------------------------+
|                      MAGNAVOLT SYSTEM HEALTH MATRIX                     |
+------------------------------------+------------------------------------+
| DOMAIN                             | STATUS & EVALUATION                |
+------------------------------------+------------------------------------+
| Commercial State Machine & Ledger  | 🟢 SOLID (Strict Invoicing Guards)  |
| Stock Deduction & Movement Ledger  | 🟢 SOLID (Atomic SQL Decrements)   |
| Quotation Revision Lineage         | 🟢 SOLID (Parent-Child Hierarchy)  |
| Admin Override Architecture        | 🟢 ROBUST (Audited Interventions)  |
| PDF Engine (QuestPDF)              | 🟢 ROBUST (Professional Layouts)   |
| RBAC Policy Enforcement            | 🟡 DEFECT (QuickFix Admin Lockout) |
| Multi-Tenant IDOR Guard in PDF     | 🟡 DEFECT (Nullable StaffId Bypass)|
| Secondary Admin Modules (Fleet/Co) | 🔴 BROKEN (Faked in Frontend JS)   |
| Public Contact Submission          | 🔴 DEAD UI (No API Submission)     |
| Automated Test Coverage            | 🔴 ZERO (No Test Projects Exist)   |
+------------------------------------+------------------------------------+
```

---

## 2. CONFIRMED WORKFLOW MAP

The forensic audit confirms that the codebase implements **three distinct operational lifecycles**:

### 2.1 Standard Commercial Service Lifecycle
```mermaid
flowchart TD
    A["1. Service Request Intake\n(Public Web / Phone / Tech Intake)"] --> B["2. Admin Review & Assignment\n(Status: InspectionRequired)"]
    B --> C["3. Technician Field Inspection\n(Record Diagnostic Findings & Scope)"]
    C --> D["4. Service Quotation Created\n(Status: Quoted / QT-YYYY-XXXX)"]
    D --> E{"Customer Review"}
    E -- "Changes Requested" --> F["Revise Quotation\n(QT-YYYY-XXXX-R1 / Parent Link)"]
    F --> E
    E -- "Approved" --> G["Customer Approval\n(Status: InProgress)"]
    G --> H["5. Execution & Parts Used\n(JobSparePartsSection / Stock Allocated)"]
    H --> I["6. Authoritative Final Invoice\n(CompleteAndInvoiceAsync / INV-YYYY-XXXX)"]
    I --> J["7. Payment Settlement\n(InvoicePayment / Status: Paid)"]
    J --> K["8. Ticket Completed\n(Status: Completed / ClosedAt)"]
```

### 2.2 Emergency Quick Fix Workflow (Direct Repair & Settle)
```mermaid
flowchart TD
    Q1["1. Technician Logs Quick Fix\n(/tech/quick-fix)"] --> Q2["2. Direct Scope & Parts Input\n(Labor Charge + Spare Parts)"]
    Q2 --> Q3["3. Server-Authoritative Execution\n(QuickFixService.CreateQuickFixAsync)"]
    Q3 --> Q4["4. Atomic Actions within Single DB Transaction:\n- ServiceRequest (Status: Completed, Type: QuickFix)\n- Invoice (Status: Issued/Paid, Type: QuickFix, QuotationId: null)\n- Atomic Stock Decrement & StockMovement Logs\n- Optional Immediate InvoicePayment"]
    Q4 --> Q5["5. Settled Quick Fix Work Order\n(Direct WhatsApp / PDF Invoice Download)"]
```

### 2.3 Standalone Commercial Proposal Workflow (`CQ-YYYY-XXXX`)
```mermaid
flowchart TD
    C1["1. Admin Commercial Proposal Builder\n(/admin/quotations/new-custom)"] --> C2["2. Independent Proposal Header & Scope\n(ProjectName, AttentionTo, Custom Client)"]
    C2 --> C3["3. Custom Commercial Line Items\n(Units, Brands, Models, Quantities, Rates)"]
    C3 --> C4["4. Commercial Terms Configuration\n(Delivery Terms, Installation, Exclusions, Warranty)"]
    C4 --> C5["5. Generated Commercial Proposal (CQ-YYYY-XXXX)\n(QuotationType: Commercial, ServiceRequestId: null)"]
    C5 --> C6["6. Direct QuestPDF Commercial Letterhead\n(/api/quotations/{id}/pdf)"]
```

---

## 3. WORKFLOW GAP ANALYSIS & CONTRADICTION MATRIX

| Requirement / Domain | Documented Expectation | Actual Code Behavior | Code Conflict & Severity |
| :--- | :--- | :--- | :--- |
| **QuickFix Execution by Admin** | Admin and Technician have operational parity across all field and workshop actions. | `QuickFixController.cs` has `[Authorize(Policy = "RequireTechnician")]`. | **Conflict (P0):** Admins are blocked (`403 Forbidden`) from logging emergency Quick Fix repairs. |
| **Customer Directory** | Dedicated Admin module for viewing and searching the registered customer directory. | `CustomersList.tsx` queries `serviceRequestService.getAll()` and extracts distinct customers in frontend JS. | **Conflict (P1):** Customers with zero service tickets or created via `QuickCreate` are invisible in the ledger despite existing in the database. |
| **Equipment Fleet Management** | Admin Equipment Directory lists registered machinery fleet with service histories. | `EquipmentList.tsx` synthesizes fake equipment records (hardcoding "Electrolux", "EQ-0001") from service request problem descriptions. No backend `EquipmentController` exists. | **Conflict (P1):** Database entities `Equipment` and `EquipmentServiceHistory` are orphaned; UI presents fabricated data. |
| **Commercial Company Accounts** | Admin module for managing commercial corporate accounts and multi-branch locations. | `CompaniesList.tsx` scrapes `serviceRequestService.getAll()` in memory. No backend `CompaniesController` exists for client accounts. | **Conflict (P1):** Corporate company directory is simulated in frontend memory rather than database-backed. |
| **Public Website Contact Form** | Public inquiries submitted on `/contact` are logged as service leads/tickets. | `PublicContact.tsx` lines 14–18 only sets `submitted = true` in local state. No API call is made. | **Conflict (P1):** Critical customer lead loss; form is completely disconnected. |
| **Quotation TRN snapshots** | Document header renders dynamic TRN number configured in Company Settings. | `QuotationService.cs` line 1437 hardcodes `compTrn = string.Empty;`. | **Conflict (P1):** Quotation DTOs return empty TRN even when configured in company profile. |
| **Technician PDF Download Security** | Technicians may only download PDFs for jobs assigned to their staff profile. | `PdfService.cs` skips tenancy check if `StaffMemberId` claim is missing, allowing IDOR. | **Conflict (P0):** Security vulnerability in document download authorization. |

---

## 4. FULL ISSUE REGISTER

### Issue P0-01: Admin Access Lockout on Quick Fix Controller
* **Severity:** P0 (Critical)
* **Category:** Security & Role Authorization (RBAC)
* **Role Affected:** Admin
* **Page / Component:** `backend/src/Magnavolt.Api/Controllers/QuickFixController.cs` (Line 11)
* **Root Cause:** Controller is annotated with `[Authorize(Policy = "RequireTechnician")]` instead of `[Authorize(Policy = "RequireTechnicianOrAdmin")]`.
* **Code Evidence:**
  ```csharp
  // Magnavolt.Api/Controllers/QuickFixController.cs:11
  [Authorize(Policy = "RequireTechnician")]
  public class QuickFixController : ControllerBase
  ```
* **Expected Behavior:** Admins must have authoritative permissions to create and process Quick Fix emergency repair invoices.
* **Actual Behavior:** Admin users receive HTTP `403 Forbidden` when attempting to submit Quick Fix orders.
* **Reproduction Path:** Log in as `admin` -> Post payload to `/api/quick-fix` -> HTTP 403 Forbidden.
* **Files Involved:**
  - `backend/src/Magnavolt.Api/Controllers/QuickFixController.cs`
* **Recommended Fix:** Change policy to `[Authorize(Policy = "RequireTechnicianOrAdmin")]`.
* **Regression Test Required:** Verify both Admin and Technician roles can submit `/api/quick-fix` requests successfully.

---

### Issue P0-02: Nullable StaffMemberId IDOR Bypass in PDF Service
* **Severity:** P0 (Critical)
* **Category:** Security & Multi-Tenant IDOR Vulnerability
* **Role Affected:** Technician / Cross-Account Isolation
* **Page / Component:** `backend/src/Magnavolt.Infrastructure/Pdf/PdfService.cs` (Lines 51–63, 114–121)
* **Root Cause:** The authorization check `if (_currentUserService.IsTechnician && _currentUserService.StaffMemberId.HasValue)` skips the tenancy validation entirely if `StaffMemberId` is null (e.g. if JWT token only contains `sub`/`UserId` without `staffId` claim). Furthermore, it fails to evaluate `StaffMember.UserId` or `PreparedByStaffId`.
* **Code Evidence:**
  ```csharp
  // PdfService.cs:51-63
  if (_currentUserService.IsTechnician && _currentUserService.StaffMemberId.HasValue)
  {
      if (quotation.QuotationType == QuotationType.Commercial)
      {
          return Result.Failure<byte[]>(new Error("Access.Forbidden", "Technicians are not authorized to download PDF for commercial quotations."));
      }

      var assignedStaffId = quotation.ServiceRequest?.AssignedStaffMemberId;
      if (assignedStaffId != _currentUserService.StaffMemberId.Value)
      {
          return Result.Failure<byte[]>(new Error("Access.Forbidden", "You are not authorized to download PDF for this quotation."));
      }
  }
  ```
* **Expected Behavior:** Robust technician IDOR guard resolving `StaffMemberId` from both claims and database fallback (`s.UserId == currentUserId`), blocking unauthorized downloads and permitting downloads for the assigned or preparing technician.
* **Actual Behavior:** An unassigned technician with a JWT token lacking `staffId` claim can download any customer quotation or invoice PDF.
* **Reproduction Path:** Generate technician token without `staffId` claim -> Request `/api/quotations/{otherTechQuotationId}/pdf` -> Returns 200 OK with PDF bytes.
* **Files Involved:**
  - `backend/src/Magnavolt.Infrastructure/Pdf/PdfService.cs`
  - `backend/src/Magnavolt.Infrastructure/Authentication/JwtTokenGenerator.cs`
* **Recommended Fix:** Resolve `staffId` authoritative database record via `_currentUserService.UserId` and validate against `assignedStaffId`, `quotation.PreparedByStaffId`, and `serviceRequest.AssignedStaffMember.UserId`.
* **Regression Test Required:** Technician A attempts to download Technician B's invoice PDF -> Returns 403 Forbidden; Technician A downloads own assigned ticket PDF -> Returns 200 OK.

---

### Issue P1-01: Hardcoded Empty TRN and Fallback Company Strings in Quotation Mapping
* **Severity:** P1 (High)
* **Category:** Data Integrity & Regulatory Compliance (UAE Tax/VAT)
* **Role Affected:** Admin, Technician, Customer
* **Page / Component:** `backend/src/Magnavolt.Infrastructure/Services/QuotationService.cs` (Lines 1437–1441)
* **Root Cause:** `compTrn` is hardcoded to `string.Empty` and primary company details fallback to hardcoded string literals rather than reading from `Company` entity.
* **Code Evidence:**
  ```csharp
  // QuotationService.cs:1437-1441
  compTrn = string.Empty; // Hardcoded blank TRN
  compAddress = "Musaffah 32, Abu Dhabi, United Arab Emirates";
  compTradeLicense = "CN-6650361";
  ```
* **Expected Behavior:** Quotation DTO should populate `companyTrn`, `companyAddress`, and `tradeLicenseNumber` dynamically from the active `Company` entity (ID 1).
* **Actual Behavior:** Quotations generated and returned via API omit TRN and ignore database updates to company address.
* **Reproduction Path:** Update TRN in `/admin/settings` -> Fetch `GET /api/quotations/{id}` -> `companyTrn` is empty.
* **Files Involved:**
  - `backend/src/Magnavolt.Infrastructure/Services/QuotationService.cs`
* **Recommended Fix:** Bind `compTrn = primaryCompany?.TrnNumber ?? string.Empty;` and map all fields from the database.
* **Regression Test Required:** Update Company TRN -> View quotation detail -> Verify TRN displays correctly.

---

### Issue P1-02: Disconnected Public Website Contact Form (Dead UI)
* **Severity:** P1 (High)
* **Category:** Dead UI & Business Ingestion Disconnection
* **Role Affected:** Public Visitor / Customer Lead Ingestion
* **Page / Component:** `frontend/src/pages/public/PublicContact.tsx` (Lines 14–18)
* **Root Cause:** Form submit handler updates local state without dispatching an API call to `publicService.submitInquiry` or `/api/public/inquiries`.
* **Code Evidence:**
  ```typescript
  // PublicContact.tsx:14-18
  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !projectDetails.trim()) return;
    setSubmitted(true); // NO API CALL MADE!
  };
  ```
* **Expected Behavior:** Submitting contact form should dispatch `publicService.submitInquiry`, create a `ServiceRequest` (or `Lead`), and return a reference code.
* **Actual Behavior:** Form displays visual success message, but data is discarded into void; zero backend records created.
* **Reproduction Path:** Navigate to `/contact` -> Fill out inquiry form -> Click Submit -> Success banner appears, but no database record is created.
* **Files Involved:**
  - `frontend/src/pages/public/PublicContact.tsx`
  - `frontend/src/services/publicService.ts`
* **Recommended Fix:** Wire `handleInquirySubmit` to call `publicService.submitInquiry` with proper payload handling.
* **Regression Test Required:** Submit inquiry on `/contact` -> Verify new ticket appears in `/admin/servicerequests`.

---

### Issue P1-03: Customers Directory Bypasses Backend Customer Controller
* **Severity:** P1 (High)
* **Category:** Broken Data Architecture
* **Role Affected:** Admin
* **Page / Component:** `frontend/src/pages/admin/CustomersList.tsx` (Lines 32–68)
* **Root Cause:** `CustomersList.tsx` invokes `serviceRequestService.getAll()` and performs client-side distinct filtering instead of consuming `customerService.getAll()` / `GET /api/customers`.
* **Code Evidence:**
  ```typescript
  // CustomersList.tsx:32-45
  const { data: serviceRequests } = useQuery({
    queryKey: ['servicerequests'],
    queryFn: serviceRequestService.getAll,
  });
  // Extracts unique customers from service requests ledger in memory
  ```
* **Expected Behavior:** The customer ledger should query `GET /api/customers` to display all registered customer records, including accounts with zero service requests.
* **Actual Behavior:** Customers created via `QuickCreate` without an attached service request are invisible.
* **Reproduction Path:** Create customer via ClientQuickCreateModal -> Go to `/admin/customers` -> Customer is missing from list.
* **Files Involved:**
  - `frontend/src/pages/admin/CustomersList.tsx`
  - `frontend/src/services/customerService.ts`
* **Recommended Fix:** Refactor `CustomersList.tsx` to query `customerService.searchClients()`.
* **Regression Test Required:** Create customer -> Verify presence in `/admin/customers`.

---

### Issue P1-04: Simulated Equipment & Company Account Modules in Frontend JS
* **Severity:** P1 (High)
* **Category:** Fake UI / Missing Backend CRUD Endpoints
* **Role Affected:** Admin
* **Page / Component:**
  - `frontend/src/pages/admin/EquipmentList.tsx` (Lines 38–59)
  - `frontend/src/pages/admin/CompaniesList.tsx` (Lines 37–66)
* **Root Cause:** Backend lacks `EquipmentController` and client-facing `CompaniesController`. The frontend synthesizes fake attributes (e.g. `brand = 'Electrolux Professional'`, `serialNumber = 'EQ-0001'`) from service ticket problem descriptions.
* **Code Evidence:**
  ```typescript
  // EquipmentList.tsx:43-56
  let brand = 'Electrolux Professional';
  if (equipName.toLowerCase().includes('girbau')) brand = 'Girbau';
  equipmentMap.set(sr.equipmentId, {
    id: sr.equipmentId,
    equipmentName: equipName,
    brand: brand,
    serialNumber: `EQ-${String(sr.equipmentId).padStart(4, '0')}`,
    ...
  });
  ```
* **Expected Behavior:** Equipment and Company lists should query dedicated backend controllers backed by `Equipment` and `Company` database tables.
* **Actual Behavior:** Data is dynamically synthesized and fabricated in client browser memory.
* **Reproduction Path:** Open `/admin/equipment` or `/admin/companies` -> Notice hardcoded fallback attributes and lack of CRUD API calls.
* **Files Involved:**
  - `frontend/src/pages/admin/EquipmentList.tsx`
  - `frontend/src/pages/admin/CompaniesList.tsx`
  - `backend/src/Magnavolt.Api/Controllers/` (Missing controllers)
* **Recommended Fix:** Implement backend `EquipmentController` and `CompaniesController` with standard CRUD and connect frontend tables.
* **Regression Test Required:** Add equipment record in backend -> Verify rendering on `/admin/equipment`.

---

### Issue P1-05: Hardcoded Reference ID Interpolation in Audit Logs List
* **Severity:** P1 (High)
* **Category:** Data Representation Defect
* **Role Affected:** Admin
* **Page / Component:** `frontend/src/pages/admin/AuditLogsList.tsx` (Lines 51–59)
* **Root Cause:** Frontend formats reference codes via naive string concatenation (`SR-2026-000${entityId}`) assuming single-digit IDs and fixed year 2026.
* **Code Evidence:**
  ```typescript
  // AuditLogsList.tsx:51-59
  const formatReferenceId = (entityName?: string, entityId?: number | string) => {
    if (!entityId) return 'N/A';
    const mod = (entityName || '').toLowerCase();
    if (mod.includes('servicerequest')) return `SR-2026-000${entityId}`;
    if (mod.includes('quotation')) return `QT-2026-000${entityId}`;
    if (mod.includes('invoice')) return `INV-2026-000${entityId}`;
    return `#${entityId}`;
  };
  ```
* **Expected Behavior:** Audit log entries should display actual persisted `ReferenceCode` or pad entity ID properly with dynamic year.
* **Actual Behavior:** Entity ID `12` displays as `SR-2026-00012` (5 digits), conflicting with official numbering `SR-2026-0012`.
* **Reproduction Path:** View audit logs for ticket with ID >= 10 -> Reference code is malformed.
* **Files Involved:**
  - `frontend/src/pages/admin/AuditLogsList.tsx`
* **Recommended Fix:** Pass actual reference codes from backend `AuditLogDto` or use standard zero-padding helper `D4`.
* **Regression Test Required:** Check audit log reference column across entities with IDs 1, 10, 100.

---

### Issue P1-06: Direct Status Completion Rejection without Invoicing Context
* **Severity:** P1 (High)
* **Category:** State Machine / API Contract Violation
* **Role Affected:** Admin & Technician
* **Page / Component:** `backend/src/Magnavolt.Infrastructure/Services/ServiceRequestService.cs` (Line 1241)
* **Root Cause:** `UpdateStatusAsync` rejects transition to `Completed` with `ServiceRequest.InvoiceRequired` because the system enforces completion through `CompleteAndInvoiceAsync`. However, generic status update controls do not guide the user to the invoice modal.
* **Code Evidence:**
  ```csharp
  // ServiceRequestService.cs:1241
  if (newStatus == ServiceRequestStatus.Completed && serviceRequest.ServiceType != ServiceRequestType.QuickFix)
  {
      return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.InvoiceRequired", 
          "Standard Service Requests cannot be marked Completed directly. Use the CompleteAndInvoice workflow to generate the final tax invoice and close the job."));
  }
  ```
* **Expected Behavior:** UI dropdowns should disable the direct "Completed" option or route directly to the `CompleteAndInvoiceModal`.
* **Actual Behavior:** Selecting "Completed" in a raw status picker produces an unhandled API error.
* **Reproduction Path:** Attempt status change to `Completed` via generic status update API -> Returns 400 with `ServiceRequest.InvoiceRequired`.
* **Files Involved:**
  - `backend/src/Magnavolt.Infrastructure/Services/ServiceRequestService.cs`
  - `frontend/src/pages/admin/ServiceRequestDetail.tsx`
* **Recommended Fix:** Ensure all UI status pickers exclude `Completed` for standard requests, leaving the action exclusively to "Generate Final Invoice & Complete Job".
* **Regression Test Required:** Verify "Completed" cannot be selected directly without completing the invoice modal.

---

### Issue P2-01: Typography and Brand/Model Hierarchy Discrepancy in PDF vs Preview
* **Severity:** P2 (Medium)
* **Category:** Document Parity
* **Role Affected:** Admin, Technician, Customer
* **Page / Component:**
  - `backend/src/Magnavolt.Infrastructure/Pdf/QuotationPdfDocument.cs` (Lines 136–145)
  - `frontend/src/components/documents/QuotationDocument.tsx` (Lines 112–135)
* **Root Cause:** QuestPDF document concatenates `[Brand / Model]` inline into the title cell, whereas React preview renders brand and model in separate muted sub-rows.
* **Code Evidence:**
  - QuestPDF: `ic.Item().Text($"{title}{specText}").Bold().FontSize(8f)...`
  - React Preview: `<div className="text-xs text-slate-500 font-mono">{brand} · {model}</div>`
* **Expected Behavior:** Exact visual and hierarchy parity between in-browser letterhead preview and generated PDF binary.
* **Actual Behavior:** Subtle layout differences in line item description rendering.
* **Files Involved:**
  - `backend/src/Magnavolt.Infrastructure/Pdf/QuotationPdfDocument.cs`
  - `frontend/src/components/documents/QuotationDocument.tsx`
* **Recommended Fix:** Align React preview and QuestPDF template layouts.
* **Regression Test Required:** Compare screenshot of PDF output with React preview container.

---

### Issue P2-02: Missing TRN Placeholder on Invoices when TRN is Unconfigured
* **Severity:** P2 (Medium)
* **Category:** Document Parity & Tax Invoicing Standards
* **Role Affected:** Admin, Customer
* **Page / Component:** `backend/src/Magnavolt.Infrastructure/Pdf/PdfSharedComponents.cs` (Lines 45–60)
* **Root Cause:** When `companyTrn` is empty, the header renders a blank string instead of a clear status notice ("TRN: Not Registered" or "TRN: In Process").
* **Expected Behavior:** Clear indication of VAT registration status on commercial documents.
* **Actual Behavior:** Blank space in header metadata block.
* **Files Involved:**
  - `backend/src/Magnavolt.Infrastructure/Pdf/PdfSharedComponents.cs`
  - `frontend/src/components/documents/DocumentHeader.tsx`
* **Recommended Fix:** Render "TRN: Not Registered" when TRN is null/empty.
* **Regression Test Required:** Generate invoice PDF with empty company TRN -> Verify clean label display.

---

### Issue P2-03: Redundant Version Number Formatting in Quotation Detail Header
* **Severity:** P2 (Medium)
* **Category:** UI Formatting
* **Role Affected:** Admin & Technician
* **Page / Component:** `frontend/src/pages/admin/ServiceRequestDetail.tsx` (Line 348)
* **Root Cause:** UI appends `• v${supersededRevisions.length + 1}` while `quotationNumber` already contains `-R1`, resulting in `QT-2026-0001-R1 • v2`.
* **Expected Behavior:** Display either the revision-coded quotation number or clean revision badge.
* **Actual Behavior:** Duplicated revision indicator in header button.
* **Files Involved:**
  - `frontend/src/pages/admin/ServiceRequestDetail.tsx`
  - `frontend/src/pages/admin/QuotationDetail.tsx`
* **Recommended Fix:** Standardize to display `Quotation QT-2026-0001-R1 (Revision 1)`.
* **Regression Test Required:** View revised quotation on ServiceRequestDetail -> Verify single revision indicator.

---

### Issue P2-04: Technician Direct Quotation Creator Missing Route Context Guard
* **Severity:** P2 (Medium)
* **Category:** Navigation & Route Guarding
* **Role Affected:** Technician
* **Page / Component:** `frontend/src/pages/technician/TechnicianQuotationEditor.tsx` (Lines 40–60)
* **Root Cause:** Accessing `/tech/quotations/new` directly without a `?serviceRequestId=` query parameter renders an empty form that cannot be submitted because standard service quotes require a ticket link.
* **Expected Behavior:** Direct access without `serviceRequestId` should prompt technician to select an assigned ticket or redirect to `/tech/jobs`.
* **Actual Behavior:** Form opens with unlinked ticket state and fails on submission.
* **Files Involved:**
  - `frontend/src/pages/technician/TechnicianQuotationEditor.tsx`
  - `frontend/src/app/router.tsx`
* **Recommended Fix:** Add ticket picker or redirect to `/tech/jobs` if `serviceRequestId` is missing.
* **Regression Test Required:** Navigate to `/tech/quotations/new` without query params -> Verify friendly ticket selector appears.

---

### Issue P3-01: Refurbished Machines Call-to-Action Routes to Disconnected Form
* **Severity:** P3 (Low)
* **Category:** UX Flow Linkage
* **Role Affected:** Public Visitor
* **Page / Component:** `frontend/src/pages/public/PublicRefurbishedMachines.tsx` (Lines 29–35)
* **Root Cause:** CTA button links to `/contact`, which suffered from the disconnected submission form identified in P1-02.
* **Expected Behavior:** CTA should open `/request-service` with pre-filled service type "Refurbished Equipment Inquiry" or working contact form.
* **Actual Behavior:** Visitor is sent to `/contact` where submissions are dropped.
* **Files Involved:**
  - `frontend/src/pages/public/PublicRefurbishedMachines.tsx`
* **Recommended Fix:** Fix `/contact` API submission (P1-02) and add inquiry type parameter.
* **Regression Test Required:** Click CTA on refurbished machines -> Submit inquiry -> Verify ticket logged.

---

### Issue P3-02: Date Formatting Inconsistency Across Admin Tables
* **Severity:** P3 (Low)
* **Category:** UI Consistency
* **Role Affected:** Admin
* **Page / Component:** Multiple admin list pages (`PartsList.tsx`, `CustomersList.tsx`, `StaffList.tsx`)
* **Root Cause:** Some tables use raw `new Date().toLocaleDateString()` while others use centralized `formatUaeDate` and `formatUaeDateTime`.
* **Expected Behavior:** Consistent UAE time zone (GST / UTC+4) formatting across all tabular interfaces.
* **Actual Behavior:** Inconsistent date and time representations depending on client browser locale.
* **Files Involved:**
  - `frontend/src/utils/dateUtils.ts`
  - `frontend/src/pages/admin/`
* **Recommended Fix:** Standardize all table cells on `formatUaeDate` and `formatUaeDateTime`.
* **Regression Test Required:** Verify dates render consistently in `DD/MM/YYYY` format regardless of client OS locale.

---

### Issue P3-03: Zero Automated Test Suites in Repository
* **Severity:** P3 (Low)
* **Category:** Quality Assurance & Continuous Integration
* **Role Affected:** Development & Maintenance
* **Page / Component:** `backend/` and `frontend/` root directories
* **Root Cause:** No unit test projects (`.Tests.csproj`), integration test harness, or frontend Vitest suites exist in the codebase.
* **Expected Behavior:** Standard xUnit/NUnit tests for core calculation services and React Testing Library suites for critical modals.
* **Actual Behavior:** 100% reliant on manual testing and ad-hoc verification.
* **Files Involved:**
  - `backend/Magnavolt.sln`
  - `frontend/package.json`
* **Recommended Fix:** Scaffold `Magnavolt.Core.Tests` and `frontend/src/__tests__`.
* **Regression Test Required:** CI pipeline runs `dotnet test` and `npm test` on PR creation.

---

### Issue P4-01: Micro-copy Inconsistency in Breadcrumb Return Labels
* **Severity:** P4 (Cosmetic)
* **Category:** UI Polish
* **Role Affected:** Admin & Technician
* **Page / Component:** `frontend/src/utils/navigationUtils.ts` (Lines 25–40)
* **Root Cause:** Back buttons alternate between "Back to Service Request", "Back to Ticket", and "Back to Job Details".
* **Expected Behavior:** Standardized terminology: "Back to Service Ticket" (Admin) and "Back to Assigned Job" (Technician).
* **Actual Behavior:** Varied phrasing across different navigation paths.
* **Files Involved:**
  - `frontend/src/utils/navigationUtils.ts`
* **Recommended Fix:** Standardize return label constants.

---

### Issue P4-02: Status Badge Border Padding Glitch on Mobile Viewports
* **Severity:** P4 (Cosmetic)
* **Category:** Responsive UI
* **Role Affected:** Technician (Mobile)
* **Page / Component:** `frontend/src/components/common/CommercialTraceabilityChain.tsx` (Line 88)
* **Root Cause:** `whitespace-nowrap` container without sufficient bottom padding clips horizontal scroll indicator on iOS Safari.
* **Expected Behavior:** Smooth, unclipped horizontal scroll container.
* **Actual Behavior:** Subtle 2px bottom border clipping on iPhone 390px viewports.
* **Files Involved:**
  - `frontend/src/components/common/CommercialTraceabilityChain.tsx`
* **Recommended Fix:** Add `pb-1` to scroll wrapper.

---

## 5. INTERACTIVE ELEMENT AUDIT

| Page / Component | Interactive Element | Element Type | Classification | Notes & Evidence |
| :--- | :--- | :--- | :--- | :--- |
| **Admin Service Request Detail** | `Admin Override` Button & Modal | Button / Modal | `WORKING` | Dispatches `useAdminOverride`, logs to `AuditLogs`, transitions state with full database audit trail. |
| **Admin Service Request Detail** | `Record Diagnostic Findings` | Button / Modal | `WORKING` | Dispatches `useRecordDiagnosis`, sets `DiagnosedAt`, updates findings and scope. |
| **Admin Service Request Detail** | `Create Service Quotation` | Button / Modal | `WORKING` | Opens `CreateQuotationModal`, creates `QT-YYYY-XXXX` linked to service request. |
| **Admin Service Request Detail** | `Generate Final Invoice & Complete` | Button / Modal | `WORKING` | Opens `CompleteAndInvoiceModal`, invokes `CompleteAndInvoiceAsync`, consumes stock, creates invoice. |
| **Admin Service Request Detail** | `WhatsApp Technician Dispatch` | External Link | `WORKING` | Generates formatted `https://wa.me/...` URL with full job details, priority, and location. |
| **Admin Quotation Detail** | `Download PDF` | Action Button | `WORKING` | Calls `GET /api/quotations/{id}/pdf`, streams QuestPDF binary blob, triggers browser download. |
| **Admin Quotation Detail** | `Send Email` | Modal Form | `WORKING` | Dispatches `useSendQuotationEmail` with optional recipient override. |
| **Admin Quotation Detail** | `Edit Commercial Details` Tab | Tab Switcher | `WORKING` | Toggles between `QuotationDocument` (preview) and `CommercialQuotationEditor` (editing). |
| **Admin Quotation Detail** | `Revise Quotation` | Action Button | `WORKING` | Dispatches `useReviseQuotation`, increments revision number, sets original to `Revised (5)`. |
| **Admin Invoice Detail** | `Record Payment` | Modal Form | `WORKING` | Dispatches `useRecordInvoicePayment`, updates `AmountPaid`, recalculates `BalanceDue`, updates status. |
| **Admin Invoice Detail** | `Update Commercial Terms` | Modal Form | `WORKING` | Updates discount, VAT rate, and payment terms; recalculates totals server-side. |
| **Admin Invoice Detail** | `Download Tax Invoice PDF` | Action Button | `WORKING` | Calls `GET /api/invoices/{id}/pdf`, downloads official QuestPDF tax invoice. |
| **Admin Settings** | `Save All Settings` | Submit Button | `WORKING` | Dispatches `companyService.updateSettings` -> `PUT /api/company/settings`. |
| **Admin Sessions** | `Revoke Session` | Action Button | `WORKING` | Revokes refresh token in database, force-terminating active JWT session. |
| **Tech Job Detail** | `START WORK` | Action Button | `WORKING` | Dispatches `useStartWork`, updates ticket status to `InProgress (4)`. |
| **Tech Job Detail** | `Job Spare Parts` Search & Add | Dynamic Table | `WORKING` | Real-time stock check, database atomic conditional deduction on allocation. |
| **Tech Quick Fix** | `Complete & Invoice Quick Fix` | Full Form | `WORKING` (Tech) / `BROKEN` (Admin) | Works for Technician; blocked with 403 Forbidden for Admin (Issue P0-01). |
| **Public Request Service** | `Submit Service Request` | Multi-step Form | `WORKING` | Dispatches `publicService.submitInquiry`, handles file uploads, generates `SR-YYYY-XXXX`. |
| **Public Contact** | `Inquiry Submit` Button | Form Submit | `DEAD UI` | Does not call any API; sets local boolean state only (Issue P1-02). |
| **Admin Customers** | Customer Table Rows | Data Table | `BROKEN` | Queries service requests instead of customer API (Issue P1-03). |
| **Admin Equipment** | Equipment Table Rows | Data Table | `BROKEN` | Synthesizes fake attributes from problem descriptions; no backend API (Issue P1-04). |
| **Admin Companies** | Company Table Rows | Data Table | `BROKEN` | In-memory distinct filter over service requests; no backend API (Issue P1-04). |
| **Public Refurbished** | `Enquire About Availability` | Link Button | `INTENTIONALLY DISABLED` | Informational landing page routing to contact form. |

---

## 6. SERVICE REQUEST $\rightarrow$ QUOTATION $\rightarrow$ INVOICE CARDINALITY AUDIT

### 6.1 Relational Schema & Database Constraint Analysis
* **Invoice Uniqueness Constraint:**
  In `backend/src/Magnavolt.Infrastructure/Data/Configurations/InvoiceConfiguration.cs` line 22:
  ```csharp
  builder.HasIndex(i => i.ServiceRequestId).IsUnique();
  ```
  **Audit Finding:** Strictly enforced at database level. MySQL guarantees that **at most 1 invoice** can ever reference a given `service_request_id`.
* **Quotation Revision Lineage:**
  In `backend/src/Magnavolt.Core/Entities/Quotation.cs` lines 20–24:
  ```csharp
  public long? ParentQuotationId { get; set; }
  public virtual Quotation? ParentQuotation { get; set; }
  public virtual ICollection<Quotation> Revisions { get; set; }
  ```
  **Audit Finding:** When a quotation is revised via `QuotationService.ReviseAsync`, the system creates a new record with `ParentQuotationId = original.Id`, assigns revision number `original.RevisionNumber + 1`, marks the original as `QuotationStatus.Revised (5)`, and if a draft invoice already exists, auto-syncs items and totals to the draft invoice.
* **Duplicate Quotation Guard:**
  In `backend/src/Magnavolt.Infrastructure/Services/QuotationService.cs` lines 86–95:
  ```csharp
  var existingActiveQuote = await _dbContext.Quotations
      .AnyAsync(q => q.ServiceRequestId == serviceRequest.Id && q.Status != QuotationStatus.Rejected, cancellationToken);
  if (existingActiveQuote) {
      return Result.Failure<QuotationDto>(new Error("Quotation.AlreadyExists", "A quotation has already been created for this Service Request."));
  }
  ```
  **Audit Finding:** Guarantees strictly **1 active quotation family** per Service Request.
* **Standalone Commercial Proposal Independence:**
  `Quotation.ServiceRequestId` is explicitly nullable. Standalone commercial proposals (`CQ-YYYY-XXXX`) operate completely independent of service requests and have no invoice uniqueness entanglements.

---

## 7. ADMIN VS TECHNICIAN PARITY MATRIX

| Feature / Operational Capability | Administrator | Field Technician | Parity Status & Access Guard |
| :--- | :---: | :---: | :--- |
| **View All Service Requests** | ✅ Full Ledger | 🔒 Tenant-Filtered (Assigned Only) | **Working as intended** (IDOR Protected) |
| **Create Standard Service Request** | ✅ Yes | ✅ Yes (`/tech/jobs/new`) | **Full Parity** |
| **Assign / Reassign Technician** | ✅ Yes | ❌ Restricted | **Working as intended** (Admin Authority) |
| **Start Job Work** | ✅ Via Override | ✅ Yes (`START WORK` Button) | **Full Parity** |
| **Record / Update Diagnostics** | ✅ Yes | ✅ Yes (`Log Diagnosis` Modal) | **Full Parity** |
| **Create Service Quotation** | ✅ Yes | ✅ Yes (`/tech/quotations/new`) | **Full Parity** |
| **Revise Quotation** | ✅ Yes | ✅ Yes (`Revise` Action) | **Full Parity** |
| **Create Standalone Proposal (CQ)**| ✅ Yes | ❌ Restricted | **Working as intended** (Admin Authority) |
| **Execute Quick Fix Repair** | ❌ Blocked (P0-01) | ✅ Yes (`/tech/quick-fix`) | ⚠️ **PARITY DEFECT (Issue P0-01)** |
| **Install / Deduct Spare Parts** | ✅ Yes | ✅ Yes (JobSparePartsSection) | **Full Parity** (Atomic Conditional Stock) |
| **Generate Final Invoice & Complete** | ✅ Yes | ✅ Yes (`CompleteAndInvoiceModal`) | **Full Parity** |
| **Record Invoice Payment** | ✅ Yes | ✅ Yes (`RecordPaymentModal`) | **Full Parity** |
| **Admin Force Override** | ✅ Yes (Audited) | ❌ Restricted | **Working as intended** (Admin Authority) |
| **Download PDF Quotation / Invoice** | ✅ Full Access | 🔒 Assigned Jobs Only | ⚠️ **PARITY DEFECT (Issue P0-02)** |
| **Company Profile & Bank Settings** | ✅ Edit Access | 👁️ Read-Only | **Working as intended** |

---

## 8. PDF DATA PARITY FINDINGS

A line-by-line comparison between `backend/src/Magnavolt.Infrastructure/Pdf/` (QuestPDF engine) and `frontend/src/components/documents/` (React preview components) confirmed the following data parity status:

1. **Header & Corporate Identity:** Both QuestPDF and React preview consume `Company` profile snapshots (Trade License `CN-6650361`, address, phone, email, website).
2. **Financial Calculation Breakdown:** Both QuestPDF and React preview strictly compute `SparePartsSubtotal`, `LaborSubtotal`, `GrossSubtotal`, `DiscountAmount`, `TaxableSubtotal`, `VatRate (5%)`, `VatAmount`, and `GrandTotal` using the server-authoritative numbers.
3. **Signatory Snapshot Attribution:** Both systems resolve signatories through the 3-tier precedence chain:
   - Primary: Explicit `PreparedByStaff`, `ReviewedByStaff`, `ApprovedByStaff` entities.
   - Secondary: Authenticated user profile (`User.StaffMember`).
   - Tertiary: Fallback snapshot designation (`Company.ManagerName` / `OwnerName`).
4. **Discrepancy (Issue P2-01):** Line item specs (`Brand`, `Model`) are concatenated inline in QuestPDF headers vs. rendered as discrete sub-rows in React previews.
5. **Discrepancy (Issue P2-02):** Unconfigured TRN numbers render as blank space in QuestPDF rather than displaying a standard "Not Registered" tax status indicator.

---

## 9. STATE MACHINE & BUSINESS RULES AUDIT

### 9.1 Service Request Status Transitions (`ServiceRequestStatus`)

| From Status | Allowed Target Status | Authorized Roles | Triggering Mechanism / Endpoint |
| :--- | :--- | :--- | :--- |
| `PendingReview (1)` | `InspectionRequired (2)` | Admin | `POST /api/servicerequests/{id}/assign` |
| `PendingReview (1)` | `Cancelled (7)` | Admin | `PUT /api/servicerequests/{id}/status` |
| `InspectionRequired (2)`| `InProgress (4)` | Technician / Admin | `POST /api/servicerequests/{id}/start-work` |
| `InspectionRequired (2)`| `Quoted (3)` | Technician / Admin | `POST /api/quotations` (Create Quote) |
| `Quoted (3)` | `InProgress (4)` | Technician / Admin | `PUT /api/quotations/{id}/status` (Approved) |
| `InProgress (4)` | `Completed (6)` | Technician / Admin | `POST /api/servicerequests/{id}/complete-and-invoice` |
| `Any Active Status` | `OnHold (5)` / `Cancelled (7)` | Admin | `POST /api/servicerequests/{id}/admin-override` |

### 9.2 Quotation Status Transitions (`QuotationStatus`)
* `Draft (1)` $\rightarrow$ `Sent (2)` $\rightarrow$ `Approved (3)` $\rightarrow$ `Invoiced (6)`.
* `Approved (3)` or `Sent (2)` $\rightarrow$ `Revised (5)` (Generates child revision with `ParentQuotationId`).
* `Draft (1)` or `Sent (2)` $\rightarrow$ `Rejected (4)`.

### 9.3 Invoice Status Transitions (`InvoiceStatus`)
* `Draft (0)` $\rightarrow$ `Issued (1)` $\rightarrow$ `PartiallyPaid (2)` $\rightarrow$ `Paid (3)`.
* `Issued (1)` $\rightarrow$ `Cancelled (5)`.
* Invariant: Overpayment is strictly prevented (`AmountPaid + newPayment <= GrandTotal`).

---

## 10. TEST COVERAGE GAPS & QA VULNERABILITIES

```
+-------------------------------------------------------------------------+
|                       AUTOMATED TEST COVERAGE AUDIT                     |
+------------------------------------+------------------------------------+
| PROJECT LAYER                      | TEST COVERAGE STATUS               |
+------------------------------------+------------------------------------+
| Magnavolt.Core (Entities/Enums)    | 🔴 0% (No test project)            |
| Magnavolt.Application (DTOs/Rules) | 🔴 0% (No test project)            |
| Magnavolt.Infrastructure (Services)| 🔴 0% (No test project)            |
| Magnavolt.Api (Controllers/Auth)   | 🔴 0% (No integration test project)|
| Frontend Components & Modals       | 🔴 0% (No Vitest / Jest setup)     |
| End-to-End User Workflows          | 🟡 Ad-hoc Puppeteer scripts only   |
+------------------------------------+------------------------------------+
```

### Critical Test Suites Missing:
1. **Financial Calculation Invariant Tests:** Unit tests validating rounding, discount capping (`DiscountAmount <= GrossSubtotal`), 5% UAE VAT calculation, and balance due reconciliation.
2. **Atomic Inventory Concurrency Tests:** Multi-threaded integration tests verifying that concurrent part deductions cannot result in negative stock.
3. **Quotation Revision Invariant Tests:** Verifying that revising a quotation correctly links `ParentQuotationId` and updates existing draft invoices.
4. **RBAC & Tenancy IDOR Tests:** Automated controller integration tests ensuring Technicians cannot read or modify unassigned tickets or download unassigned PDFs.

---

## 11. RECOMMENDED FIX ORDER (P0 TO P4)

```mermaid
gantt
    title MAGNAVOLT REMEDIATION EXECUTION ROADMAP
    dateFormat  X
    axisFormat %s
    section Phase 1: Critical Security (P0)
    Fix QuickFixController Policy (P0-01)          :active, p01, 0, 1
    Fix PdfService IDOR & StaffId Fallback (P0-02)  :active, p02, 1, 2
    section Phase 2: Workflow & Integrity (P1)
    Fix Quotation Dynamic TRN Mapping (P1-01)      :p11, 2, 3
    Connect Public Contact API Form (P1-02)        :p12, 3, 4
    Connect CustomersList to Customer API (P1-03)   :p13, 4, 5
    Implement Backend Equipment & Company APIs (P1-04):p14, 5, 7
    Fix Audit Log Reference ID Formatting (P1-05)  :p15, 7, 8
    section Phase 3: Parity & UI Polish (P2-P4)
    Align QuestPDF & React Line Item Layout (P2-01):p21, 8, 9
    Add TRN Notice to Blank Header Documents (P2-02):p22, 9, 10
    Clean Header Version Tagging (P2-03)           :p23, 10, 11
    Standardize Date Formatting & Mobile Padding (P3/P4):p31, 11, 12
    Scaffold Automated Test Framework (P3-03)      :p33, 12, 14
```

---

## 12. FINAL SUMMARY OF IDENTIFIED ISSUES

### P0 Critical Issues (2):
1. `P0-01`: `QuickFixController` blocks Admin role due to `RequireTechnician` policy.
2. `P0-02`: `PdfService` allows unassigned technician PDF downloads when `StaffMemberId` claim is null (IDOR bypass).

### P1 High Severity Issues (6):
1. `P1-01`: Quotation service hardcodes empty TRN (`compTrn = string.Empty;`) and static fallback company details.
2. `P1-02`: Public contact page (`/contact`) has a dead submit handler that never sends data to the backend.
3. `P1-03`: Admin customer directory (`CustomersList.tsx`) scrapes service requests instead of consuming the backend customer API.
4. `P1-04`: Equipment and Company directories are faked in client-side JavaScript without backend controllers.
5. `P1-05`: Audit log reference IDs are malformed by naive string interpolation (`SR-2026-000${id}`).
6. `P1-06`: Generic status updates to `Completed` fail without contextual modal routing due to `ServiceRequest.InvoiceRequired` constraint.

### P2 Medium Severity Issues (4):
1. `P2-01`: Document layout and brand/model typography discrepancies between QuestPDF and React letterhead preview.
2. `P2-02`: Invoices and quotations with unconfigured company TRN render blank space instead of an explicit "Not Registered" notice.
3. `P2-03`: Revised quotation detail header displays redundant revision markers (`QT-2026-0001-R1 • v2`).
4. `P2-04`: Technician quotation editor accessible via `/tech/quotations/new` lacks route guard for missing ticket context.

### P3 Low Severity Issues (3):
1. `P3-01`: Refurbished machines landing page CTA links to disconnected contact form.
2. `P3-02`: Inconsistent date formatting helpers used across secondary admin tables.
3. `P3-03`: Complete absence of automated unit and integration test projects in the codebase.

### P4 Cosmetic Issues (2):
1. `P4-01`: Minor phrasing variations in back navigation return labels.
2. `P4-02`: 2px horizontal scroll container clipping on 390px mobile viewports.

---
*End of Forensic Audit Report — Antigravity Engineering*
