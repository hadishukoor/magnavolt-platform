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
* `POST /api/v1/auth/login`: Authenticate admin staff via email/password, returning 8-hour JWT token.

### 2.2 Customer Management (`/api/v1/customers`)
* `GET /api/v1/customers`: List customers (supports search & pagination).
* `POST /api/v1/customers`: Create customer profile.
* `GET /api/v1/customers/{id}`: Get customer profile & company linkages.
* `PUT /api/v1/customers/{id}`: Update customer profile.
* `DELETE /api/v1/customers/{id}`: Soft-delete archive customer record.

### 2.3 Company Management (`/api/v1/companies`)
* `GET /api/v1/companies`: List client companies.
* `POST /api/v1/companies`: Create company profile (TRN 15-digit validation).
* `GET /api/v1/companies/{id}`: Get company profile.
* `PUT /api/v1/companies/{id}`: Update company profile.
* `DELETE /api/v1/companies/{id}`: Soft-delete archive company record.

### 2.4 Equipment Fleet (`/api/v1/equipment`)
* `GET /api/v1/equipment`: List equipment fleet.
* `POST /api/v1/equipment`: Register machinery unit.
* `GET /api/v1/equipment/{id}/history`: Fetch maintenance history timeline drawer (`vw_equipment_history`).

### 2.5 Service Requests (`/api/v1/service-requests`)
* `GET /api/v1/service-requests`: List service requests with filter by status/priority.
* `POST /api/v1/service-requests`: Capture service request (auto-generates `SR-YYYY-XXXX`).
* `PUT /api/v1/service-requests/{id}/status`: Transition lifecycle state (`Pending Review` → `Completed`).
* `GET /api/v1/service-requests/track`: Simplified public lookup endpoint (`?ref=SR-YYYY-XXXX&phone=+971...`) returning status summary card JSON.

### 2.6 Quotations & WhatsApp Click-to-Chat (`/api/v1/quotations`)
* `GET /api/v1/quotations`: List quotations.
* `POST /api/v1/quotations`: Compile digital quotation (Dual line-item binding).
* `GET /api/v1/quotations/{id}/pdf`: Generate & stream official PDF quotation document.
* `POST /api/v1/quotations/{id}/revision`: Create quotation revision (`parent_quotation_id`).
* `GET /api/v1/quotations/{id}/whatsapp-link`: Generates the 6-step semi-automated WhatsApp click-to-chat URL (`https://web.whatsapp.com/send?phone=971XXXXXXXXX&text=...`) containing customer phone, document ref, AED grand total, and download link.

### 2.7 Invoices & WhatsApp Click-to-Chat (`/api/v1/invoices`)
* `GET /api/v1/invoices`: List locked billing invoices.
* `POST /api/v1/invoices/from-quotation/{quotationId}`: Generate locked invoice from approved quote.
* `GET /api/v1/invoices/{id}/pdf`: Generate & stream locked PDF invoice document.
* `GET /api/v1/invoices/{id}/whatsapp-link`: Generates the 6-step semi-automated WhatsApp Web click-to-chat URL (`https://web.whatsapp.com/send?phone=971XXXXXXXXX&text=...`) containing customer phone, invoice ref, payment terms, and AED grand total.

### 2.8 Spare Parts Catalogue (`/api/v1/parts`)
* `GET /api/v1/parts`: List public master spare parts catalogue (supports search & category filters).

### 2.9 Staff Directory (`/api/v1/staff`)
* `GET /api/v1/staff`: List internal staff members & expertise tags for dispatch.

---

## 3. Phase 2 Deferred API Endpoints

* 🔵 `/api/v1/whatsapp/cloud-gateway`: Automated Meta WhatsApp Cloud API webhooks and background delivery (Deferred to Phase 2; Phase 1 uses semi-automated `GET /whatsapp-link` click-to-chat URLs).
* 🔵 `/api/v1/cms/*`: Web content CMS endpoints (Deferred to Phase 2; Phase 1 public website content will be stored in a simple configuration source rather than a CMS. The exact implementation location will be determined during development).
* 🔵 `/api/v1/analytics/*`: Multi-axis analytics & charting endpoints (Deferred to Phase 2; Phase 1 uses KPI summary cards).
