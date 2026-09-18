#!/usr/bin/env bash
# ==============================================================================
# MAGNAVOLT Technical Services L.L.C - S.P.C
# Production Database Automated Backup Script
# ==============================================================================
set -euo pipefail

# Configuration with environment variable overrides
DB_HOST="${DB_HOST:-127.0.0.1}"
DB_PORT="${DB_PORT:-3306}"
DB_NAME="${DB_NAME:-magnavolt_db}"
DB_USER="${DB_USER:-root}"
DB_PASS="${DB_PASS:-}"
DOCKER_CONTAINER="${DOCKER_CONTAINER:-magnavolt-mysql}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-30}"

TIMESTAMP=$(date -u +"%Y%m%d_%H%M%SZ")
BACKUP_FILE="${BACKUP_DIR}/magnavolt_db_backup_${TIMESTAMP}.sql.gz"

echo "=========================================================="
echo "MAGNAVOLT Automated Backup: ${TIMESTAMP}"
echo "Database: ${DB_NAME} on ${DB_HOST}:${DB_PORT}"
echo "=========================================================="

mkdir -p "${BACKUP_DIR}"

PASS_ARG=""
if [ -n "${DB_PASS}" ]; then
  PASS_ARG="--password=${DB_PASS}"
fi

echo "Creating compressed database dump..."

if command -v mysqldump &> /dev/null; then
  echo "Using host mysqldump utility..."
  mysqldump \
    --host="${DB_HOST}" \
    --port="${DB_PORT}" \
    --user="${DB_USER}" \
    ${PASS_ARG} \
    --single-transaction \
    --quick \
    --routines \
    --triggers \
    --default-character-set=utf8mb4 \
    "${DB_NAME}" | gzip -9 > "${BACKUP_FILE}"
elif command -v docker &> /dev/null && docker ps --format '{{.Names}}' | grep -q "^${DOCKER_CONTAINER}$"; then
  echo "Using docker container ${DOCKER_CONTAINER} mysqldump..."
  docker exec "${DOCKER_CONTAINER}" mysqldump \
    --user="${DB_USER}" \
    ${PASS_ARG} \
    --single-transaction \
    --quick \
    --routines \
    --triggers \
    --default-character-set=utf8mb4 \
    "${DB_NAME}" | gzip -9 > "${BACKUP_FILE}"
else
  echo "ERROR: Neither host mysqldump nor running Docker container '${DOCKER_CONTAINER}' was found."
  exit 1
fi

# Verify backup was created and is non-empty
if [ ! -s "${BACKUP_FILE}" ]; then
  echo "ERROR: Backup file ${BACKUP_FILE} is missing or empty!"
  exit 1
fi

# Verify gzip archive integrity
gzip -t "${BACKUP_FILE}"
echo "✓ Gzip compression integrity verified."

# Generate SHA-256 Checksum
if command -v shasum &> /dev/null; then
  shasum -a 256 "${BACKUP_FILE}" > "${BACKUP_FILE}.sha256"
elif command -v sha256sum &> /dev/null; then
  sha256sum "${BACKUP_FILE}" > "${BACKUP_FILE}.sha256"
fi

FILE_SIZE=$(ls -lh "${BACKUP_FILE}" | awk '{print $5}')
echo "✓ Backup successfully created: ${BACKUP_FILE} (${FILE_SIZE})"
if [ -f "${BACKUP_FILE}.sha256" ]; then
  echo "✓ SHA-256 checksum: $(cat "${BACKUP_FILE}.sha256")"
fi

# Prune old backups older than RETENTION_DAYS
echo "Pruning backups older than ${RETENTION_DAYS} days..."
find "${BACKUP_DIR}" -name "magnavolt_db_backup_*.sql.gz" -mtime +"${RETENTION_DAYS}" -exec rm -f {} \;
find "${BACKUP_DIR}" -name "magnavolt_db_backup_*.sha256" -mtime +"${RETENTION_DAYS}" -exec rm -f {} \;

echo "✓ Backup and retention maintenance complete."
echo "=========================================================="
