# MAGNAVOLT — Business Workflows & Data Flow Lifecycle

**Document ID:** `MAGNAVOLT-ARCH-FLOW-2026-V1.0`
**Status:** `CURRENT / AUTHORITATIVE`
**Classification:** Canonical Workflow Specification
**Jurisdiction:** Abu Dhabi / Dubai, United Arab Emirates

---

## 1. Primary Commercial Service Lifecycle

The core service request lifecycle coordinates customer intake, field diagnostic assessment, quotation generation, customer sign-off, repair execution, invoicing, and financial reconciliation.

```
+─────────────────────────────────────────────────────────────+
|               CUSTOMER SERVICE INTAKE                       |
|   Public Portal (/request-service) or Admin / Tech Intake   |
|   Reference Code allocated: SR-YYYY-XXXX                    |
|   Status: PendingReview (1) / InspectionRequired (2)        |
+──────────────────────────────┬──────────────────────────────+
                               │
                               ▼
+─────────────────────────────────────────────────────────────+
|               FIELD TECHNICIAN DISPATCH                     |
|   Admin assigns ticket to Technician (tech.ahmed)           |
|   Job appears in Technician Jobs Feed (/tech/jobs)          |
|   Technician starts diagnostic: Status -> InProgress (4)    |
+──────────────────────────────┬──────────────────────────────+
                               │
            ┌──────────────────┴──────────────────┐
            │ Standard Commercial Path            │ Fast-Track Counter Path
            ▼                                     ▼
+──────────────────────────────+    +──────────────────────────────+
|   COMMERCIAL QUOTATION       |    |   IN-PLACE QUICK FIX         |
|   - Labor Services charges   |    |   /complete-as-quickfix      |
|   - Spare parts line items   |    |   - Instant labor + parts    |
|   - Optional 5% UAE VAT      |    |   - Quotes superseded        |
|   - Status: Quoted (3)       |    |   - Retains same SR-XXXX     |
+──────────────┬───────────────+    +──────────────┬───────────────+
               │                                   │
               ▼ Customer Approves                 │
+──────────────────────────────+                   │
|   REPAIR & OVERHAUL          |                   │
|   - Parts consumed           |                   │
|   - Work verified            |                   │
|   - Status: InProgress (4)   |                   │
+──────────────┬───────────────+                   │
               │                                   │
               ▼ Convert to Invoice                │
+──────────────────────────────────────────────────┴───────────+
|               COMMERCIAL INVOICING & SETTLEMENT              |
|   - Invoice Number allocated: INV-YYYY-XXXX                  |
|   - Direct binding: 1 invoice per Service Request            |
|   - Service Request Status transitions to Completed (6)      |
+──────────────────────────────┬───────────────────────────────+
                               │
                               ▼
+─────────────────────────────────────────────────────────────+
|               CUSTOMER SOA & PAYMENT RECONCILIATION         |
|   - Full Settlement / Partial Advances / Bank Transfer      |
|   - Credit Notes / Debit Notes / Write-offs                 |
|   - Accounts Receivable Aging (0-30, 31-60, 61-90, 90+ days)|
+─────────────────────────────────────────────────────────────+
```

---

## 2. In-Place Quick Fix Mutation Flow

For urgent counter repairs or fast walk-in jobs, the system bypasses the lengthy quotation-approval cycle via the **Quick Fix in-place conversion**:

- **API Trigger:** `POST /api/servicerequests/{id}/complete-as-quickfix`
- **Single SR Identity:** The ticket retains its original `SR-YYYY-XXXX` reference code. No redundant duplicate service requests are created.
- **Quotation Invalidation:** Any existing drafts or pending quotations on the ticket are automatically marked as `Revised (5)` with reason `"Superseded by Quick Fix conversion"`.
- **Linked Document Binding:** A final Tax Invoice (`INV-YYYY-XXXX`) is instantiated and permanently bound to the `service_request_id`.
- **Form Safety:** Navigating to `/tech/quick-fix?serviceRequestId={id}` pre-populates customer and equipment details. If the technician cancels or leaves before submission, zero database modifications occur.

---

## 3. Financial Hub & Accounts Receivable Lifecycle

The Financial Hub provides double-entry operational reconciliation for all customer accounts:

```
                      [ CUSTOMER ACCOUNT LEDGER ]
                                   │
          ┌────────────────────────┼────────────────────────┐
          ▼                        ▼                        ▼
  [ Tax Invoices ]       [ Advance Deposits ]      [ Credit / Debit Notes ]
  INV-YYYY-XXXX          Receipt Number            CRN / DBN Numbers
  Adds to Balance Due    Allocated to Invoices     Adjusts Net Payables
          │                        │                        │
          └────────────────────────┼────────────────────────┘
                                   │
                                   ▼
                   [ Statement of Account (SOA) ]
              - Real-time Net Balance Calculation
              - 0-30 Days Aging (Current)
              - 31-60 Days Aging (Follow-up)
              - 61-90 Days Aging (Overdue)
              - 90+ Days Aging (Critical Collection)
```

---

## 4. Concurrency Safety & Document Sequence Allocation

To prevent numbering collisions when multiple administrators or field technicians submit tickets simultaneously, document numbering is strictly managed through the `DocumentSequenceService`:

1. **Advisory Lock Acquisition:**
   - Command: `SELECT GET_LOCK('magnavolt_seq_{type}_{year}', 30);`
   - Blocks competing threads for up to 30 seconds to serialize execution.
2. **Atomic Increment:**
   - Reads `document_sequences` where `sequence_type = @type` and `year = @year`.
   - Increments `last_number` and executes `SaveChangesAsync()`.
3. **Formatted String Output:**
   - Formats the resulting number: `SR-{year}-{seq:D4}`, `QT-{year}-{seq:D4}`, or `INV-{year}-{seq:D4}`.
4. **Guaranteed Lock Release:**
   - Executes `SELECT RELEASE_LOCK('magnavolt_seq_{type}_{year}');` in a mandatory C# `finally` block.
