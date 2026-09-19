# MAGNAVOLT — Database Backup, Integrity & Disaster Recovery

**Document ID:** `MAGNAVOLT-OPS-BACKUP-2026-V1.0`
**Status:** `CURRENT / AUTHORITATIVE`
**Classification:** Disaster Recovery & Backup Guide
**Storage Directory:** `/opt/magnavolt/backups/`
**Backup Script:** `/opt/magnavolt/scripts/backup-db.sh`

---

## 1. Backup Strategy & Integrity Standards

Production backups are executed with transactional consistency, gzip compression, and SHA-256 cryptographic checksums:

1. **Transactional Consistency:** `mysqldump` runs with `--single-transaction --quick --routines --triggers` ensuring tables remain locked consistently without blocking live operations.
2. **Gzip Compression:** Output streams directly to `gzip -9`, reducing disk footprint by >90%.
3. **Automated Archive Testing:** The script immediately runs `gzip -t` to guarantee archive integrity before completing.
4. **SHA-256 Checksums:** A companion `.sha256` checksum file is generated for every archive to prevent undetected bit-rot or tampering.
5. **Retention Policy:** The script automatically prunes archives older than 30 days.

---

## 2. Executing an Automated Backup

Run the automated backup utility from the production root:

```bash
cd /opt/magnavolt
./scripts/backup-db.sh
```

### Sample Output
```
==========================================================
MAGNAVOLT Automated Backup: 20260919_180000Z
Database: magnavolt_db on 127.0.0.1:3306
==========================================================
Creating compressed database dump...
Using docker container magnavolt-prod-mysql mysqldump...
✓ Gzip compression integrity verified.
✓ Backup successfully created: backups/magnavolt_db_backup_20260919_180000Z.sql.gz (7.9K)
✓ SHA-256 checksum: 5952cd64691174d743c5f170b81d4e57116d77a0df432ade3bd18ec1435acbf9
Pruning backups older than 30 days...
✓ Backup and retention maintenance complete.
==========================================================
```

---

## 3. Disaster Recovery Restoration Procedure

> [!CAUTION]
> **Data Replacement Warning:** Restoring a backup overwrites the current database. Always create an emergency safety dump of the existing database state before restoring an older archive.

### Step-by-Step Restoration
```bash
# 1. Stop backend and frontend containers to halt active write transactions
docker compose -f /opt/magnavolt/docker-compose.prod.yml stop backend frontend

# 2. Verify integrity of the target backup archive
gzip -t /opt/magnavolt/backups/magnavolt_db_backup_<TIMESTAMP>.sql.gz

# 3. Stream decompression directly into the MySQL container
gunzip -c /opt/magnavolt/backups/magnavolt_db_backup_<TIMESTAMP>.sql.gz | \
  docker exec -i magnavolt-prod-mysql mysql -u root -p"$MYSQL_ROOT_PASSWORD" magnavolt_db

# 4. Restart application containers
docker compose -f /opt/magnavolt/docker-compose.prod.yml start backend frontend

# 5. Verify database connectivity and table counts
curl -f http://127.0.0.1:5042/readyz
docker exec -i magnavolt-prod-mysql mysql -u root -p"$MYSQL_ROOT_PASSWORD" magnavolt_db \
  -e "SELECT 'users', COUNT(*) FROM users UNION SELECT 'companies', COUNT(*) FROM companies;"
```

---

## 4. Offsite Archival Recommendation

To guard against catastrophic hardware failure at the DigitalOcean datacenter, copy verified backup archives to an external machine or secure object storage:

```bash
# Example secure download to an external workstation
scp deploy@139.59.36.223:/opt/magnavolt/backups/magnavolt_db_backup_*.sql.gz ./local-vault/
```
