# MAGNAVOLT — Deployment Operations Runbook

**Document ID:** `MAGNAVOLT-OPS-DEPLOY-2026-V1.0`
**Status:** `CURRENT / AUTHORITATIVE`
**Classification:** Operational Runbook
**Target Environment:** DigitalOcean VPS (`139.59.36.223`, Ubuntu 24.04 LTS)
**Deploy User:** `deploy`
**Application Root:** `/opt/magnavolt`

---

## 1. Quick Standard Deployment (Step-by-Step)

Follow this procedure for rolling out approved application updates from GitHub:

```bash
# 1. Connect to production host
ssh deploy@139.59.36.223

# 2. Navigate to project root
cd /opt/magnavolt

# 3. Create a safety backup of the database before pulling code
./scripts/backup-db.sh

# 4. Fetch incoming commits from GitHub
git fetch origin main

# 5. Inspect incoming changes
git log HEAD..origin/main --oneline

# 6. Pull updates cleanly (fast-forward only)
git pull --ff-only origin main

# 7. Rebuild and restart application containers
# (Zero-downtime database update; only frontend and backend restart)
docker compose -f docker-compose.prod.yml build backend frontend
docker compose -f docker-compose.prod.yml up -d --no-deps backend frontend

# 8. If database migrations or full stack restart is required:
docker compose -f docker-compose.prod.yml up -d
```

---

## 2. Post-Deployment Verification Checklist

Execute these checks immediately following any deployment:

```bash
# 1. Verify container states (all must report 'Up' and healthy)
docker compose -f docker-compose.prod.yml ps

# 2. Verify backend health probe
curl -f http://127.0.0.1:5042/healthz
# Expected output: {"status":"Healthy", ...}

# 3. Verify backend database connection readiness
curl -f http://127.0.0.1:5042/readyz
# Expected output: {"status":"Ready","database":"Connected", ...}

# 4. Verify frontend web server
curl -I http://127.0.0.1:8080/
# Expected output: HTTP/1.1 200 OK

# 5. Verify public HTTPS endpoints
curl -I https://magnavoltuae.com
curl -I https://app.magnavoltuae.com

# 6. Stream live logs to monitor for startup errors
docker compose -f docker-compose.prod.yml logs -f --tail=50
```

---

## 3. Emergency Rollback Runbook

### Application Code Rollback
If a newly deployed build introduces severe bugs, revert code to the prior known-good commit:

```bash
cd /opt/magnavolt

# 1. Identify previous known-good commit
git log -n 5 --oneline

# 2. Checkout previous commit
git checkout <COMMIT_HASH>

# 3. Rebuild containers against previous commit
docker compose -f docker-compose.prod.yml build backend frontend
docker compose -f docker-compose.prod.yml up -d --no-deps backend frontend

# 4. Verify system recovery
curl -f http://127.0.0.1:5042/healthz
```

### Database Disaster Recovery
> [!CAUTION]
> Database rollback must be handled independently from code rollback. Reverting Git commits does not undo database schema modifications or data changes.

```bash
cd /opt/magnavolt

# 1. Stop web application to block new transactions
docker compose -f docker-compose.prod.yml stop backend frontend

# 2. Restore database from pre-deployment backup
gunzip -c backups/magnavolt_db_backup_<TIMESTAMP>.sql.gz | \
  docker exec -i magnavolt-prod-mysql mysql -u root -p"$MYSQL_ROOT_PASSWORD" magnavolt_db

# 3. Restart application containers
docker compose -f docker-compose.prod.yml start backend frontend

# 4. Confirm database connectivity
curl -f http://127.0.0.1:5042/readyz
```
