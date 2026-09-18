# MAGNAVOLT Authoritative Business Workflow & Financial Architecture

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (Dubai, UAE)  
**Document Purpose:** Definitive, authoritative operational and financial guide describing the MAGNAVOLT ERP commercial lifecycle from initial customer request to invoice reconciliation, partial payment settlements, and executive financial reporting.

---

## 1. Authoritative Business Lifecycles

MAGNAVOLT operates on two primary commercial tracks:

### A. Normal Service Workflow
```
Service Request (SR)
       │
       ▼
Technician Assignment & On-Site Investigation (Diagnosis)
       │
       ▼
Spare Parts (Qty × Unit Price) + Lump-Sum Labor Charges (Description + Lump-Sum AED)
       │
       ▼
Commercial Quotation (QT)
       │
       ▼
Direct Invoice Generation (INV) [Quotation Status: Invoiced (6)]
       │
       ▼
Payment Recording (Partial / Milestone / Full Settlement)
       │
       ▼
Outstanding Balance Tracking & Reconciled Financial Reporting
```

### B. Quick Fix Emergency Workflow (Direct Invoicing)
```
Quick Fix Job Intake (Emergency Work / Direct Repair)
       │
       ▼
Spare Parts (Qty × Unit Price) + Lump-Sum Labor Charge (Description + Lump-Sum AED)
       │
       ▼
Direct Commercial Tax Invoice (INV) [Quotation-less]
       │
       ▼
Payment Recording (Immediate / Bank Transfer / Cheque / Card)
       │
       ▼
Outstanding Balance Tracking & Reconciled Financial Reporting
```

---

## 2. Service Request & Technician Investigation

### Operational Process
1. **Intake**: Customer issue is captured with business name, contact person, phone, email, site location area, landmark notes, equipment brand/model, problem description, and priority (`Normal`, `High`, `Emergency`).
2. **Technician Assignment**: Admin assigns a Lead Field Engineer from the Staff Directory (`PUT /api/servicerequests/{id}/assign`).
3. **Investigation & Diagnosis**: The assigned technician arrives on-site, starts work (`POST /api/servicerequests/{id}/start-work`), records diagnostic findings, estimated hours (informational field for operational reference), and recommended scope (`POST /api/servicerequests/{id}/diagnosis`).
4. **Spare Parts Specification**: The technician logs spare parts used from either the master catalog (`partId`) or custom external sources (`partSource = "External"`, `partName`, `quantity`, `unitPrice`).

---

## 3. Commercial Quotation Lifecycle

### Operational Process & Direct Invoicing
1. **Quotation Generation**: Created by Admin or Technician based on the diagnosed scope and required parts.
2. **Line Item Separation**:
   - **Spare Parts**: Calculated strictly as $\text{Quantity} \times \text{Unit Price (AED)}$.
   - **Labor / Technical Service Charges**: Manually entered commercial lump-sum charges ($\text{ItemDescription} + \text{ChargeAmountAed}$). Strictly NO hourly rates, NO fake quantities (`Qty = 1`), and NO fake unit prices.
3. **Commercial Parameters**:
   - Discount Amount (AED).
   - VAT toggle (Standard UAE VAT rate: 5.00%).
   - Commercial Payment Terms (e.g., "Net 30 Days", "50% Advance, Balance upon Completion").
   - Commercial Warranty Duration & Terms.
   - Staff Signatories (`Prepared By`, `Reviewed By`, `Approved By`).
4. **Direct Quotation $\rightarrow$ Invoice Conversion (No Approval Gating)**:
   - There is **NO mandatory approval gate** blocking invoice generation.
   - In the Quotation Detail view, the primary commercial action is **"Generate Invoice"**.
   - When clicked, a Commercial Tax Invoice is created directly (`POST /api/invoices`).
   - The quotation status immediately transitions to **`Invoiced` (6)**.
   - Once invoiced, the button permanently updates to **"View Invoice INV-XXXX-XXXX"** to prevent duplicate invoicing. One quotation cannot generate multiple invoices.

---

## 4. Commercial Tax Invoice & Commercial Identity

### 100% Commercial Identity Invariant
When an invoice is generated from a quotation:
$$\text{Invoice Gross Subtotal} \equiv \text{Quotation Gross Subtotal}$$
$$\text{Invoice Discount} \equiv \text{Quotation Discount}$$
$$\text{Invoice Taxable Subtotal} \equiv \text{Quotation Taxable Subtotal}$$
$$\text{Invoice VAT Amount} \equiv \text{Quotation VAT Amount}$$
$$\text{Invoice Grand Total} \equiv \text{Quotation Grand Total}$$

### Immutability & Snapshots
- The invoice snapshots all customer, company, equipment, line items, and signatory data.
- Edits to catalog pricing or staff titles do not affect issued tax invoices.
- Quick Fix invoices share the exact same financial and snapshot schema, participating fully in financial reporting.

---

## 5. Payments & Receivables Reconciliation

### Partial & Milestone Payment Support
- Invoices support an arbitrary number of partial or milestone payments.
- Each payment record tracks `amount` (AED), `paymentMethod` (`BankTransfer`, `Cheque`, `Cash`, `CreditCard`), `paymentReference`, `notes`, `paymentDate`, and `createdAt`.

### Server-Side Mathematical Invariants
$$\text{Amount Paid} = \sum_{p \in \text{Payments}} p.\text{Amount}$$
$$\text{Balance Due} = \max(0.00\text{ AED}, \text{Total Amount} - \text{Amount Paid})$$

### Dynamic Financial Statuses
- **`Unpaid` / `Issued` (1)**: $\text{Amount Paid} = 0.00\text{ AED}$
- **`PartiallyPaid` (2)**: $0.00\text{ AED} < \text{Amount Paid} < \text{Total Amount}$
- **`Paid` (3)**: $\text{Amount Paid} \ge \text{Total Amount}$ ($\text{Balance Due} = 0.00\text{ AED}$)
- **`Overdue` (4)**: $\text{Current Date} > \text{Due Date}$ and $\text{Balance Due} > 0.00\text{ AED}$
- **`Cancelled` (5)**: Voided commercial document.

### Payment Validation Rules
- Payments with amount $\le 0.00\text{ AED}$ are strictly rejected (HTTP 400).
- Payments exceeding the active remaining $\text{Balance Due}$ on fully settled invoices are strictly rejected (HTTP 400).

---

## 6. Permissions & Role-Based Access Control (RBAC)

| Action | Admin | Technician | Public / Anonymous |
| :--- | :---: | :---: | :---: |
| View Financial Dashboard & Revenue Reports | ✅ Allowed | ❌ Denied (HTTP 403) | ❌ Denied (HTTP 401) |
| View Global Quotation Ledger | ✅ Allowed | ❌ Denied (HTTP 403) | ❌ Denied (HTTP 401) |
| View Global Invoices Ledger | ✅ Allowed | ❌ Denied (HTTP 403) | ❌ Denied (HTTP 401) |
| Access Assigned Quotation / Invoice Detail | ✅ Allowed | ✅ Allowed (Tenancy Enforced) | ❌ Denied (HTTP 401) |
| Generate Invoice from Quotation | ✅ Allowed | ❌ Denied (Admin Only) | ❌ Denied (HTTP 401) |
| Execute Quick Fix Emergency Invoice | ❌ Denied (Tech Scope) | ✅ Allowed | ❌ Denied (HTTP 401) |
| Record Invoice Payment | ✅ Allowed | ✅ Allowed (Field Collection) | ❌ Denied (HTTP 401) |
| Modify Invoice Totals, VAT, or Delete Payments | ✅ Admin Only | ❌ Denied (Strictly Protected) | ❌ Denied (HTTP 401) |
| Download QuestPDF Quotation / Invoice PDF | ✅ Allowed | ✅ Allowed (Tenancy Enforced) | ❌ Denied (HTTP 401) |
| Admin Override Workflow Gatekeeper | ✅ Allowed | ❌ Denied (HTTP 403) | ❌ Denied (HTTP 401) |

---

## 7. Customer Job Card & Technician Job Card Integration

Both Admin Customer Job Cards (`/admin/service-requests/:id`) and Technician Job Cards (`/tech/jobs/:id`) display live, linked financial summaries:
- **Linked Invoices Card**: Displays Invoice Reference (`INV-2026-XXXX`), Invoice Total (AED), Total Amount Paid (AED), Remaining Balance Due (AED), and Live Status Badge (`Unpaid`, `Partially Paid`, `Paid`).
- Directly links to the comprehensive Tax Invoice view.

---

## 8. Executive Financial Dashboard Reconciliation

The Admin Financial Dashboard (`GET /api/dashboard/summary`) calculates honest, server-authoritative financial metrics derived strictly from actual transactions:
- **Invoiced Revenue**: Sum of `TotalAmountAed` across all valid non-cancelled Invoices (including Standard Quotation-linked and Quick Fix invoices). Quotations are strictly **excluded** from revenue calculations.
- **Collected Revenue**: Sum of all recorded `Amount` entries across the `InvoicePayments` table.
- **Outstanding Receivables**: Sum of all live `BalanceDueAed` figures on active unpaid/partially paid invoices.
- **Honest Financial Representation**: Profit margins and profitability percentages are never fabricated. Revenue metrics reflect real commercial ledger states.

---

## 9. QuestPDF High-Fidelity Document Generation

The QuestPDF reporting engine generates print-ready, vectorized A4 PDF documents with 100% visual and mathematical consistency:
- Official MAGNAVOLT corporate header, logo, company TRN, Trade License Number, and contact details.
- Clear two-section itemization:
  1. **Spare Parts**: Qty $\times$ Unit Price (AED) = Line Total (AED).
  2. **Labor & Specialized Technical Services**: Scope Description + Lump-Sum Charge (AED). (No Qty or Unit Price columns).
- Summary breakdown: Gross Subtotal, Commercial Discount, Taxable Subtotal, VAT (5%), Grand Total, Total Amount Paid, and Balance Due.
- Full bank remittance details and authorized signatory designation stamp block.
