# MAGNAVOLT Platform — Backend REST API Reference

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (UAE)  
**Base URL:** `http://localhost:5042` / `https://api.magnavolt.ae`  
**Authentication Standard:** Bearer JWT Token (`Authorization: Bearer <token>`)  
**Response Standard:** JSON with `Result<T>` structure  

---

## 🔐 1. Authentication API (`/api/auth`)

### `POST /api/auth/login`
Authenticates a system user and issues a JWT token.

* **Authentication:** Public (`[AllowAnonymous]`)
* **Request Body:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```
* **Success Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "username": "admin",
  "email": "admin@magnavolt.ae",
  "role": "Admin",
  "expiresAt": "2026-08-08T16:00:00Z"
}
```

---

## 🛠️ 2. Service Request Management APIs (`/api/servicerequests`)

### `POST /api/servicerequests`
Creates a new customer service request. Reference code auto-generated in format `SR-{YEAR}-{SEQUENCE:D4}`.

* **Authentication:** Required (`[Authorize]`)
* **Request Body:**
```json
{
  "customerId": 1,
  "equipmentId": 1,
  "priority": 1,
  "preferredVisitDate": "2026-08-10T09:00:00Z",
  "problemDescription": "Girbau Industrial Ironer Heating Element replacement needed."
}
```

### `GET /api/servicerequests`
Lists all service requests.

* **Authentication:** Required (`[Authorize]`)

### `GET /api/servicerequests/{id}`
Gets a specific service request by ID.

* **Authentication:** Required (`[Authorize]`)

### `PATCH /api/servicerequests/{id}/status`
Updates service request status (`PendingReview = 1`, `InspectionRequired = 2`, `QuotationPending = 3`, `Approved = 4`, `InService = 5`, `Completed = 6`, `Cancelled = 7`).

* **Authentication:** Required (`[Authorize]`)

### `PATCH /api/servicerequests/{id}/assign-staff`
Assigns a service technician staff member to the service request ticket.

* **Authentication:** Required (`[Authorize]`)
* **Request Body:** `{"staffMemberId": 4}`

---

## 📄 3. Commercial Quotation APIs (`/api/quotations`)

### `POST /api/quotations`
Creates a commercial quotation for a service request. Pricing formula: `Grand Total = Subtotal - Discount`.

* **Authentication:** Required (`[Authorize]`)

### `GET /api/quotations`
Lists all quotations.

* **Authentication:** Required (`[Authorize]`)

### `GET /api/quotations/{id}`
Gets a specific quotation by ID.

* **Authentication:** Required (`[Authorize]`)

### `GET /api/quotations/{id}/pdf`
Generates and downloads the QuestPDF document stream (`application/pdf`) for the quotation.

* **Authentication:** Required (`[Authorize]`)
* **Success Response (200 OK):** Binary PDF file stream with filename `Quotation-QT-2026-0002.pdf`.

### `POST /api/quotations/{id}/send-email`
Sends quotation email with QuestPDF attachment. Auto-resolves customer's stored email unless `overrideRecipientEmail` is provided.

* **Authentication:** Required (`[Authorize]`)
* **Request Body:**
```json
{
  "overrideRecipientEmail": null,
  "customNotes": "Urgent approval requested."
}
```
* **Success Response (200 OK):**
```json
{
  "success": true,
  "recipientEmail": "r.maktoum@grandhyattdubai.ae",
  "subject": "Quotation QT-2026-0001 — MAGNAVOLT Technical Services",
  "message": "Email with quotation PDF attachment successfully dispatched to r.maktoum@grandhyattdubai.ae.",
  "sentAt": "2026-08-07T16:46:20Z"
}
```

### `GET /api/quotations/{id}/whatsapp-url`
Generates pre-formatted text-only WhatsApp Click-to-Chat URL and logs `AuditLog` entry.

* **Authentication:** Required (`[Authorize]`)
* **Success Response (200 OK):**
```json
{
  "whatsAppUrl": "https://wa.me/971501234567?text=Dear+Rashid...",
  "recipientPhone": "+971501234567",
  "preformattedMessage": "Dear Rashid Al-Maktoum,\n\nPlease find your commercial quotation QT-2026-0001..."
}
```

### `PATCH /api/quotations/{id}/status`
Updates quotation status.

### `POST /api/quotations/{id}/revise`
Revises quotation, creating revision `QT-2026-0002-R1`.

---

## 🧾 4. Invoice Engine APIs (`/api/invoices`)

### `POST /api/invoices`
Generates a commercial invoice from an Approved quotation (`INV-2026-0001`). Enforces 100% immutable snapshot copying and quotation locking.

* **Authentication:** Required (`[Authorize]`)

### `GET /api/invoices/{id}`
Gets a specific invoice by ID.

* **Authentication:** Required (`[Authorize]`)

### `GET /api/invoices/{id}/pdf`
Generates and downloads the QuestPDF document stream (`application/pdf`) for the invoice.

* **Authentication:** Required (`[Authorize]`)

### `POST /api/invoices/{id}/send-email`
Sends invoice email with QuestPDF attachment. Auto-resolves customer email unless override provided.

* **Authentication:** Required (`[Authorize]`)

### `GET /api/invoices/{id}/whatsapp-url`
Generates pre-formatted text-only WhatsApp Click-to-Chat URL and logs `AuditLog` entry.

* **Authentication:** Required (`[Authorize]`)

### `GET /api/invoices`
Lists all invoices.

* **Authentication:** Required (`[Authorize]`)

### `PATCH /api/invoices/{id}/status`
Updates invoice status.

---

## 🔩 5. Spare Parts Catalog APIs (`/api/parts`)

### `GET /api/parts`
Lists catalog items with filtering (`category`, `searchTerm`, `stockStatus`, `isActiveOnly`).

* **Authentication:** Public (`[AllowAnonymous]`)

### `GET /api/parts/{id}`
Gets a spare part by ID.

* **Authentication:** Public (`[AllowAnonymous]`)

### `POST /api/parts`
Creates a spare part.

* **Authentication:** Required (`[Authorize]`)

### `PUT /api/parts/{id}`
Updates spare part details.

* **Authentication:** Required (`[Authorize]`)

### `PATCH /api/parts/{id}/stock`
Adjusts stock quantity and auto-derives stock status (`InStock`, `OutOfStock`).

* **Authentication:** Required (`[Authorize]`)

### `DELETE /api/parts/{id}`
Soft-deletes a part (`IsActive = false`). Physical row deletion is forbidden.

* **Authentication:** Required (`[Authorize]`)

---

## 👷 6. Staff Directory & Dispatch APIs (`/api/staff`)

### `GET /api/staff`
Lists staff members.

* **Authentication:** Required (`[Authorize]`)

### `GET /api/staff/{id}`
Gets staff member by ID.

* **Authentication:** Required (`[Authorize]`)

### `POST /api/staff`
Creates a staff profile.

* **Authentication:** Required (`[Authorize]`)

### `PUT /api/staff/{id}`
Updates staff profile.

* **Authentication:** Required (`[Authorize]`)

### `DELETE /api/staff/{id}`
Soft-deletes a staff profile (`IsActive = false`).

* **Authentication:** Required (`[Authorize]`)
