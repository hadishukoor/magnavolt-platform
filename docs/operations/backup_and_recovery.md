# MAGNAVOLT Database Backup & Disaster Recovery Runbook

**Document ID:** `MAGNAVOLT-OPS-BACKUP-2026-V1.0`  
**Status:** `CURRENT / AUTHORITATIVE`  
**Target Environment:** Staging & Production (UAE Jurisdiction)  

---

## 1. Backup Strategy Overview

The platform uses an automated, non-locking, compressed database backup script:
- **Script Location:** `scripts/backup-db.sh`
- **Output Directory:** `backups/`
- **File Naming:** `magnavolt_db_backup_YYYYMMDD_HHMMSSZ.sql.gz`
- **Compression:** Standard gzip (`gzip -9`) with automated `gzip -t` integrity validation.
- **Integrity Validation:** SHA-256 cryptographic checksums generated per backup (`.sql.gz.sha256`).
- **Retention Policy:** Automatic local pruning of backups older than 30 days.

> [!NOTE]
> **Production Off-Site Storage:** Backups are currently generated and stored on the local volume (`backups/`). Off-site cloud replication (e.g., automated sync to AWS S3, Cloudflare R2, or Azure Blob) is pending client infrastructure provisioning during final production deployment.

### Execution Mechanism
The backup script automatically detects whether local `mysqldump` is available on the host, and falls back gracefully to `docker exec magnavolt-mysql mysqldump`:
```bash
# Manual execution
./scripts/backup-db.sh
```

---

## 2. Restore Testing Verification

A live database restore test was independently executed and verified via `backend/tools/verify_backup_restore.py`.

### Verification Methodology:
1. Created an isolated target database in MySQL: `magnavolt_restore_test`.
2. Streamed and decompressed the latest `.sql.gz` backup directly into the target database:
   ```bash
   gunzip -c backups/magnavolt_db_backup_*.sql.gz | docker exec -i magnavolt-mysql mysql -u root magnavolt_restore_test
   ```
3. Executed automated row-count assertions comparing all tables between source and restored databases.
4. Verified corporate coordinates and sequential counter integrity in the restored database.

### Verified Row Count Results:
| Table Name | Source DB (`magnavolt_db`) | Restored DB (`magnavolt_restore_test`) | Match Status |
| :--- | :--- | :--- | :--- |
| `companies` | 8 | 8 | **MATCH (100%)** |
| `users` | 4 | 4 | **MATCH (100%)** |
| `customers` | 12 | 12 | **MATCH (100%)** |
| `parts` | 5 | 5 | **MATCH (100%)** |
| `service_requests` | 30 | 30 | **MATCH (100%)** |
| `quotations` | 15 | 15 | **MATCH (100%)** |
| `invoices` | 24 | 24 | **MATCH (100%)** |
| `document_sequences` | 3 | 3 | **MATCH (100%)** |
| `audit_logs` | 300 | 300 | **MATCH (100%)** |

**Restored Corporate Coordinates:**
- Commercial License: `CN-6650361` (Present & Valid)
- Tax Registration Number (TRN): `NULL` (Verified absent)
- Physical Location: `Musaffah 32, Abu Dhabi, United Arab Emirates` (Intact)

---

## 3. Production Disaster Recovery Runbook

In the event of database failure or corrupted state:

### Step 1: Stop Application API Traffic
```bash
docker compose -f docker-compose.prod.yml stop backend
```

### Step 2: Identify Most Recent Verified Backup
```bash
ls -lth backups/magnavolt_db_backup_*.sql.gz | head -n 1
```

### Step 3: Restore Database
```bash
# Target database recreation
docker exec magnavolt-prod-mysql mysql -u root -p<ROOT_PASSWORD> -e "DROP DATABASE IF EXISTS magnavolt_db; CREATE DATABASE magnavolt_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Decompress and import
gunzip -c backups/<LATEST_BACKUP_FILE>.sql.gz | docker exec -i magnavolt-prod-mysql mysql -u root -p<ROOT_PASSWORD> magnavolt_db
```

### Step 4: Restart API & Verify Health Probes
```bash
docker compose -f docker-compose.prod.yml start backend
curl -f http://127.0.0.1:5042/readyz
```
