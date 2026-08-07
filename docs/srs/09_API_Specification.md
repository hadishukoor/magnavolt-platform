# 09. API Specification

**Document Code:** SRS-DOC-09  
**Project Name:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C  
**Document Status:** 🟢 Approved & Frozen Baseline (Planning Phase Complete)  

---

## 1. Overview & Response Standards

The Magnavolt backend API is implemented as an ASP.NET Core 8 Web API following RESTful standards, resource-based URL pathing, JSON payloads, and Bearer JWT token security.

### 1.1 Standard JSON Response Envelopes

#### Success Response Envelope (`HTTP 200 OK` / `HTTP 201 Created`)
```json
{
  "status": "success",
  "data": { }
}
```

#### Error Response Envelope (`HTTP 400` / `HTTP 401` / `HTTP 404` / `HTTP 500`)
```json
{
  "status": "error",
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "The phone number format must match +971...",
    "details": []
  }
}
```

---

## 2. Resource Endpoints Catalog

### 2.1 Authentication (`/api/v1/auth`)
### 2.1 Authentication & Operational Security (`/api/auth`)
* `POST /api/auth/login`: Authenticate admin staff via username/password, returning HS256 JWT token.
* `GET /api/auth/me`: Fetch authenticated user profile details (`[Authorize]`).

### 2.2 Customer Management (`/api/customers`)
* `GET /api/customers`: List customers (supports search & pagination).
* `POST /api/customers`: Create customer profile.
* `GET /api/customers/{id}`: Get customer profile & company linkages.
* `PUT /api/customers/{id}`: Update customer profile.
* `DELETE /api/customers/{id}`: Soft-delete archive customer record.

### 2.3 Company Management (`/api/companies`)
* `GET /api/companies`: List client companies.
* `POST /api/companies`: Create company profile (TRN 15-digit validation).
* `GET /api/companies/{id}`: Get company profile.
* `PUT /api/companies/{id}`: Update company profile.
* `DELETE /api/companies/{id}`: Soft-delete archive company record.

### 2.4 Equipment Fleet (`/api/equipment`)
* `GET /api/equipment`: List equipment fleet.
* `POST /api/equipment`: Register machinery unit.
* `GET /api/equipment/{id}/history`: Fetch maintenance history timeline drawer (`vw_equipment_history`).

### 2.5 Service Requests (`/api/servicerequests`)
* `GET /api/servicerequests`: List service requests with filter by status/priority.
* `POST /api/servicerequests`: Capture service request (auto-generates `SR-YYYY-XXXX`).
* `GET /api/servicerequests/{id}`: Get service request details.
* `PATCH /api/servicerequests/{id}/status`: Transition lifecycle state (`Pending Review` → `Completed`).
* `GET /api/servicerequests/track`: Simplified public lookup endpoint (`?ref=SR-YYYY-XXXX&phone=+971...`) returning status summary card JSON.

### 2.6 Quotations Engine (`/api/quotations`)
* `GET /api/quotations`: List quotations.
* `POST /api/quotations`: Compile digital quotation (Dual line-item binding, simplified AED commercial pricing).
* `GET /api/quotations/{id}`: Get quotation by ID.
* `PATCH /api/quotations/{id}/status`: Update quotation status (`Draft`, `Sent`, `Approved`, `Rejected`).
* `POST /api/quotations/{id}/revise`: Create quotation revision (`QT-YYYY-XXXX-R1`). Blocked if quotation is invoiced.
* `GET /api/quotations/{id}/pdf`: Generate & stream official PDF quotation document (Deferred to Stage 2H).

### 2.7 Invoices Engine (`/api/invoices`)
* `GET /api/invoices`: List locked billing invoices.
* `POST /api/invoices`: Generate 100% immutable invoice snapshot from approved quotation (`INV-YYYY-XXXX`).
* `GET /api/invoices/{id}`: Get invoice details by ID.
* `PATCH /api/invoices/{id}/status`: Update invoice status (`Issued`, `Paid`, `Overdue`).
* `GET /api/invoices/{id}/pdf`: Generate & stream locked PDF invoice document (Deferred to Stage 2H).

### 2.8 Spare Parts Catalogue (`/api/parts`)
* `GET /api/parts`: List master spare parts catalog (supports category & stock status filters).

### 2.9 Staff Directory (`/api/staff`)
* `GET /api/staff`: List internal staff members & expertise tags for dispatch.

---

## 3. Phase 2 Deferred API Endpoints

* 🔵 `/api/v1/whatsapp/cloud-gateway`: Automated Meta WhatsApp Cloud API webhooks and background delivery (Deferred to Phase 2; Phase 1 uses semi-automated `GET /whatsapp-link` click-to-chat URLs).
* 🔵 `/api/v1/cms/*`: Web content CMS endpoints (Deferred to Phase 2; Phase 1 public website content will be stored in a simple configuration source rather than a CMS. The exact implementation location will be determined during development).
* 🔵 `/api/v1/analytics/*`: Multi-axis analytics & charting endpoints (Deferred to Phase 2; Phase 1 uses KPI summary cards).
