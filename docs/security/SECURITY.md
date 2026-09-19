# MAGNAVOLT — Platform Security Model & Governance

**Document ID:** `MAGNAVOLT-SEC-MODEL-2026-V1.0`
**Status:** `CURRENT / AUTHORITATIVE`
**Classification:** Canonical Security Specification
**Jurisdiction:** Abu Dhabi / Dubai, United Arab Emirates

---

## 1. Security Architecture Principles

The MAGNAVOLT security model operates on defense-in-depth principles across the network, operating system, application layer, and database tier.

```
[ INTERNET ]
     │
     ▼
[ DigitalOcean Cloud Firewall & Host UFW ]
(Only ports 22, 80, 443 permitted; internal ports 3306 and 5042 strictly blocked)
     │
     ▼
[ Host Nginx Web Server ]
- Terminates TLS/SSL (Let's Encrypt RSA-4096)
- Injects strict security headers
- Forwards to 127.0.0.1:8080 (Loopback only)
     │
     ▼
[ Frontend Container (Nginx Alpine) ]
- Enforces DomainGuard client-side route boundaries
- Strips unauthorized headers
     │
     ▼
[ ASP.NET Core API Middleware ]
- Validates JWT signature, claims, and minimum 64-character secret entropy
- Enforces strict CORS origin whitelist (No wildcards)
- Enforces RBAC policies (RequireAdmin, RequireTechnician)
- Enforces IDOR ownership checks on ticket attachments & quotations
     │
     ▼
[ MySQL 8.0 Database ]
- Bound strictly to 127.0.0.1:3306 (Never exposed to public interfaces)
- Parameterized SQL queries via EF Core (100% immune to SQL injection)
- Passwords hashed using enterprise-grade BCrypt (Work factor 11)
```

---

## 2. Authentication & Session Architecture

### 2.1 JWT Token Lifecycle
- **Algorithm:** HMAC-SHA256 (`HS256`).
- **Secret Entropy Enforcement:** In non-development environments, the backend startup sequence validates that `JwtSettings:Secret` contains at least 64 characters (256+ bits of entropy) and rejects any development fallback values.
- **Access Token Expiry:** 15 minutes.
- **Refresh Token Expiry:** 14 days with sliding rotation.

### 2.2 Caller Session Tracking & Revocation
- Every client session is issued a distinct `sessionId` embedded in token claims.
- The active sessions manager (`/admin/sessions`) enables administrators to inspect active devices and immediately revoke single sessions or all sessions for any compromised user account.

---

## 3. Authorization & Role-Based Access Control (RBAC)

The backend enforces role claims via ASP.NET Core policy authorization attributes:

| Policy Name | Authorized Roles | Enforced Endpoints |
| :--- | :--- | :--- |
| `RequireAdmin` | `Admin` | `/api/audit-logs`, `/api/dashboard/summary`, `/api/staff`, `/api/company/settings` (PUT), `/api/financial/*` |
| `RequireTechnician` | `Technician` | `/api/servicerequests/{id}/technician-notes`, `/api/servicerequests/{id}/complete-as-quickfix` |
| `RequireTechnicianOrAdmin` | `Admin`, `Technician` | `/api/servicerequests`, `/api/quotations`, `/api/parts` |

> [!NOTE]
> **IDOR Protection:** Technicians querying ticket details or downloading PDF files are restricted to tickets explicitly assigned to their `staff_member_id`. Attempts to access unassigned commercial records return `HTTP 403 Forbidden`.

---

## 4. Network & Transport Security

### 4.1 CORS Policy Whitelisting
The backend strictly whitelists only official production HTTPS origins. Wildcard origins (`*`) and HTTP origins are explicitly rejected:
- `https://magnavoltuae.com`
- `https://app.magnavoltuae.com`

### 4.2 Defensive HTTP Response Headers
All outgoing HTTP responses include defensive security headers:
- `X-Frame-Options: DENY` (Mitigates clickjacking attacks)
- `X-Content-Type-Options: nosniff` (Prevents MIME-type sniffing)
- `Referrer-Policy: strict-origin-when-cross-origin` (Protects sensitive URL parameters)
- `Strict-Transport-Security: max-age=31536000; includeSubDomains` (Enforces HTTPS)

---

## 5. File Upload & Download Validation

1. **Size Limit:** Uploads exceeding 10MB are rejected immediately with `HTTP 400 Bad Request`.
2. **Extension Whitelist:** Only safe document and image formats are accepted (`.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp`). Executable binaries (`.exe`, `.sh`, `.bat`, `.cmd`, `.dll`) are strictly blocked.
3. **Authenticated Downloads:** Files and generated PDFs are accessible only through authenticated API endpoints; no static file storage directory is publicly browseable.

---

## 6. Permanent Security Governance & Prohibitions

The following 12 actions are **strictly prohibited** across all engineering and operational environments:

1. **NEVER commit `.env` or credentials to Git:** Production secrets live exclusively on the production server in `/opt/magnavolt/.env` (permissions `0600`).
2. **NEVER commit private keys:** Never track SSH Deploy keys, SSL certificates, JWT secrets, or VAPID private keys in version control.
3. **NEVER expose MySQL (3306) or Backend API (5042) publicly:** Always pin Docker port bindings to `127.0.0.1`.
4. **NEVER expose Docker daemon over TCP:** Do not bind Docker sockets to external network interfaces.
5. **NEVER disable authentication in production:** Never comment out `[Authorize]` attributes or authentication middleware.
6. **NEVER loosen CORS to wildcard (`*`):** Never authorize arbitrary external origins in production.
7. **NEVER execute unbacked database resets or drops:** Never run destructive SQL commands or migrations without a gzip-compressed, SHA-256 verified backup.
8. **NEVER regenerate production VAPID keys during routine maintenance:** Changing keys immediately invalidates all active browser push subscriptions.
9. **NEVER expose internal ERP routes or terminology in public metadata:** Public SEO and OpenGraph tags must strictly present corporate engineering services.
10. **NEVER execute `git reset --hard` or `git clean -fd` blindly on production:** Always verify repository status before running git commands.
11. **NEVER run routine containers as root:** Maintain unprivileged execution inside Docker runtimes.
12. **NEVER claim unverified compliance certifications:** Do not claim HIPAA, SOC2, or PCI-DSS certifications without official external audit documentation.
