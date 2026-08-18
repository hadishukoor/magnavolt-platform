# MAGNAVOLT PLATFORM — PERMANENT MANUAL TESTING WORKFLOW
## Comprehensive Browser-Based Multi-Role Manual Verification Protocol

**Document Version:** 1.0.0  
**Authority:** Official Manual QA Protocol  
**Permanent Location:** `docs/testing/MANUAL_TESTING_WORKFLOW.md`  
**Target Environment:** Local Development / Staging  
**Clean Baseline Prerequisite:** Database reset to clean zero-transaction baseline via `dotnet run --project backend/tools/DbReset`

---

## 1. PURPOSE & TEST SESSION RECORD

This manual testing protocol enables human quality assurance testers and stakeholders to systematically verify the MAGNAVOLT platform in a live browser environment. The workflow covers public client interactions, supervisory Admin ERP governance, field technician mobile workflows, server-authoritative commercial calculations, immutability locks, QuestPDF document generation, and financial dashboard reconciliation.

### Test Session Metadata
```text
================================================================================
TEST SESSION METADATA
================================================================================
Test Session Date:     ________________________________________
Lead QA Tester:        ________________________________________
Frontend URL:          http://localhost:3000
Backend API URL:       http://localhost:5042
Database Environment:  Local Development (MySQL 8.0+)
Git Commit Hash:       ________________________________________
Browser / Version:     ________________________________________
Operating System:      ________________________________________
================================================================================
```

### Development Test Credentials
> [!NOTE]
> Use only the approved development test accounts below. Never use or enter production credentials during testing.

| Role | Username | Password | Default Target Route | Assigned Staff Identity |
| :--- | :--- | :--- | :--- | :--- |
| **System Administrator** | `admin` | `admin123` | `/admin/dashboard` | Global Administration |
| **Field Technician 1** | `tech.ahmed` | `admin123` | `/tech/jobs` | Ahmed Rahman (Staff ID: 1) |
| **Field Technician 2** | `tech.saif` | `admin123` | `/tech/jobs` | Mohammed Saif (Staff ID: 2) |
| **Public User** | *Unauthenticated* | *N/A* | `/` | Anonymous Visitor |

---

## 2. TEST ENVIRONMENT PREFLIGHT CHECK

| Test ID | Role | Starting Condition | Exact Action | Expected Result | Result | Notes |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **ENV-01** | Tester | Terminal open at project root | Execute `dotnet run --project backend/tools/DbReset` | Terminal outputs: `Pristine zero-transaction baseline database reset completed successfully!` | `[ ] PASS`<br>`[ ] FAIL` | |
| **ENV-02** | Tester | Backend API starting | Execute `dotnet run --project backend/src/Magnavolt.Api` | Backend starts on `http://localhost:5042` with 0 crash errors. | `[ ] PASS`<br>`[ ] FAIL` | |
| **ENV-03** | Tester | Frontend dev server | Execute `cd frontend && npm run dev` | Vite starts on `http://localhost:3000`. | `[ ] PASS`<br>`[ ] FAIL` | |
| **ENV-04** | Tester | Browser open | Navigate to `http://localhost:3000` | Public home page loads cleanly. Open Browser Console (`F12`): 0 uncaught errors. | `[ ] PASS`<br>`[ ] FAIL` | |

---

## 3. ADMIN AUTHENTICATION & OPERATIONS TEST

| Test ID | Role | Starting Condition | Exact Action | Expected Result | Result | Notes |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **ADM-01** | Admin | At `/login` | Enter username `admin` and invalid password `wrongpass`. Click **Sign In**. | Login rejected with clear error toast/message. Not redirected. | `[ ] PASS`<br>`[ ] FAIL` | |
| **ADM-02** | Admin | At `/login` | Enter `admin` and `admin123`. Click **Sign In**. | Login succeeds. Redirected automatically to `/admin/dashboard`. Header displays official `<MagnavoltLogo />`. | `[ ] PASS`<br>`[ ] FAIL` | |
| **ADM-03** | Admin | At `/admin/dashboard` | Inspect KPI cards (Invoiced Revenue, Cash Collected, Accounts Receivable, Service Requests, Quotations, Invoices). | All financial metric values display natural zero baseline (`AED 0.00`) without crash or `NaN`. | `[ ] PASS`<br>`[ ] FAIL` | |
| **ADM-04** | Admin | At `/admin/dashboard` | Click sidebar links: **Service Requests**, **Quotations**, **Invoices**, **Spare Parts Catalog**, **Staff Directory**, **Company Settings**. | All admin pages load cleanly with 200 OK network responses and 0 console errors. | `[ ] PASS`<br>`[ ] FAIL` | |
| **ADM-05** | Admin | At `/admin/company-settings` | Update company address or phone and click **Save Settings**. | Settings update successfully; toast notification confirms save; backend reflects change. | `[ ] PASS`<br>`[ ] FAIL` | |
| **ADM-06** | Admin | At `/admin/dashboard` | Click user avatar/menu in top-right header and select **Sign Out**. | Logged out immediately. Auth token cleared from storage. Redirected to `/login`. | `[ ] PASS`<br>`[ ] FAIL` | |

---

## 4. TECHNICIAN AUTHENTICATION & OPERATIONS TEST

### 4A. Technician Ahmed (`tech.ahmed`)
| Test ID | Role | Starting Condition | Exact Action | Expected Result | Result | Notes |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **TEC-01** | Tech Ahmed | At `/login` | Enter `tech.ahmed` and `admin123`. Click **Sign In**. | Login succeeds. Automatically redirected to `/tech/jobs` (Field Technician Portal). | `[ ] PASS`<br>`[ ] FAIL` | |
| **TEC-02** | Tech Ahmed | At `/tech/jobs` | Inspect layout shell (Top navigation, bottom navigation bar, Quick Fix button). | Layout renders official `<MagnavoltLogo />`, profile badge "Ahmed Rahman", and thumb-accessible navigation tabs. | `[ ] PASS`<br>`[ ] FAIL` | |
| **TEC-03** | Tech Ahmed | At `/tech/jobs` | Click bottom nav tabs: **Jobs**, **Quick Fix**, **Quotations**, **Invoices**, **Parts Catalog**. | All technician portal pages load cleanly without console errors. | `[ ] PASS`<br>`[ ] FAIL` | |
| **TEC-04** | Tech Ahmed | At `/tech/parts` | Browse catalog and search for a part. | Read-only spare parts lookup renders part numbers, descriptions, stock quantities, and prices. No admin edit buttons appear. | `[ ] PASS`<br>`[ ] FAIL` | |
| **TEC-05** | Tech Ahmed | At `/tech/jobs` | Click Sign Out. | Logged out cleanly. Redirected to `/login`. | `[ ] PASS`<br>`[ ] FAIL` | |

### 4B. Technician Saif (`tech.saif`)
| Test ID | Role | Starting Condition | Exact Action | Expected Result | Result | Notes |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **TEC-06** | Tech Saif | At `/login` | Enter `tech.saif` and `admin123`. Click **Sign In**. | Login succeeds. Automatically redirected to `/tech/jobs` with profile badge "Mohammed Saif". | `[ ] PASS`<br>`[ ] FAIL` | |

---

## 5. TECHNICIAN RBAC & IDOR TENANCY SECURITY TEST

| Test ID | Role | Starting Condition | Exact Action | Expected Result | Result | Notes |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **SEC-01** | Tech Ahmed | Logged in as `tech.ahmed` | Manually type URL `http://localhost:3000/admin/dashboard` in browser address bar. | Route guard intercepts and redirects back to `/tech/jobs` or displays access denied. Admin UI is not rendered. | `[ ] PASS`<br>`[ ] FAIL` | |
| **SEC-02** | Tech Ahmed | Logged in as `tech.ahmed` | Manually type URL `http://localhost:3000/admin/company-settings`. | Redirected away from admin route. Admin settings are not accessible. | `[ ] PASS`<br>`[ ] FAIL` | |
| **SEC-03** | Tech Ahmed | Logged in as `tech.ahmed` | In browser DevTools Console, execute `fetch('/api/company/settings', { headers: { 'Authorization': 'Bearer ' + token } })`. | Backend independently rejects with **HTTP 403 Forbidden**. | `[ ] PASS`<br>`[ ] FAIL` | |
| **SEC-04** | Tech Ahmed | Logged in as `tech.ahmed` | In browser DevTools Console, execute `fetch('/api/dashboard/summary', { headers: { 'Authorization': 'Bearer ' + token } })`. | Backend independently rejects with **HTTP 403 Forbidden**. | `[ ] PASS`<br>`[ ] FAIL` | |
| **SEC-05** | Tech Ahmed | Logged in as `tech.ahmed` | Attempt to record diagnosis on a Service Request assigned to Tech Saif (`POST /api/servicerequests/{saif_id}/diagnosis`). | Backend independently rejects with **HTTP 403 Forbidden** (`Auth.Forbidden`). | `[ ] PASS`<br>`[ ] FAIL` | |
| **SEC-06** | Tech Ahmed | Logged in as `tech.ahmed` | Attempt to download invoice PDF for Tech Saif's job (`GET /api/invoices/{saif_invoice_id}/pdf`). | Backend independently rejects with **HTTP 403 Forbidden** (`Access.Forbidden`). | `[ ] PASS`<br>`[ ] FAIL` | |
| **SEC-07** | Anonymous | Logged out | Attempt to access `http://localhost:5042/api/dashboard/summary` directly. | Backend rejects with **HTTP 401 Unauthorized**. | `[ ] PASS`<br>`[ ] FAIL` | |

---

## 6. PUBLIC CUSTOMER PORTAL & REGRESSION TEST

| Test ID | Role | Starting Condition | Exact Action | Expected Result | Result | Notes |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **PUB-01** | Anonymous | Browser at `http://localhost:3000/` | Navigate to **Home**, **Services**, **Spare Parts**, **Refurbished Machines**, **About**, **Contact**. | All public pages load instantly with high-fidelity branding, images, and 0 console errors. | `[ ] PASS`<br>`[ ] FAIL` | |
| **PUB-02** | Anonymous | At `http://localhost:3000/request-service` | Fill out the public booking form (Customer Name, Phone `+971 50 111 2233`, Email, Equipment Type, Issue Description). Submit form. | Request submits cleanly. Success screen appears displaying generated Reference Code (e.g. `SR-2026-0001`). | `[ ] PASS`<br>`[ ] FAIL` | |
| **PUB-03** | Anonymous | At `/spare-parts` | Browse catalog, search for parts, click **Order Inquiry**. | Modal / inquiry form opens with part details pre-filled. | `[ ] PASS`<br>`[ ] FAIL` | |
| **PUB-04** | Anonymous | On any public page | Click header/footer phone number (`tel:`) and WhatsApp floating button. | Links properly format telephone URI and WhatsApp click-to-chat API (`https://wa.me/97148889900`). | `[ ] PASS`<br>`[ ] FAIL` | |
| **PUB-05** | Anonymous | At `http://localhost:3000/admin/dashboard` | Attempt to navigate directly to protected route without logging in. | Intercepted and redirected to `/login`. Admin UI is completely hidden. | `[ ] PASS`<br>`[ ] FAIL` | |

---

## 7. STANDARD SERVICE REQUEST WORKFLOW TEST

### Step-by-Step E2E Lifecycle
```text
[1. Request Ingestion] ➔ [2. Admin Assigns Tech Ahmed] ➔ [3. Tech Ahmed Logs Diagnosis] ➔
[4. Tech/Admin Creates Quotation] ➔ [5. Admin Approves Quote] ➔ [6. Convert to Draft Invoice] ➔
[7. Edit Draft Items & Discounts] ➔ [8. Finalize Invoice] ➔ [9. Record Payments] ➔ [10. Complete Service]
```

| Test ID | Role | Starting Condition | Exact Action | Expected Result | Result | Notes |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **STD-01** | Public | At `/request-service` | Submit service request for "Grand Gulf Laundry LLC", Phone `+971 50 998 8776`, Issue "Washer motor excessive vibration". | Booking created with Reference Code (e.g. `SR-2026-0001`). | `[ ] PASS`<br>`[ ] FAIL` | |
| **STD-02** | Admin | Logged in at `/admin/servicerequests` | Open the ingested service request ticket. | Ticket details load showing customer phone, company name, problem description, status `PendingReview`. | `[ ] PASS`<br>`[ ] FAIL` | |
| **STD-03** | Admin | In Ticket Detail | Click **Assign Staff Member**, select **Ahmed Rahman**, click **Confirm Assignment**. | Ticket updates: Assigned Staff shows "Ahmed Rahman"; Status changes to `InspectionRequired`. | `[ ] PASS`<br>`[ ] FAIL` | |
| **STD-04** | Tech Ahmed | Logged in at `/tech/jobs` | Open the newly assigned service job. | Job appears in Ahmed's active jobs feed. Job workspace opens with customer contact actions (`tel:`, WhatsApp). | `[ ] PASS`<br>`[ ] FAIL` | |
| **STD-05** | Tech Ahmed | In Tech Job Workspace | Click **Log Findings & Diagnosis**. Enter diagnostic notes and 3.5 estimated labor hours. Submit. | Diagnosis saved successfully. Status advances to `QuotationPending` / `InDiagnosis`. | `[ ] PASS`<br>`[ ] FAIL` | |
| **STD-06** | Tech Ahmed | In Tech Job Workspace | Click **Create Commercial Quotation**. Add Line 1: Solenoid Valve ($450\text{ AED}$), Line 2: Labor ($900\text{ AED}$). Discount: $150\text{ AED}$. Submit. | Quotation created. Server calculates: Subtotal $1350\text{ AED}$, Discount $-150\text{ AED}$, Taxable $1200\text{ AED}$, VAT $60\text{ AED}$, Grand Total $1260\text{ AED}$. | `[ ] PASS`<br>`[ ] FAIL` | |
| **STD-07** | Admin | Logged in at `/admin/quotations/:id` | Review created quotation. Click **Approve Quotation**. | Quotation status changes to `Approved`. Linked Service Request status automatically cascades to `InProgress`. | `[ ] PASS`<br>`[ ] FAIL` | |
| **STD-08** | Admin | In Quotation Detail | Click **Convert to Invoice ➔**. Select payment terms `Net 30 Days`. | Draft Invoice created (`INV-2026-0001`) with status `Draft (Unfinalized)`. | `[ ] PASS`<br>`[ ] FAIL` | |
| **STD-09** | Admin | In Invoice Detail (`/admin/invoices/:id`) | Click **Edit Items**. Add Item 3: Safety Calibration ($250\text{ AED}$). Click **Save Items**. | Invoice items updated. Gross Subtotal updates to $1600.00\text{ AED}$. | `[ ] PASS`<br>`[ ] FAIL` | |
| **STD-10** | Admin | In Invoice Detail | Click **Edit Terms**. Set Discount to $100.00\text{ AED}$, VAT to `5% Applied`. Click **Save Terms**. | Server calculates: Subtotal $1600\text{ AED}$, Discount $-100\text{ AED}$, Taxable $1500\text{ AED}$, VAT $75\text{ AED}$, Total $1575.00\text{ AED}$. | `[ ] PASS`<br>`[ ] FAIL` | |
| **STD-11** | Admin | In Invoice Detail | Click **FINALIZE & ISSUE ➔**. Confirm dialog. | Invoice finalized. Status changes to `Issued (Unpaid)`. Status badge displays `Immutable Snapshot` with lock icon. Edit buttons disappear. | `[ ] PASS`<br>`[ ] FAIL` | |
| **STD-12** | Admin | In Finalized Invoice | Attempt to modify items or discount. | Modification controls are hidden. Backend rejects any direct edit requests with `Invoice.Locked` (HTTP 400). | `[ ] PASS`<br>`[ ] FAIL` | |
| **STD-13** | Admin | In Finalized Invoice | Click **RECORD PAYMENT ➔**. Amount: $575.00\text{ AED}$, Method: `Bank Transfer`, Ref: `TXN-CBD-001`. Submit. | Payment recorded. Invoice status updates to `Partially Paid`. Amount Settled: $575.00\text{ AED}$, Balance Due: $1000.00\text{ AED}$. Payment ledger displays transaction. | `[ ] PASS`<br>`[ ] FAIL` | |
| **STD-14** | Admin | In Partially Paid Invoice | Click **RECORD PAYMENT ➔**. Amount: $1000.00\text{ AED}$, Method: `Cheque`, Ref: `CHQ-FAB-901`. Submit. | Payment recorded. Status changes to `Paid`. Amount Settled: $1575.00\text{ AED}$, Balance Due: $0.00\text{ AED}$. Record Payment button disappears. | `[ ] PASS`<br>`[ ] FAIL` | |
| **STD-15** | Admin / Tech | In Ticket Detail | Complete the service request. | Service request marked `Completed`. Commercial traceability card shows linked Quote and Paid Invoice. | `[ ] PASS`<br>`[ ] FAIL` | |

---

## 8. QUICK FIX FIELD WORKFLOW TEST

| Test ID | Role | Starting Condition | Exact Action | Expected Result | Result | Notes |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **QFX-01** | Tech Ahmed | Logged in at `/tech/quickfix` | Click **Quick Fix** in navigation. | Rapid Quick Fix screen opens with customer fields, scope of work, labor charge, parts picker, discount, and VAT toggle. | `[ ] PASS`<br>`[ ] FAIL` | |
| **QFX-02** | Tech Ahmed | At `/tech/quickfix` | Enter Customer: "Al Nuaimi Laundromat", Scope: "Emergency valve replacement", Labor: $300.00\text{ AED}$, Part: Heating Element ($750.00\text{ AED}$), Discount: $50.00\text{ AED}$, VAT: `5% Enabled`, Payment Method: `Cash`, Immediate Settlement: $1050.00\text{ AED}$. Click **Execute Quick Fix & Issue Invoice**. | Immediate execution completes. Direct Invoice (`INV-2026-0002`) generated with status `Paid`. Service Request created with status `Completed` (`ServiceType = QuickFix`). | `[ ] PASS`<br>`[ ] FAIL` | |
| **QFX-03** | Tech Ahmed | On Quick Fix Success Screen | Click **Download Tax Invoice PDF**. | QuestPDF document downloads immediately with valid PDF format showing $1050.00\text{ AED}$ paid in full with zero balance due. | `[ ] PASS`<br>`[ ] FAIL` | |
| **QFX-04** | Admin | Logged in at `/admin/servicerequests` | Inspect Service Requests table. | Quick Fix job appears with prominent `⚡ QUICK FIX` badge. Detail page renders Quick Fix execution banner and direct link to generated invoice. | `[ ] PASS`<br>`[ ] FAIL` | |

---

## 9. COMMERCIAL QUOTATIONS TEST

| Test ID | Role | Starting Condition | Exact Action | Expected Result | Result | Notes |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **QOT-01** | Admin | Logged in at `/admin/quotations` | Inspect quotations ledger. | Quotations list renders columns: Quote #, Customer, Service Ref, Date, Subtotal, Discount, VAT, Grand Total, Status badge. | `[ ] PASS`<br>`[ ] FAIL` | |
| **QOT-02** | Admin | In Quotation Detail | Inspect financial summary box. | Renders complete mathematical breakdown: Subtotal $\to$ Discount $\to$ Taxable Subtotal $\to$ 5% VAT $\to$ Grand Total. | `[ ] PASS`<br>`[ ] FAIL` | |
| **QOT-03** | Admin | In Quotation Detail | Click **Download PDF**. | QuestPDF Quotation downloads with official MAGNAVOLT letterhead, scope summary, itemized table, and proposal terms. No payment remittance or balance due sections appear. | `[ ] PASS`<br>`[ ] FAIL` | |
| **QOT-04** | Admin | At `/admin/dashboard` | Verify quotation figures vs dashboard financial revenue. | Active or approved quotations do **NOT** contribute to Invoiced Revenue, Collected Cash, or Accounts Receivable totals. | `[ ] PASS`<br>`[ ] FAIL` | |

---

## 10. INVOICE LIFECYCLE & FINALIZATION IMMUTABILITY TEST

| Test ID | Role | Starting Condition | Exact Action | Expected Result | Result | Notes |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **INV-01** | Admin | In Draft Invoice | Inspect Draft mode banner and available actions. | Notice banner displays: "Draft Invoice — Commercial Terms Open For Adjustment". Buttons **Edit Items**, **Edit Terms**, and **Finalize & Issue** are visible. | `[ ] PASS`<br>`[ ] FAIL` | |
| **INV-02** | Admin | In Draft Invoice | Click **Finalize & Issue ➔**. Confirm the dialog. | Status transitions from `Draft` to `Issued`. The invoice is sealed. | `[ ] PASS`<br>`[ ] FAIL` | |
| **INV-03** | Admin | In Finalized Invoice | Attempt to edit line items or change commercial discount. | Edit buttons are replaced with **Record Payment ➔** and **Download PDF**. No line item modifications are permitted. | `[ ] PASS`<br>`[ ] FAIL` | |
| **INV-04** | Admin | In Finalized Invoice | Inspect Payment Transactions History table at bottom of page. | Table displays recorded transactions with columns: Date, Method, Reference Code, Amount (AED), and Notes. | `[ ] PASS`<br>`[ ] FAIL` | |

---

## 11. PAYMENT METHODS VERIFICATION TEST

| Test ID | Method | Starting Condition | Exact Action | Expected Result | Result | Notes |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **PMT-01** | **Cash** | In Finalized Invoice | Record payment selecting `Cash`. | Payment recorded; balance decreases by cash amount; ledger lists method as `Cash`. | `[ ] PASS`<br>`[ ] FAIL` | |
| **PMT-02** | **Card** | In Finalized Invoice | Record payment selecting `Card` with POS authorization reference. | Payment recorded; ledger lists method as `Card` with transaction reference code. | `[ ] PASS`<br>`[ ] FAIL` | |
| **PMT-03** | **Bank Transfer** | In Finalized Invoice | Record payment selecting `Bank Transfer` with CBD/FAB bank reference. | Payment recorded; ledger lists method as `Bank Transfer`. | `[ ] PASS`<br>`[ ] FAIL` | |
| **PMT-04** | **Cheque** | In Finalized Invoice | Record payment selecting `Cheque` with corporate cheque number. | Payment recorded; ledger lists method as `Cheque` with cheque number. | `[ ] PASS`<br>`[ ] FAIL` | |
| **PMT-05** | **Credit Sale** | In Invoice / Quick Fix | Select `Credit Sale` terms agreement. | Deferred terms recorded; **$0.00\text{ AED}$** counted as settled; full balance due remains; zero fake payments created. | `[ ] PASS`<br>`[ ] FAIL` | |

---

## 12. COMMERCIAL DISCOUNTS & UAE 5% VAT ARITHMETIC TEST

### Test Case A: Standard Discount + 5% VAT
- **Gross Subtotal:** $1,000.00\text{ AED}$
- **Commercial Discount:** $100.00\text{ AED}$
- **Taxable Subtotal:** $900.00\text{ AED}$ ($\text{Subtotal} - \text{Discount}$)
- **UAE VAT (5%):** $45.00\text{ AED}$ ($900 \times 0.05$)
- **Grand Total:** $945.00\text{ AED}$ ($900 + 45$)

| Test ID | Role | Starting Condition | Exact Action | Expected Result | Result | Notes |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **VAT-01** | Admin | In Draft Invoice | Set Subtotal $1000\text{ AED}$, Discount $100\text{ AED}$, VAT `5% Enabled`. | Taxable Subtotal displays $900.00\text{ AED}$, VAT displays $45.00\text{ AED}$, Total displays $945.00\text{ AED}$. | `[ ] PASS`<br>`[ ] FAIL` | |
| **VAT-02** | Admin | In Draft Invoice | Toggle VAT to `Exempt / Disabled`. | Taxable Subtotal displays $900.00\text{ AED}$, VAT displays $0.00\text{ AED}$, Total displays $900.00\text{ AED}$. | `[ ] PASS`<br>`[ ] FAIL` | |
| **VAT-03** | Admin | In Draft Invoice | Attempt to enter Discount $1200.00\text{ AED}$ (exceeding subtotal $1000\text{ AED}$). | Validation error displayed: discount cannot exceed subtotal. Save blocked. | `[ ] PASS`<br>`[ ] FAIL` | |
| **VAT-04** | Admin | In Draft Invoice | Attempt to enter negative discount ($-50\text{ AED}$). | Input rejects negative value or resets to zero. | `[ ] PASS`<br>`[ ] FAIL` | |

---

## 13. PARTIAL PAYMENT & SETTLEMENT BALANCE TEST

- **Invoice Total:** $1,000.00\text{ AED}$
- **Payment 1 (Partial):** $400.00\text{ AED}$ $\implies$ Amount Paid = $400.00\text{ AED}$, Balance Due = $600.00\text{ AED}$, Status = `Partially Paid`
- **Payment 2 (Final):** $600.00\text{ AED}$ $\implies$ Amount Paid = $1,000.00\text{ AED}$, Balance Due = $0.00\text{ AED}$, Status = `Paid`

| Test ID | Role | Starting Condition | Exact Action | Expected Result | Result | Notes |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **PPT-01** | Admin | In Issued Invoice ($1000\text{ AED}$) | Record Payment 1 of $400.00\text{ AED}$. | Invoice status updates to `Partially Paid`. Amount Paid = $400.00\text{ AED}$, Balance Due = $600.00\text{ AED}$. | `[ ] PASS`<br>`[ ] FAIL` | |
| **PPT-02** | Admin | In Partially Paid Invoice | Record Payment 2 of $600.00\text{ AED}$. | Invoice status updates to `Paid`. Amount Paid = $1000.00\text{ AED}$, Balance Due = $0.00\text{ AED}$. Record Payment button disappears. | `[ ] PASS`<br>`[ ] FAIL` | |
| **PPT-03** | Admin | In Partially Paid Invoice | Attempt to record payment exceeding remaining balance (e.g. $800\text{ AED}$ when balance is $600\text{ AED}$). | Modal enforces max allowed payment ($600\text{ AED}$). Overpayment rejected. | `[ ] PASS`<br>`[ ] FAIL` | |

---

## 14. CREDIT SALE DEFERRED ACCOUNTS RECEIVABLE TEST

- **Invoice Total:** $2,000.00\text{ AED}$ (Payment Terms: `Credit Sale`)
- **Initial State:** Amount Paid = $0.00\text{ AED}$, Balance Due = $2,000.00\text{ AED}$, Status = `Credit Sale (Deferred AR)`
- **Payment 1 (Partial):** $500.00\text{ AED}$ $\implies$ Amount Paid = $500.00\text{ AED}$, Balance Due = $1,500.00\text{ AED}$
- **Payment 2 (Settlement):** $1,500.00\text{ AED}$ $\implies$ Amount Paid = $2,000.00\text{ AED}$, Balance Due = $0.00\text{ AED}$, Status = `Paid`

| Test ID | Role | Starting Condition | Exact Action | Expected Result | Result | Notes |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **CSL-01** | Admin / Tech | In Quick Fix / Invoice | Create invoice with payment terms `Credit Sale` ($2000\text{ AED}$). | Invoice created. Purple Credit Sale banner displayed: "CREDIT SALE — DEFERRED ACCOUNTS RECEIVABLE TERMS". Amount Paid is **$0.00\text{ AED}$**, Balance Due is **$2000.00\text{ AED}$**. | `[ ] PASS`<br>`[ ] FAIL` | |
| **CSL-02** | Admin | At `/admin/dashboard` | Check Accounts Receivable KPI card. | Accounts Receivable increases by $2000.00\text{ AED}$. Cash Collected is unchanged ($0.00\text{ AED}$). | `[ ] PASS`<br>`[ ] FAIL` | |
| **CSL-03** | Admin | In Credit Sale Invoice | Record subsequent partial payment of $500.00\text{ AED}$ via Bank Transfer. | Amount Paid updates to $500.00\text{ AED}$, Balance Due updates to $1500.00\text{ AED}$. Dashboard Collected Cash increases by $500\text{ AED}$, AR decreases by $500\text{ AED}$. | `[ ] PASS`<br>`[ ] FAIL` | |
| **CSL-04** | Admin | In Credit Sale Invoice | Record final payment of $1500.00\text{ AED}$ via Cheque. | Status changes to `Paid`. Balance Due is $0.00\text{ AED}$. AR clears completely. | `[ ] PASS`<br>`[ ] FAIL` | |

---

## 15. FINANCIAL DASHBOARD MATHEMATICAL PARITY TEST

> [!IMPORTANT]
> **The Core Mathematical Invariant Must Always Hold:**
> $$\text{Total Invoiced (AED)} = \text{Total Cash Collected (AED)} + \text{Total Outstanding Accounts Receivable (AED)}$$

| Test ID | Role | Starting Condition | Exact Action | Expected Result | Result | Notes |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **DSH-01** | Admin | At `/admin/dashboard` | Inspect **Total Invoiced**, **Total Cash Received**, and **Total Accounts Receivable**. | $\text{Total Invoiced} = \text{Total Received} + \text{Total Outstanding}$ matches to 2 decimal places. | `[ ] PASS`<br>`[ ] FAIL` | |
| **DSH-02** | Admin | At `/admin/dashboard` | Compare Dashboard figures against sum of all non-cancelled, non-draft invoices in `/admin/invoices`. | Sum of Grand Totals in Invoices Ledger strictly equals Total Invoiced KPI. Sum of Balances strictly equals Total AR KPI. | `[ ] PASS`<br>`[ ] FAIL` | |
| **DSH-03** | Admin | In `/admin/invoices` | Create a new Draft Invoice (unfinalized). Check Dashboard. | Draft invoice does **NOT** increment Invoiced Revenue or Accounts Receivable. | `[ ] PASS`<br>`[ ] FAIL` | |
| **DSH-04** | Admin | In `/admin/quotations` | Create a new Quotation for $5000\text{ AED}$. Check Dashboard. | Quotation does **NOT** contaminate or increment financial totals. | `[ ] PASS`<br>`[ ] FAIL` | |

---

## 16. SPARE PARTS INVENTORY & LOW STOCK ALERTS TEST

| Test ID | Role | Starting Condition | Exact Action | Expected Result | Result | Notes |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **PRT-01** | Admin | At `/admin/parts` | Click **Add New Part**. Part Name: "Drain Solenoid Valve", Stock: 10, Min Stock: 4, Price: $450\text{ AED}$. Submit. | Part created in catalog. Stock status displays `In Stock` (10 units). | `[ ] PASS`<br>`[ ] FAIL` | |
| **PRT-02** | Admin | At `/admin/parts` | Click **Add New Part**. Part Name: "Heavy Heating Element", Stock: 2, Min Stock: 5, Price: $750\text{ AED}$. Submit. | Part created with stock (2) below threshold (5). Stock status badge displays `Low Stock`. | `[ ] PASS`<br>`[ ] FAIL` | |
| **PRT-03** | Admin | At `/admin/dashboard` | Inspect **Low Stock Inventory Alerts** card on Dashboard. | "Heavy Heating Element" appears in alert table with Suggested Reorder Quantity calculated from database. | `[ ] PASS`<br>`[ ] FAIL` | |
| **PRT-04** | Admin | At `/admin/parts` | Click **Adjust Stock** on part, set new stock to 15. Submit. | Stock quantity updates to 15; low stock alert disappears from dashboard. | `[ ] PASS`<br>`[ ] FAIL` | |

---

## 17. QUESTPDF DOCUMENT GENERATION & VISUAL QA TEST

| Test ID | Document | Starting Condition | Exact Action | Expected Result | Result | Notes |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **PDF-01** | Quotation PDF | In Quotation Detail | Click **Download PDF**. Open downloaded file in PDF viewer. | Document renders official letterhead, Quotation #, Client TRN, Scope, Line Items table, Subtotal, Discount, Taxable Subtotal, 5% VAT, and Grand Total. No payment section. | `[ ] PASS`<br>`[ ] FAIL` | |
| **PDF-02** | Standard Invoice PDF | In Finalized Invoice | Click **Download PDF**. Open downloaded file. | Document renders `COMMERCIAL INVOICE`, Invoice #, Linked Service Request #, Quotation Ref, Bank Remittance Box (CBD/FAB details), Line Items, VAT breakdown, Amount Paid, and Balance Due. | `[ ] PASS`<br>`[ ] FAIL` | |
| **PDF-03** | Quick Fix Invoice PDF | In Quick Fix Invoice | Click **Download PDF**. Open downloaded file. | Header indicates `QUICK FIX DIRECT WORK ORDER`. Items render parts and labor charges. Settlement displays full payment or deferred Credit Sale terms. | `[ ] PASS`<br>`[ ] FAIL` | |
| **PDF-04** | Credit Sale Invoice PDF | In Credit Sale Invoice | Click **Download PDF**. Open downloaded file. | Payment terms explicitly state `Credit Sale`. Amount Paid = $0.00\text{ AED}$, Balance Due = full invoice total. | `[ ] PASS`<br>`[ ] FAIL` | |
| **PDF-05** | Paid Invoice PDF | In Fully Paid Invoice | Click **Download PDF**. Open downloaded file. | Settlement summary displays Amount Paid = full Grand Total, Balance Due = $0.00\text{ AED}$. | `[ ] PASS`<br>`[ ] FAIL` | |

---

## 18. MOBILE TECHNICIAN UX & VIEWPORT RESPONSIVE TEST

| Test ID | Viewport | Starting Condition | Exact Action | Expected Result | Result | Notes |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **MOB-01** | **Mobile (390 × 844)** | Tech Ahmed logged in on mobile / responsive mode | Inspect `/tech/jobs`, bottom navigation bar, Quick Fix action button. | Bottom navigation bar is fixed at bottom with thumb-accessible touch targets ($\ge 44\text{px}$). Elevated Quick Fix button is centered. No horizontal scrolling. | `[ ] PASS`<br>`[ ] FAIL` | |
| **MOB-02** | **Mobile (390 × 844)** | In Tech Job Workspace | Test 1-click **Call** button (`tel:`) and **WhatsApp** button. | Call button prompts phone dialer. WhatsApp button opens chat with pre-filled ticket message. | `[ ] PASS`<br>`[ ] FAIL` | |
| **MOB-03** | **Mobile (390 × 844)** | At `/tech/quickfix` | Fill out and submit Quick Fix on mobile screen. | All input fields, spare parts selector, labor charge, and payment buttons fit screen without horizontal overflow or clipped text. | `[ ] PASS`<br>`[ ] FAIL` | |
| **MOB-04** | **Tablet (800 × 1024)** | Tech Ahmed logged in on tablet | Rotate between portrait and landscape. | Sidebar/navigation adapts responsively. Grid columns format cleanly. | `[ ] PASS`<br>`[ ] FAIL` | |
| **MOB-05** | **Desktop (1440 × 900)** | Tech Ahmed logged in on desktop | View `/tech/jobs` and `/tech/invoices`. | Desktop sidebar expands with full navigation labels. Tables render cleanly with ample white space. | `[ ] PASS`<br>`[ ] FAIL` | |

---

## 19. PUBLIC WEBSITE UX & RESPONSIVE REGRESSION TEST

| Test ID | Viewport | Starting Condition | Exact Action | Expected Result | Result | Notes |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **REG-01** | **Mobile (390 × 844)** | At `http://localhost:3000/` | Click hamburger menu icon in header. | Off-canvas mobile navigation drawer slides out smoothly with links to all public pages. Closes when clicking a link or close icon. | `[ ] PASS`<br>`[ ] FAIL` | |
| **REG-02** | **Mobile (390 × 844)** | On public pages | Inspect floating action buttons (Phone and WhatsApp). | Floating call and WhatsApp action buttons remain fixed at bottom-right without obscuring page content or footer. | `[ ] PASS`<br>`[ ] FAIL` | |
| **REG-03** | **Desktop (1440 × 900)** | At `http://localhost:3000/` | Scroll from hero section down to footer. | High-resolution brand assets, typography, cards, and CTA buttons render with smooth hover micro-animations. | `[ ] PASS`<br>`[ ] FAIL` | |

---

## 20. PRINT LAYOUT & MEDIA QUERY TEST

| Test ID | Page | Starting Condition | Exact Action | Expected Result | Result | Notes |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **PRN-01** | Public Home | At `http://localhost:3000/` | Press `Ctrl+P` / `Cmd+P` to open Print Preview. | Header, main content, and footer format cleanly for print. Floating call/WhatsApp buttons are intentionally hidden via `@media print`. | `[ ] PASS`<br>`[ ] FAIL` | |
| **PRN-02** | Admin Invoice Detail | At `/admin/invoices/:id` | Press `Ctrl+P` / `Cmd+P` to open Print Preview. | Enterprise letterhead document formats cleanly. Sidebar, top navigation, action buttons, and modal dialogs are hidden. | `[ ] PASS`<br>`[ ] FAIL` | |

---

## 21. POST-TESTING CLEAN BASELINE GOVERNANCE

| Test ID | Role | Starting Condition | Exact Action | Expected Result | Result | Notes |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **CLN-01** | Tester | Testing completed | Open terminal and execute `dotnet run --project backend/tools/DbReset`. | Reset command executes successfully. Output: `Pristine zero-transaction baseline database reset completed successfully!`. | `[ ] PASS`<br>`[ ] FAIL` | |
| **CLN-02** | Admin | Log in as `admin` at `/admin/dashboard` | Inspect all KPI cards and data tables. | All counts (Service Requests, Quotations, Invoices, Payments, Spare Parts Orders) return to **`0`**. Financial revenue, collections, and AR return to **`AED 0.00`**. | `[ ] PASS`<br>`[ ] FAIL` | |
| **CLN-03** | Admin | At `/admin/staff` and `/admin/company-settings` | Inspect staff members and master company profile. | Master company entity (`MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C`) and staff records (`Ahmed Rahman`, `Mohammed Saif`, `Faisal Khan`) remain intact. | `[ ] PASS`<br>`[ ] FAIL` | |

---

## 22. FINAL MANUAL TEST ACCEPTANCE SUMMARY & SIGN-OFF

### Section Acceptance Summary
```text
================================================================================
SECTION ACCEPTANCE RESULTS
================================================================================
Section 2: Test Environment Check:                       [ ] PASS   [ ] FAIL
Section 3: Admin Authentication & Operations:            [ ] PASS   [ ] FAIL
Section 4: Technician Authentication & Operations:       [ ] PASS   [ ] FAIL
Section 5: Technician RBAC & IDOR Security:              [ ] PASS   [ ] FAIL
Section 6: Public Customer Portal & Regression:          [ ] PASS   [ ] FAIL
Section 7: Standard Service Request Workflow:            [ ] PASS   [ ] FAIL
Section 8: Quick Fix Field Workflow:                     [ ] PASS   [ ] FAIL
Section 9: Commercial Quotations Management:             [ ] PASS   [ ] FAIL
Section 10: Invoice Lifecycle & Immutability:            [ ] PASS   [ ] FAIL
Section 11: Payment Methods Verification:                [ ] PASS   [ ] FAIL
Section 12: Commercial Discounts & UAE 5% VAT:           [ ] PASS   [ ] FAIL
Section 13: Partial Payment & Settlement Balances:       [ ] PASS   [ ] FAIL
Section 14: Credit Sale Deferred AR & Settlement:        [ ] PASS   [ ] FAIL
Section 15: Financial Dashboard Mathematical Parity:     [ ] PASS   [ ] FAIL
Section 16: Spare Parts Inventory & Stock Alerts:        [ ] PASS   [ ] FAIL
Section 17: QuestPDF Binary Document Generation:         [ ] PASS   [ ] FAIL
Section 18: Mobile Technician UX & Viewports:            [ ] PASS   [ ] FAIL
Section 19: Public Website UX & Responsive Regression:   [ ] PASS   [ ] FAIL
Section 20: Print Layout & Media Queries:                [ ] PASS   [ ] FAIL
Section 21: Post-Testing Clean Baseline Governance:      [ ] PASS   [ ] FAIL
================================================================================
```

### Overall Manual QA Acceptance Decision
- [ ] **ACCEPTED FOR PRODUCTION BASELINE RELEASE**
- [ ] **ACCEPTED WITH NON-BLOCKING MINOR OBSERVATIONS**
- [ ] **REJECTED (BLOCKING DEFECTS IDENTIFIED)**

### QA Tester Sign-off
```text
QA Lead Name:        ________________________________________
Signature:           ________________________________________
Date of Sign-off:    ________________________________________
```

---
*End of Manual Testing Workflow.*
