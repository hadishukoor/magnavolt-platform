# MAGNAVOLT Platform — Backend REST API Reference

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (UAE)  
**Base URL:** `http://localhost:5042` / `https://api.magnavolt.ae`  
**Authentication Standard:** Bearer JWT Token (`Authorization: Bearer <token>`)  
**Response Standard:** JSON with `Result<T>` structure  

---

## 🌐 1. Public Website APIs (`/api/public/*`)

Public endpoints designed for the corporate website, customer catalog browsing, inquiry submissions, and ticket tracking. All endpoints are unauthenticated (`[AllowAnonymous]`).

### `GET /api/public/parts`
Lists active commercial spare parts catalog for public browsing. Returns clean `PartPublicDto` concealing internal administrative fields.

* **Authentication:** Public (`[AllowAnonymous]`)
* **Query Parameters:** `?category=Valves&searchTerm=Solenoid`
* **Success Response (200 OK):**
```json
[
  {
    "id": 4,
    "partNumber": "PRT-GRB-004",
    "partName": "Girbau HS-6028 Water Inlet Solenoid Valve",
    "category": "Valves & Piping",
    "description": "Dual inlet water solenoid valve.",
    "defaultSellingPriceAed": 420.00,
    "stockStatus": "InStock"
  }
]
```

### `GET /api/public/parts/{id}`
Gets public details for a specific spare part.

* **Authentication:** Public (`[AllowAnonymous]`)

### `GET /api/public/services/track/{referenceCode}`
Allows commercial customers to track real-time progress of their service ticket (e.g. `SR-2026-0002`).

* **Authentication:** Public (`[AllowAnonymous]`)
* **Success Response (200 OK):**
```json
{
  "referenceCode": "SR-2026-0002",
  "status": "Quoted",
  "statusDescription": "On-site inspection is complete. A commercial quotation has been issued.",
  "priority": "Low",
  "equipmentSummary": "Electrolux Professional WX-628 (ELX-2024-88391)",
  "preferredVisitDate": null,
  "createdAt": "2026-08-07T15:35:46"
}
```

### `POST /api/public/inquiry`
Submits a public service request or booking inquiry directly from the corporate website. Creates customer and service ticket automatically (`SR-{YEAR}-{SEQUENCE:D4}`).

* **Authentication:** Public (`[AllowAnonymous]`)
* **Request Body:**
```json
{
  "firstName": "Ahmed",
  "lastName": "Mansoor",
  "phone": "+971509876543",
  "email": "a.mansoor@emirateslinen.ae",
  "companyName": "Emirates Linen Facility Management",
  "equipmentType": "Industrial Dryer",
  "problemDescription": "Burner ignition failure on Gas Tumble Dryer.",
  "preferredVisitDate": "2026-08-12T09:00:00Z"
}
```
* **Success Response (201 Created):**
```json
{
  "referenceCode": "SR-2026-0003",
  "message": "Your service request has been submitted successfully. Please save your reference code 'SR-2026-0003' to track status.",
  "createdAt": "2026-08-07T16:51:47Z"
}
```

### `GET /api/public/company`
Gets master company profile details for website headers and footers.

* **Authentication:** Public (`[AllowAnonymous]`)
* **Success Response (200 OK):**
```json
{
  "companyName": "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
  "address": "Industrial Area 1, Jebel Ali / Mussafah",
  "city": "Dubai / Abu Dhabi",
  "trnNumber": "100293847500003",
  "tradeLicenseNumber": "CN-1092834",
  "contactPhone": "+97148889900",
  "contactEmail": "info@magnavolt.ae"
}
```

---

## 🔐 2. Authentication API (`/api/auth`)

### `POST /api/auth/login`
Authenticates a system user and issues a JWT token.

* **Authentication:** Public (`[AllowAnonymous]`)
* **Request Body:** `{"username": "admin", "password": "admin123"}`
* **Success Response (200 OK):** `JwtAuthResponseDto`

---

## 🛠️ 3. Service Request Management APIs (`/api/servicerequests`)

* **`POST /api/servicerequests`** — Create service ticket
* **`GET /api/servicerequests`** — List tickets
* **`GET /api/servicerequests/{id}`** — Get ticket by ID
* **`PATCH /api/servicerequests/{id}/status`** — Update ticket status
* **`PATCH /api/servicerequests/{id}/assign-staff`** — Assign technician staff

---

## 📄 4. Commercial Quotation APIs (`/api/quotations`)

* **`POST /api/quotations`** — Create quotation
* **`GET /api/quotations`** — List quotations
* **`GET /api/quotations/{id}`** — Get quotation by ID
* **`GET /api/quotations/{id}/pdf`** — Download QuestPDF stream
* **`POST /api/quotations/{id}/send-email`** — Email quotation with PDF attachment
* **`GET /api/quotations/{id}/whatsapp-url`** — WhatsApp Click-to-Chat URL
* **`PATCH /api/quotations/{id}/status`** — Update quotation status
* **`POST /api/quotations/{id}/revise`** — Revise quotation (`R1`, `R2`)

---

## 🧾 5. Invoice Engine APIs (`/api/invoices`)

* **`POST /api/invoices`** — Generate snapshot invoice from approved quotation
* **`GET /api/invoices/{id}`** — Get invoice by ID
* **`GET /api/invoices/{id}/pdf`** — Download QuestPDF stream
* **`POST /api/invoices/{id}/send-email`** — Email invoice with PDF attachment
* **`GET /api/invoices/{id}/whatsapp-url`** — WhatsApp Click-to-Chat URL
* **`GET /api/invoices`** — List invoices
* **`PATCH /api/invoices/{id}/status`** — Update payment status

---

## 🔩 6. Spare Parts Catalog APIs (`/api/parts`)

* **`GET /api/parts`** — Admin parts listing
* **`GET /api/parts/{id}`** — Admin part by ID
* **`POST /api/parts`** — Create spare part
* **`PUT /api/parts/{id}`** — Update spare part
* **`PATCH /api/parts/{id}/stock`** — Stock adjustment
* **`DELETE /api/parts/{id}`** — Soft delete part (`IsActive = false`)

---

## 👷 7. Staff Directory & Dispatch APIs (`/api/staff`)

* **`GET /api/staff`** — List staff members
* **`GET /api/staff/{id}`** — Get staff profile
* **`POST /api/staff`** — Create staff profile
* **`PUT /api/staff/{id}`** — Update staff profile
* **`DELETE /api/staff/{id}`** — Soft delete staff profile
