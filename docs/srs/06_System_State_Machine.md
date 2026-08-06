# 06. System State Machine

**Document Code:** SRS-DOC-06  
**Project Name:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C  
**Document Status:** 🟢 Approved & Frozen Baseline (Lean Phase 1 Scope)  

---

## 1. Overview

This document specifies the formal state machines governing the lifecycle transitions of core business entities in the Magnavolt Technical Services Platform: Service Requests, Quotations, and Invoices.

Every state transition emits an explicit log entry to the targeted `audit_logs` table (`entity_name`, `entity_id`, `action`, `performed_by_user_id`, `created_at`).

---

## 2. Service Request State Machine (`SM-001`)

### 2.1 State List
1. `Pending Review`: Initial state when request is captured online or via admin entry.
2. `Inspection Required`: Request evaluated; site inspection scheduled.
3. `Quoted`: Quotation compiled and sent to customer.
4. `In Progress`: Quotation approved; technical repair work underway on site.
5. `On Hold`: Work paused pending spare parts delivery or client access.
6. `Completed`: Work finished, verified, and closed (`closed_at` timestamp set).

```mermaid
stateDiagram-v2
    [*] --> Pending_Review
    Pending_Review --> Inspection_Required : Site Visit Required
    Pending_Review --> Quoted : Direct Quotation Compiled
    Inspection_Required --> Quoted : Inspection Completed
    Quoted --> In_Progress : Quote Approved by Client
    In_Progress --> On_Hold : Awaiting Spare Parts / Access
    On_Hold --> In_Progress : Parts Delivered / Access Granted
    In_Progress --> Completed : Repair Finished & Verified
    Completed --> [*]
```

---

## 3. Quotation State Machine (`SM-002`)

### 3.1 State List
1. `Draft`: Quotation being compiled by admin staff.
2. `Sent`: PDF quotation compiled and dispatched via WhatsApp Web / Email.
3. `Approved`: Client approves quotation. Triggers invoice generation capability.
4. `Rejected`: Client rejects quotation. Revision can be compiled (`parent_quotation_id`).

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Sent : PDF Compiled & Dispatched via WhatsApp
    Sent --> Approved : Client Accepts Quote
    Sent --> Rejected : Client Rejects Quote
    Rejected --> Draft : Compile New Revision (parent_quotation_id)
    Approved --> [*]
```

---

## 4. Invoice State Machine (`SM-003`)

### 4.1 State List
1. `Issued`: Locked PDF invoice generated from approved quote with payment terms (`Net 30 Days`).
2. `Paid`: Client payment received and verified.
3. `Overdue`: Invoice unpaid beyond payment terms.

```mermaid
stateDiagram-v2
    [*] --> Issued
    Issued --> Paid : Payment Verified
    Issued --> Overdue : Exceeds Net 30 Days
    Overdue --> Paid : Delayed Payment Received
    Paid --> [*]
```
