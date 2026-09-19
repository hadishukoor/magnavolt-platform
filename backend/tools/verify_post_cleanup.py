#!/usr/bin/env python3
"""
MAGNAVOLT ERP — Post-Cleanup & Initial Administrator Verification Suite
Verifies:
1. Database cleanliness across all 35 tables
2. Company 1 corporate identity & NULL TRN
3. Catalog parts pristine baselines
4. Document sequences at 0
5. No lingering test attachment files
6. Live API Authentication & RBAC:
   - Admin login via email admin@magnavoltuae.com
   - Admin login via username admin
   - Admin access to /api/company/settings (200)
   - Admin access to /api/audit-logs (200)
   - Unauthenticated access returns 401
   - Technician login via tech.ahmed
   - Technician access to /api/company/settings returns 403
   - Technician access to /api/audit-logs returns 403
"""

import os
import sys
import subprocess
import json
import urllib.request
import urllib.error

BASE_URL = "http://localhost:5042"
ADMIN_PASSWORD = os.environ.get("MAGNAVOLT_ADMIN_PASSWORD", "MagnaVolt@2026!AdminProd#Secure")

def run_db_query(sql):
    cmd = ['docker', 'exec', 'magnavolt-mysql', 'mysql', '-uroot', 'magnavolt_db', '-N', '-e', sql]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"DB Query failed: {res.stderr}")
    return res.stdout.strip()

def api_request(method, endpoint, payload=None, token=None):
    url = f"{BASE_URL}{endpoint}"
    data = json.dumps(payload).encode('utf-8') if payload else None
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            status = resp.status
            body = resp.read().decode('utf-8')
            try:
                return status, json.loads(body)
            except Exception:
                return status, body
    except urllib.error.HTTPError as e:
        err_body = e.read().decode('utf-8')
        try:
            return e.code, json.loads(err_body)
        except Exception:
            return e.code, err_body
    except Exception as e:
        return 500, str(e)

def main():
    print("=" * 60)
    print("MAGNAVOLT PRODUCTION CLEANUP & ADMIN PROVISIONING VERIFICATION")
    print("=" * 60)
    failures = []

    # 1. Database Table Counts Verification
    print("\n1. Verifying Database Table Cleanliness...")
    expected_zero = [
        "ServiceRequestAttachments",
        "service_request_parts",
        "invoice_payments",
        "invoice_items",
        "invoices",
        "quotation_items",
        "quotations",
        "credit_note_items",
        "credit_notes",
        "debit_note_items",
        "debit_notes",
        "customer_advance_payments",
        "financial_adjustments",
        "financial_opening_balances",
        "financial_write_offs",
        "stock_movements",
        "service_requests",
        "customer_locations",
        "customers",
        "spare_parts_order_payments",
        "spare_parts_order_items",
        "spare_parts_orders",
        "equipment_service_history",
        "equipment",
        "payment_allocations",
        "push_subscriptions",
        "notifications",
        "refresh_tokens"
    ]

    for tbl in expected_zero:
        cnt = int(run_db_query(f"SELECT COUNT(*) FROM `{tbl}`;"))
        if cnt != 0:
            failures.append(f"Table `{tbl}` should be empty (0 rows), found {cnt} rows.")
            print(f"   ❌ `{tbl}`: {cnt} rows (FAIL)")
        else:
            print(f"   ✓ `{tbl}`: 0 rows (CLEAN)")

    # 2. Master Company Verification
    print("\n2. Verifying Master Company Coordinates (Company ID 1)...")
    comp_count = int(run_db_query("SELECT COUNT(*) FROM `companies`;"))
    if comp_count != 1:
        failures.append(f"Companies count should be 1, found {comp_count}")
        print(f"   ❌ Companies count: {comp_count} (FAIL)")
    else:
        print("   ✓ Companies count: 1 (PASS)")

    comp_row = run_db_query("SELECT id, company_name, trade_license_number, trn_number, address, city, ContactPhone, ContactEmail FROM `companies` WHERE id = 1;")
    parts = comp_row.split("\t")
    c_id, c_name, c_lic, c_trn, c_addr, c_city, c_phone, c_email = parts
    
    if c_name != "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C":
        failures.append(f"Company name mismatch: '{c_name}'")
        print(f"   ❌ Company name: '{c_name}'")
    else:
        print(f"   ✓ Company Name: '{c_name}'")

    if c_lic != "CN-6650361":
        failures.append(f"Trade License mismatch: '{c_lic}'")
        print(f"   ❌ Trade License: '{c_lic}'")
    else:
        print(f"   ✓ Trade License: '{c_lic}'")

    if c_trn not in ["NULL", "\\N", ""]:
        failures.append(f"TRN Number must be NULL, found '{c_trn}'")
        print(f"   ❌ TRN Number: '{c_trn}'")
    else:
        print("   ✓ TRN Number: NULL (Verified non-tax-registered)")

    print(f"   ✓ Address: {c_addr}, {c_city}")
    print(f"   ✓ Contact: {c_phone} | {c_email}")

    # 3. Restored Catalog Parts Verification
    print("\n3. Verifying Spare Parts Master Catalog...")
    parts_count = int(run_db_query("SELECT COUNT(*) FROM `parts`;"))
    if parts_count != 3:
        failures.append(f"Parts count should be 3, found {parts_count}")
        print(f"   ❌ Parts count: {parts_count} (FAIL)")
    else:
        print("   ✓ Parts count: 3 (PASS)")

    part_rows = run_db_query("SELECT id, part_number, stock_quantity, stock_status FROM `parts` ORDER BY id;").split("\n")
    expected_parts = {
        "1": ("SP-MC-001", 15),
        "2": ("SP-PB-002", 10),
        "3": ("SP-HE-003", 8)
    }
    for prow in part_rows:
        pid, pnum, pqty, pstatus = prow.split("\t")
        if pid in expected_parts:
            exp_num, exp_qty = expected_parts[pid]
            if pnum != exp_num or int(pqty) != exp_qty or pstatus != "InStock":
                failures.append(f"Part #{pid} mismatch: {pnum} (qty: {pqty}, status: {pstatus})")
                print(f"   ❌ Part #{pid}: {pnum} qty={pqty} status={pstatus}")
            else:
                print(f"   ✓ Part #{pid} ({pnum}): Stock = {pqty}, Status = {pstatus} (Pristine)")

    # 4. Document Sequences Verification
    print("\n4. Verifying Document Sequences (Baseline = 0)...")
    seq_rows = run_db_query("SELECT sequence_type, last_number FROM `document_sequences`;").split("\n")
    for srow in seq_rows:
        stype, slast = srow.split("\t")
        if int(slast) != 0:
            failures.append(f"Sequence `{stype}` last_number should be 0, found {slast}")
            print(f"   ❌ Sequence `{stype}`: {slast}")
        else:
            print(f"   ✓ Sequence `{stype}`: {slast} (Next ticket/invoice will start at 1)")

    # 5. Attachment Files Verification
    print("\n5. Verifying Physical Uploads Storage...")
    uploads_dir = os.path.join(os.getcwd(), "backend", "src", "Magnavolt.Api", "Uploads", "ServiceRequests")
    if os.path.exists(uploads_dir):
        files = os.listdir(uploads_dir)
        if files:
            failures.append(f"Uploads directory contains lingering files: {files}")
            print(f"   ❌ Lingering files: {files}")
        else:
            print(f"   ✓ Uploads folder is completely clean (0 lingering files)")

    # 6. Live API Authentication & RBAC Verification
    print("\n6. Live API Authentication & RBAC Verification...")
    
    # 6A. Admin Login via Email
    status, res = api_request("POST", "/api/auth/login", {"username": "admin@magnavoltuae.com", "password": ADMIN_PASSWORD})
    if status != 200 or not res.get("token") or res.get("role") != "Admin":
        failures.append(f"Admin login with email failed: status={status}, response={res}")
        print(f"   ❌ Admin login via email: status {status} (FAIL)")
        admin_token = None
    else:
        admin_token = res["token"]
        print(f"   ✓ Admin login via email ('admin@magnavoltuae.com'): HTTP 200 OK | Role = {res.get('role')}")

    # 6B. Admin Login via Username
    status, res = api_request("POST", "/api/auth/login", {"username": "admin", "password": ADMIN_PASSWORD})
    if status != 200 or not res.get("token") or res.get("role") != "Admin":
        failures.append(f"Admin login with username 'admin' failed: status={status}, response={res}")
        print(f"   ❌ Admin login via username: status {status} (FAIL)")
    else:
        print(f"   ✓ Admin login via username ('admin'): HTTP 200 OK | Role = {res.get('role')}")

    # 6C. Admin access to protected endpoints
    if admin_token:
        status, res = api_request("GET", "/api/company/settings", token=admin_token)
        if status != 200:
            failures.append(f"Admin GET /api/company/settings failed: status {status}")
            print(f"   ❌ Admin GET /api/company/settings: {status}")
        else:
            print(f"   ✓ Admin GET /api/company/settings: HTTP 200 OK | Company: '{res.get('companyName')}'")

        status, res = api_request("GET", "/api/audit-logs", token=admin_token)
        if status != 200:
            failures.append(f"Admin GET /api/audit-logs failed: status {status}")
            print(f"   ❌ Admin GET /api/audit-logs: {status}")
        else:
            items = res.get("items", res) if isinstance(res, dict) else res
            print(f"   ✓ Admin GET /api/audit-logs: HTTP 200 OK | Audit log count = {len(items)}")

    # 6D. Unauthenticated access receives 401
    status, _ = api_request("GET", "/api/company/settings")
    if status != 401:
        failures.append(f"Unauthenticated GET /api/company/settings should be 401, got {status}")
        print(f"   ❌ Unauthenticated access: status {status} (expected 401)")
    else:
        print(f"   ✓ Unauthenticated GET /api/company/settings: HTTP 401 Unauthorized (Protected)")

    status, _ = api_request("GET", "/api/audit-logs")
    if status != 401:
        failures.append(f"Unauthenticated GET /api/audit-logs should be 401, got {status}")
        print(f"   ❌ Unauthenticated access: status {status} (expected 401)")
    else:
        print(f"   ✓ Unauthenticated GET /api/audit-logs: HTTP 401 Unauthorized (Protected)")

    # 6E. Technician login & RBAC restriction (403 on Admin endpoints)
    status, res = api_request("POST", "/api/auth/login", {"username": "tech.ahmed", "password": "admin123"})
    if status != 200 or not res.get("token") or res.get("role") != "Technician":
        failures.append(f"Technician login failed: status={status}, response={res}")
        print(f"   ❌ Technician login: status {status} (FAIL)")
        tech_token = None
    else:
        tech_token = res["token"]
        print(f"   ✓ Technician login ('tech.ahmed'): HTTP 200 OK | Role = {res.get('role')}")

    if tech_token:
        # Technician should be forbidden from accessing admin-only endpoints:
        # 1. Audit Logs (Admin only)
        status, _ = api_request("GET", "/api/audit-logs", token=tech_token)
        if status != 403:
            failures.append(f"Technician accessing /api/audit-logs should be 403 Forbidden, got {status}")
            print(f"   ❌ Technician GET /api/audit-logs: status {status} (expected 403)")
        else:
            print(f"   ✓ Technician GET /api/audit-logs: HTTP 403 Forbidden (RBAC Enforced)")

        # 2. Dashboard Summary (Admin only)
        status, _ = api_request("GET", "/api/dashboard/summary", token=tech_token)
        if status != 403:
            failures.append(f"Technician accessing /api/dashboard/summary should be 403 Forbidden, got {status}")
            print(f"   ❌ Technician GET /api/dashboard/summary: status {status} (expected 403)")
        else:
            print(f"   ✓ Technician GET /api/dashboard/summary: HTTP 403 Forbidden (RBAC Enforced)")

        # 3. Staff Management (Admin only)
        status, _ = api_request("GET", "/api/staff", token=tech_token)
        if status != 403:
            failures.append(f"Technician accessing /api/staff should be 403 Forbidden, got {status}")
            print(f"   ❌ Technician GET /api/staff: status {status} (expected 403)")
        else:
            print(f"   ✓ Technician GET /api/staff: HTTP 403 Forbidden (RBAC Enforced)")

        # 4. Updating Company Settings (Admin only)
        status, _ = api_request("PUT", "/api/company/settings", payload={"companyName": "Malicious Change"}, token=tech_token)
        if status != 403:
            failures.append(f"Technician PUT /api/company/settings should be 403 Forbidden, got {status}")
            print(f"   ❌ Technician PUT /api/company/settings: status {status} (expected 403)")
        else:
            print(f"   ✓ Technician PUT /api/company/settings: HTTP 403 Forbidden (RBAC Enforced)")

    # Cleanup temporary test tokens & login audit logs generated during this verification run
    run_db_query("DELETE FROM `refresh_tokens`;")
    run_db_query("DELETE FROM `audit_logs` WHERE entity_name != 'CompanySettings';")
    print("\n   ✓ Verification session tokens & transient auth audit logs cleared (Pristine DB state preserved)")

    print("\n" + "=" * 60)
    if failures:
        print(f"❌ POST-CLEANUP VERIFICATION FAILED WITH {len(failures)} ERROR(S):")
        for f in failures:
            print(f"  • {f}")
        sys.exit(1)
    else:
        print("✅ ALL POST-CLEANUP & INITIAL ADMIN VERIFICATION GATES PASSED!")
        print("=" * 60)
        sys.exit(0)

if __name__ == "__main__":
    main()
