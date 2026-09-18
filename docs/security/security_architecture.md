# MAGNAVOLT Security Architecture & Controls

**Document ID:** `MAGNAVOLT-SEC-CONTROLS-2026-V1.0`  
**Status:** `CURRENT / AUTHORITATIVE`  
**Applicable Environments:** Staging & Production (UAE Jurisdiction)  

---

## 1. Authentication & JWT Security

The API enforces stateless Bearer token authentication using JSON Web Tokens (JWT).

### 1.1 Entropy & Production Secret Enforcement
In non-development environments, `backend/src/Magnavolt.Api/Program.cs` executes a fail-fast startup validator on `JwtSettings:Secret`:
- **Minimum Length:** 64 characters (at least 256 bits of cryptographic entropy).
- **Prohibited Keywords:** Startup immediately throws a fatal configuration exception if the key contains `"Development"`, `"Super_Secret_Key"`, or is empty.
- **Production Secret Injection:** Must be injected at runtime via the environment variable `JwtSettings__Secret`.

```bash
# Production environment variable configuration
JwtSettings__Secret="<JWT_SECRET_64_CHAR_HEX_ENTROPY>"
JwtSettings__Issuer="MagnavoltPlatform"
JwtSettings__Audience="MagnavoltClients"
```

### 1.2 Session Lifecycles & Tokens
- **Access Token:** Short-lived (15 minutes).
- **Refresh Token:** Stored in database, valid for 14 days, rotatable upon refresh, revoked on logout.

---

## 2. Role-Based Access Control (RBAC)

The system distinguishes between two primary administrative and operational personas:

| Policy | Allowed Roles | Enforced Endpoints |
| :--- | :--- | :--- |
| `RequireAdmin` | `Admin` | `/api/audit-logs`, `/api/company/settings`, `/api/users/**`, session revocation |
| `RequireTechnician` | `Technician` | `/api/servicerequests/{id}/diagnosis`, field action endpoints |
| `RequireTechnicianOrAdmin` | `Admin`, `Technician` | `/api/servicerequests/**`, `/api/quotations/**`, `/api/invoices/**` |

### Enforcement Behavior
- **Unauthenticated requests** to protected endpoints return `HTTP 401 Unauthorized`.
- **Authenticated requests with insufficient role** (e.g. Technician accessing `/api/audit-logs`) return `HTTP 403 Forbidden`.

---

## 3. Network & CORS Whitelist Policy

CORS policies are configured strictly in `backend/src/Magnavolt.Api/Program.cs`:
```csharp
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? Array.Empty<string>();
builder.Services.AddCors(options =>
{
    options.AddPolicy("ProductionCors", policy =>
    {
        if (allowedOrigins.Length > 0)
        {
            policy.WithOrigins(allowedOrigins)
                  .AllowAnyHeader()
                  .AllowAnyMethod()
                  .AllowCredentials();
        }
        else if (builder.Environment.IsDevelopment())
        {
            policy.SetIsOriginAllowed(_ => true)
                  .AllowAnyHeader()
                  .AllowAnyMethod()
                  .AllowCredentials();
        }
    });
});
```
- **Allowed Origins:** Only domains listed in configuration (e.g., `https://magnavolt.ae`, `https://app.magnavolt.ae`) receive the `Access-Control-Allow-Origin` response header.
- **Rogue / Disallowed Origins:** Requests from unauthorized origins (e.g. `http://evil-attacker.com`) receive no CORS allow header and are rejected by browser security models.

---

## 4. HTTP Security Response Headers

All HTTP responses are decorated with standard security headers:
- `X-Content-Type-Options: nosniff`: Prevents MIME-sniffing attacks.
- `X-Frame-Options: DENY`: Prevents clickjacking and unauthorized embedding in iframes.
- `Referrer-Policy: strict-origin-when-cross-origin`: Restricts leaking of referrer URLs.
- `Strict-Transport-Security: max-age=31536000; includeSubDomains`: Enforced in non-development environments to mandate HTTPS.

---

## 5. File Upload Protection

File attachment uploads (`/api/servicerequests/{id}/attachments`) enforce defensive validation:
1. **Size Limitation:** Capped at 10 MB (`10 * 1024 * 1024` bytes). Oversized files are rejected with `HTTP 400 Bad Request`.
2. **Extension Whitelist:** Strictly permits only `.pdf`, `.jpg`, `.jpeg`, `.png`, `.webp`, `.docx`. Executables (`.exe`, `.sh`, `.bat`) and scripts are blocked.
3. **MIME Verification:** Content types are checked against an allowed MIME set (`application/pdf`, `image/jpeg`, etc.).
4. **Storage Isolation:** Uploaded files are stored with random UUID storage keys outside the web document root, preventing directory traversal and direct script execution.

---

## 6. Database Connection Security

In `backend/src/Magnavolt.Infrastructure/DependencyInjection.cs`:
- Non-development environments require a dedicated database application user.
- Connections containing `User=root` or empty password (`Password=;`) trigger an immediate fatal startup exception.

```bash
# Production Database Connection Template
ConnectionStrings__DefaultConnection="Server=mysql;Port=3306;Database=magnavolt_db;User=magnavolt_app;Password=<DB_PASSWORD>;TreatTinyAsBoolean=true;"
```
