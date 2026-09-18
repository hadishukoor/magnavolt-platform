# MAGNAVOLT Test Strategy & Verification Suites

**Document ID:** `MAGNAVOLT-TEST-STRATEGY-2026-V1.0`  
**Status:** `CURRENT / AUTHORITATIVE`  

---

## 1. Test Architecture & Quality Gates

The MAGNAVOLT quality assurance framework enforces multiple verification layers before code can be accepted or deployed:

```
┌────────────────────────────────────────────────────────┐
│               1. Static Code Analysis                  │
│   dotnet build (0 errors) | npx tsc -b (0 errors)      │
│   npm run lint (oxlint 0 errors, 0 warnings)           │
└───────────────────────────┬────────────────────────────┘
                            ▼
┌────────────────────────────────────────────────────────┐
│         2. Automated Integration & Security            │
│   - 20-Scenario Commercial Reconciliation Suite        │
│   - Security & RBAC Guards (CORS, 401/403, 10MB Files) │
│   - Database Backup & Restore Integrity Suite          │
└───────────────────────────┬────────────────────────────┘
                            ▼
┌────────────────────────────────────────────────────────┐
│           3. Interactive Browser Verification          │
│   - Puppeteer Headless Chrome Suite                    │
│   - Multi-Viewport (Desktop 1440px, Tablet, Mobile)    │
│   - Multi-Zoom (90%, 100%, 110%)                       │
│   - 0 Console Errors & 0 Runtime Exceptions Policy     │
└────────────────────────────────────────────────────────┘
```

---

## 2. Automated Test Suites

### 2.1 Master Commercial Reconciliation Suite (20 Scenarios)
- **Script:** `backend/tools/quotation_invoice_payment_reconciliation_test.py`
- **Execution Command:** `python3 backend/tools/quotation_invoice_payment_reconciliation_test.py`
- **Scope:**
  1. Service request creation and intake snapshotting.
  2. Diagnostic recording by assigned technician.
  3. Adding catalog and custom spare parts.
  4. Quotation generation with line-item and lump-sum labor charges.
  5. Exact 5% VAT and taxable math calculation.
  6. Direct quotation-to-invoice conversion (without approval prerequisite).
  7. QuickFix counter service walk-in invoice creation.
  8. Partial payment lifecycle, balance due reduction, and status progression (`PartiallyPaid` → `Paid`).
  9. Duplicate invoice prevention (409 Conflict).
  10. Customer Statement of Account (SOA) and aging calculation.
  11. Real-time Financial Dashboard revenue reconciliation.
  12. PDF binary generation verification for Quotations and Invoices.

### 2.2 Security & Infrastructure Guards Suite
- **Script:** `backend/tools/verify_security_guards.py`
- **Execution Command:** `python3 backend/tools/verify_security_guards.py`
- **Scope:**
  1. CORS origin filtering: verifies allowed origins receive header, disallowed origins receive `None`.
  2. Security headers: asserts `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`.
  3. Authentication & RBAC: unauthenticated request to `/api/audit-logs` returns 401; Technician access returns 403 Forbidden.
  4. File upload guards: `.exe` upload returns 400; file > 10MB returns 400; valid `.pdf` returns 200 OK.

### 2.3 Database Backup & Restore Integrity Suite
- **Script:** `backend/tools/verify_backup_restore.py`
- **Execution Command:** `python3 backend/tools/verify_backup_restore.py`
- **Scope:**
  1. Creates isolated database `magnavolt_restore_test`.
  2. Decompresses and imports latest `.sql.gz` dump.
  3. Verifies 100% row match across all 9 core tables (`companies`, `users`, `customers`, `parts`, `service_requests`, `quotations`, `invoices`, `document_sequences`, `audit_logs`).
  4. Verifies corporate data integrity: License `CN-6650361`, `trn_number` is `NULL`, location `Musaffah 32, Abu Dhabi`.
  5. Drops temporary database after validation.

### 2.4 Interactive Browser Verification Suite
- **Script:** `backend/tools/verify_final_reconciliation_browser.js`
- **Execution Command:** `node backend/tools/verify_final_reconciliation_browser.js`
- **Scope:**
  1. Admin portal UI login and session establishment.
  2. Multi-zoom rendering on Financial Dashboard (90%, 100%, 110%).
  3. Commercial Quotations ledger and detail view.
  4. Invoices & Payments ledger and detail view.
  5. Service Request Customer Job Card.
  6. Technician portal UI login and assigned job card workflow.
  7. Multi-viewport rendering across Desktop (1440×900), Tablet (800×1024), and Mobile (390×844).
  8. Console and runtime error listeners: asserts **0 console errors** and **0 uncaught exceptions**.
