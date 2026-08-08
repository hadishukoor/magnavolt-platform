# MAGNAVOLT Commercial Business Workflow Overview

**Document Purpose:** A concise, developer-friendly guide explaining the end-to-end commercial service operations of **MAGNAVOLT Technical Services L.L.C - S.P.C (UAE)**. Designed to prepare software developers for client discussions, workflow validation, and feature refinement.

---

## 1. Business Overview

### What does MAGNAVOLT do?
MAGNAVOLT is an enterprise technical services company based in Dubai & Abu Dhabi, UAE. They specialize in high-availability maintenance, breakdown repair, emergency servicing, and spare parts supply for commercial and industrial laundry machinery.

### What services are offered?
* **On-Site Diagnostics & Inspection:** Technical assessment of malfunctioning commercial washers, dryers, ironers, and finishing equipment.
* **Emergency Breakdown Repair:** Rapid technician dispatch for unscheduled machinery downtime.
* **Preventive Maintenance (AMC):** Scheduled periodic servicing contracts to prevent operational downtime.
* **OEM Spare Parts Supply:** Sourcing, inventory management, and sale of genuine commercial replacement parts.
* **Equipment Installation & Commissioning:** Rigging, electrical/plumbing integration, and testing of new commercial machinery.

### Who are the customers?
* **Commercial & Industrial Laundries:** High-capacity central laundry facilities.
* **Hospitality Sector:** 4/5-star hotels, resorts, and serviced apartments.
* **Healthcare Facilities:** Hospitals, medical centers, and specialized clinics.
* **Facility Management (FM) Companies:** Maintenance contractors managing large commercial properties.

### Who are the employees involved?
* **Admin Staff:** First point of contact, intake coordinator, quotation issuer.
* **Operations Manager:** Technical dispatcher, resource allocator, job supervisor.
* **Field Service Engineers / Technicians:** On-site technical experts performing diagnostic inspection and repairs.
* **Finance Team:** Billing specialist, payment collector, accounting controller.

---

## 2. Complete Business Workflow

```mermaid
flowchart TD
    A[1. Customer Inquiry] --> B[2. Site Visit / Inspection]
    B --> C[3. Prepare Quotation]
    C --> D[4. Client Review]
    D -->|Approved| F[6. Create Service Request]
    D -->|Rejected / Revised| E[5. Revise Quotation / Decline]
    E -->|Revised| C
    F --> G[7. Assign Field Engineer]
    G --> H[8. Engineer Performs Work]
    H --> I[9. Work Completion & Sign-off]
    I --> J[10. Generate Invoice]
    J --> K[11. Receive Payment]
    K --> L[12. Job Closure & Audit Log]
```

### Workflow Step Breakdown

1. **Customer Inquiry**
   * Customer contacts MAGNAVOLT via phone, email, or web portal reporting a machinery fault or parts request.
   * Admin logs customer details, equipment serial number, and initial fault symptoms.

2. **Site Visit / Technical Inspection**
   * Operations Manager dispatches a Service Engineer for an initial diagnostic inspection.
   * Engineer evaluates root cause, required replacement parts, and estimated labor hours.

3. **Prepare Quotation**
   * Admin / Operations Manager builds a formal commercial quotation including parts, labor, VAT (5%), and terms.
   * Quotation receives a unique reference number (e.g., `QT-2026-0042`).

4. **Client Review**
   * Quotation is sent to client via email/portal as an official PDF.
   * Client evaluates cost breakdown and scopes.

5. **Approve / Reject / Revise**
   * Client formally approves via LPO (Local Purchase Order), portal acceptance, or signed quotation.
   * If client requests changes, quotation is revised (versioning); if declined, job is closed as lost.

6. **Create Service Request**
   * Approved quotation automatically or manually converts into an active Service Request (`SR-2026-0089`).
   * Service Request acts as the central execution ticket for field work.

7. **Assign Field Engineer**
   * Operations Manager assigns qualified lead engineer and supporting technicians based on schedule and location.

8. **Engineer Performs Work**
   * Engineer visits customer site with allocated spare parts and tools to execute repair/maintenance.

9. **Work Completion & Field Report**
   * Engineer verifies machine operation, completes work checklist, and obtains client signature on field service report.

10. **Generate Invoice**
    * Finance/Admin generates official UAE Tax Invoice (`INV-2026-0104`) linked to the completed Service Request.

11. **Receive Payment**
    * Client pays via bank transfer, cheque, or credit card according to agreed credit terms (e.g., Immediate, 30 Days).

12. **Job Closure & Audit Log**
    * Payment is reconciled, Service Request status transitions to `Completed`, and all events are archived in Audit Activity Logs.

---

## 3. Quotation Management

### What is a quotation?
A quotation (Quote) is a legally binding commercial price estimate provided by MAGNAVOLT to a client before work commences.

### Why is it created?
It establishes cost transparency, defines exact scope of work, lists spare parts with unit prices, and secures client authorization prior to financial commitment.

### When is it sent?
Sent immediately after initial inquiry or following the diagnostic site inspection.

### What information does it contain?
* **Header:** Quotation Reference (`QT-XXXX`), Issue Date, Expiry Date (typically 30 days).
* **Company & Client Info:** MAGNAVOLT TRN/address and Client Company/Contact details.
* **Line Items:** Spare parts (part #, description, qty, unit price), labor hours, mobilization fee.
* **Financial Summary:** Subtotal, UAE VAT (5%), Total Amount in AED.
* **Terms & Conditions:** Payment terms, lead time for imported spare parts, warranty terms.

### Can it be revised?
Yes. If scope or spare part requirements change, a revised quotation is issued (e.g., `QT-2026-0042-V2`).

### When does it become an approved job?
Upon receipt of client LPO, written email confirmation, or digital portal sign-off.

---

## 4. Invoice Management

### What is an invoice?
An invoice is an official demand for payment issued by MAGNAVOLT after services have been delivered or spare parts supplied.

### When is it generated?
Generated immediately upon completion of field work or delivery of ordered spare parts.

### Difference between Quotation and Invoice
| Feature | Quotation | Invoice |
| :--- | :--- | :--- |
| **Timing** | Before work begins | After work completion |
| **Purpose** | Price proposal & approval request | Official bill & payment demand |
| **Accounting Status** | Non-financial estimate | Tax liability & Accounts Receivable entry |
| **Client Action** | Sign / Approve / Reject | Pay total balance |

### When should payment be requested?
* **New / Ad-hoc Clients:** Payment upon completion or advance deposit.
* **Contracted / Corporate Clients:** According to agreed credit terms (e.g., Net 30 days).

---

## 5. Service Request Management

### What creates a service request?
Created automatically when a quotation is approved by the client, or manually by Admin for emergency break-fix incidents covered under active AMC contracts.

### What information should it contain?
* Service Request Number (`SR-XXXX`).
* Link to Client Company and specific Equipment Unit (Brand, Model, Serial Number, Location).
* Assigned Lead Engineer & Technicians.
* Scheduled Start Date & Target Completion Date.
* Status Badge (`Pending`, `Assigned`, `In Progress`, `Completed`, `Cancelled`).
* Attached Quotation reference and Field Work Report details.

### Who manages it?
* **Operations Manager:** Oversees dispatching, schedule allocation, and technician monitoring.
* **Admin:** Tracks SLA progress and updates client status.

---

## 6. Engineer Workflow

```mermaid
flowchart LR
    Assign[1. Receive Job Assignment] --> Travel[2. Travel & Site Arrival]
    Travel --> Inspect[3. Diagnostic & Repair Work]
    Inspect --> Test[4. Safety & Operational Testing]
    Test --> Signoff[5. Client Sign-off & Field Report]
```

* **Assignment:** Engineer receives job notification via mobile device/portal detailing site location, machinery serial number, and fault notes.
* **Job Status:** Engineer updates ticket status: `Accepted` ➔ `En Route` ➔ `On Site` ➔ `In Progress` ➔ `Completed`.
* **Site Visit:** Engineer checks in on site, performs safety lockdown, replaces faulty parts, and performs calibration.
* **Service Completion:** Machinery tested under full load; client representative observes successful cycle.
* **Report Submission:** Engineer uploads job photos, logs part serial numbers, records customer signature, and submits digital Field Service Report.

---

## 7. Customer Workflow Journey

```mermaid
journey
    title Customer Service Journey
    section Inquiry & Quote
      Call / Email Inquiry: 5: Customer
      Receive Diagnostic Visit: 4: Customer
      Review Commercial Quote: 4: Customer
      Issue LPO / Approval: 5: Customer
    section Execution
      Engineer On-Site Visit: 5: Customer
      Observe Machine Testing: 4: Customer
      Sign Completion Sheet: 5: Customer
    section Settlement
      Receive Tax Invoice: 4: Customer
      Make Bank Transfer / Cheque: 5: Customer
      Receive Payment Receipt: 5: Customer
```

1. **Contact:** Customer contacts MAGNAVOLT with an urgent breakdown or service need.
2. **Quotation:** Receives transparent itemized quotation detailing parts, labor, and lead time.
3. **Approval:** Approves quote and provides site access window.
4. **Service:** Engineer arrives on scheduled time, executes repair professionally, and demonstrates fixed machine.
5. **Sign-off:** Customer signs technician's digital job sheet.
6. **Billing:** Receives official UAE Tax Invoice and completes payment according to terms.

---

## 8. Internal Staff Responsibilities

| Role | Key Responsibilities | Primary System Actions |
| :--- | :--- | :--- |
| **Admin** | First point of intake, customer support, quotation drafting, customer database management. | Log inquiries, create quotations, send invoices, update customer records. |
| **Operations Manager** | Resource scheduling, engineer assignment, inventory authorization, SLA tracking. | Assign engineers to SRs, approve spare part issues, monitor field progress. |
| **Field Engineer** | On-site diagnostics, machinery repair, parts replacement, client sign-off. | Update job status, record parts used, capture client signature, submit report. |
| **Finance Specialist** | Billing audit, payment collection, Tax Invoice generation, financial reconciliation. | Convert SR to Tax Invoice, record payments, manage Accounts Receivable. |

---

## 9. Document Lifecycle Flow

```mermaid
flowchart TD
    Inquiry[Customer Inquiry / Inspection] -->|Generates| Quote[Commercial Quotation]
    Quote -->|Client Sign-off / LPO| SR[Service Request]
    SR -->|Parts Allocation| Parts[Spare Parts Requisition]
    SR -->|Field Execution| Report[Field Service Report]
    Report -->|Completion Audit| Invoice[Tax Invoice]
    Invoice -->|Payment Received| Receipt[Payment Receipt & Receipt Voucher]
```

* **Customer Inquiry:** Raw intake record.
* **Quotation (`QT`):** Price proposal detailing parts and labor.
* **Service Request (`SR`):** Operational job execution ticket.
* **Field Service Report (`FSR`):** Engineer's technical sign-off and proof of work.
* **Tax Invoice (`INV`):** Official legal billing document compliant with UAE FTA rules.
* **Payment Receipt (`REC`):** Reconciled proof of payment settlement.

---

## 10. Client Discovery & Validation Checklist

Before finalizing system architecture and feature implementations, validate these specific business rules with the MAGNAVOLT leadership team:

### Quotations & Pricing
- [ ] **Q1:** Can a quotation be edited after it has been sent to the client, or must a new revision version (`-V2`) be created?
- [ ] **Q2:** Is a client LPO (Local Purchase Order) document upload mandatory before converting a quotation to a Service Request?
- [ ] **Q3:** Does a quotation have an automated expiration period (e.g., 30 days), and what happens when it expires?

### Invoicing & Billing
- [ ] **Q4:** Can one large quotation be split into multiple partial invoices (e.g., 50% advance deposit, 50% post-completion)?
- [ ] **Q5:** Can multiple Service Requests be merged into a single monthly summary invoice for corporate contract clients?
- [ ] **Q6:** Is 5% UAE VAT automatically included on every item, or are certain international/freezone services zero-rated?

### Field Operations & Staffing
- [ ] **Q7:** Can multiple engineers be assigned to a single complex Service Request, and who has sign-off authority?
- [ ] **Q8:** If an engineer discovers additional faulty parts on-site that were not in the approved quotation, what is the exact approval workflow before replacing them?

### Approvals & Security Roles
- [ ] **Q9:** What is the minimum AED amount that requires Operations Manager or General Manager approval before sending a quotation?
- [ ] **Q10:** Who has financial permission to issue credit notes or write off unpaid invoices?

---

*Document Version:* `v1.0`  
*Target Project:* MAGNAVOLT Technical Services Platform (UAE)  
*Location:* `docs/Business_Workflow_Overview.md`
