# MAGNAVOLT — Comprehensive Testing & Verification Strategy

**Document ID:** `MAGNAVOLT-DEV-TEST-2026-V1.0`
**Status:** `CURRENT / AUTHORITATIVE`
**Classification:** Quality Assurance & Testing Guide

---

## 1. Testing Philosophy & Quality Gates

MAGNAVOLT enforces a multi-tiered testing and verification strategy combining static analysis, automated unit tests, cross-scenario reconciliation suites, browser automation, and manual QA protocols.

No release may be deployed to production without passing all quality gates:

```
[ Code Change ]
       │
       ▼
[ Static Analysis & Build Gate ]
- Backend: dotnet build (0 errors)
- Frontend: oxlint (0 warnings, 0 errors)
- TypeScript: npx tsc -b (0 errors)
- Bundle: npm run build (Success)
       │
       ▼
[ Automated Functional & Security Suites ]
- Master 20-Scenario Commercial Reconciliation Suite (100% Pass)
- Security & RBAC Guard Suite (100% Pass)
- Backup & Live Database Restore Integrity Suite (100% Pass)
       │
       ▼
[ Interactive Browser Automation (Puppeteer) ]
- 0 Console Errors, 0 Uncaught Exceptions
- Responsive layout across Desktop (1440px), Tablet (800px), Mobile (390px)
       │
       ▼
[ Production Deployment Sign-Off ]
```

---

## 2. Automated Test Suites (`backend/tools/`)

### 2.1 Master Commercial Reconciliation Suite (20 Scenarios)
- **Script:** `backend/tools/quotation_invoice_payment_reconciliation_test.py`
- **Scope:** Simulates complete operational lifecycles across 20 distinct business scenarios:
  1. Standard Intake $\rightarrow$ Inspection $\rightarrow$ Quote $\rightarrow$ Approval $\rightarrow$ Repair $\rightarrow$ Invoice.
  2. Quick Fix in-place conversion on active ticket.
  3. Standalone walk-in counter Quick Fix.
  4. Multi-item quotations separating Labor and Spare Parts.
  5. 5% UAE VAT calculations and gross total rounding.
  6. Direct partial invoice payments and remaining balance calculations.
  7. Customer advance payment allocation.
  8. Credit Note issuance and balance deduction.
  9. Debit Note supplemental billing.
  10. Debt write-offs.
  11. Customer Statement of Account (SOA) balance reconciliation.
  12. Accounts receivable aging buckets (Current, 30, 60, 90+ days).
  13. Spare parts inventory deduction and `stock_movements` verification.
  14. Concurrency sequence locking under parallel execution.
  15. File upload size limit and extension blocking.
  16. QuestPDF binary PDF generation.
  17. Technician assignment and re-assignment audit logging.
  18. Active session tracking and administrative token revocation.
  19. Inactive technician assignment blocking.
  20. Service Request cancellation reason capture.
- **Execution:**
  ```bash
  python3 backend/tools/quotation_invoice_payment_reconciliation_test.py
  ```

### 2.2 Security & Guard Suite
- **Script:** `backend/tools/phase8_test.py`
- **Scope:** Verifies JWT token validation, 64-character secret entropy enforcement, RBAC 401/403 guardrails, CORS origin validation, and IDOR ticket boundaries.
- **Execution:**
  ```bash
  python3 backend/tools/phase8_test.py
  ```

### 2.3 Database Backup & Restore Integrity Test
- **Script:** `backend/tools/verify_backup_restore.py`
- **Scope:** Takes an automated compressed database dump, creates a clean target database, streams decompression, and verifies 100% table row count parity across all 9 critical tables.
- **Execution:**
  ```bash
  python3 backend/tools/verify_backup_restore.py
  ```

---

## 3. Frontend Quality Gates

Run these commands before any commit or deployment:

```bash
cd frontend

# 1. Fast Rust-based linter (Must report 0 warnings and 0 errors)
npm run lint

# 2. Strict TypeScript type check
npx tsc -b

# 3. Production Vite bundle build
npm run build
```

---

## 4. Manual QA & Visual Verification Protocol

Follow these steps for interactive visual verification:

1. **Host Execution:** Launch live ASP.NET Core API backend (`http://localhost:5042`) and Vite dev server (`http://localhost:3000`).
2. **Interactive Flows:**
   - Log in as Admin (`admin@magnavoltuae.com`).
   - Create a customer, equipment, and service request.
   - Assign to technician Ahmed Rahman (`tech.ahmed`).
   - Log in as `tech.ahmed` in an incognito window $\rightarrow$ verify ticket appears in jobs feed.
   - Add diagnostic notes and submit a quotation.
   - Switch to Admin $\rightarrow$ approve quotation $\rightarrow$ convert to invoice.
   - Confirm PDF download streams valid `%PDF-1.4\n%` document.
3. **Console & Network:**
   - Verify 0 uncaught exceptions or error messages in browser Developer Tools console.
   - Verify HTTP status codes in Network tab (200 OK, 201 Created, 204 No Content).
