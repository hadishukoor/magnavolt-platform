# MAGNAVOLT Platform — Backend REST API Reference & Specifications

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (UAE)  
**Base URL:** `http://localhost:5042` / `https://api.magnavolt.ae`  
**Authentication Standard:** Bearer JWT Token (`Authorization: Bearer <token>`)  
**Response Standard:** JSON with standard status codes and `Result<T>` structure  

---

## 📊 1. Executive Dashboard Analytics (`/api/dashboard/*`)

Administrative operational intelligence, aggregated revenue reconciliation, low-stock inventory alerts, and recent audit activity feed.

### `GET /api/dashboard/summary`
Returns live, aggregated KPIs and reconciled revenue totals in AED.
* **Authentication:** Admin only (`[Authorize(Roles = "Admin")]`)
* **Success Response (200 OK):**
```json
{
  "totalServiceRequests": 27,
  "openServiceRequests": 14,
  "completedServiceRequests": 13,
  "totalQuotations": 12,
  "pendingQuotations": 4,
  "approvedQuotations": 8,
  "totalInvoices": 14,
  "paidInvoices": 4,
  "outstandingInvoices": 10,
  "totalInvoicedRevenueAed": 26496.40,
  "totalRevenuePaidAed": 6846.00,
  "totalOutstandingAed": 19650.40,
  "totalSpareParts": 35,
  "lowStockSpareParts": 3,
  "activeStaff": 6
}
```

---

## 🔧 2. Service Requests & Job Tickets APIs (`/api/servicerequests/*`)

### `GET /api/servicerequests`
Lists all service requests with customer, equipment, assignment, and status filters.
* **Authentication:** Authenticated (Admin or Technician)

### `GET /api/servicerequests/{id}`
Returns complete service request details including parts list, linked quotations, and invoices.
* **Authentication:** Authenticated (Admin or Assigned Technician)

### `POST /api/servicerequests/{id}/complete-as-quickfix`
Converts an existing normal Service Request in-place into a completed Quick Fix job.
* **Authentication:** Technician only (`[Authorize(Roles = "Technician")]`)
* **Request Body:**
```json
{
  "scopeOfWork": "Emergency motor capacitor replacement and wiring terminal refurbishment",
  "laborCharge": 350.00,
  "discountAmount": 0.00,
  "isVatApplied": true,
  "vatRate": 5.00,
  "paymentTerms": "Immediate Payment",
  "paymentMethod": "Cash",
  "paymentMode": "Full",
  "paidAmount": 367.50,
  "paymentReference": "CASH-REC-0091",
  "paymentNotes": "Paid in cash on-site",
  "parts": [
    {
      "partId": 1,
      "partSource": "Catalog",
      "partNumber": "SP-MC-001",
      "partName": "Motor Coupling 45mm",
      "quantity": 1,
      "unitPrice": 185.00
    }
  ]
}
```
* **Success Response (200 OK):**
```json
{
  "serviceRequest": { "id": 32, "referenceCode": "SR-2026-0032", "status": 6, "serviceType": 2 },
  "invoice": {
    "id": 18,
    "invoiceNumber": "INV-2026-0018",
    "totalAmountAed": 561.75,
    "amountPaidAed": 561.75,
    "balanceDueAed": 0.00,
    "status": 3
  }
}
```

### `POST /api/servicerequests/{id}/complete-and-invoice`
Completes a standard Service Request, generating the final Tax Invoice and recording payment.
* **Authentication:** Technician only (`[Authorize(Roles = "Technician")]`)

### `PUT /api/servicerequests/{id}`
Updates a Service Request's details, customer contacts, equipment, and scope.
* **Authentication:** Authenticated (Admin or Assigned Technician)

### `DELETE /api/servicerequests/{id}`
Deletes an uncompleted Service Request and associated attachments.
* **Authentication:** Admin only (`[Authorize(Roles = "Admin")]`)

---

## 📑 3. Commercial Quotations APIs (`/api/quotations/*`)

### `GET /api/quotations`
Lists all commercial quotations with summary details and status.
* **Authentication:** Admin only (`[Authorize(Roles = "Admin")]`)

### `GET /api/quotations/{id}`
Returns full quotation details, snapshots, separate spare parts, and labor items.
* **Authentication:** Authenticated (Admin or Assigned Technician)

### `POST /api/quotations`
Creates a new quotation tied to a diagnosed Service Request.
* **Authentication:** Admin only

### `POST /api/quotations/{id}/revise`
Creates a new immutable revision (`QT-2026-XXXX-R1`) and marks the parent quotation as `Revised (5)`.
* **Authentication:** Admin only

### `GET /api/quotations/{id}/pdf`
Generates print-ready QuestPDF vector document stream (`application/pdf`).
* **Authentication:** Authenticated (Admin or Assigned Technician)

---

## 🧾 4. Commercial Invoices & Payments APIs (`/api/invoices/*`)

### `GET /api/invoices`
Lists all commercial invoices with balance tracking and payment status.
* **Authentication:** Admin only (`[Authorize(Roles = "Admin")]`)

### `GET /api/invoices/{id}`
Returns complete invoice details, item breakdown, and chronological payment history.
* **Authentication:** Authenticated (Admin or Assigned Technician)

### `POST /api/invoices`
Generates a Tax Invoice directly from an existing Quotation.
* **Authentication:** Admin only

### `POST /api/invoices/{id}/payments`
Records a partial or full payment against an issued invoice.
* **Authentication:** Authenticated (Admin or Assigned Technician)

### `GET /api/invoices/{id}/pdf`
Generates print-ready QuestPDF commercial tax invoice document stream (`application/pdf`).
* **Authentication:** Authenticated (Admin or Assigned Technician)

---

## ⚡ 5. Quick Fix Emergency Invoicing API (`/api/quickfix`)

### `POST /api/quickfix`
Creates a completed Service Request and direct Commercial Tax Invoice in a single atomic transaction.
* **Authentication:** Technician only (`[Authorize(Roles = "Technician")]`)

---

## 🔐 6. Active Sessions & Access Control APIs (`/api/auth/*`)

### `POST /api/auth/login`
Authenticates a user and returns a short-lived JWT Access Token along with a persistent Refresh Token.
* **Request Body:** `{ "username": "admin", "password": "...", "sessionId": "..." }`

### `POST /api/auth/refresh-token`
Rotates the refresh token while maintaining session continuity.
* **Request Body:** `{ "refreshToken": "...", "sessionId": "..." }`

### `GET /api/auth/admin/sessions`
Lists all live active authenticated sessions with caller `IsCurrent` badge matching.
* **Authentication:** Admin only (`[Authorize(Roles = "Admin")]`)

### `POST /api/auth/admin/sessions/{sessionId}/revoke`
Revokes an individual active session by session ID.
* **Authentication:** Admin only (`[Authorize(Roles = "Admin")]`)

### `POST /api/auth/admin/users/{userId}/revoke-sessions`
Revokes all active sessions for a specific user account.
* **Authentication:** Admin only (`[Authorize(Roles = "Admin")]`)

---

## 🏛️ 7. Financial Management & Statement of Account APIs (`/api/financial/*`)

Pure read-only visibility, sub-ledger calculation, and QuestPDF export layer over existing authoritative operational records.

### `GET /api/financial/overview`
Returns executive Accounts Receivable metrics, lifetime invoiced total, lifetime collections, and 5-bucket aging breakdown.
* **Authentication:** Admin only (`[Authorize(Policy = "RequireAdmin")]`)
* **Query Parameters:** `from` (optional), `to` (optional)

### `GET /api/financial/accounts`
Returns complete corporate and direct retail customer accounts directory with aggregated financial balances.
* **Authentication:** Admin only (`[Authorize(Policy = "RequireAdmin")]`)
* **Query Parameters:** `search` (optional), `overdueOnly` (bool), `balanceOnly` (bool)

### `GET /api/financial/accounts/{id}`
Returns financial overview and metadata for a specific customer or company account.
* **Authentication:** Admin only (`[Authorize(Policy = "RequireAdmin")]`)
* **Query Parameters:** `type` ("Company" or "Customer")

### `GET /api/financial/accounts/{id}/soa`
Generates a complete chronological sub-ledger Statement of Account (SOA) with forwarded opening balance, period debits (Invoices), period credits (Payments), and running balances.
* **Authentication:** Admin only (`[Authorize(Policy = "RequireAdmin")]`)
* **Query Parameters:** `type` ("Company" or "Customer"), `from` (optional), `to` (optional)

### `GET /api/financial/accounts/{id}/soa/pdf`
Generates a formal, print-ready Customer Statement of Account QuestPDF document stream (`application/pdf`).
* **Authentication:** Admin only (`[Authorize(Policy = "RequireAdmin")]`)
* **Query Parameters:** `type` ("Company" or "Customer"), `from` (optional), `to` (optional)

### `GET /api/financial/accounts/{id}/outstanding`
Returns list of all active open invoices with aging status and balance due breakdown.
* **Authentication:** Admin only (`[Authorize(Policy = "RequireAdmin")]`)
* **Query Parameters:** `type` ("Company" or "Customer")

### `GET /api/financial/accounts/{id}/outstanding/pdf`
Generates an Outstanding Invoices Report QuestPDF document stream (`application/pdf`).
* **Authentication:** Admin only (`[Authorize(Policy = "RequireAdmin")]`)

### `GET /api/financial/accounts/{id}/payments`
Returns full cleared payment receipts history for the account.
* **Authentication:** Admin only (`[Authorize(Policy = "RequireAdmin")]`)
* **Query Parameters:** `type` ("Company" or "Customer"), `from` (optional), `to` (optional)

### `GET /api/financial/accounts/{id}/payments/pdf`
Generates a Payment Receipts History Report QuestPDF document stream (`application/pdf`).
* **Authentication:** Admin only (`[Authorize(Policy = "RequireAdmin")]`)

### `GET /api/financial/accounts/{id}/work-history`
Returns technical machinery service history and job tickets linked to the account.
* **Authentication:** Admin only (`[Authorize(Policy = "RequireAdmin")]`)
* **Query Parameters:** `type` ("Company" or "Customer"), `from` (optional), `to` (optional)

### `GET /api/financial/accounts/{id}/work-history/pdf`
Generates a Service & Work Orders History Report QuestPDF document stream (`application/pdf`).
* **Authentication:** Admin only (`[Authorize(Policy = "RequireAdmin")]`)

