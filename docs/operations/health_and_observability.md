# MAGNAVOLT Observability, Health Probes & Audit Logging

**Document ID:** `MAGNAVOLT-OPS-OBSERVABILITY-2026-V1.0`  
**Status:** `CURRENT / AUTHORITATIVE`  
**Target Environment:** Container & Cloud Infrastructure (UAE Region)  

---

## 1. Container & Cluster Health Probes

The ASP.NET Core API exposes standard container orchestrator probes in `backend/src/Magnavolt.Api/Program.cs`:

### 1.1 Liveness Probe (`GET /healthz`)
- **Purpose:** Verifies that the Kestrel web server is running and accepting HTTP connections.
- **Payload:**
  ```json
  {
    "status": "Healthy",
    "timestamp": "2026-09-18T21:20:19.062974Z"
  }
  ```
- **HTTP Status:** `200 OK`
- **Docker Healthcheck Integration:** Configured in `backend/Dockerfile`:
  ```dockerfile
  HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:5042/healthz || exit 1
  ```

### 1.2 Readiness Probe (`GET /readyz`)
- **Purpose:** Verifies that the API can successfully communicate with the backing MySQL database.
- **Payload (Healthy):**
  ```json
  {
    "status": "Ready",
    "database": "Connected",
    "timestamp": "2026-09-18T21:20:22.278651Z"
  }
  ```
  **HTTP Status:** `200 OK`
- **Payload (Database Failure):**
  ```json
  {
    "status": "NotReady",
    "database": "Disconnected",
    "timestamp": "2026-09-18T21:20:22.278651Z"
  }
  ```
  **HTTP Status:** `503 Service Unavailable`

---

## 2. Audit Logging System

### 2.1 Audit Architecture
The audit system records critical administrative and field operations into the `audit_logs` database table.
- **Service:** `Magnavolt.Infrastructure.Services.AuditLogService`
- **Controller:** `Magnavolt.Api.Controllers.AuditLogsController`
- **Authorization:** Restricted to `Admin` users via `[Authorize(Policy = "RequireAdmin")]`.

### 2.2 Dynamic User Attribution
Every audit log dynamically captures the authenticated user's credentials via `ICurrentUserService`:
- `UserId`: Extracted from JWT claim `sub` or `uid`.
- `PerformedByUsername`: Username of the actor (e.g. `tech.ahmed`, `admin`).
- `PerformedByRole`: Role claim (e.g. `Technician`, `Admin`).
- `IpAddress` & `UserAgent`: Request network metadata.
- `Action` & `EntityName`: e.g. `"Field work started on Service Request #26"`, `"Diagnostic findings recorded"`.
- `Timestamp`: UTC timestamp.

### 2.3 Field Technician Action Attribution
Audit logging ensures technician work is never attributed to fallback `"system"` or `"Admin"` accounts:
```json
{
  "id": 271,
  "action": "Field work started on Service Request #26",
  "entityName": "ServiceRequest",
  "entityId": 26,
  "performedByUsername": "tech.ahmed",
  "performedByRole": "Technician",
  "createdAt": "2026-09-18T20:41:00Z"
}
```
