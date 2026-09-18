# MAGNAVOLT Production Deployment & Docker Architecture

**Document ID:** `MAGNAVOLT-DEPLOY-DOCKER-2026-V1.0`  
**Status:** `CURRENT / AUTHORITATIVE`  
**Target Environment:** Linux / Docker Compose / Kubernetes (UAE Cloud)  

---

## 1. Container Images & Multi-Stage Builds

The deployment topology consists of 3 isolated containers:
1. `magnavolt-prod-mysql`: MySQL 8.0 database engine.
2. `magnavolt-prod-backend`: ASP.NET Core 10 Web API.
3. `magnavolt-prod-frontend`: NGINX Alpine serving the React 19 SPA and reverse-proxying API requests.

### 1.1 Backend Container (`backend/Dockerfile`)
- **Build Stage:** `mcr.microsoft.com/dotnet/sdk:10.0`
  - Restores project dependencies using layer caching.
  - Publishes Release build with `dotnet publish -c Release -o /app/publish`.
- **Runtime Stage:** `mcr.microsoft.com/dotnet/aspnet:10.0`
  - Installs Linux font & Unicode dependencies: `fontconfig`, `libfreetype6`, `libicu-dev`, `curl`.
  - Embeds Google Noto Sans and Noto Sans Arabic fonts for cross-platform QuestPDF generation.
  - Exposes port `5042`.
  - Configures container healthcheck: `curl -f http://localhost:5042/healthz || exit 1`.

### 1.2 Frontend Container (`frontend/Dockerfile`)
- **Build Stage:** `node:22-alpine`
  - Installs dependencies via `npm ci`.
  - Builds production bundle via `npm run build` (`tsc -b && vite build`).
- **Runtime Stage:** `nginx:alpine`
  - Copies bundle to `/usr/share/nginx/html`.
  - Uses `nginx.conf` for SPA routing (`try_files $uri $uri/ /index.html`).
  - Reverse proxies `/api/` to backend:5042 and `/hubs/` with WebSocket upgrade.
  - Adds security headers: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`.

---

## 2. Docker Compose Production Topology (`docker-compose.prod.yml`)

```yaml
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    container_name: magnavolt-prod-mysql
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD:?MYSQL_ROOT_PASSWORD required}
      MYSQL_DATABASE: ${MYSQL_DATABASE:-magnavolt_db}
      MYSQL_USER: ${MYSQL_USER:-magnavolt_app}
      MYSQL_PASSWORD: ${MYSQL_PASSWORD:?MYSQL_PASSWORD required}
    command: --character-set-server=utf8mb4 --collation-server=utf8mb4_unicode_ci --default-authentication-plugin=mysql_native_password
    ports:
      - "127.0.0.1:3306:3306"
    volumes:
      - mysql_prod_data:/var/lib/mysql
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost", "-u", "root", "-p${MYSQL_ROOT_PASSWORD}"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: magnavolt-prod-backend
    restart: always
    depends_on:
      mysql:
        condition: service_healthy
    environment:
      - ASPNETCORE_ENVIRONMENT=Production
      - ConnectionStrings__DefaultConnection=Server=mysql;Port=3306;Database=${MYSQL_DATABASE:-magnavolt_db};User=${MYSQL_USER:-magnavolt_app};Password=${MYSQL_PASSWORD};TreatTinyAsBoolean=true;
      - JwtSettings__Secret=${JWT_SECRET:?JWT_SECRET required (min 64 chars)}
      - JwtSettings__Issuer=MagnavoltPlatform
      - JwtSettings__Audience=MagnavoltClients
      - Cors__AllowedOrigins__0=https://magnavoltuae.com
      - Cors__AllowedOrigins__1=https://app.magnavoltuae.com
    ports:
      - "127.0.0.1:5042:5042"

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: magnavolt-prod-frontend
    restart: always
    depends_on:
      - backend
    ports:
      - "80:80"

volumes:
  mysql_prod_data:
    driver: local
```

---

## 3. Production Environment Variables

Never commit real credentials into version control. Set up an isolated `.env` file on the production host:

```bash
# Production Secret Configuration (.env)
MYSQL_ROOT_PASSWORD="<STRONG_ROOT_PASSWORD>"
MYSQL_DATABASE="magnavolt_db"
MYSQL_USER="magnavolt_app"
MYSQL_PASSWORD="<STRONG_APP_PASSWORD>"

JWT_SECRET="<CRYPTOGRAPHIC_64_CHAR_HEX_KEY_MINIMUM_256_BITS>"

# Transactional Email Settings (Optional)
SmtpSettings__Host="smtp.sendgrid.net"
SmtpSettings__Port="587"
SmtpSettings__SenderEmail="admin@magnavoltuae.com"
SmtpSettings__SenderName="MAGNAVOLT Technical Services"
SmtpSettings__Username="apikey"
SmtpSettings__Password="<SMTP_API_KEY>"
```

---

## 4. Production Deployment Procedure

### Step 1: Clone Repository & Create Host Environment File
```bash
git clone <REPO_URL> /opt/magnavolt
cd /opt/magnavolt
cp .env.example .env
nano .env # Populate production passwords and 64-char JWT key
```

### Step 2: Build and Launch Containers
```bash
docker compose -f docker-compose.prod.yml build
docker compose -f docker-compose.prod.yml up -d
```

### Step 3: Verify Probes & Startup
```bash
# Check container status
docker compose -f docker-compose.prod.yml ps

# Check API health probes
curl -f http://127.0.0.1:5042/healthz
curl -f http://127.0.0.1:5042/readyz
```

### Step 4: Configure Automated Daily Backup
```bash
# Add backup cron job (daily at 02:00 UAE Time)
(crontab -l 2>/dev/null; echo "0 2 * * * /opt/magnavolt/scripts/backup-db.sh >> /var/log/magnavolt-backup.log 2>&1") | crontab -
```
