# MAGNAVOLT Technical Services L.L.C - S.P.C
## Production Deployment & Infrastructure Documentation

**Document ID:** `MAGNAVOLT-PROD-OPS-2026-V1.0`  
**Status:** `AUTHORITATIVE / PRODUCTION REFERENCE`  
**Classification:** Internal Engineering & Operational Documentation  
**Jurisdiction:** Abu Dhabi / Dubai, United Arab Emirates  
**Commercial Trade License:** `CN-6650361` (Abu Dhabi Department of Economic Development)  
**Target Environment:** DigitalOcean VPS (Ubuntu 24.04 LTS, BLR1)  
**Author:** MAGNAVOLT Engineering Team  
**Last Verified:** September 2026  

---

## Document Purpose & Operational Mandate

This document provides a comprehensive, permanent, and forensic technical record of the production deployment, hosting architecture, network configuration, container topology, database lifecycle, security policies, and operational runbooks for **MAGNAVOLT Technical Services L.L.C - S.P.C**.

The explicit purpose of this documentation is to enable any qualified systems administrator or software engineer to independently understand, operate, troubleshoot, reproduce, migrate, or extend the MAGNAVOLT production platform without needing prior verbal context.

> [!IMPORTANT]
> **Strict Operational Governance Rules:**
> 1. **Zero Secret Exposure:** Never commit plaintext passwords, JWT signing keys, VAPID private keys, database credentials, or SSH private keys into source control or this documentation.
> 2. **Fact Grounding:** Every setting, command, path, and topology described in this document reflects verified configuration from the production environment and git repository history.
> 3. **Unverified Elements:** Any aspect that cannot be independently confirmed from existing project assets is explicitly marked as `Not documented / verify before changing`.
> 4. **Destructive Guardrails:** Never execute destructive commands (`git reset --hard`, `git clean -fd`, database truncations, or volume purges) without a verified, checksum-tested backup.

---

## Table of Contents

1. [Production Architecture](#1-production-architecture)
2. [DigitalOcean Server Infrastructure](#2-digitalocean-server-infrastructure)
3. [Operating System & Host Preparation](#3-operating-system--host-preparation)
4. [Swap Configuration](#4-swap-configuration)
5. [Firewall & Network Security](#5-firewall--network-security)
6. [Docker Engine & Docker Compose](#6-docker-engine--docker-compose)
7. [GitHub Deployment Mechanism](#7-github-deployment-mechanism)
8. [Production Environment Variables](#8-production-environment-variables)
9. [VAPID Security Remediation](#9-vapid-security-remediation)
10. [Database Architecture (MySQL 8.0)](#10-database-architecture-mysql-80)
11. [Database Backup & Restore Procedures](#11-database-backup--restore-procedures)
12. [Docker Compose Production Topology](#12-docker-compose-production-topology)
13. [Backend Application Architecture (ASP.NET Core .NET 10)](#13-backend-application-architecture-aspnet-core-net-10)
14. [Frontend Application Architecture (React 19 & Nginx)](#14-frontend-application-architecture-react-19--nginx)
15. [Domain Separation & Client Routing (DomainGuard)](#15-domain-separation--client-routing-domainguard)
16. [Host Nginx Configuration & Reverse Proxy](#16-host-nginx-configuration--reverse-proxy)
17. [SSL / TLS Architecture (Let's Encrypt / Certbot)](#17-ssl--tls-architecture-lets-encrypt--certbot)
18. [Cross-Origin Resource Sharing (CORS) Policy](#18-cross-origin-resource-sharing-cors-policy)
19. [HTTP Defensive Security Headers](#19-http-defensive-security-headers)
20. [Production Deployment Git Commit History](#20-production-deployment-git-commit-history)
21. [Production Verification & Quality Assurance Audit](#21-production-verification--quality-assurance-audit)
22. [First Production Business Workflow Verification](#22-first-production-business-workflow-verification)
23. [Manual WhatsApp Communication Workflow](#23-manual-whatsapp-communication-workflow)
24. [Document Generation Engine (QuestPDF)](#24-document-generation-engine-questpdf)
25. [Document Numbering & Sequence Engine](#25-document-numbering--sequence-engine)
26. [Production Directory & File Structure](#26-production-directory--file-structure)
27. [Standard Production Deployment Runbook](#27-standard-production-deployment-runbook)
28. [System Rollback & Disaster Recovery Runbook](#28-system-rollback--disaster-recovery-runbook)
29. [Production Operational Troubleshooting Matrix](#29-production-operational-troubleshooting-matrix)
30. [Future Hardening & Infrastructure Roadmap (TODO)](#30-future-hardening--infrastructure-roadmap-todo)
31. [Permanent Security Governance & Prohibitions](#31-permanent-security-governance--prohibitions)
32. [Client-Facing vs. Internal Information Separation](#32-client-facing-vs-internal-information-separation)

---

## 1. Production Architecture

The MAGNAVOLT production platform follows a multi-tiered, secure reverse-proxy container topology hosted on a single Linux VPS. Public web requests are terminated at the host-level Nginx server, which enforces SSL/TLS encryption before forwarding traffic internally over loopback interfaces to isolated Docker containers.

### High-Level Architecture Diagram

```
                              [ INTERNET ]
                                   │
                                   ▼
                            [ Cloud DNS ]
                    (A Records -> 139.59.36.223)
                                   │
         ┌─────────────────────────┴─────────────────────────┐
         ▼                                                   ▼
https://magnavoltuae.com                            https://app.magnavoltuae.com
https://www.magnavoltuae.com                        (Internal Operations Portal)
(Public Corporate Website)                                   │
         │                                                   │
         └─────────────────────────┬─────────────────────────┘
                                   │
                                   ▼
                 [ DigitalOcean Cloud Firewall & UFW ]
                 (Inbound allowed: 22/SSH, 80/HTTP, 443/HTTPS)
                                   │
                                   ▼
                     [ Host Nginx Web Server ]
                  (Ubuntu 24.04 LTS / Host Layer)
             - Listens on 80 (Redirects 301 to HTTPS)
             - Listens on 443 (Let's Encrypt TLS Termination)
             - SNI Domain Inspection & Reverse Proxy
                                   │
                         Loopback HTTP Proxy
                     (http://127.0.0.1:8080)
                                   │
                                   ▼
        ┌─────────────────────────────────────────────────────────┐
        │               DOCKER COMPOSE RUNTIME                     │
        │                                                         │
        │   ┌─────────────────────────────────────────────────┐   │
        │   │ container: magnavolt-prod-frontend (Port 8080)  │   │
        │   │ - Nginx Alpine runtime                          │   │
        │   │ - Serves React 19 SPA static assets             │   │
        │   │ - DomainGuard client route boundary             │   │
        │   │ - Proxies /api/ to backend:5042                 │   │
        │   │ - Proxies /hubs/ to backend:5042 (WebSockets)   │   │
        │   └───────────────────────┬─────────────────────────┘   │
        │                           │                             │
        │                  Internal Docker Network                │
        │                  (http://backend:5042)                  │
        │                           │                             │
        │                           ▼                             │
        │   ┌─────────────────────────────────────────────────┐   │
        │   │ container: magnavolt-prod-backend (Port 5042)   │   │
        │   │ - ASP.NET Core (.NET 10 Web API)                │   │
        │   │ - QuestPDF document generation                  │   │
        │   │ - JWT authentication & RBAC middleware          │   │
        │   │ - WhatsApp wa.me URL generator                  │   │
        │   │ - Health endpoints (/healthz, /readyz)          │   │
        │   └───────────────────────┬─────────────────────────┘   │
        │                           │                             │
        │                  Internal Docker Network                │
        │                   (mysql:3306 TCP)                      │
        │                           │                             │
        │                           ▼                             │
        │   ┌─────────────────────────────────────────────────┐   │
        │   │ container: magnavolt-prod-mysql (Port 3306)     │   │
        │   │ - MySQL 8.0 Engine                              │   │
        │   │ - utf8mb4 / utf8mb4_unicode_ci                  │   │
        │   │ - Bound to 127.0.0.1:3306                       │   │
        │   └───────────────────────┬─────────────────────────┘   │
        │                           │                             │
        └───────────────────────────┼─────────────────────────────┘
                                    │
                                    ▼
                      [ Docker Named Persistent Volume ]
                             `mysql_prod_data`
                      (/var/lib/mysql on host filesystem)
```

### Domain Routing Separation
Traffic routing is bifurcated by domain name at both the Host Nginx layer and the React Single Page Application layer:

1. **Public Corporate Website (`magnavoltuae.com`, `www.magnavoltuae.com`):**
   - Serves customer-facing corporate profile, technical repair services overview, industrial spare parts catalog, and public service intake forms.
   - Strictly hides internal operational workflows, financial ledgers, administrative terminology, and technician dispatch systems from public search crawlers and casual visitors.

2. **Internal Operations Portal (`app.magnavoltuae.com`):**
   - Dedicated endpoint for administrative management and field technician execution.
   - Hosts authenticated modules: Service Requests dispatch, Quotations, Invoices, Statements of Account (SOA), Equipment tracking, Inventory replenishment, and System Audit Logs.
   - Enforced by client-side router guards (`DomainGuard`) and backend JWT Role-Based Access Control (RBAC).

---

## 2. DigitalOcean Server Infrastructure

### Server Specifications & Sizing
The production host was provisioned on DigitalOcean with the following validated hardware parameters:

| Parameter | Specification | Notes / Rationale |
| :--- | :--- | :--- |
| **Cloud Provider** | DigitalOcean | Public cloud infrastructure provider |
| **Data Center Region** | `BLR1` (Bangalore, India) | Selected for geographical proximity and cost profile |
| **Droplet Plan** | Basic Shared CPU (Regular Intel) | Entry-level production tier |
| **Virtual CPU (vCPU)** | 1 vCPU | Adequate for lightweight asynchronous .NET API & static SPA |
| **System Memory (RAM)** | 1 GB (1,024 MB) | Supplemented by 2 GiB swap space |
| **Storage (SSD)** | 25 GB NVMe / SSD | Operating system, Docker images, and MySQL database |
| **Bandwidth Transfer** | 1 TB / month | Significantly exceeds initial production requirements |
| **Public IPv4 Address** | `139.59.36.223` | Public entry point configured in domain DNS A records |
| **Private IPv4 Address**| `10.122.0.2` | Internal VPC interface |
| **VPC Name** | `default-blr` | Regional isolated Virtual Private Cloud |
| **Monthly Cost** | ~$6.00 USD / month | Highly cost-effective initial launch baseline |

### Capacity Rationale & Sizing Caution
This server configuration was chosen to minimize operational expenditure during the initial deployment and stabilization phase. It is entirely sufficient for low-to-moderate concurrent administrative and technician sessions.

> [!WARNING]
> **Capacity Warning:** 1 vCPU and 1 GB RAM is **not** permanently sufficient for heavy workloads, high concurrent visitor traffic, or unconstrained in-place Docker compilation. Memory exhaustion will trigger the Linux Out-Of-Memory (OOM) killer if swap space is absent or saturated. Monitor CPU and RAM utilization as operations scale, and resize the droplet (e.g., to 2 vCPU / 2 GB or 4 GB RAM) when technician concurrency or database volume increases.

### DigitalOcean Automated Backups Status
- **Current Status:** Automated droplet backups are **initially disabled** on DigitalOcean.
- **Future Mandate:** Enable automated weekly droplet snapshots ($1.20/month) once initial operational stabilization is confirmed.

---

## 3. Operating System & Host Preparation

### Base OS Details
- **Distribution:** Ubuntu 24.04 LTS (Noble Numbat)
- **Architecture:** x86_64 / amd64
- **Kernel Version:** 6.8.0 series (or later Ubuntu 24.04 kernel)

### Initial Server Preparation Runbook
During initial setup, the droplet was updated and provisioned with essential operational tools:

```bash
# Update package indices and upgrade system binaries
sudo apt-get update && sudo apt-get upgrade -y

# Install baseline administration utilities
sudo apt-get install -y \
    curl \
    wget \
    git \
    ufw \
    ca-certificates \
    gnupg \
    lsb-release \
    htop \
    iotop \
    net-tools \
    gzip
```

### Dedicated Deployment User (`deploy`)
To adhere to the principle of least privilege, a dedicated non-root administrative user was provisioned for routine maintenance, Git deployment, and Docker management:

- **Username:** `deploy`
- **Shell:** `/bin/bash`
- **Home Directory:** `/home/deploy`
- **Group Memberships:** `deploy`, `sudo`, `docker`

```bash
# Provision user and grant administrative permissions
sudo adduser deploy
sudo usermod -aG sudo deploy

# Authorize deploy user to manage Docker without sudo
sudo usermod -aG docker deploy
```

> [!NOTE]
> **SSH Hardening Lifecycle:** Root SSH access remained enabled during the initial deployment and stabilization period to prevent administrative lockout during firewall and SSH reconfiguration. Root SSH login must be formally disabled (`PermitRootLogin no`) as part of post-stabilization hardening.

---

## 4. Swap Configuration

### Memory Supplementation Rationale
Because the droplet operates with 1 GB of physical RAM, concurrent compilation of the React bundle (`tsc -b && vite build`) or .NET SDK publishing inside Docker containers can demand transient memory bursts exceeding 1.2 GB. Without swap, the Linux kernel OOM killer would terminate the build processes or the MySQL daemon.

### Swap Parameters
- **Swap Path:** `/swapfile`
- **Allocated Size:** 2 GiB (2,048 MB)
- **Permissions:** `0600` (`-rw-------`, root:root only)
- **Swappiness (`vm.swappiness`):** `10`

### Swap Setup Commands & Persistence
```bash
# Allocate 2GB contiguous space
sudo fallocate -l 2G /swapfile

# Lock down permissions to root only
sudo chmod 600 /swapfile

# Format as Linux swap
sudo mkswap /swapfile

# Activate swap immediately
sudo swapon /swapfile

# Persist across system reboots in /etc/fstab
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab

# Configure swappiness (10 prioritizes physical RAM; swaps only under pressure)
sudo sysctl vm.swappiness=10
echo 'vm.swappiness=10' | sudo tee -a /etc/sysctl.conf
```

---

## 5. Firewall & Network Security

### DigitalOcean Cloud Firewall & UFW Policy
Network security operates on a zero-trust model: internal infrastructure services are completely unreachable from the public internet. Public access is strictly restricted to HTTP, HTTPS, and SSH.

#### Inbound Rules (Publicly Reachable)
| Port | Protocol | Source | Purpose |
| :---: | :---: | :---: | :--- |
| **22** | TCP | `0.0.0.0/0`, `::/0` | Administrative SSH Access |
| **80** | TCP | `0.0.0.0/0`, `::/0` | HTTP Traffic (Redirects 301 to HTTPS) |
| **443** | TCP | `0.0.0.0/0`, `::/0` | Encrypted HTTPS Web Traffic (Terminated by Host Nginx) |

#### Outbound Rules
All outbound TCP/UDP traffic is permitted (`0.0.0.0/0`) to allow OS security updates, package installation, Let's Encrypt certificate validation, and external NTP/DNS resolution.

### Localhost Port Binding Isolation
Internal services must never listen on `0.0.0.0`. Docker Compose port bindings are pinned to `127.0.0.1`:

| Service | Container Internal Port | Host Binding | Public Exposure |
| :--- | :---: | :---: | :---: |
| **MySQL 8.0** | `3306` | `127.0.0.1:3306` | **BLOCKED** (Localhost Only) |
| **ASP.NET Core API** | `5042` | `127.0.0.1:5042` | **BLOCKED** (Localhost Only) |
| **Frontend Nginx** | `80` | `127.0.0.1:8080` | **BLOCKED** (Localhost Only) |
| **Host Nginx** | `80`, `443` | `0.0.0.0:80`, `0.0.0.0:443` | **PUBLIC** (SSL Terminated) |

> [!CAUTION]
> **Zero Exposure Rule:** Never change the Docker Compose port bindings from `127.0.0.1:XXXX:XXXX` to `XXXX:XXXX`. Exposing `3306` or `5042` directly to the internet bypasses host firewall rules due to Docker's automatic iptables manipulation, exposing the raw database and API to automated brute-force attacks.

---

## 6. Docker Engine & Docker Compose

### Technology Selection Rationale
Docker provides complete environment parity between development, staging, and production. It packages complex native runtime dependencies (such as QuestPDF's required `fontconfig`, `libfreetype6`, and `libicu-dev` packages) into reproducible, immutable container images.

### Installation via Official Docker Repository
```bash
# Add Docker's official GPG key
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

# Set up repository
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Install Docker Engine and Compose plugin
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

### Verified Runtime Versions
- **Docker Engine:** `29.0.1` (or compatible Docker CE 27+)
- **Docker Compose:** `v5.5.1` / Compose Plugin `v2.x`

---

## 7. GitHub Deployment Mechanism

### Source Repository Specifications
- **Repository:** `hadishukoor/magnavolt-platform`
- **Visibility:** Private
- **Production Branch:** `main`
- **Host Deployment Directory:** `/opt/magnavolt`

### GitHub Deploy Key Architecture
Production pulls source code using an unprivileged, read-only SSH Deploy Key configured directly in GitHub repository settings.

- **Server Private Key Location:** `/home/deploy/.ssh/magnavolt_github_deploy`
- **Key Permissions:** `0600` (deploy:deploy)
- **SSH Client Configuration (`/home/deploy/.ssh/config`):**

```ssh-config
Host github.com-magnavolt
    HostName github.com
    User git
    IdentityFile /home/deploy/.ssh/magnavolt_github_deploy
    IdentitiesOnly yes
```

### Remote Git Repository Configuration
```bash
# Clone or configure remote using the SSH alias
cd /opt/magnavolt
git remote set-url origin git@github.com-magnavolt:hadishukoor/magnavolt-platform.git
```

### Deployment Workflow Guarantee
All code pulls must be fast-forward only (`--ff-only`) to ensure the server repository never diverges or creates merge commits:

```bash
git fetch origin main
git pull --ff-only origin main
```

---

## 8. Production Environment Variables

### Secret Storage Architecture
All production secrets, credentials, and cryptographic keys reside exclusively on the production server in `/opt/magnavolt/.env`. This file is explicitly listed in `.gitignore` and is **never committed to Git**.

- **File Location:** `/opt/magnavolt/.env`
- **File Permissions:** `0600` (`-rw-------`, deploy:deploy or root:root)

### Environment Variable Structure (Template)
The following template documents the required variables without exposing actual production secrets:

```ini
# ==============================================================================
# MAGNAVOLT PRODUCTION ENVIRONMENT CONFIGURATION
# Location: /opt/magnavolt/.env
# Permissions: chmod 600 /opt/magnavolt/.env
# ==============================================================================

# --- DATABASE CONFIGURATION ---
MYSQL_ROOT_PASSWORD=<SECURE_GENERATED_ROOT_PASSWORD>
MYSQL_DATABASE=magnavolt_db
MYSQL_USER=magnavolt_user
MYSQL_PASSWORD=<SECURE_GENERATED_APPLICATION_PASSWORD>

# --- AUTHENTICATION & JWT (Min 64 characters / 256 bits entropy) ---
JWT_SECRET=<CRYPTOGRAPHICALLY_SECURE_RANDOM_STRING_MIN_64_CHARS>

# --- WEB PUSH NOTIFICATIONS (VAPID) ---
VAPID_PUBLIC_KEY=<STANDALONE_VAPID_PUBLIC_KEY_BASE64URL>
VAPID_PRIVATE_KEY=<STANDALONE_VAPID_PRIVATE_KEY_BASE64URL>

# --- APPLICATION SETTINGS ---
ASPNETCORE_ENVIRONMENT=Production
```

---

## 9. VAPID Security Remediation

### Historical Vulnerability Context
In early development revisions, placeholder VAPID public and private keys were embedded in source configuration files (`appsettings.json`). This represented a security risk because private signing material was tracked in the version control history.

### Remediation Details (Commit `a6f3ac3`)
In commit `a6f3ac3` (*"security: move VAPID credentials to environment"*), the VAPID architecture was completely overhauled:

1. **Extraction from Source:** Hardcoded private keys were purged from `appsettings.json` and code artifacts.
2. **Environment Ingestion:** Standalone environment variables `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` were introduced.
3. **Docker Compose Mapping:** In `docker-compose.prod.yml`, the environment variables are mapped into both standalone and structured configuration keys:
   ```yaml
   - "VAPID_PUBLIC_KEY=${VAPID_PUBLIC_KEY:?VAPID_PUBLIC_KEY must be set in production environment}"
   - "VAPID_PRIVATE_KEY=${VAPID_PRIVATE_KEY:?VAPID_PRIVATE_KEY must be set in production environment}"
   - "VapidSettings__PublicKey=${VAPID_PUBLIC_KEY:?VAPID_PUBLIC_KEY must be set in production environment}"
   - "VapidSettings__PrivateKey=${VAPID_PRIVATE_KEY:?VAPID_PRIVATE_KEY must be set in production environment}"
   ```
4. **Program.cs Configuration Hook:** `backend/src/Magnavolt.Api/Program.cs` maps `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` directly into the `VapidSettings` configuration model at startup.

### Crucial Operational Invariant
> [!IMPORTANT]
> **Preserve Existing VAPID Keypair:** The production VAPID keypair stored in `/opt/magnavolt/.env` **must never be regenerated** during routine maintenance or deployments. Client web browsers store push notification subscriptions signed against the specific public key. Regenerating the keypair immediately invalidates all active browser push subscriptions, causing all subsequent push notifications to fail with HTTP 410 Gone.

---

## 10. Database Architecture (MySQL 8.0)

### Database Service Configuration
The database tier runs inside the `magnavolt-prod-mysql` container using the official MySQL 8.0 image:

- **Engine:** MySQL 8.0 Community Server
- **Service Name:** `mysql`
- **Container Name:** `magnavolt-prod-mysql`
- **Default Character Set:** `utf8mb4`
- **Default Collation:** `utf8mb4_unicode_ci`
- **Authentication Plugin:** `mysql_native_password`
- **Persistent Volume:** `mysql_prod_data` mounted to `/var/lib/mysql`
- **Healthcheck:** Ping via `mysqladmin` every 10 seconds

### Volume Persistence & Data Safety
All table structures, rows, indexes, and transactional logs reside on the host filesystem under Docker's volume storage directory (`/var/lib/docker/volumes/magnavolt_mysql_prod_data/_data`). Rebuilding, stopping, or recreating the `mysql` Docker container does **not** alter or destroy this data.

---

## 11. Database Backup & Restore Procedures

### Database Cleanup Baseline History
On September 18, 2026, an exhaustive forensic database cleanup and administrator provisioning operation was performed prior to production launch (documented in `docs/operations/PRODUCTION_DATA_CLEANUP_AND_ADMIN_PROVISIONING_REPORT.md`).

#### Verified Backups Inventory
| Backup Archive | Timestamp (UTC) | Compressed Size | SHA-256 Checksum | Role |
| :--- | :---: | :---: | :--- | :--- |
| `magnavolt_db_backup_20260918_224121Z.sql.gz` | 2026-09-18 22:41:21 | 98,317 bytes | `1e41212d128d27b0c231c7985375a8c9514e67dab59f4c7d49f15fe0ae9533bd` | Full Pre-Cleanup Backup |
| `magnavolt_db_backup_20260918_224821Z.sql.gz` | 2026-09-18 22:48:21 | 7,887 bytes | `5952cd64691174d743c5f170b81d4e57116d77a0df432ade3bd18ec1435acbf9` | Clean Post-Cleanup Baseline |

#### Verified Production Baseline Counts
The restored production baseline database contains exact, validated master records:
- **`users`:** 4 (1 Admin `admin@magnavoltuae.com`, 3 Technicians `tech.ahmed`, `tech.saif`, `tech.faisal`)
- **`companies`:** 1 (Master Company: `MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C`, License `CN-6650361`)
- **`staff_members`:** 3 (Ahmed Rahman, Mohammed Saif, Faisal Khan)
- **`parts`:** 3 (Master industrial catalog items with pristine baseline inventory)
- **`customers`:** 0 (Clean operational baseline)
- **`service_requests`:** 0 (Clean operational baseline)
- **`quotations`:** 0 (Clean operational baseline)
- **`invoices`:** 0 (Clean operational baseline)

#### Document Sequence Initial State
Sequences for year 2026 were initialized to `0` in `document_sequences`:
- `ServiceRequest` $\rightarrow$ Last Number: `0`
- `Quotation` $\rightarrow$ Last Number: `0`
- `Invoice` $\rightarrow$ Last Number: `0`

Consequently, the first created production service ticket became cleanly numbered as **`SR-2026-0001`**.

### Automated Backup Script (`scripts/backup-db.sh`)
The project includes an enterprise-grade, self-verifying backup utility at `scripts/backup-db.sh`. It performs transactional dumps, gzip compression, archive integrity testing, and SHA-256 checksum generation:

```bash
# Execute manual automated backup
cd /opt/magnavolt
./scripts/backup-db.sh
```

### Database Restoration Procedure
> [!CAUTION]
> **Destructive Operation:** Restoring a database replaces the current database contents. Never execute a restore without verifying the integrity of the target backup file and creating a safety dump of the existing database first.

```bash
# 1. Verify backup archive integrity
gzip -t /opt/magnavolt/backups/magnavolt_db_backup_20260918_224821Z.sql.gz

# 2. Stream decompression directly into the MySQL container
gunzip -c /opt/magnavolt/backups/magnavolt_db_backup_20260918_224821Z.sql.gz | \
  docker exec -i magnavolt-prod-mysql mysql -u root -p"$MYSQL_ROOT_PASSWORD" magnavolt_db

# 3. Verify restored tables and row counts
docker exec -i magnavolt-prod-mysql mysql -u root -p"$MYSQL_ROOT_PASSWORD" magnavolt_db \
  -e "SELECT 'users', COUNT(*) FROM users UNION SELECT 'companies', COUNT(*) FROM companies;"
```

---

## 12. Docker Compose Production Topology

The complete production stack is declared in `/opt/magnavolt/docker-compose.prod.yml`:

```yaml
services:
  mysql:
    image: mysql:8.0
    container_name: magnavolt-prod-mysql
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: "${MYSQL_ROOT_PASSWORD:?MYSQL_ROOT_PASSWORD must be set in production environment}"
      MYSQL_DATABASE: "${MYSQL_DATABASE:-magnavolt_db}"
      MYSQL_USER: "${MYSQL_USER:-magnavolt_user}"
      MYSQL_PASSWORD: "${MYSQL_PASSWORD:?MYSQL_PASSWORD must be set in production environment}"
    command: --character-set-server=utf8mb4 --collation-server=utf8mb4_unicode_ci --default-authentication-plugin=mysql_native_password
    ports:
      - "127.0.0.1:3306:3306"
    volumes:
      - mysql_prod_data:/var/lib/mysql
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost", "-u", "root", "-p${MYSQL_ROOT_PASSWORD:?MYSQL_ROOT_PASSWORD must be set in production environment}"]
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
      - "ConnectionStrings__DefaultConnection=Server=mysql;Port=3306;Database=${MYSQL_DATABASE:-magnavolt_db};User=${MYSQL_USER:-magnavolt_user};Password=${MYSQL_PASSWORD:?MYSQL_PASSWORD must be set in production environment};TreatTinyAsBoolean=true;"
      - "JwtSettings__Secret=${JWT_SECRET:?JWT_SECRET must be set in production environment (minimum 64 characters)}"
      - JwtSettings__Issuer=MagnavoltApi
      - JwtSettings__Audience=MagnavoltApp
      - Cors__AllowedOrigins__0=https://magnavoltuae.com
      - Cors__AllowedOrigins__1=https://app.magnavoltuae.com
      - "VAPID_PUBLIC_KEY=${VAPID_PUBLIC_KEY:?VAPID_PUBLIC_KEY must be set in production environment}"
      - "VAPID_PRIVATE_KEY=${VAPID_PRIVATE_KEY:?VAPID_PRIVATE_KEY must be set in production environment}"
      - "VapidSettings__PublicKey=${VAPID_PUBLIC_KEY:?VAPID_PUBLIC_KEY must be set in production environment}"
      - "VapidSettings__PrivateKey=${VAPID_PRIVATE_KEY:?VAPID_PRIVATE_KEY must be set in production environment}"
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
      - "127.0.0.1:8080:80"

volumes:
  mysql_prod_data:
    driver: local
```

---

## 13. Backend Application Architecture (ASP.NET Core .NET 10)

### Technology Stack
- **Framework:** ASP.NET Core 10.0 (.NET 10)
- **Language:** C# 13
- **ORM:** Entity Framework Core 10.0 (`Pomelo.EntityFrameworkCore.MySql`)
- **PDF Engine:** QuestPDF
- **WebSockets:** ASP.NET Core SignalR (`/hubs/notifications`)
- **Container Base:** `mcr.microsoft.com/dotnet/aspnet:10.0`
- **Native Fonts:** Embedded Google Noto Sans and Noto Sans Arabic fonts via Linux `fontconfig`

### Clean Architecture Layers
1. **`Magnavolt.Core`:** Domain entities (`ServiceRequest`, `Quotation`, `Invoice`, `Customer`, `Part`, `AuditLog`), domain enums, and domain events.
2. **`Magnavolt.Application`:** CQRS handlers, service interfaces, DTOs, FluentValidation rules, and business logic.
3. **`Magnavolt.Infrastructure`:** EF Core `MagnavoltDbContext`, MySQL migrations, QuestPDF document renderers, BCrypt password hasher, and notification services.
4. **`Magnavolt.Api`:** REST controllers, SignalR hubs, JWT authentication middleware, and global exception handlers.

### Health Probes & Observability
- **Liveness Probe (`/healthz`):** Returns HTTP 200 `{"status":"Healthy"}` indicating the web server process is responsive.
- **Readiness Probe (`/readyz`):** Verifies active database connectivity via `dbContext.Database.CanConnectAsync()`. Returns HTTP 200 `{"status":"Ready","database":"Connected"}` or HTTP 503 `{"status":"NotReady"}`.

### Authentication & Authorization (RBAC)
- **Algorithm:** HMAC-SHA256 JWT tokens.
- **Enforced Entropy:** `Program.cs` validates that `JwtSettings:Secret` is at least 64 characters long in non-development environments; startup aborts immediately if weak or development fallback keys are detected.
- **Role Policies:**
  - `RequireAdmin`: Strictly enforces `Role == "Admin"`.
  - `RequireTechnician`: Enforces `Role == "Technician"`.
  - `RequireTechnicianOrAdmin`: Allows shared operational actions.
- **Insecure Direct Object Reference (IDOR) Guards:** Technicians are programmatically restricted to querying tickets and quotations assigned to their specific `staff_member_id`.

---

## 14. Frontend Application Architecture (React 19 & Nginx)

### Technology Stack
- **Library:** React 19 (`19.2.8`)
- **Build Tool:** Vite 8 (`8.2.0`) & TypeScript 6
- **Routing:** React Router DOM v7 (`7.18.2`)
- **State Management:** TanStack React Query v5 & Zustand v5
- **Styling:** Tailwind CSS (`3.4.19`) with custom MAGNAVOLT design tokens
- **Icons:** Lucide React (`1.30.0`)

### Multi-Stage Container Build (`frontend/Dockerfile`)
The frontend is compiled using a multi-stage Docker build:
1. **Build Stage (`node:22-alpine`):** Executes `npm ci` and `npm run build` (`tsc -b && vite build`) to produce optimized static HTML, CSS, and JS chunks in `/app/dist`.
2. **Runtime Stage (`nginx:alpine`):** Copies static assets to `/usr/share/nginx/html` and launches a lightweight, security-hardened Nginx instance on container port 80.

### Container Nginx Configuration (`frontend/nginx.conf`)
The internal frontend Nginx container handles SPA routing fallback and proxies dynamic requests:
- **SPA Fallback:** `try_files $uri $uri/ /index.html;` ensures client-side deep linking operates seamlessly.
- **API Proxy:** `location /api/` proxies traffic to `http://backend:5042/api/`.
- **SignalR WebSocket Proxy:** `location /hubs/` proxies to `http://backend:5042/hubs/` with `Upgrade` and `Connection "upgrade"` headers.
- **Gzip Compression:** Enabled for text, JSON, CSS, JavaScript, and SVG assets.

---

## 15. Domain Separation & Client Routing (DomainGuard)

### The Domain Separation Architecture
MAGNAVOLT intentionally enforces a strict domain boundary between public visitors and authenticated company personnel:

| Domain | Intended Audience | Permitted Routes |
| :--- | :--- | :--- |
| **`magnavoltuae.com`**<br>`www.magnavoltuae.com` | Public Clients & Customers | `/`, `/about`, `/services`, `/parts`, `/refurbished-machines`, `/request-service`, `/contact` |
| **`app.magnavoltuae.com`** | Company Staff & Technicians | `/login`, `/admin/*`, `/tech/*` |

### React `DomainGuard` Mechanism
In commit `acfe2a2`, the client routing architecture was reinforced with `frontend/src/app/DomainGuard.tsx`. This component wraps the top-level `<RouterProvider />` and inspects `window.location.hostname` and `window.location.pathname`:

```typescript
// Verified logic from frontend/src/app/DomainGuard.tsx
const PUBLIC_HOSTS = new Set(['magnavoltuae.com', 'www.magnavoltuae.com']);
const APP_HOST = 'app.magnavoltuae.com';
const APP_PATHS = ['/login', '/admin', '/tech'];

function getRedirectUrl(): string | null {
  const { hostname, pathname, search, hash } = window.location;

  if (hostname === APP_HOST) {
    if (pathname === '/') {
      return `https://magnavoltuae.com/login${search}${hash}`;
    }
    if (!isAppPath(pathname)) {
      return `https://magnavoltuae.com${pathname}${search}${hash}`;
    }
    return null;
  }

  if (PUBLIC_HOSTS.has(hostname)) {
    if (isAppPath(pathname)) {
      return `https://${APP_HOST}${pathname}${search}${hash}`;
    }
    return null;
  }

  return null;
}
```

### Operational Effects:
1. If a technician navigates to `https://magnavoltuae.com/admin/dashboard`, `DomainGuard` immediately executes a client-side redirect to `https://app.magnavoltuae.com/admin/dashboard`.
2. If an administrator visits `https://app.magnavoltuae.com/about`, `DomainGuard` redirects them to the public presentation at `https://magnavoltuae.com/about`.
3. Public search indexers indexing `magnavoltuae.com` are never exposed to administrative or technician routes.

---

## 16. Host Nginx Configuration & Reverse Proxy

### Role of Host Nginx
The Host Nginx instance running directly on Ubuntu 24.04 owns public ports 80 and 443. It terminates TLS/SSL certificates, enforces HTTPS redirection, inspects the SNI hostname, and reverse proxies traffic to the frontend Docker container (`http://127.0.0.1:8080`).

### Production Configuration Specification
*(Located on server at `/etc/nginx/sites-available/magnavolt` and symlinked to `/etc/nginx/sites-enabled/magnavolt`)*

```nginx
# ==============================================================================
# MAGNAVOLT Production Host Nginx Configuration
# ==============================================================================

# HTTP -> HTTPS Redirection for all domains
server {
    listen 80;
    listen [::]:80;
    server_name magnavoltuae.com www.magnavoltuae.com app.magnavoltuae.com;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    location / {
        return 301 https://$host$request_uri;
    }
}

# HTTPS: Public Corporate Website
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name magnavoltuae.com www.magnavoltuae.com;

    ssl_certificate /etc/letsencrypt/live/magnavoltuae.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/magnavoltuae.com/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    client_max_body_size 15M;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 90s;
    }
}

# HTTPS: Internal Operations Portal
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name app.magnavoltuae.com;

    ssl_certificate /etc/letsencrypt/live/magnavoltuae.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/magnavoltuae.com/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    client_max_body_size 15M;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 90s;
    }
}
```

### Verification & Reload Commands
```bash
# Verify configuration syntax
sudo nginx -t

# Gracefully reload without dropping connections
sudo systemctl reload nginx
```

---

## 17. SSL / TLS Architecture (Let's Encrypt / Certbot)

### Certificate Scope
A unified SAN (Subject Alternative Name) certificate was issued via EFF's Certbot using Let's Encrypt. The certificate covers all three production hostnames:
1. `magnavoltuae.com`
2. `www.magnavoltuae.com`
3. `app.magnavoltuae.com`

### Certificate Storage Paths
- **Certificate Chain:** `/etc/letsencrypt/live/magnavoltuae.com/fullchain.pem`
- **Private Key:** `/etc/letsencrypt/live/magnavoltuae.com/privkey.pem`
- **Permissions:** Root read-only (`0600` for `privkey.pem`)

### Initial Issuance Command
```bash
sudo certbot --nginx \
  -d magnavoltuae.com \
  -d www.magnavoltuae.com \
  -d app.magnavoltuae.com \
  --non-interactive \
  --agree-tos \
  --email admin@magnavoltuae.com
```

### Automated Renewal
Ubuntu 24.04 manages renewal automatically via the systemd timer `certbot.timer`. Renewal can be verified manually at any time:

```bash
# Dry run verification test
sudo certbot renew --dry-run
```

---

## 18. Cross-Origin Resource Sharing (CORS) Policy

### Production Policy Definition
The backend API enforces a strict CORS whitelist. Only production domain origins are permitted to make cross-origin requests or transmit credentials:

```csharp
// Verified from backend/src/Magnavolt.Api/Program.cs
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
    });
});
```

### Allowed Production Origins
1. `https://magnavoltuae.com`
2. `https://app.magnavoltuae.com`

### Remediation History (Commit `8d21482`)
In commit `8d21482` (*"fix: update production CORS domains"*), old development and incorrect domain values were removed from `docker-compose.prod.yml`, ensuring that only the official HTTPS domains are authorized.

> [!WARNING]
> Never set `AllowAnyOrigin()` or `WithOrigins("*")` in conjunction with `AllowCredentials()`. This violates browser security standards and exposes authenticated user sessions to cross-site request forgery and token exfiltration.

---

## 19. HTTP Defensive Security Headers

### Current Defensive Headers
The MAGNAVOLT production stack injects defensive HTTP response headers at both the container layer and the ASP.NET Core middleware layer:

| Header | Configured Value | Security Purpose |
| :--- | :--- | :--- |
| **`X-Frame-Options`** | `DENY` | Prevents clickjacking by forbidding embedding in `<frame>`, `<iframe>`, or `<object>` |
| **`X-Content-Type-Options`** | `nosniff` | Blocks MIME-type sniffing by user agents |
| **`Referrer-Policy`** | `strict-origin-when-cross-origin` | Protects sensitive URL path parameters during external navigation |
| **`Strict-Transport-Security`** | `max-age=31536000; includeSubDomains` | Enforces HTTPS exclusively for 1 year (injected in non-dev environments) |

### Duplicate Header Cleanup Note
Because security headers are currently added by both the ASP.NET Core middleware (`Program.cs:326-336`) and the frontend Nginx container (`frontend/nginx.conf:9-11`), HTTP responses for API requests may present duplicate headers. This does not cause functional errors, but consolidating header injection exclusively at the Host Nginx reverse proxy layer is scheduled as a future optimization (see [Section 30](#30-future-hardening--infrastructure-roadmap-todo)).

---

## 20. Production Deployment Git Commit History

The production deployment was finalized through four verifiable git commits on the `main` branch:

| Commit Hash | Commit Subject | Key Technical Changes |
| :--- | :--- | :--- |
| **`90ef01d`** | `chore: prepare production deployment` | Made `AuditLog.PerformedByUserId` nullable for automated system events; finalized database reset and verification tooling (`verify_post_cleanup.py`); prepared production compose topology. |
| **`a6f3ac3`** | `security: move VAPID credentials to environment` | Removed hardcoded VAPID keys from source code; wired `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` through environment variables in `docker-compose.prod.yml` and `Program.cs`. |
| **`8d21482`** | `fix: update production CORS domains` | Updated `Cors__AllowedOrigins__0` and `Cors__AllowedOrigins__1` in `docker-compose.prod.yml` to match official production domains (`https://magnavoltuae.com`, `https://app.magnavoltuae.com`). |
| **`acfe2a2`** | `feat: finalize production domain routing and responsive UI` | Implemented `DomainGuard.tsx` to enforce client-side domain separation; finalized public website navigation and responsive UI enhancements. |

---

## 21. Production Verification & Quality Assurance Audit

Following deployment, a systematic verification audit was executed against the live production server (`139.59.36.223`):

### Verification Checklist & Results
| Area | Verification Test | Expected Output | Result |
| :--- | :--- | :--- | :---: |
| **Containers** | `docker compose -f docker-compose.prod.yml ps` | All 3 containers running and healthy | **PASS** |
| **Database** | MySQL health check probe | `mysqladmin ping` returns `mysqld is alive` | **PASS** |
| **Backend API** | `curl -f http://127.0.0.1:5042/healthz` | HTTP 200 `{"status":"Healthy"}` | **PASS** |
| **Backend DB** | `curl -f http://127.0.0.1:5042/readyz` | HTTP 200 `{"status":"Ready","database":"Connected"}` | **PASS** |
| **Frontend** | `curl -I http://127.0.0.1:8080/` | HTTP 200 OK | **PASS** |
| **Apex Domain** | `curl -I https://magnavoltuae.com` | HTTP 200 OK (Let's Encrypt TLS Valid) | **PASS** |
| **WWW Domain** | `curl -I https://www.magnavoltuae.com` | HTTP 200 OK (Let's Encrypt TLS Valid) | **PASS** |
| **App Domain** | `curl -I https://app.magnavoltuae.com` | HTTP 200 OK (Let's Encrypt TLS Valid) | **PASS** |
| **HTTP Redirect** | `curl -I http://magnavoltuae.com` | HTTP 301 Moved Permanently $\rightarrow$ HTTPS | **PASS** |
| **API Security** | Unauthenticated `GET /api/dashboard/summary` | HTTP 401 Unauthorized (`Bearer` challenge) | **PASS** |
| **Admin Login** | `POST /api/auth/login` (`admin@magnavoltuae.com`) | HTTP 200 OK + JWT Token returned | **PASS** |
| **Technician Login**| `POST /api/auth/login` (`tech.ahmed`) | HTTP 200 OK + JWT Token returned | **PASS** |
| **RBAC Guard** | Technician token accessing `/api/audit-logs` | HTTP 403 Forbidden | **PASS** |

---

## 22. First Production Business Workflow Verification

To guarantee that the production infrastructure was not merely rendering static pages but actively executing full-stack business transactions against the live database, a complete end-to-end service workflow was performed:

```
[ Admin Portal ]
Log in as admin@magnavoltuae.com
       │
       ▼
Create New Service Request (Customer: Intake Test, Equipment: AC Drive)
       │
       ▼
[ Atomic Sequence Allocation ]
Database acquires advisory lock -> Allocates SR-2026-0001
       │
       ▼
Assign Service Request to Technician Ahmed Rahman (tech.ahmed)
       │
       ▼
[ Technician Portal: app.magnavoltuae.com/tech/jobs ]
Log in as tech.ahmed -> View Assigned Jobs Feed
       │
       ▼
Ticket SR-2026-0001 appears with full customer & diagnosis context
```

### Verification Significance
This test confirmed that:
1. React frontend communicates over HTTPS with the backend API.
2. JWT claims are decoded and authorized correctly for both `Admin` and `Technician` roles.
3. EF Core successfully executes transactional writes and reads against MySQL 8.0.
4. Concurrency-safe document sequence locks operate correctly in production.

---

## 23. Manual WhatsApp Communication Workflow

### Architecture Overview
Automated external WhatsApp messaging (via Meta Cloud API or third-party webhooks) is **intentionally not part of the current deployment**.

Instead, MAGNAVOLT employs a reliable, zero-cost, operator-driven manual workflow:
1. **URL Generation:** The backend (`WhatsAppUrlService.cs`) sanitizes the recipient phone number and constructs an official `https://wa.me/{phone}?text={encodedMessage}` link.
2. **Pre-filled Context:** The URL contains pre-composed message text populated with the customer's name, quotation or invoice number, total amount in AED, and download instructions.
3. **Operator Dispatch:** In the Admin or Technician portal, clicking the WhatsApp action button opens WhatsApp Web (desktop) or the native WhatsApp application (mobile) with the message pre-filled. The operator performs the final review and clicks Send.
4. **Audit Logging:** Every generation of a WhatsApp link records an audit event in the `audit_logs` table.

> [!NOTE]
> Routine deployments must not attempt to add third-party WhatsApp bot integrations or automated dispatchers. Automated messaging is reserved for a future phase utilizing MAGNAVOLT's dedicated automation number.

---

## 24. Document Generation Engine (QuestPDF)

### In-Memory Rendering Architecture
All official company documents (Quotations, Commercial Quotations, Invoices, Statements of Account, and Work History Reports) are generated dynamically using **QuestPDF**:

- **Rendering Mode:** In-memory streaming. Documents are compiled on-the-fly into binary byte arrays (`byte[]`) and streamed directly to the client via `File(pdfBytes, "application/pdf")`.
- **Zero Disk Persistence:** No static PDF files are written to server storage. This eliminates disk exhaustion vulnerabilities and prevents unauthorized direct-file URL access.
- **Font & Unicode Rendering:** The backend Docker image installs `fontconfig`, `libfreetype6`, and `libicu-dev`, alongside embedded Google Noto Sans and Noto Sans Arabic fonts (`PdfFontInitializer.cs`) to ensure high-fidelity bilingual rendering in Linux containers.

---

## 25. Document Numbering & Sequence Engine

### Numbering Formats
Documents issued by MAGNAVOLT adhere to a strict sequential format incorporating the calendar year:
- **Service Requests:** `SR-2026-0001`
- **Standard Quotations:** `QT-2026-0001`
- **Commercial Quotations:** `CQ-2026-0001`
- **Invoices:** `INV-2026-0001`
- **Spare Parts Orders:** `PO-2026-0001`
- **Quick Fix Tickets:** `QF-2026-0001`

### Concurrency Safety (MySQL Advisory Locks)
To guarantee sequence uniqueness under high concurrent load, `DocumentSequenceService.cs` utilizes MySQL advisory locks:

```csharp
// Verified from backend/src/Magnavolt.Infrastructure/Services/DocumentSequenceService.cs
var lockKey = $"magnavolt_seq_{sequenceType}_{year}";
// Acquire advisory lock with a 30-second timeout
lockCmd.CommandText = "SELECT GET_LOCK(@lockKey, 30);";
...
// Read or initialize document_sequences table, increment LastNumber, and commit
sequence.LastNumber++;
await _dbContext.SaveChangesAsync();
...
// Explicitly release lock in finally block
unlockCmd.CommandText = "SELECT RELEASE_LOCK(@lockKey);";
```

This guarantees that two technicians creating tickets simultaneously will never receive duplicate document reference numbers.

---

## 26. Production Directory & File Structure

```
/opt/magnavolt/
├── .env                                       # Production secrets (Permissions: 0600)
├── docker-compose.prod.yml                    # Production container composition
├── scripts/
│   └── backup-db.sh                           # Automated database backup script
├── backups/                                   # Database archives & sha256 checksums
│   ├── magnavolt_db_backup_20260918_224121Z.sql.gz
│   ├── magnavolt_db_backup_20260918_224821Z.sql.gz
│   └── ...
├── frontend/
│   ├── Dockerfile                             # Multi-stage React build
│   ├── nginx.conf                             # Container Nginx config
│   ├── src/                                   # React 19 source code
│   └── package.json
├── backend/
│   ├── Dockerfile                             # Multi-stage .NET 10 build
│   ├── Magnavolt.sln
│   └── src/
│       ├── Magnavolt.Api/
│       ├── Magnavolt.Application/
│       ├── Magnavolt.Core/
│       └── Magnavolt.Infrastructure/
└── docs/                                      # Engineering & operational documentation
    └── deployment/
        └── PRODUCTION_DEPLOYMENT_DOCUMENTATION.md

Host Configuration Locations:
├── /etc/nginx/sites-available/magnavolt       # Host Nginx virtual host
├── /etc/nginx/sites-enabled/magnavolt         # Symlink to sites-available
├── /etc/letsencrypt/live/magnavoltuae.com/    # Let's Encrypt certificates
├── /home/deploy/.ssh/                         # Deploy user SSH configuration
│   ├── config                                 # GitHub SSH alias configuration
│   └── magnavolt_github_deploy                # Read-only GitHub Deploy Key
└── /swapfile                                  # 2GB persistent swap file
```

---

## 27. Standard Production Deployment Runbook

Follow this checklist for all future production updates. Never deviate from these steps.

### Pre-Deployment Verification
- [ ] 1. Ensure all code is tested, approved, and merged into the `main` branch on GitHub.
- [ ] 2. Ensure local git working tree is clean before initiating server operations.

### Deployment Execution
```bash
# 1. Connect to production server as deploy user
ssh deploy@139.59.36.223

# 2. Navigate to project root
cd /opt/magnavolt

# 3. Create a safety backup of the database before pulling new code
./scripts/backup-db.sh

# 4. Fetch incoming commits from GitHub
git fetch origin main

# 5. Inspect incoming changes
git log HEAD..origin/main --oneline

# 6. Pull updates cleanly (fast-forward only)
git pull --ff-only origin main

# 7. Verify git status
git status

# 8. Rebuild and restart updated containers
# (To rebuild specific services without downtime to MySQL):
docker compose -f docker-compose.prod.yml build backend frontend
docker compose -f docker-compose.prod.yml up -d --no-deps backend frontend

# 9. If database migrations or full stack restart is required:
docker compose -f docker-compose.prod.yml up -d
```

### Post-Deployment Verification
- [ ] 10. Check container status: `docker compose -f docker-compose.prod.yml ps`
- [ ] 11. Verify backend health endpoint: `curl -f http://127.0.0.1:5042/healthz`
- [ ] 12. Verify backend database readiness: `curl -f http://127.0.0.1:5042/readyz`
- [ ] 13. Verify frontend container: `curl -I http://127.0.0.1:8080/`
- [ ] 14. Verify public HTTPS: `curl -I https://magnavoltuae.com`
- [ ] 15. Verify operations portal: `curl -I https://app.magnavoltuae.com`
- [ ] 16. Perform visual smoke test in a web browser (Admin login, dashboard stats).
- [ ] 17. Monitor live logs for errors: `docker compose -f docker-compose.prod.yml logs -f --tail=50`

---

## 28. System Rollback & Disaster Recovery Runbook

### Scenario A: Application Code Rollback
If a newly deployed frontend or backend build introduces application defects, roll back the code to the previous known-good commit:

```bash
cd /opt/magnavolt

# 1. Identify previous commit hash
git log -n 5 --oneline

# 2. Checkout previous known-good commit
git checkout <COMMIT_HASH>

# 3. Rebuild containers against previous commit
docker compose -f docker-compose.prod.yml build backend frontend
docker compose -f docker-compose.prod.yml up -d --no-deps backend frontend

# 4. Verify system health
curl -f http://127.0.0.1:5042/healthz
```

### Scenario B: Database Disaster Recovery
> [!CAUTION]
> Database rollback must be handled independently from application rollback. Rolling back code does **not** revert database schema changes or data modifications.

```bash
# 1. Identify desired backup archive in /opt/magnavolt/backups/
ls -lh /opt/magnavolt/backups/

# 2. Stop application containers to prevent write operations during restore
docker compose -f docker-compose.prod.yml stop backend frontend

# 3. Stream decompression and restore into MySQL
gunzip -c /opt/magnavolt/backups/magnavolt_db_backup_<TIMESTAMP>.sql.gz | \
  docker exec -i magnavolt-prod-mysql mysql -u root -p"$MYSQL_ROOT_PASSWORD" magnavolt_db

# 4. Restart application containers
docker compose -f docker-compose.prod.yml start backend frontend

# 5. Verify database readiness probe
curl -f http://127.0.0.1:5042/readyz
```

---

## 29. Production Operational Troubleshooting Matrix

### 1. Website Not Loading (502 Bad Gateway)
- **Symptoms:** Browser displays `502 Bad Gateway` from Nginx.
- **Diagnostics:**
  ```bash
  sudo nginx -t
  docker compose -f /opt/magnavolt/docker-compose.prod.yml ps
  curl -I http://127.0.0.1:8080/
  ```
- **Likely Cause:** The `magnavolt-prod-frontend` Docker container is stopped, crashed, or restarting.
- **Recovery:**
  ```bash
  cd /opt/magnavolt
  docker compose -f docker-compose.prod.yml logs frontend --tail=50
  docker compose -f docker-compose.prod.yml restart frontend
  ```

### 2. Operations Portal Not Loading (DomainGuard Loop or 404)
- **Symptoms:** Browser enters redirect loop or loads public homepage instead of operations portal.
- **Diagnostics:** Check browser console URL bar and network redirects; inspect `window.location.hostname`.
- **Likely Cause:** Host Nginx is forwarding the wrong `Host` header, or client is accessing via IP address directly.
- **Recovery:** Ensure Host Nginx contains `proxy_set_header Host $host;` and client navigates to `https://app.magnavoltuae.com`.

### 3. Docker Container Unhealthy / Restarting
- **Symptoms:** `docker compose ps` indicates `unhealthy` or `Restarting (1)`.
- **Diagnostics:**
  ```bash
  docker compose -f /opt/magnavolt/docker-compose.prod.yml logs <SERVICE_NAME> --tail=100
  ```
- **Likely Cause:** Missing required environment variable in `.env`, database connection refused, or port conflict.
- **Recovery:** Review `.env` parameters; test if MySQL is responding.

### 4. Backend Health Failure (`/healthz` or `/readyz` 503)
- **Symptoms:** `/healthz` fails to respond or `/readyz` returns HTTP 503 `{"status":"NotReady"}`.
- **Diagnostics:**
  ```bash
  docker exec -it magnavolt-prod-backend curl -f http://localhost:5042/healthz
  docker exec -it magnavolt-prod-mysql mysqladmin ping -h localhost -u root -p"$MYSQL_ROOT_PASSWORD"
  ```
- **Likely Cause:** MySQL container is down, or database credentials in connection string do not match MySQL root/user passwords.
- **Recovery:** Verify database health; inspect connection string in `docker-compose.prod.yml`.

### 5. MySQL Connection Failure / Container Down
- **Symptoms:** Backend logs report `MySqlConnector.MySqlException: Unable to connect to any of the specified MySQL hosts`.
- **Diagnostics:**
  ```bash
  docker logs magnavolt-prod-mysql --tail=50
  docker exec -it magnavolt-prod-mysql mysql -u root -p"$MYSQL_ROOT_PASSWORD" -e "STATUS;"
  ```
- **Likely Cause:** Corrupted InnoDB logs, disk full, or OOM termination.
- **Recovery:** Check disk space (`df -h`). Inspect MySQL error logs. If memory exhausted, verify swap space (`free -m`).

### 6. Host Nginx Failure (Syntax Error / Port Binding)
- **Symptoms:** `sudo systemctl status nginx` reports `failed`.
- **Diagnostics:**
  ```bash
  sudo nginx -t
  sudo journalctl -u nginx -e --no-pager
  ```
- **Likely Cause:** Configuration syntax error or another service bound to port 80/443.
- **Recovery:** Fix syntax errors reported by `nginx -t` and restart via `sudo systemctl restart nginx`.

### 7. SSL / TLS Renewal Failure (Certbot Error)
- **Symptoms:** Browser displays certificate expiration warning.
- **Diagnostics:**
  ```bash
  sudo certbot renew --dry-run
  ```
- **Likely Cause:** Port 80 blocked by firewall or Nginx configuration blocking `/.well-known/acme-challenge/`.
- **Recovery:** Verify port 80 is reachable; ensure Nginx is passing ACME challenge requests.

### 8. DNS Failure (NXDOMAIN / Stale IP)
- **Symptoms:** Browser reports `DNS_PROBE_FINISHED_NXDOMAIN`.
- **Diagnostics:**
  ```bash
  dig +short magnavoltuae.com
  dig +short app.magnavoltuae.com
  ```
- **Likely Cause:** DNS A records misconfigured or expired nameserver records.
- **Recovery:** Verify DNS A records point to `139.59.36.223` in the domain registrar console.

### 9. CORS Violation (Blocked by Browser)
- **Symptoms:** Browser console shows `Access to XMLHttpRequest has been blocked by CORS policy`.
- **Diagnostics:** Inspect request origin header in browser DevTools Network tab.
- **Likely Cause:** Request made from unlisted origin or HTTP instead of HTTPS.
- **Recovery:** Ensure client accesses via `https://` and origin is listed in `Cors:AllowedOrigins` in `Program.cs`.

### 10. Authentication / JWT Validation Failure
- **Symptoms:** User submits correct password but login fails or subsequent API requests return 401.
- **Diagnostics:**
  ```bash
  docker logs magnavolt-prod-backend --tail=50 | grep -i "jwt"
  ```
- **Likely Cause:** Server clock drift (JWT expiration validation failure) or `JWT_SECRET` changed in `.env` without re-login.
- **Recovery:** Synchronize server clock via NTP (`sudo timedatectl set-ntp on`); re-authenticate user.

### 11. API 401 Unauthorized / 403 Forbidden
- **Symptoms:** Valid authenticated user receives 403 Forbidden on specific operations.
- **Diagnostics:** Decode JWT token at jwt.io (without sensitive secrets) and inspect `role` claim.
- **Likely Cause:** Technician account attempting administrative action or expired token.
- **Recovery:** Expected security behavior under RBAC. Confirm user has appropriate role.

### 12. Frontend Serving Stale Build
- **Symptoms:** Code changes merged to `main` do not reflect in browser.
- **Diagnostics:** Inspect bundle hash in `index.html` via `curl -s http://127.0.0.1:8080/ | grep -o 'assets/.*\.js'`.
- **Likely Cause:** Docker layer caching prevented fresh Vite compilation, or browser cached old bundle.
- **Recovery:** Force clean Docker build: `docker compose -f docker-compose.prod.yml build --no-cache frontend && docker compose -f docker-compose.prod.yml up -d frontend`. Hard refresh browser (`Ctrl+F5` / `Cmd+Shift+R`).

### 13. Git Pull Conflict on Production Host
- **Symptoms:** `git pull --ff-only` aborts with `Your local changes to the following files would be overwritten by merge`.
- **Diagnostics:**
  ```bash
  cd /opt/magnavolt
  git status
  git diff
  ```
- **Likely Cause:** Files were manually modified directly on the production server.
- **Recovery:** Inspect changes. If accidental, discard specific modified files using `git checkout -- <file>`. Never use `git reset --hard` without verifying file list.

### 14. Database Restore Failure
- **Symptoms:** `gunzip` fails with `unexpected end of file` or MySQL reports foreign key constraint violation.
- **Diagnostics:**
  ```bash
  gzip -t /opt/magnavolt/backups/<BACKUP_FILE>.sql.gz
  ```
- **Likely Cause:** Corrupted backup archive or restore executed while tables had active connections.
- **Recovery:** Stop backend container before restore; verify archive checksum against `.sha256` file.

### 15. Insufficient RAM / Swap Exhaustion
- **Symptoms:** Processes terminated abruptly; `dmesg` reports `Out of memory: Kill process`.
- **Diagnostics:**
  ```bash
  free -m
  swapon --show
  dmesg -T | grep -i oom
  ```
- **Likely Cause:** Swap is disabled or filled; simultaneous Docker builds consumed available RAM.
- **Recovery:** Verify swap is active (`sudo swapon /swapfile`). Avoid compiling both backend and frontend simultaneously.

### 16. SSL Certificate Hostname Mismatch
- **Symptoms:** Browser displays `NET::ERR_CERT_COMMON_NAME_INVALID`.
- **Diagnostics:**
  ```bash
  curl -vI https://app.magnavoltuae.com 2>&1 | grep -i "subject:"
  ```
- **Likely Cause:** Certificate was issued without the `app.magnavoltuae.com` SAN subdomain.
- **Recovery:** Re-run Certbot with all three domains: `sudo certbot --nginx -d magnavoltuae.com -d www.magnavoltuae.com -d app.magnavoltuae.com --expand`.

---

## 30. Future Hardening & Infrastructure Roadmap (TODO)

The following operational tasks are planned for upcoming engineering cycles and are explicitly marked as **FUTURE / TODO**:

- [ ] **TODO-01: Disable Root SSH Login:** Modify `/etc/ssh/sshd_config` to set `PermitRootLogin no` and restart sshd once the deploy user workflow is fully verified.
- [ ] **TODO-02: Rotate Initial Admin Credentials:** Issue personalized administrative accounts and rotate the initial seed administrator credentials.
- [ ] **TODO-03: Docker Log Rotation:** Configure `/etc/docker/daemon.json` with log rotation (`max-size: "10m"`, `max-file: "3"`) to prevent unconstrained container log growth from consuming disk space.
- [ ] **TODO-04: Automated Daily Database Backup Cron:** Configure a daily system cron job for the `deploy` user to run `/opt/magnavolt/scripts/backup-db.sh` at 02:00 UTC.
- [ ] **TODO-05: Enable DigitalOcean Automated Backups:** Activate weekly droplet snapshots ($1.20/mo) in the DigitalOcean cloud control panel.
- [ ] **TODO-06: Strengthen HSTS Coverage:** Review and enable preload-ready HSTS (`includeSubDomains; preload`) after confirming long-term sub-domain stability.
- [ ] **TODO-07: Consolidate Defensive Headers:** Remove duplicate security headers from ASP.NET Core middleware and standardize header injection exclusively at the Host Nginx layer.
- [ ] **TODO-08: Host Metrics & Alerting:** Install a lightweight observability daemon (e.g., DigitalOcean Monitoring Agent or Prometheus Node Exporter) to alert on RAM/disk usage spikes.
- [ ] **TODO-09: VPS Capacity Scaling:** Evaluate upgrading the droplet from 1 vCPU / 1 GB RAM to 2 vCPU / 2 GB RAM as technician concurrency and database volume expand.
- [ ] **TODO-10: Automated WhatsApp Cloud API Integration:** Implement Meta Cloud API webhook integration using the dedicated MAGNAVOLT business automation line.

---

## 31. Permanent Security Governance & Prohibitions

The following actions are **strictly prohibited** across all engineering, development, and administrative operations:

1. **NEVER commit `.env` or credentials to Git:** Secrets must live exclusively in `/opt/magnavolt/.env` on the host.
2. **NEVER commit private keys:** Never track SSH private keys, SSL/TLS private keys, JWT secrets, or VAPID private keys in source control.
3. **NEVER expose MySQL (3306) or Backend (5042) publicly:** Always pin Docker port bindings to `127.0.0.1`.
4. **NEVER expose Docker daemon over TCP:** Do not bind the Docker Unix socket to an unauthenticated network interface.
5. **NEVER disable authentication in production:** Never comment out `[Authorize]` attributes or authentication middleware.
6. **NEVER set CORS to wildcard (`*`):** Never authorize arbitrary external origins to communicate with the production API.
7. **NEVER execute unbacked database drops or resets:** Never run `DROP DATABASE`, `EnsureDeleted()`, or unverified migrations without a gzip-compressed, checksum-verified backup.
8. **NEVER regenerate VAPID keys during routine deployment:** Changing VAPID keys breaks active browser push subscriptions across all customer and staff devices.
9. **NEVER expose internal ERP routes or terminology in public metadata:** Public SEO, OpenGraph, and title tags must reflect professional corporate services, not internal operational terminology.
10. **NEVER execute `git reset --hard` or `git clean -fd` blindly on the server:** Always verify repository status and preserve server-specific untracked files.
11. **NEVER run routine containers as root:** Maintain container security boundaries and unprivileged host execution.
12. **NEVER claim unverified compliance certifications:** Do not claim HIPAA, SOC2, PCI-DSS, or other formal certifications without formal external audit documentation.

---

## 32. Client-Facing vs. Internal Information Separation

To safeguard commercial privacy and maintain enterprise branding standards, all platform assets strictly observe this boundary:

### Public Corporate Presence (`magnavoltuae.com` / `www.magnavoltuae.com`)
- **Entity Identity:** MAGNAVOLT Technical Services L.L.C - S.P.C
- **Commercial License:** `CN-6650361` (Abu Dhabi)
- **Public Services:** Marine & industrial automation repair, electronics diagnostics, motor rewinding, instrumentation calibration, machinery maintenance.
- **Public Contact:** Contact inquiry form, public service booking form, location coordinates (Musaffah 32, Abu Dhabi).
- **Public Catalog:** Industrial spare parts showcase (non-confidential pricing and catalog details).
- **Content Governance:** The public website must **never** reference internal software terminology, such as "ERP Platform", "Admin Portal", "Technician Workfeed", "Profit Margins", or internal accounting ledgers.

### Internal Operations Portal (`app.magnavoltuae.com`)
- **Target Users:** Authorized MAGNAVOLT administrative officers and field service technicians.
- **Operational Modules:** Service Request ticketing, Commercial Quotation builder, Tax Invoices, Customer Statements of Account (SOA), Technician Job Dispatch, Spare Parts Inventory Movements, and System Audit Logs.
- **Access Boundary:** Protected by `DomainGuard`, BCrypt password hashing, JWT authorization, and role-based policies.
