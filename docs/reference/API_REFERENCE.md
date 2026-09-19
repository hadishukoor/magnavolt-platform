# MAGNAVOLT — REST API & WebSocket Endpoint Reference

**Document ID:** `MAGNAVOLT-REF-API-2026-V1.0`
**Status:** `CURRENT / AUTHORITATIVE`
**Classification:** Canonical Technical Reference
**Base URL (Local):** `http://localhost:5042/api`
**Base URL (Production):** `https://app.magnavoltuae.com/api`

---

## 1. Authentication & Security Headers

All protected endpoints require an `Authorization` header with a valid JWT Bearer token:
```http
Authorization: Bearer <ACCESS_TOKEN>
```

Responses include standard JSON envelopes (`Result<T>`) and HTTP status codes:
- `200 OK`: Request succeeded with payload.
- `201 Created`: Resource successfully created.
- `204 No Content`: Successful command execution with no return body.
- `400 Bad Request`: Payload validation or business invariant failure.
- `401 Unauthorized`: Missing, expired, or invalid JWT token.
- `403 Forbidden`: Insufficient role permissions or IDOR boundary violation.
- `404 Not Found`: Target entity does not exist.
- `500 Internal Server Error`: Unhandled application exception caught by global middleware.

---

## 2. Core Endpoint Groups

### 2.1 Authentication & Sessions (`/api/auth`)
- `POST /api/auth/login`: Authenticates credentials (username or email + password); returns JWT access token and refresh cookie.
- `POST /api/auth/refresh`: Exchanges valid refresh token for a new JWT access token.
- `POST /api/auth/logout`: Revokes caller's active refresh token.
- `GET /api/auth/sessions`: (Admin only) Lists all active user sessions across the platform.
- `DELETE /api/auth/sessions/{id}`: (Admin only) Terminates a specific active session.
- `DELETE /api/auth/sessions/user/{userId}`: (Admin only) Revokes all active sessions for a user.

### 2.2 Service Requests (`/api/servicerequests`)
- `GET /api/servicerequests`: Lists service tickets with filtering by status, customer, and date.
- `POST /api/servicerequests`: Creates a new service ticket.
- `GET /api/servicerequests/{id}`: Retrieves comprehensive ticket details, assigned technician, and history.
- `PUT /api/servicerequests/{id}/assign`: (Admin only) Assigns or reassigns ticket to a technician.
- `POST /api/servicerequests/{id}/status`: Transitions ticket status (`InProgress`, `OnHold`, `Completed`, `Cancelled`).
- `POST /api/servicerequests/{id}/complete-as-quickfix`: Converts ticket in-place via QuickFix engine and generates an invoice.
- `POST /api/servicerequests/{id}/attachments`: Uploads diagnostic attachments (10MB max, safe extensions only).

### 2.3 Commercial Quotations (`/api/quotations`)
- `GET /api/quotations`: Lists quotations with pagination and search.
- `POST /api/quotations`: Creates a standard or commercial line-item quotation.
- `GET /api/quotations/{id}`: Retrieves quotation details with labor and spare parts breakdown.
- `PUT /api/quotations/{id}`: Updates quotation line items, discounts, or terms.
- `POST /api/quotations/{id}/approve`: Approves quotation for repair execution.
- `GET /api/quotations/{id}/pdf`: Generates and streams bilingual QuestPDF document (`application/pdf`).
- `GET /api/quotations/{id}/whatsapp-url`: Generates pre-composed WhatsApp deep link (`https://wa.me/...`).

### 2.4 Invoices & Financial Hub (`/api/invoices`, `/api/financial`)
- `GET /api/invoices`: Lists commercial invoices and payment balances.
- `POST /api/invoices`: Converts an approved quotation or standalone job into an invoice.
- `GET /api/invoices/{id}`: Retrieves invoice detail and payment allocation history.
- `POST /api/invoices/{id}/payments`: Records a payment against the invoice.
- `GET /api/invoices/{id}/pdf`: Generates and streams official bilingual Tax Invoice PDF.
- `GET /api/financial/soa/{customerId}`: Retrieves customer Statement of Account (SOA) with aging buckets.
- `POST /api/financial/credit-notes`: Issues a credit note against an invoice.
- `POST /api/financial/debit-notes`: Issues a supplemental debit note.

### 2.5 Industrial Spare Parts (`/api/parts`)
- `GET /api/parts`: Searches catalog parts with stock levels and pricing.
- `POST /api/parts`: (Admin only) Adds a new catalog part.
- `PUT /api/parts/{id}`: (Admin only) Updates catalog part specifications and pricing.
- `POST /api/parts/{id}/adjust-stock`: (Admin only) Records an authorized stock adjustment with an audit movement.

### 2.6 System Observability & Probes
- `GET /healthz`: Public liveness probe returning `{"status":"Healthy"}`.
- `GET /readyz`: Public readiness probe verifying active MySQL database connectivity.
- `GET /api/audit-logs`: (Admin only) Paginated query of immutable system activity logs.

---

## 3. Real-Time WebSockets (`/hubs/notifications`)

The platform provides live bi-directional events via ASP.NET Core SignalR:
- **Negotiate URL:** `https://app.magnavoltuae.com/hubs/notifications/negotiate`
- **WebSocket URL:** `wss://app.magnavoltuae.com/hubs/notifications`
- **Events Broadcast:**
  - `ReceiveNotification`: Push alerts for ticket assignment, quotation approval, and stock alerts.
  - `ReceiveSystemBroadcast`: Administrative notices.
