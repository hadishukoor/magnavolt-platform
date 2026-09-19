#!/usr/bin/env python3
import json
import urllib.request
import urllib.error
import urllib.parse
import subprocess
import sys

BASE_URL = "http://localhost:5042"

def run_db_query(sql):
    cmd = f'docker exec magnavolt-mysql mysql -uroot magnavolt_db -N -e "{sql}"'
    res = subprocess.run(cmd, shell=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"DB Query failed: {res.stderr}")
    return res.stdout.strip()

def api_call(method, path, data=None, token=None, headers=None, is_form=False):
    url = f"{BASE_URL}{path}"
    req_headers = {}
    if token:
        req_headers["Authorization"] = f"Bearer {token}"
    if headers:
        req_headers.update(headers)
    
    if is_form:
        body = urllib.parse.urlencode(data).encode("utf-8") if data else None
        req_headers["Content-Type"] = "application/x-www-form-urlencoded"
    elif data is not None:
        body = json.dumps(data).encode("utf-8")
        req_headers["Content-Type"] = "application/json"
    else:
        body = None

    req = urllib.request.Request(url, data=body, headers=req_headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            raw = resp.read().decode("utf-8")
            return resp.status, json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8")
        try:
            parsed = json.loads(raw)
        except Exception:
            parsed = {"raw": raw}
        return e.code, parsed

def login(username, password):
    status, res = api_call("POST", "/api/auth/login", {"username": username, "password": password})
    if status != 200 or "token" not in res:
        raise RuntimeError(f"Login failed for {username}: {status} {res}")
    return res["token"]

def main():
    print("======================================================================")
    print("  MAGNAVOLT AUDIT-LOG ATTRIBUTION & CORPORATE DATA VERIFICATION")
    print("======================================================================")

    admin_token = login("admin", "admin123")
    tech_token = login("tech.ahmed", "admin123")

    # ---------------------------------------------------------
    # TEST 1: Unauthenticated / Public Intake Attribution
    # ---------------------------------------------------------
    print("\n1. Testing Unauthenticated Public Inquiry Attribution...")
    inquiry_data = {
        "firstName": "Salem",
        "lastName": "Al-Mansouri",
        "phone": "+971501234567",
        "email": "salem.mansouri@testclient.ae",
        "companyName": "Al-Mansouri Marine Equipment LLC",
        "equipmentType": "Marine Thruster",
        "problemDescription": "Motor overheating and vibrating during sea trials",
        "priority": "High"
    }

    status, res = api_call("POST", "/api/public/inquiry", data=inquiry_data, is_form=True)
    assert status in [200, 201], f"Public inquiry failed: {status} {res}"
    ref_code = res.get("referenceCode")
    print(f"  [+] Public inquiry created successfully: {ref_code}")

    # Inspect MySQL directly for this audit log
    sql = f"SELECT id, entity_name, entity_id, action, performed_by_user_id FROM audit_logs WHERE action LIKE '%{ref_code}%' ORDER BY id DESC LIMIT 1;"
    row = run_db_query(sql)
    print(f"  [+] Database record: {row}")
    parts = row.split("\t")
    log_id, entity_name, entity_id, action, db_user_id = parts[0], parts[1], parts[2], parts[3], parts[4]

    assert db_user_id == "NULL", f"ERROR: Expected performed_by_user_id to be NULL, but got '{db_user_id}'!"
    print(f"  [✓] PASS: DB performed_by_user_id is NULL (NOT falsely attributed to User 1 / Admin).")

    # Verify API rendering as "System"
    status, res_audit = api_call("GET", f"/api/audit-logs?search={ref_code}", token=admin_token)
    assert status == 200, f"Failed to fetch audit logs: {status}"
    logs = res_audit["items"]
    assert len(logs) > 0, "No audit log returned for search"
    latest_log = logs[0]
    print(f"  [+] API DTO: PerformedByUsername = '{latest_log['performedByUsername']}', PerformedByRole = '{latest_log['performedByRole']}'")
    assert latest_log["performedByUsername"] == "System", f"Expected 'System', got {latest_log['performedByUsername']}"
    print(f"  [✓] PASS: API correctly presents unauthenticated action as 'System'.")

    # ---------------------------------------------------------
    # TEST 2: Authenticated Admin Action Attribution
    # ---------------------------------------------------------
    print("\n2. Testing Authenticated Admin Action Attribution...")
    status, settings = api_call("GET", "/api/company/settings", token=admin_token)
    assert status == 200, f"Failed to get company settings: {status} {settings}"

    update_payload = {
        "companyName": settings.get("companyName", "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C"),
        "address": settings.get("address", "Musaffah 32, Abu Dhabi, United Arab Emirates"),
        "phone": settings.get("phone", "+971 2 555 1234"),
        "email": settings.get("email", "info@magnavolt.ae"),
        "website": settings.get("website", "https://magnavolt.ae"),
        "currency": "AED",
        "taxRate": 0.00,
        "signatoryName": settings.get("signatoryName", "Admin"),
        "signatoryDesignation": settings.get("signatoryDesignation", "Operations Director"),
        "bankName": settings.get("bankName", "Abu Dhabi Commercial Bank"),
        "bankBranch": settings.get("bankBranch", "Musaffah Branch"),
        "accountNumber": settings.get("accountNumber", "1234567890"),
        "iban": settings.get("iban", "AE100400000039375724001"),
        "swiftCode": settings.get("swiftCode", "ADCBXXXX")
    }
    status, res_upd = api_call("PUT", "/api/company/settings", data=update_payload, token=admin_token)
    assert status == 200, f"Failed to update company settings: {status} {res_upd}"

    sql = "SELECT id, entity_name, entity_id, action, performed_by_user_id FROM audit_logs WHERE entity_name = 'CompanySettings' ORDER BY id DESC LIMIT 1;"
    row = run_db_query(sql)
    parts = row.split("\t")
    print(f"  [+] DB record for Admin action: {row}")
    assert parts[4] == "1", f"Expected performed_by_user_id=1, got {parts[4]}"
    print(f"  [✓] PASS: Admin action correctly attributed to user ID 1 in database.")

    # ---------------------------------------------------------
    # TEST 3: Authenticated Technician Action Attribution
    # ---------------------------------------------------------
    print("\n3. Testing Authenticated Technician Action Attribution...")
    status, jobs = api_call("GET", "/api/servicerequests", token=tech_token)
    assert status == 200, f"Failed to get tech jobs: {status} {jobs}"
    
    # Find a non-completed job or create a fresh one
    target_job = next((j for j in jobs if j.get("status") in ["InProgress", "InspectionRequired", "PendingReview"]), None)
    if not target_job:
        sr_payload = {
            "businessName": "Attribution Test Client LLC",
            "contactPerson": "Khalid Al-Qasimi",
            "customerPhone": "+971509988776",
            "serviceAddress": "Musaffah 32, Abu Dhabi",
            "problemDescription": "Thruster alignment verification",
            "priority": 2,
            "assignedStaffMemberId": 1
        }
        status, sr_res = api_call("POST", "/api/servicerequests", sr_payload, token=admin_token)
        assert status in [200, 201], f"Failed to create test service request: {status} {sr_res}"
        target_job = sr_res

    job_id = target_job["id"]
    job_ref = target_job["referenceCode"]

    # Start work if needed
    api_call("POST", f"/api/servicerequests/{job_id}/start-work", {}, token=tech_token)

    diag_payload = {
        "diagnosticFindings": f"Verified thruster bearing play and vibration at {job_ref}.",
        "recommendedScope": "Replaced thrust washer and alignment check.",
        "estimatedLaborHours": 3.5
    }
    status, res_diag = api_call("POST", f"/api/servicerequests/{job_id}/diagnosis", data=diag_payload, token=tech_token)
    assert status == 200, f"Failed to record diagnosis: {status} {res_diag}"

    sql = f"SELECT id, entity_name, entity_id, action, performed_by_user_id FROM audit_logs WHERE entity_name = 'ServiceRequest' AND entity_id = {job_id} AND action LIKE '%Diagnos%' ORDER BY id DESC LIMIT 1;"
    row = run_db_query(sql)
    parts = row.split("\t")
    print(f"  [+] DB record for Tech action: {row}")
    assert parts[4] == "2", f"Expected performed_by_user_id=2 (tech1), got {parts[4]}"
    print(f"  [✓] PASS: Technician action correctly attributed to technician user ID 2 (tech.ahmed).")

    # ---------------------------------------------------------
    # TEST 4: Corporate Data & TRN Integrity
    # ---------------------------------------------------------
    print("\n4. Verifying Corporate Coordinates & TRN...")
    sql = "SELECT id, company_name, trade_license_number, IFNULL(trn_number, 'NULL') FROM companies WHERE id = 1;"
    row = run_db_query(sql)
    parts = row.split("\t")
    c_id, c_name, c_lic, c_trn = parts[0], parts[1], parts[2], parts[3]
    print(f"  [+] Company ID: {c_id}")
    print(f"  [+] Company Name: {c_name}")
    print(f"  [+] License: {c_lic}")
    print(f"  [+] TRN: {c_trn}")

    assert c_name == "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C", f"Invalid company name: {c_name}"
    assert c_lic == "CN-6650361", f"Invalid trade license number: {c_lic}"
    assert c_trn == "NULL", f"Invalid TRN: must be NULL, but got {c_trn}"
    print(f"  [✓] PASS: Corporate entity validated: CN-6650361, TRN is NULL.")

    print("\n======================================================================")
    print("  ALL VERIFICATION CHECKS PASSED SUCCESSFULLY (100%)")
    print("======================================================================")

if __name__ == "__main__":
    main()
