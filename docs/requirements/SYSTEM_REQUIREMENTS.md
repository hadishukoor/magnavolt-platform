# MAGNAVOLT — System Requirements & Functional Specification

**Document ID:** `MAGNAVOLT-REQ-SYS-2026-V1.0`
**Status:** `CURRENT / AUTHORITATIVE`
**Classification:** Canonical Technical Specification
**Jurisdiction:** Abu Dhabi / Dubai, United Arab Emirates

---

## 1. System Overview & Technology Stack

The MAGNAVOLT platform is architected as an asynchronous, layered Clean Architecture application built with the following core technologies:

| Layer / Component | Technology | Version | Purpose |
| :--- | :--- | :---: | :--- |
| **Backend API Host** | ASP.NET Core Web API | .NET 10.0 | High-performance RESTful API endpoints |
| **Language Runtime** | C# | 13.0 | Modern object-oriented domain modeling |
| **ORM / Data Access** | Entity Framework Core | 10.0 | Pomelo MySQL provider, migrations, advisory locks |
| **Relational Database**| MySQL Community Server | 8.0 | Transactional data storage with persistent volume |
| **Frontend Web Client**| React SPA + Vite | React 19 / Vite 8 | Fast, modular Single Page Application |
| **Styling & Icons** | Tailwind CSS + Lucide | 3.4 / 1.30 | Responsive utility styles and accessible icon set |
| **State Management** | TanStack React Query + Zustand | Query 5 / Zustand 5| Server cache management & client application state |
| **Document Engine** | QuestPDF Fluent API | 2026.7 | In-memory binary PDF generation with Noto fonts |
| **WebSockets** | ASP.NET Core SignalR | .NET 10 | Real-time notification broadcast (`/hubs/notifications`) |

---

## 2. Functional Module Requirements

### 2.1 Service Request Lifecycle & State Machine
Every ticket follows a rigorous lifecycle governed by `ServiceRequestStatus`:

1. **`Draft (0)`:** Initial ticket creation before review.
2. **`PendingReview (1)`:** New customer or field intake awaiting administrative dispatch.
3. **`InspectionRequired (2)`:** Assigned to a technician requiring initial site inspection.
4. **`Quoted (3)`:** Formal quotation issued and pending customer approval.
5. **`InProgress (4)`:** Diagnostic assessment or mechanical repair actively underway.
6. **`OnHold (5)`:** Awaiting customer confirmation, site access, or spare parts arrival.
7. **`Completed (6)`:** Work officially finished, verified, and invoiced.
8. **`Cancelled (7)`:** Terminated prior to completion with a mandatory recorded reason.

> [!IMPORTANT]
> **Status Invariant Rule:** `InProgress (4)` must **never** be interpreted as completed. Transition to `Completed (6)` requires an approved quotation and linked invoice, or execution of an in-place Quick Fix.

### 2.2 Commercial Quotations
- **Item Segregation:** Quotes must strictly separate physical `Spare Parts` (linked to inventory or custom fabricated) from `Labor & Technical Services` charges.
- **Math Precision:** Unit prices and quantities calculate line totals with `decimal(12,2)` precision.
- **VAT Calculation:** Optional 5% UAE VAT calculation dynamically applied to taxable subtotals.
- **Signatory Roles:** Official quotations record `PreparedBy`, `ReviewedBy`, and `ApprovedBy` staff members.
- **Validity:** Configurable validity periods (e.g., 14 days, 30 days).

### 2.3 Tax Invoicing, Payments & Settlement
- **Quotation Conversion:** Approved quotations convert directly to invoices (`INV-YYYY-XXXX`) without manual re-entry.
- **Payment Types:** Supports Full Settlement, Partial Payments, Customer Advance Deposits, Credit Notes, and Debit Notes.
- **Customer SOA:** Statements of Account aggregate outstanding balances, paid amounts, and aging buckets (Current, 30 Days, 60 Days, 90+ Days).

### 2.4 In-Place Quick Fix Conversion
- **Endpoint:** `POST /api/servicerequests/{id}/complete-as-quickfix`
- **Behavior:** Converts an existing Service Request in-place without generating a redundant duplicate ticket. Pending quotations are superseded automatically, and an invoice is generated and linked directly to the original ticket reference.

### 2.5 Industrial Spare Parts Inventory
- **Catalog Management:** Tracks Part Name, SKU, Category, Cost Price, Selling Price, Unit of Measure, Minimum Stock, and Current Stock.
- **Stock Movement Ledger:** Every inventory increment or deduction creates an immutable record in `stock_movements` capturing `quantity_before`, `quantity_delta`, `quantity_after`, user attribution, and transaction reason.

---

## 3. Data Dictionary & Core Domain Entities

| Entity | Primary Table | Key Fields | Invariants & Constraints |
| :--- | :--- | :--- | :--- |
| **`User`** | `users` | `Id`, `Username`, `Email`, `PasswordHash`, `Role`, `IsActive` | Unique email/username; BCrypt work factor 11. |
| **`Company`** | `companies` | `Id`, `CompanyName`, `TradeLicenseNumber`, `Address`, `Iban` | Master company (`Id=1`) represents MAGNAVOLT. |
| **`Customer`** | `customers` | `Id`, `FirstName`, `LastName`, `CompanyName`, `Phone`, `Email` | Foreign key to `companies`; phone sanitized for WhatsApp. |
| **`StaffMember`**| `staff_members` | `Id`, `UserId`, `FullName`, `Designation`, `Specialization` | Linked 1:1 with `User` for role-based assignment. |
| **`ServiceRequest`**| `service_requests`| `Id`, `ReferenceCode`, `CustomerId`, `AssignedStaffId`, `Status` | Unique `ReferenceCode` (`SR-YYYY-XXXX`). |
| **`Quotation`** | `quotations` | `Id`, `QuotationNumber`, `ServiceRequestId`, `GrandTotal`, `Status` | Unique `QuotationNumber` (`QT-YYYY-XXXX`). |
| **`Invoice`** | `invoices` | `Id`, `InvoiceNumber`, `ServiceRequestId`, `BalanceDue`, `Status` | Unique index on `service_request_id` prevents duplicate invoices. |
| **`DocumentSequence`**| `document_sequences`| `Id`, `SequenceType`, `Year`, `LastNumber` | Protected by MySQL advisory lock `GET_LOCK`. |
| **`AuditLog`** | `audit_logs` | `Id`, `EntityName`, `EntityId`, `Action`, `PerformedByUserId` | Immutable write-only log; user ID nullable for system tasks. |

---

## 4. Non-Functional & Security Requirements

1. **Deterministic Numbering:** Concurrency-safe atomic document allocation via MySQL advisory locks with a 30-second timeout.
2. **Stateless Authentication:** HMAC-SHA256 JWT tokens with minimum 64-character entropy requirement in production; refresh token rotation with active session tracking.
3. **Defense-in-Depth HTTP Headers:** Host and container Nginx enforce `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Strict-Transport-Security`.
4. **Defensive File Validation:** Upload attachments strictly enforce a 10MB limit and validate against a whitelist of safe extensions (`.pdf`, `.png`, `.jpg`, `.jpeg`), blocking executable binaries (`.exe`, `.sh`).
5. **Responsive Viewport Support:** Full functional responsiveness validated across Desktop (1440px), Tablet (800px), and Mobile (390px off-canvas drawer).
