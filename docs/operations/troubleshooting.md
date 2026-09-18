# MAGNAVOLT Operations Troubleshooting Guide

**Document ID:** `MAGNAVOLT-OPS-TROUBLESHOOTING-2026-V1.0`  
**Status:** `CURRENT / AUTHORITATIVE`  

---

## 1. Common Operational Issues & Diagnostic Steps

### 1.1 Fatal Startup Exception: Weak JWT Secret
- **Symptom:** API terminates immediately upon startup with:
  ```
  FATAL SECURITY CONFIGURATION: In non-development environments, JwtSettings:Secret must be configured with a cryptographically secure key of at least 64 characters (256+ bits of entropy)...
  ```
- **Root Cause:** `ASPNETCORE_ENVIRONMENT` is set to `Production` or `Staging`, but `JwtSettings:Secret` is less than 64 characters or contains `"Development"` / `"Super_Secret_Key"`.
- **Resolution:** Supply a secure 64-character key via environment variable:
  ```bash
  export JwtSettings__Secret="<64_CHARACTER_CRYPTOGRAPHIC_HEX_KEY>"
  ```

### 1.2 Fatal Startup Exception: Unauthenticated Root Database Credential
- **Symptom:** Application boot fails with:
  ```
  FATAL DATABASE CONFIGURATION: In non-development environments, the database connection must not use the unauthenticated 'root' default credential.
  ```
- **Root Cause:** Non-development environment is pointing to `User=root` or `Password=;`.
- **Resolution:** Create a dedicated database user (e.g. `magnavolt_app`) with a secure password, and supply the connection string via `ConnectionStrings__DefaultConnection`.

### 1.3 Linux PDF Rendering: QuestPDF Font Dependencies
- **Symptom:** `TypeInitializationException` or missing font glyphs when generating PDFs inside Linux containers.
- **Root Cause:** QuestPDF and SkiaSharp require `fontconfig`, `libfreetype6`, and `libicu-dev` on Linux.
- **Resolution:** Verify `backend/Dockerfile` includes:
  ```dockerfile
  RUN apt-get update && apt-get install -y --no-install-recommends \
      fontconfig libfreetype6 libicu-dev curl \
      && rm -rf /var/lib/apt/lists/*
  ```
  And verify that TrueType fonts exist in `backend/src/Magnavolt.Infrastructure/Fonts/` and are registered via `PdfFontInitializer.Initialize()`.

### 1.4 CORS Blocked: No 'Access-Control-Allow-Origin' Header
- **Symptom:** Browser blocks frontend requests with a CORS policy error.
- **Root Cause:** The origin making requests is not listed in `Cors:AllowedOrigins` in `appsettings.json` or `docker-compose.prod.yml`.
- **Resolution:** Add the frontend domain to configuration:
  ```json
  "Cors": {
    "AllowedOrigins": [
      "https://magnavoltuae.com",
      "https://app.magnavoltuae.com"
    ]
  }
  ```

### 1.5 Database Readiness Probe Returning 503
- **Symptom:** `GET /readyz` returns HTTP `503 Service Unavailable`:
  ```json
  {"status":"NotReady","database":"Disconnected"}
  ```
- **Root Cause:** MySQL container is down, network partition exists, or MySQL credentials are invalid.
- **Resolution:**
  ```bash
  # Check MySQL container health
  docker ps | grep mysql
  
  # Ping MySQL directly
  docker exec magnavolt-prod-mysql mysqladmin ping -u root -p<ROOT_PASSWORD>
  ```
