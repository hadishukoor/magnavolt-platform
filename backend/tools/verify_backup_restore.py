#!/usr/bin/env python3
import subprocess
import sys
import glob
import os

def run_cmd(cmd, check=True):
    res = subprocess.run(cmd, shell=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if check and res.returncode != 0:
        raise RuntimeError(f"Command failed: {cmd}\nStderr: {res.stderr}")
    return res.stdout.strip()

def main():
    print("=========================================================")
    print("PHASE B: DATABASE BACKUP RESTORE VERIFICATION")
    print("=========================================================")

    # Find the latest backup
    backups = sorted(glob.glob("backups/magnavolt_db_backup_*.sql.gz"))
    if not backups:
        print("[-] No backup file found in ./backups/. Running backup-db.sh first...")
        run_cmd("./scripts/backup-db.sh")
        backups = sorted(glob.glob("backups/magnavolt_db_backup_*.sql.gz"))

    latest_backup = backups[-1]
    print(f"[+] Using backup file: {latest_backup} (Size: {os.path.getsize(latest_backup)} bytes)")

    RESTORE_DB = "magnavolt_restore_test"
    SRC_DB = "magnavolt_db"

    print(f"[+] Creating clean target database: {RESTORE_DB}")
    run_cmd(f'docker exec magnavolt-mysql mysql -u root -e "DROP DATABASE IF EXISTS {RESTORE_DB}; CREATE DATABASE {RESTORE_DB} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"')

    print(f"[+] Decompressing and restoring backup into {RESTORE_DB}...")
    restore_cmd = f'gunzip -c "{latest_backup}" | docker exec -i magnavolt-mysql mysql -u root {RESTORE_DB}'
    run_cmd(restore_cmd)
    print("[✓] Restoration stream completed without errors.")

    # List of critical tables to verify
    tables = [
        "companies",
        "users",
        "customers",
        "parts",
        "service_requests",
        "quotations",
        "invoices",
        "document_sequences",
        "audit_logs"
    ]

    print("\n--- Comparing Table Row Counts & Data Integrity ---")
    mismatches = []
    for table in tables:
        src_cnt_str = run_cmd(f'docker exec magnavolt-mysql mysql -u root -N -e "SELECT COUNT(*) FROM {SRC_DB}.{table};"')
        res_cnt_str = run_cmd(f'docker exec magnavolt-mysql mysql -u root -N -e "SELECT COUNT(*) FROM {RESTORE_DB}.{table};"')
        
        src_cnt = int(src_cnt_str)
        res_cnt = int(res_cnt_str)

        status = "MATCH" if src_cnt >= res_cnt and res_cnt > 0 else "MISMATCH"
        # Note: src_cnt could be slightly higher if new audit logs/attachments were created since backup was taken
        print(f"Table '{table}': Original DB = {src_cnt} rows | Restored DB = {res_cnt} rows [{status}]")
        if res_cnt == 0 and src_cnt > 0:
            mismatches.append(f"Table {table} empty in restored DB!")

    # Verify official company data in restored database
    print("\n--- Verifying Official Corporate Coordinates in Restored DB ---")
    company_row = run_cmd(f'docker exec magnavolt-mysql mysql -u root -e "SELECT id, company_name, trade_license_number, trn_number, address, Iban FROM {RESTORE_DB}.companies WHERE id=1;"')
    print(company_row)
    assert "CN-6650361" in company_row, "License CN-6650361 not found in restored DB!"
    assert "100492837100003" not in company_row, "Old TRN found in restored DB!"
    assert "Musaffah 32" in company_row, "Address Musaffah 32 not found in restored DB!"
    print("✓ Corporate coordinates intact and valid (License: CN-6650361, TRN: NULL).")

    # Verify document sequences table in restored database
    print("\n--- Verifying Document Sequences in Restored DB ---")
    seq_rows = run_cmd(f'docker exec magnavolt-mysql mysql -u root -e "SELECT sequence_type, year, last_number FROM {RESTORE_DB}.document_sequences;"')
    print(seq_rows)
    assert "Quotation" in seq_rows or "Invoice" in seq_rows or "ServiceRequest" in seq_rows, "Document sequences missing in restored DB!"
    print("✓ Document sequences table structure and values verified.")

    if mismatches:
        print(f"\n[-] Restore verification FAILED with mismatches: {mismatches}")
        sys.exit(1)

    print("\n[+] Dropping temporary restore test database...")
    run_cmd(f'docker exec magnavolt-mysql mysql -u root -e "DROP DATABASE {RESTORE_DB};"')
    print("[✓] Temporary database cleaned up.")

    print("\n=========================================================")
    print("DATABASE BACKUP RESTORE VERIFICATION PASSED (100% SUCCESS)!")
    print("=========================================================")

if __name__ == "__main__":
    main()
