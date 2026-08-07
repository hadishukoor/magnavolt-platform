# MAGNAVOLT Platform — Backend REST API Reference

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (UAE)  
**Base URL:** `http://localhost:5042` / `https://api.magnavolt.ae`  
**Authentication Standard:** Bearer JWT Token (`Authorization: Bearer <token>`)  
**Response Standard:** JSON with `Result<T>` structure  

---

## 📊 1. Dashboard Analytics & Reporting APIs (`/api/dashboard/*`)

Administrative operational intelligence, aggregated executive summaries, low-stock inventory alerts, and recent audit activity feed.

### `GET /api/dashboard/summary`
Returns aggregated business KPIs, volume metrics, and commercial revenue totals in AED. Supports optional date range filtering (`from`, `to`).

* **Authentication:** Required (`[Authorize]`)
* **Query Parameters:** `?from=2026-08-01T00:00:00Z&to=2026-08-31T23:59:59Z`
* **Success Response (200 OK):**
```json
{
  "totalServiceRequests": 3,
  "openServiceRequests": 2,
  "completedServiceRequests": 1,
  "totalQuotations": 4,
  "pendingQuotations": 2,
  "approvedQuotations": 1,
  "totalInvoices": 1,
  "paidInvoices": 1,
  "outstandingInvoices": 0,
  "totalRevenuePaidAed": 756.00,
  "totalOutstandingAed": 0.00,
  "totalSpareParts": 15,
  "lowStockSpareParts": 2,
  "activeStaff": 4
}
```

### `GET /api/dashboard/low-stock`
Returns low-stock spare parts items (`StockQuantity <= MinimumStockQuantity` or `OutOfStock`) with calculated suggested reorder quantities.

* **Authentication:** Required (`[Authorize]`)
* **Success Response (200 OK):**
```json
[
  {
    "partId": 5,
    "partNumber": "PRT-GRB-005",
    "partName": "Girbau Industrial Ironer Heating Element 12kW",
    "category": "Ironer Parts",
    "currentStock": 0,
    "minimumStock": 2,
    "stockStatus": "OutOfStock",
    "suggestedReorderQuantity": 10
  }
]
```

### `GET /api/dashboard/recent-activity`
Returns formatted timeline feed from `AuditLog` database table.

* **Authentication:** Required (`[Authorize]`)
* **Query Parameters:** `?limit=10`
* **Success Response (200 OK):**
```json
[
  {
    "id": 7,
    "entityName": "ServiceRequest",
    "entityId": 0,
    "actionText": "Public inquiry submitted by Ahmed Mansoor (SR-2026-0003).",
    "createdAt": "2026-08-07T16:51:47Z"
  }
]
```

---

## 🌐 2. Public Website APIs (`/api/public/*`)

* **`GET /api/public/parts`** — Public parts catalog
* **`GET /api/public/parts/{id}`** — Public part by ID
* **`GET /api/public/services/track/{referenceCode}`** — Customer ticket tracker
* **`POST /api/public/inquiry`** — Public booking inquiry submission
* **`GET /api/public/company`** — Master company public profile

---

## 🔐 3. Authentication API (`/api/auth`)

* **`POST /api/auth/login`** — Issue JWT bearer token

---

## 🛠️ 4. Service Request Management APIs (`/api/servicerequests`)

* **`POST /api/servicerequests`** — Create service ticket (`SR-2026-0001`)
* **`GET /api/servicerequests`** — List tickets
* **`GET /api/servicerequests/{id}`** — Get ticket by ID
* **`PATCH /api/servicerequests/{id}/status`** — Update ticket status
* **`PATCH /api/servicerequests/{id}/assign-staff`** — Assign technician staff

---

## 📄 5. Commercial Quotation APIs (`/api/quotations`)

* **`POST /api/quotations`** — Create quotation (`QT-2026-0001`)
* **`GET /api/quotations`** — List quotations
* **`GET /api/quotations/{id}`** — Get quotation by ID
* **`GET /api/quotations/{id}/pdf`** — Download QuestPDF stream
* **`POST /api/quotations/{id}/send-email`** — Email quotation with PDF attachment
* **`GET /api/quotations/{id}/whatsapp-url`** — WhatsApp Click-to-Chat URL
* **`PATCH /api/quotations/{id}/status`** — Update quotation status
* **`POST /api/quotations/{id}/revise`** — Revise quotation (`R1`, `R2`)

---

## 🧾 6. Invoice Engine APIs (`/api/invoices`)

* **`POST /api/invoices`** — Generate snapshot invoice (`INV-2026-0001`)
* **`GET /api/invoices/{id}`** — Get invoice by ID
* **`GET /api/invoices/{id}/pdf`** — Download QuestPDF stream
* **`POST /api/invoices/{id}/send-email`** — Email invoice with PDF attachment
* **`GET /api/invoices/{id}/whatsapp-url`** — WhatsApp Click-to-Chat URL
* **`GET /api/invoices`** — List invoices
* **`PATCH /api/invoices/{id}/status`** — Update payment status

---

## 🔩 7. Spare Parts Catalog APIs (`/api/parts`)

* **`GET /api/parts`** — Admin parts catalog
* **`GET /api/parts/{id}`** — Admin part details
* **`POST /api/parts`** — Create spare part
* **`PUT /api/parts/{id}`** — Update spare part
* **`PATCH /api/parts/{id}/stock`** — Stock adjustment
* **`DELETE /api/parts/{id}`** — Soft delete part (`IsActive = false`)

---

## 👷 8. Staff Directory & Dispatch APIs (`/api/staff`)

* **`GET /api/staff`** — List staff members
* **`GET /api/staff/{id}`** — Get staff profile
* **`POST /api/staff`** — Create staff profile
* **`PUT /api/staff/{id}`** — Update staff profile
* **`DELETE /api/staff/{id}`** — Soft delete staff profile
