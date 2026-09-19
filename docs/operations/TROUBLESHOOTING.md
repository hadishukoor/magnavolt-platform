# MAGNAVOLT — Production Operational Troubleshooting Matrix

**Document ID:** `MAGNAVOLT-OPS-TROUBLE-2026-V1.0`
**Status:** `CURRENT / AUTHORITATIVE`
**Classification:** Operational Diagnostic Guide

---

## Quick Reference Matrix

| Symptom | Primary Diagnostic Command | Most Common Cause | Immediate Recovery Action |
| :--- | :--- | :--- | :--- |
| **502 Bad Gateway** | `docker compose ps` | Frontend container stopped | `docker compose restart frontend` |
| **Backend Unhealthy** | `curl http://localhost:5042/healthz` | Backend process crashed or OOM | Check `docker logs backend --tail=50` |
| **Database Not Ready** | `curl http://localhost:5042/readyz` | MySQL container down / password mismatch | Check `docker logs mysql --tail=50` |
| **Nginx Inactive** | `sudo systemctl status nginx` | Syntax error in virtual host | Run `sudo nginx -t && sudo systemctl restart nginx` |
| **SSL Expired / Invalid** | `sudo certbot renew --dry-run` | ACME challenge blocked | Ensure port 80 is open; run `sudo certbot renew` |
| **CORS Blocked in Browser** | Inspect browser console Network headers | Wrong origin or HTTP accessed | Access via `https://`; verify allowed origin in `.env` |
| **Login Rejected (401)** | Inspect JWT claims & clock drift | Server clock skew or invalid secret | Synchronize NTP; check `JwtSettings:Secret` length |
| **Admin Route Forbidden (403)** | Decode token at jwt.io | Technician role attempting Admin action | Ensure user account has `Admin` role |
| **Stale Frontend Assets** | Check asset hash in HTML | Browser cache or Docker layer cache | `docker compose build --no-cache frontend` |
| **Git Merge Conflict** | `git status && git diff` | Server files modified manually | Discard local changes with `git checkout -- <file>` |
| **OOM Termination** | `dmesg -T \| grep -i oom` | Swap inactive or RAM exhausted | Verify `swapon --show`; activate `/swapfile` |

---

## Detailed Scenario Walkthroughs

### 1. 502 Bad Gateway
- **Diagnostic:** Run `curl -I http://127.0.0.1:8080/`. If connection is refused, the frontend Docker container has stopped.
- **Remediation:**
  ```bash
  cd /opt/magnavolt
  docker compose -f docker-compose.prod.yml logs frontend --tail=50
  docker compose -f docker-compose.prod.yml restart frontend
  ```

### 2. Backend Health Probe Failure (`/readyz` returns 503)
- **Diagnostic:** Execute `curl -f http://127.0.0.1:5042/readyz`. If HTTP 503 is returned, the backend API is running but cannot connect to MySQL.
- **Remediation:**
  ```bash
  # Test direct MySQL reachability
  docker exec -it magnavolt-prod-mysql mysqladmin ping -h localhost -u root -p"$MYSQL_ROOT_PASSWORD"
  # Check connection string in docker-compose.prod.yml
  docker compose -f /opt/magnavolt/docker-compose.prod.yml logs backend --tail=50
  ```

### 3. Out-Of-Memory (OOM) Build Failure
- **Diagnostic:** During `docker compose build`, compiler abruptly terminates with `Killed` or exit code 137.
- **Remediation:** Verify that swap is active before initiating compilation:
  ```bash
  free -m
  sudo swapon /swapfile
  ```
  Avoid building frontend and backend simultaneously on the 1GB RAM droplet. Rebuild them sequentially:
  ```bash
  docker compose -f docker-compose.prod.yml build backend
  docker compose -f docker-compose.prod.yml build frontend
  ```
