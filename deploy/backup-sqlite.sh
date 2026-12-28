#!/usr/bin/env bash
set -euo pipefail

DB_PATH="/var/lib/mitra-ai/mitra.db"
BACKUP_DIR="/var/backups/mitra-ai"
RETENTION_DAYS=14
STAMP="$(date +%Y%m%d-%H%M%S)"
BACKUP_FILE="${BACKUP_DIR}/mitra-${STAMP}.db"

mkdir -p "${BACKUP_DIR}"
chmod 700 "${BACKUP_DIR}"

if [ ! -f "${DB_PATH}" ]; then
  echo "[BACKUP ERROR] Database not found at ${DB_PATH}" >&2
  exit 1
fi

# Consistent online backup safe with WAL mode
sqlite3 "${DB_PATH}" ".backup '${BACKUP_FILE}'"

# Integrity verification
INTEGRITY="$(sqlite3 "${BACKUP_FILE}" "PRAGMA integrity_check;")"
if [ "${INTEGRITY}" != "ok" ]; then
  echo "[BACKUP ERROR] Integrity check failed: ${INTEGRITY}" >&2
  rm -f "${BACKUP_FILE}"
  exit 1
fi

gzip -f "${BACKUP_FILE}"
chmod 600 "${BACKUP_FILE}.gz"

# Rotate backups older than 14 days
find "${BACKUP_DIR}" -name "mitra-*.db.gz" -type f -mtime +"${RETENTION_DAYS}" -delete

echo "[BACKUP OK] Created ${BACKUP_FILE}.gz (integrity: ${INTEGRITY})"
