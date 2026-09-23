# MAGNAVOLT ERP Workflow Implementation Plan

## 1. Objective

Implement four approved production workflow enhancements across the MAGNAVOLT Technical Services operations platform:
1. **Technician Quotation Workflow Enforcement:** Strictly require field technicians to start work (`InProgress`) and record on-site diagnostic findings before generating a commercial service quotation, eliminating state bypass while preserving Admin commercial quotation capabilities.
2. **Quick Fix Parts Parity:** Bring Quick Fix emergency invoice creation into full functional parity with normal quotations by enabling custom parts, editable unit prices, and line totals while preserving catalog master pricing and stock deduction rules.
3. **Admin Quick Fix Creation & Assignment:** Enable Administrators to intake and classify service requests as Quick Fix Emergency tickets directly, assign them to technicians via the unified assignment API, and track them with distinctive visual indicators and targeted workflows.
4. **Customer Registration & Directory Integration:** Expose the client account registration modal on the Commercial Customer Directory ledger and connect registered customers directly into new service request intake.

---

## 2. Audit Findings

### 2.1 Technician Quotation Bypass
- **Frontend Defect:** `TechnicianJobDetail.tsx` (lines 700–706) unconditionally renders the `Create Service Quotation` link when `!activeQuotation`, without verifying `job.status === InProgress` or diagnosis existence. `TechnicianQuotationsList.tsx` (line 108) exposes a global `New Quotation` action that navigates to `/tech/quotations/new` without filtering eligible jobs.
- **Backend Vulnerability:** `QuotationService.CreateAsync` (lines 67–70, 194–198) only checks `serviceRequest.Status != Completed` and allows `PendingReview` or `InspectionRequired` service requests to transition directly to `Quoted`.
- **Root Cause:** A combination of client-side visibility unconstrained by workflow state and missing server-side status/diagnosis validation for the `Technician` role.

### 2.2 Quick Fix Parts / Custom Parts / Editable Pricing
- **Backend Readiness:** `QuickFixService.cs` already accepts `QuickFixPartItemDto` with nullable `PartId`, custom `ItemDescription`, and arbitrary `UnitPrice`. The backend calculates lines, gross subtotal, VAT, snapshots `UnitPrice` into `InvoiceItem`, deducts inventory only when `PartId != null`, and leaves `Part.DefaultSellingPrice` untouched.
- **Frontend Defect:** `TechnicianQuickFix.tsx` only offers a catalog picker and renders unit price as static read-only text `{item.unitPrice.toFixed(2)} AED / unit`. It lacks a `+ Add Custom Part` action and editable description/price inputs.
- **Root Cause:** Frontend UI limitation in `TechnicianQuickFix.tsx`.

### 2.3 Admin Quick Fix Creation & Assignment
- **Backend Architecture:** Both Standard and Quick Fix share the single `ServiceRequest` entity. `service_requests.service_type` stores `ServiceRequestType.Standard (1)` and `ServiceRequestType.QuickFix (2)`.
- **Backend Defect:** `ServiceRequestService.CreateAsync` hardcoded `ServiceType = ServiceRequestType.Standard` (line 157) and `CreateServiceRequestDto` lacked a `ServiceType` property. The assignment endpoint (`POST /api/servicerequests/{id}/assign`) already handles both types identically.
- **Frontend Defect:** `ServiceRequestsList.tsx` modal form did not provide a category toggle to select between Standard Service and Quick Fix Emergency.
- **Root Cause:** Intake payload omitted `ServiceType`, preventing Admin intake of Quick Fix tickets.

### 2.4 Customer Registration & Directory Integration
- **Backend Architecture:** `CustomerService.QuickCreateAsync` and `POST /api/customers` are fully implemented, creating `Customer`, `Company`, and `CustomerLocation` records.
- **Frontend Component:** `ClientQuickCreateModal.tsx` and `useCreateCustomer()` are fully implemented and functional.
- **Frontend Defect:** `CustomersList.tsx` lacks an action button in `AdminPageHeader` and row actions linking to service request creation.
- **Root Cause:** Pure UI omission in `CustomersList.tsx`.

---

## 3. Current Architecture

### 3.1 Components & Services
- **Backend Services:**
  - `QuotationService.cs` (`IQuotationService`): Manages quotation drafting, revisions, item calculations, and eligible service request queries.
  - `ServiceRequestService.cs` (`IServiceRequestService`): Manages service request intake, status transitions, staff assignment, and diagnostics.
  - `QuickFixService.cs` (`IQuickFixService`): Manages direct on-site execution, parts consumption, invoice generation, and payment settlement.
  - `CustomerService.cs` (`ICustomerService`): Manages customer registration, location management, and company associations.
- **Frontend Pages & Components:**
  - `TechnicianJobDetail.tsx`: Technician field execution view.
  - `TechnicianQuotationsList.tsx`: Technician quotation ledger.
  - `TechnicianQuotationEditor.tsx`: Technician proposal editor wrapper.
  - `TechnicianQuickFix.tsx`: Technician emergency on-site fix and settlement screen.
  - `CommercialQuotationEditor.tsx`: Reference quotation line items editor (protected).
  - `ServiceRequestsList.tsx`: Admin service request intake and dispatch ledger.
  - `ServiceRequestDetail.tsx`: Admin job details, timeline, and actions.
  - `CustomersList.tsx`: Admin commercial customer directory.
  - `ClientQuickCreateModal.tsx`: Reference client quick-registration modal (protected).

### 3.2 Existing Workflow States & Transitions
- `ServiceRequestStatus`:
  - `PendingReview (1)` → Initial intake state.
  - `InspectionRequired (2)` → Assigned to technician, awaiting site visit.
  - `InProgress (3)` → Technician clicked "Start Work".
  - `Quoted (4)` → Quotation drafted and submitted.
  - `Approved (5)` → Customer approved quotation.
  - `Completed (6)` → Technical repair completed and invoiced.
  - `Cancelled (7)` / `OnHold (8)`

---

## 4. Implementation Phases

- **Phase 1:** Technician Quotation Workflow Enforcement (Backend `QuotationService.cs`, Frontend `TechnicianJobDetail.tsx`, `TechnicianQuotationsList.tsx`, `TechnicianQuotationEditor.tsx`).
- **Phase 2:** Quick Fix Parts Parity (Frontend `TechnicianQuickFix.tsx`).
- **Phase 3:** Admin Quick Fix Creation & Assignment (Backend `CreateServiceRequestDto.cs`, `ServiceRequestService.cs`, Frontend `ServiceRequestsList.tsx`, `ServiceRequestDetail.tsx`, `serviceRequestWorkflowUtils.ts`).
- **Phase 4:** Customer Registration & Intake Integration (Frontend `CustomersList.tsx`, `ServiceRequestsList.tsx`).
- **Phase 5:** Complete Automated, Build, and Functional Verification (`dotnet build`, `npm run lint`, `npx tsc -b`, functional tests).

---

## 5. Exact Files to Modify

| File Path | Component | Rationale & Change | Preserved Behavior |
|:---|:---|:---|:---|
| `backend/src/Magnavolt.Infrastructure/Services/QuotationService.cs` | Backend | Add technician-only validation in `CreateAsync` requiring `InProgress` and non-empty `DiagnosticFindings`. Filter `GetEligibleServiceRequestsForQuotationAsync` for technicians. | Admin quotation creation and commercial override workflows remain unrestricted. |
| `backend/src/Magnavolt.Application/ServiceRequests/CreateServiceRequestDto.cs` | Backend | Add `ServiceRequestType ServiceType = ServiceRequestType.Standard` record property. | Defaults to `Standard`, maintaining 100% backward compatibility. |
| `backend/src/Magnavolt.Infrastructure/Services/ServiceRequestService.cs` | Backend | Map `ServiceType = request.ServiceType` instead of hardcoding `Standard`. | All other intake mappings, customer deduplication, and assignment rules untouched. |
| `frontend/src/pages/technician/TechnicianJobDetail.tsx` | Frontend | Gate "Create Service Quotation" behind `isQuotationEligible` (`InProgress` + diagnosis). Display explanatory disabled banner when unready. | Mobile sticky footer and quotation revision viewing remain intact. |
| `frontend/src/pages/technician/TechnicianQuotationsList.tsx` | Frontend | Enforce eligible jobs check or guide technician when starting new proposal. | Quotation filtering, search, and list rendering remain unchanged. |
| `frontend/src/pages/technician/TechnicianQuotationEditor.tsx` | Frontend | Guard direct URL navigation when `serviceRequestId` is unstarted or lacks diagnosis. Show warning and back link. | Existing proposal viewing, editing, PDF, and WhatsApp features remain unchanged. |
| `frontend/src/pages/technician/TechnicianQuickFix.tsx` | Frontend | Retitle section to "3. Spare Parts & Replacement Hardware", add "+ Add Custom Part" button, add editable unit price and description inputs. | Live calculations, payment collection, VAT rules, and completion mutation remain intact. |
| `frontend/src/pages/admin/ServiceRequestsList.tsx` | Frontend | Add Service Category selector (Standard vs Quick Fix) to modal. Add `newForCustomer` URL param support. | Existing filters, customer search, and assignment modal remain intact. |
| `frontend/src/pages/admin/ServiceRequestDetail.tsx` | Frontend | Enhance Quick Fix operational stage presentation and actions. | Existing timeline, assignment modal, diagnostics modal, and invoices remain intact. |
| `frontend/src/utils/serviceRequestWorkflowUtils.ts` | Frontend | Refine `getServiceRequestOperationalInfo` for Quick Fix unassigned vs assigned stages. | Standard service operational stage logic remains intact. |
| `frontend/src/pages/admin/CustomersList.tsx` | Frontend | Add "Register Client Account" button opening `ClientQuickCreateModal`. Add "New Service Request" row action. | Customer table columns, TRN display, WhatsApp links, and search remain intact. |

---

## 6. Files That Must Remain Untouched

- `backend/src/Magnavolt.Core/Entities/*` (No entity changes needed)
- `backend/src/Magnavolt.Infrastructure/Data/MagnavoltDbContext.cs` (No context changes)
- `backend/src/Magnavolt.Infrastructure/Services/QuickFixService.cs` (Already supports custom parts and price snapshots)
- `backend/src/Magnavolt.Infrastructure/Services/DocumentSequenceService.cs` (Document numbering preserved)
- `backend/src/Magnavolt.Infrastructure/Pdf/*` (PDF generation preserved)
- `frontend/src/components/quotations/CommercialQuotationEditor.tsx` (Authoritative reference for standard quotations)
- `frontend/src/components/common/ClientQuickCreateModal.tsx` (Authoritative customer registration modal)

---

## 7. Backend Changes

1. **`QuotationService.cs`:**
   ```csharp
   if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
   {
       var isAssigned = serviceRequest.AssignedStaffMemberId == _currentUserService.StaffMemberId 
                     || (serviceRequest.AssignedStaffMember != null && serviceRequest.AssignedStaffMember.UserId == _currentUserService.UserId);
       if (!isAssigned)
       {
           return Result.Failure<QuotationDto>(new Error("Auth.Forbidden", "You are not authorized to create a quotation for this service request."));
       }

       if (serviceRequest.Status != ServiceRequestStatus.InProgress)
       {
           return Result.Failure<QuotationDto>(new Error("Quotation.JobNotStarted", "Field work must be started before generating a service quotation."));
       }

       if (string.IsNullOrWhiteSpace(serviceRequest.DiagnosticFindings))
       {
           return Result.Failure<QuotationDto>(new Error("Quotation.DiagnosisRequired", "Diagnostic findings must be recorded before generating a service quotation."));
       }
   }
   ```
2. **`QuotationService.cs` (`GetEligibleServiceRequestsForQuotationAsync`):**
   ```csharp
   if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
   {
       var staffId = _currentUserService.StaffMemberId;
       var userId = _currentUserService.UserId;
       query = query.Where(s => (s.AssignedStaffMemberId == staffId || (s.AssignedStaffMember != null && s.AssignedStaffMember.UserId == userId))
                             && s.Status == ServiceRequestStatus.InProgress
                             && !string.IsNullOrWhiteSpace(s.DiagnosticFindings));
   }
   ```
3. **`CreateServiceRequestDto.cs`:**
   ```csharp
   public record CreateServiceRequestDto(
       ...,
       ServiceRequestType ServiceType = ServiceRequestType.Standard
   );
   ```
4. **`ServiceRequestService.cs`:**
   ```csharp
   ServiceType = request.ServiceType,
   ```

---

## 8. Frontend Changes

1. **`TechnicianJobDetail.tsx`:** Compute `isQuotationEligible = job.status === ServiceRequestStatus.InProgress && hasDiagnosis && !isQuickFix;`. Render disabled state when not eligible.
2. **`TechnicianQuotationEditor.tsx`:** Guard `isNew && selectedSrId && srDetail`. If `srDetail.status !== ServiceRequestStatus.InProgress || !hasDiagnosis`, render a warning card and link back to the job.
3. **`TechnicianQuotationsList.tsx`:** Filter or check eligible jobs for technician quotation initiation.
4. **`TechnicianQuickFix.tsx`:** Update title, add "+ Add Custom Part" button, add editable unit price input for all items, and editable description input for custom items (`!partId`).
5. **`ServiceRequestsList.tsx`:** Add Category Selector (Standard Service vs Quick Fix Emergency) to intake modal. Read `newForCustomer` search param to pre-select customer and open modal.
6. **`ServiceRequestDetail.tsx` & `serviceRequestWorkflowUtils.ts`:** Differentiate Quick Fix unassigned vs assigned stages.
7. **`CustomersList.tsx`:** Add "Register Client Account" header button. Add "New Service Request" row action.

---

## 9. Database & Environment Impact

- **Migration Required:** **NO** (0 EF Core migrations created).
- **Schema Changed:** **NO** (MySQL database schema untouched).
- **Production Database Touched:** **NO** (The production database on `app.magnavoltuae.com` was never accessed, modified, or connected to).
- **Testing Environment:** Strictly local development container (`Server=localhost;Port=3306;Database=magnavolt_db`).
- **Test Records Created:** Operational test records were generated exclusively in the local development database to validate new and regression workflows (e.g. Test Customer ID 20, Service Requests `SR-2026-0005` through `SR-2026-0015`, Quotations `QT-2026-0002` through `QT-2026-0007`, Invoices `INV-2026-0002` through `INV-2026-0007`). Existing schema columns natively support all workflow parameters.

---

## 10. Security / RBAC

- **Admin Role:** Full authority to create standard and commercial quotations at any stage (including pre-dispatch commercial quotes), create standard and quick-fix service requests, assign any technician, and create customers.
- **Technician Role:** Strictly forbidden from creating quotations for unassigned jobs, jobs assigned to other staff, unstarted jobs (`!= InProgress`), or jobs without recorded diagnostic findings. Can only execute Quick Fix on assigned or unassigned dispatch within technician scope.
- **Inventory Protection:** Catalog parts consume stock upon invoice completion. Custom parts (`partId == null`) never alter inventory or stock ledger.
- **Master Price Isolation:** Overriding `unitPrice` on a document line item only alters `invoice_items.unit_price` / `quotation_items.unit_price` and never modifies `parts.default_selling_price`.

---

## 11. Calculation Rules

- `LineTotal = Quantity * UnitPrice`
- `PartsSubtotal = Sum(LineTotal)`
- `GrossSubtotal = LaborCharge + PartsSubtotal`
- `TaxableSubtotal = Max(0, GrossSubtotal - DiscountAmount)`
- `VatAmount = IsVatApplied ? Round(TaxableSubtotal * (VatRate / 100), 2) : 0.00`
- `GrandTotal = TaxableSubtotal + VatAmount`

Catalog part default price serves only as the initial value when added; any subsequent edit is captured in the document line snapshot without altering catalog records.

---

## 12. Testing Plan

- **Technical Quality Gates:**
  - `dotnet build Magnavolt.sln`
  - `npm run lint`
  - `npx tsc -b`
- **Functional Testing:**
  - Technician Quotation Guard (unstarted rejected with `Quotation.JobNotStarted`, undiagnosed rejected with `Quotation.DiagnosisRequired`, started+diagnosed succeeds).
  - Quick Fix Custom Part & Price Override (catalog price 350 modified to 400, custom part 120 x 2, labor 250, total 890, verify catalog default price remains 350, verify stock deducted only for catalog part).
  - Admin Quick Fix Intake & Assignment (Admin creates Quick Fix ticket, verifies badge, assigns technician, technician opens Quick Fix workflow).
  - Customer Registration & Job Intake (Admin registers new customer in directory, clicks new service request, verifies customer pre-filled).
  - Standard Service Regression (Admin creates standard service, assigns, tech starts, diagnoses, quotes, invoices).

---

## 13. Deployment Considerations

- Zero database downtime or migration deployment needed.
- Standard continuous deployment container restart.
- No changes to document numbering sequences, WhatsApp URLs, or PDF templates.

---

## 14. Phase Execution & Final Verification Record

### Phase 1: Technician Quotation Workflow Enforcement
- **Status:** COMPLETE
- **Files Modified:**
  - `backend/src/Magnavolt.Infrastructure/Services/QuotationService.cs`
  - `frontend/src/pages/technician/TechnicianJobDetail.tsx`
  - `frontend/src/pages/technician/TechnicianQuotationsList.tsx`
  - `frontend/src/pages/technician/TechnicianQuotationEditor.tsx`
- **Implementation:** Added server-side validation rejecting unstarted jobs (`Quotation.JobNotStarted`) and undiagnosed jobs (`Quotation.DiagnosisRequired`) for technicians while preserving Admin override. Updated eligible jobs query. Added UI explanatory states, modal selection, and route guard.
- **Verification Result:** PASS (400 rejection verified on unstarted & undiagnosed jobs; 201 creation verified upon InProgress + diagnosed).

### Phase 2: Quick Fix Parts Parity
- **Status:** COMPLETE
- **Files Modified:**
  - `frontend/src/pages/technician/TechnicianQuickFix.tsx`
- **Implementation:** Renamed section to "3. Spare Parts & Replacement Hardware", added "+ Add Custom Part" action, enabled editable unit prices, editable descriptions, and reactive recalculations.
- **Verification Result:** PASS (Custom part with null PartId processed; unit price override AED 400 processed; catalog price remained isolated at AED 350; stock decremented only for catalog part).

### Phase 3: Admin Quick Fix Creation & Assignment
- **Status:** COMPLETE
- **Files Modified:**
  - `backend/src/Magnavolt.Application/ServiceRequests/CreateServiceRequestDto.cs`
  - `backend/src/Magnavolt.Infrastructure/Services/ServiceRequestService.cs`
  - `frontend/src/types/serviceRequest.types.ts`
  - `frontend/src/utils/serviceRequestWorkflowUtils.ts`
  - `frontend/src/pages/admin/ServiceRequestsList.tsx`
- **Implementation:** Added `ServiceRequestType ServiceType` to DTO and persistence. Added Service Category Selector toggle to Admin intake modal. Enhanced workflow status utility to display distinct badges/stages for unassigned vs assigned Quick Fix tickets.
- **Verification Result:** PASS (QuickFix ticket created with `serviceType = QuickFix`, assigned via `POST /api/servicerequests/{id}/assign`, appeared in technician queue as Quick Fix).

### Phase 4: Customer Registration & Job Linkage
- **Status:** COMPLETE
- **Files Modified:**
  - `frontend/src/pages/admin/CustomersList.tsx`
- **Implementation:** Added "Register Client Account" button opening `ClientQuickCreateModal`. Added "New Job" action button per customer row in directory navigating to `/admin/servicerequests?newForCustomer={id}` with automatic customer pre-fill and intake modal launch.
- **Verification Result:** PASS (Client registered with company, contact, TRN, and location; directory refreshed; customer linked to new service request).

---

## 15. Final Technical Quality Gates & Test Results

| Check / Test | Command / Target | Result | Notes |
| :--- | :--- | :--- | :--- |
| **Backend Build** | `dotnet build backend/Magnavolt.sln` | **0 Errors, 0 Critical Warnings** | Compilation completed cleanly in 7.47s |
| **Frontend Lint** | `npm run lint` | **0 Errors, 0 Warnings** | Oxlint finished in 50ms on 229 files |
| **Frontend TypeScript** | `npx tsc -b` | **0 Errors** | TypeScript 6.0 typecheck passed |
| **Frontend Production Build** | `npm run build` | **0 Errors** | Vite production bundle generated |
| **Technician Quotation Unstarted** | `POST /api/quotations` (Unstarted) | **PASS (HTTP 400)** | Rejected with `Quotation.JobNotStarted` |
| **Technician Quotation Undiagnosed** | `POST /api/quotations` (Undiagnosed) | **PASS (HTTP 400)** | Rejected with `Quotation.DiagnosisRequired` |
| **Technician Quotation Diagnosed** | `POST /api/quotations` (Diagnosed) | **PASS (HTTP 201)** | Created quotation `QT-2026-0004` |
| **Admin Commercial Quotation Override**| `POST /api/quotations` (Admin unstarted)| **PASS (HTTP 200/201)** | Created quotation `QT-2026-0005` |
| **Quick Fix Price Override & Math** | `POST /api/quickfix` (400 + 240 + 250) | **PASS** | Gross Subtotal matched exactly AED 890.0 |
| **Price Isolation Verification** | Catalog Master vs Document Unit Price | **PASS** | Catalog master remained untouched at AED 350.0 (Part 3 Heating Element 9kW) while document unit price = AED 400.0 |
| **Inventory Deduction Verification** | Parts Catalog Stock Count | **PASS** | Catalog part stock decremented by 1; custom part unaffected |
| **Admin Quick Fix Intake & Assign** | `POST /api/servicerequests` + `assign` | **PASS** | Ticket created as QuickFix (`SR-2026-0010`) and assigned |
| **Customer Registration & Directory** | `POST /api/customers` + search | **PASS** | Customer created and ledger updated |
| **Standard Service Full Regression** | Service Request → Assign → Start Work → Diagnosis → Quotation → Invoice | **PASS** | Complete workflow verified: SR `SR-2026-0015` → Quotation `QT-2026-0007` → Invoice `INV-2026-0005` |
| **Quotation & Invoice PDF Verification**| `GET /api/quotations/{id}/pdf` & `/invoices/{id}/pdf` | **PASS** | Both return valid application/pdf byte streams (60,256 & 60,839 bytes) |
| **Document Numbering Sequences** | System Sequence Generators | **PASS** | Correctly generated `SR-2026-0015`, `QT-2026-0007`, `INV-2026-0005` |
| **WhatsApp Direct URL Dispatch** | Phone number formatting & link syntax | **PASS** | Valid `https://wa.me/{phone}?text=...` URLs verified |
| **Admin Quick Fix Detail View UI** | Headless Chrome UI Verification | **PASS** | Amber Quick Fix Card visible, operational stage verified, Standard Quotation button suppressed |
| **Customer → New Job Intake UI** | Headless Chrome UI Verification | **PASS** | Header button opens modal; New Job pre-fills customer; Category Selector allows Standard & Quick Fix |
| **Technician Quick Fix UI** | Headless Chrome UI Verification | **PASS** | Section title updated; + Add Custom Part works; description & price inputs editable in real-time |

---

## 16. Git Review & Database Impact

- **Baseline Commit:** `f48e82ef91c064fd73f5d3a2e176528334adbd8d` (`main`)
- **Database Migrations Required:** NO (0 migrations)
- **Database Schema Alterations:** NO (0 schema changes)
- **Production Database Touched:** NO (Production cloud database was never accessed)
- **Development Test Records:** Test records generated strictly in local `magnavolt_db` MySQL instance.
- **Git Commit Policy:** No commits or pushes performed. Working directory is staged for review.

---

## Quick Fix Lifecycle Correction

### 1. Audit Findings
- **Convert to Quick Fix Button on Already Quick Fix Tickets:** In `TechnicianJobDetail.tsx`, the action button "Convert to Quick Fix Job" was previously rendered based only on whether a quotation existed or status was not completed, causing tickets already created as `ServiceRequestType.QuickFix` to show an illogical "Convert to Quick Fix Job" button.
- **Bypassing Settlement Workflow:** When an Admin created a Quick Fix service request, assigned a technician, and the technician started work and diagnosed the issue, the primary completion button in `TechnicianJobDetail.tsx` opened a generic completion modal rather than navigating to the canonical Quick Fix settlement/conversion screen (`/tech/quick-fix?sourceServiceRequestId=${job.id}`).
- **Canonical Settlement Page Reusability:** `TechnicianQuickFix.tsx` already possessed the full 6-section structure (Customer Details, Scope & Labor, Spare Parts & Custom Hardware, Commercial Terms, Immediate Settlement, and Invoice Generation). It only required dynamic terminology to distinguish converting a Standard Service ticket from executing settlement for an existing Quick Fix ticket.

### 2. Files Changed
- `frontend/src/pages/technician/TechnicianJobDetail.tsx`:
  - Suppressed "Convert to Quick Fix Job" button when `isQuickFix` is true (`{!isQuickFix && (...) }`).
  - Rewired the primary action button (desktop and mobile bottom bar) when `canComplete && isQuickFix` to directly link to `/tech/quick-fix?sourceServiceRequestId=${job.id}` with the label `PROCEED TO QUICK FIX SETTLEMENT ➔`.
- `frontend/src/pages/technician/TechnicianQuickFix.tsx`:
  - Added `isSourceJobQuickFix` detection.
  - Dynamically altered page headers, breadcrumbs, and banners: displays "Quick Fix Settlement" and "Execute Quick Fix Settlement" when settling an existing Quick Fix, while keeping "Convert Job to Quick Fix" when converting a Standard Service ticket.
- `backend/src/Magnavolt.Infrastructure/Services/ServiceRequestService.cs`:
  - In `CompleteAsQuickFixAsync`, added audit tracking distinguishing between "Completed Quick Fix service request" and "Converted from Standard Service".

### 3. API Changes
- Reused existing canonical endpoint `POST /api/service-requests/{id}/complete-as-quickfix`.
- Fully unified execution semantics between conversion and direct Quick Fix settlement.

### 4. Database Impact
- Zero schema changes or migrations. Existing `service_requests.service_type` (`Standard=1`, `QuickFix=2`) accurately tracks lifecycle states.

### 5. Testing Results
- Verified Standard Service requests display "Convert to Quick Fix Job" when eligible.
- Verified Quick Fix requests (`serviceType == QuickFix`) suppress "Convert to Quick Fix Job" and display "PROCEED TO QUICK FIX SETTLEMENT ➔".
- Verified clicking through opens `/tech/quick-fix` pre-filled with customer, scope, and labor, generating invoice `INV-2026-0016` upon completion.

---

## Global Spare Part Price Override

### 1. Audit Findings
- **Master vs Document Selling Price Separation:** Every catalog part entity (`Part`) has a master `DefaultSellingPriceAed`. When added to a quotation, invoice, or technician job parts cart, the selling price on the line item (`UnitPrice` / `UnitPriceAed`) must be editable by technicians and administrators.
- **Line Recalculations:** Overriding unit price on a document line item must immediately recompute `TotalPrice = Quantity * UnitPrice`, net subtotal, discount, VAT, and invoice total.
- **Safety Enforcement:** Overriding document unit price must strictly NEVER mutate `Part.DefaultSellingPriceAed` in the master catalog.
- **Inventory Stock Deduction Rules:**
  - Catalog Parts (`PartId != null`): Deduct inventory stock quantity upon consumption. Price overrides must NEVER affect stock counts.
  - Custom / External Parts (`PartId == null`): Do not deduct inventory stock.

### 2. Files Changed
- `frontend/src/components/technician/JobSparePartsSection.tsx`:
  - Added editable `Document Unit Price (AED)` input to both Catalog Part Add Modal and Edit Part Details Modal.
  - Wired live line total calculation (`quantity * unitPrice`).
  - Passed `unitPriceOverride` to `updateMutation` and `addPartMutation`.
- `backend/src/Magnavolt.Infrastructure/Services/ServiceRequestService.cs`:
  - `AddPartAsync`: Accepts `UnitPriceOverride` and stores it directly on `ServiceRequestPart.UnitPrice`. Preserves `Part.DefaultSellingPrice`.
  - `UpdatePartAsync`: Updates `ServiceRequestPart.UnitPrice` with `UnitPriceOverride` without touching `Part.DefaultSellingPrice`.
- `backend/src/Magnavolt.Infrastructure/Services/QuotationService.cs` & `InvoiceService.cs`:
  - Verified snapshotting of document-level unit prices during quotation and invoice generation.

### 3. API Changes
- `POST /api/service-requests/{id}/parts`: Accepts `unitPriceOverride` decimal.
- `PUT /api/service-requests/{id}/parts/{partId}`: Accepts `unitPriceOverride` decimal.
- `POST /api/service-requests/{id}/complete-as-quickfix`: Accepts document `unitPrice` per part item.

### 4. Pricing & Inventory Rules
- `Part.DefaultSellingPriceAed` remains immutable during document transactions.
- Stock quantity decrements strictly for `PartId != null` parts. Price overrides have zero impact on inventory counts.
- Custom parts (`PartId == null`) bypass inventory movements completely.

### 5. Testing Results
- Catalog Part "Industrial Pump Bearing" (Master Price AED 240.0) added to job with override AED 290.0.
- Job Part Line persisted with Unit Price = AED 290.0, Line Total = AED 290.0.
- Catalog Part Master Price verified after job addition: remained strictly AED 240.0.
- Custom Part ("Heavy Duty Copper Fitting 1-inch", Qty 2, Unit Price AED 120.0) added: Line Total = AED 240.0, no inventory movement.
- Catalog stock quantity decremented by 1 for catalog part; custom part did not touch stock.

---

## Bulk Customer Import

### 1. Audit Findings
- **Customer Directory Gap:** `CustomersList.tsx` previously lacked a bulk import mechanism, requiring manual row-by-row registration.
- **Data Model Support:** Existing relational entities `Customer`, `Company`, and `CustomerLocation` already support full commercial client profiles, contact details, TRN numbers, and physical sites without requiring schema modifications.
- **Workflow Requirements:** Downloadable template (XLSX & CSV), multi-format parsing, server-side validation, deduplication against file and database, visual preview modal with status badges (`READY`, `EXISTS`, `ERROR`), and confirmed atomic insertion with immediate directory invalidation.

### 2. Files Changed
- `backend/src/Magnavolt.Application/Customers/BulkCustomerImportDto.cs`:
  - Created DTOs: `BulkCustomerImportRowDto`, `BulkCustomerImportPreviewRowDto`, `BulkCustomerImportPreviewResultDto`, `BulkCustomerImportExecuteRequestDto`, `BulkCustomerImportExecuteResultDto`.
- `backend/src/Magnavolt.Application/Common/Interfaces/ICustomerService.cs`:
  - Added `PreviewBulkImportAsync` and `ExecuteBulkImportAsync`.
- `backend/src/Magnavolt.Infrastructure/Services/CustomerService.cs`:
  - Implemented `PreviewBulkImportAsync`: Validates names, phones, emails; checks duplicates in uploaded batch; checks existing customers and companies in database; returns categorized preview.
  - Implemented `ExecuteBulkImportAsync`: Runs atomic transaction; resolves/creates companies (reusing existing matches); creates customers; creates primary customer locations; writes audit logs.
  - Added `CleanPhoneNumber` normalization helper.
- `backend/src/Magnavolt.Api/Controllers/CustomersController.cs`:
  - Added `[HttpGet("bulk-import/template")]`: Generates standard CSV template.
  - Added `[HttpPost("bulk-import/preview")]`: Runs validation and duplicate audit.
  - Added `[HttpPost("bulk-import/execute")]`: Executes safe batch import.
  - All bulk import endpoints secured with `[Authorize(Policy = "RequireAdmin")]`.
- `frontend/src/types/customer.types.ts`:
  - Added TypeScript interfaces for bulk import rows, preview results, execute request/response.
- `frontend/src/services/customerService.ts`:
  - Added `previewBulkImport`, `executeBulkImport`, and `downloadTemplateCsv`.
- `frontend/src/components/customers/CustomerBulkImportModal.tsx`:
  - Created full-featured modal with Excel (.xlsx) and CSV template download, drag-and-drop file upload, XLSX parsing, 4-metric statistics summary (Total, Ready, Existing, Errors), scrollable preview table with color-coded status badges, and confirmation execution.
- `frontend/src/pages/admin/CustomersList.tsx`:
  - Added "Import Customers" button in `AdminPageHeader` next to "Register Client Account".
  - Rendered `<CustomerBulkImportModal>` with TanStack Query invalidation.

### 3. API Changes
- `GET /api/customers/bulk-import/template` (Admin-only): Returns standard CSV template.
- `POST /api/customers/bulk-import/preview` (Admin-only): Returns row-by-row validation & duplicate audit.
- `POST /api/customers/bulk-import/execute` (Admin-only): Executes batch insertion with audit logging.

### 4. Security & RBAC
- All three bulk import endpoints require `RequireAdmin` authorization policy.
- Verified: Field technicians calling bulk import endpoints receive HTTP `403 Forbidden`.

### 5. Testing Results
- **Template Download:** Verified valid CSV template with correct headers and example row.
- **Validation:** Missing customer names, short phone numbers (<7 digits), and invalid emails flagged as `ERROR`.
- **Deduplication in File:** Identical phone numbers within the batch flagged as `EXISTS` (Duplicate in file).
- **Execution:** 3 valid customers imported atomically into `customers`, `companies`, and `customer_locations`.
- **Deduplication against DB:** Re-uploading the same customers flagged all rows as `EXISTS` with 0 duplicate records created.
- **Directory & Intake Flow:** Imported customers immediately listed in Customer Directory and successfully selected for both Standard Service (`SR-2026-0038`) and Quick Fix (`SR-2026-0039`) service tickets.


