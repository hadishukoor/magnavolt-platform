# MAGNAVOLT — Platform Operations & Maintenance Guide

**Document ID:** `MAGNAVOLT-OPS-GUIDE-2026-V1.0`
**Status:** `CURRENT / AUTHORITATIVE`
**Classification:** Operational Guide
**Host Target:** DigitalOcean VPS (`139.59.36.223`, Ubuntu 24.04 LTS)

---

## 1. Day-to-Day Operations & Service Monitoring

### 1.1 Container Stack Inspection
Verify that all three production containers are running and healthy:

```bash
docker compose -f /opt/magnavolt/docker-compose.prod.yml ps
```

Expected output:
- `magnavolt-prod-mysql` $\rightarrow$ `Up (healthy)`
- `magnavolt-prod-backend` $\rightarrow$ `Up`
- `magnavolt-prod-frontend` $\rightarrow$ `Up`

### 1.2 System Health Probes
```bash
# Liveness probe (Returns HTTP 200 {"status":"Healthy"})
curl -f http://127.0.0.1:5042/healthz

# Database connectivity readiness probe (Returns HTTP 200 {"status":"Ready","database":"Connected"})
curl -f http://127.0.0.1:5042/readyz
```

---

## 2. Container Log Inspection

Stream or query logs for individual production services:

```bash
cd /opt/magnavolt

# Follow all logs in real time
docker compose -f docker-compose.prod.yml logs -f --tail=50

# Inspect backend API exceptions and logs
docker compose -f docker-compose.prod.yml logs -f --tail=100 backend

# Inspect frontend Nginx proxy access logs
docker compose -f docker-compose.prod.yml logs -f --tail=100 frontend

# Inspect MySQL engine error logs
docker compose -f docker-compose.prod.yml logs -f --tail=100 mysql
```

---

## 3. Host Metrics & Resource Monitoring

Monitor physical RAM and CPU utilization to prevent swap saturation:

```bash
# Real-time interactive process and CPU monitor
htop

# Memory and Swap consumption (verify swap usage remains stable)
free -m
swapon --show

# Disk usage (ensure root disk has >5GB free)
df -h /
```

---

## 4. User Session & Security Administration

### Active Sessions Management
Administrators can inspect and revoke active user sessions directly from the web interface at `https://app.magnavoltuae.com/admin/sessions`.

If a technician or staff member reports a lost mobile device:
1. Navigate to **Admin Portal $\rightarrow$ Active Sessions**.
2. Locate the user's active session cards.
3. Click **Revoke Session** to instantly invalidate their refresh token.
4. Optionally, click **Revoke All Sessions** to force re-authentication across all devices.
