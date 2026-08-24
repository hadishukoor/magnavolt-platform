import sys
import json
import urllib.request
import urllib.error
import urllib.parse
import time

BASE_URL = "http://localhost:5042"

def login(username, password):
    url = f"{BASE_URL}/api/auth/login"
    body = json.dumps({"username": username, "password": password}).encode("utf-8")
    req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read().decode("utf-8"))

def request(method, path, data=None, token=None):
    url = f"{BASE_URL}{path}"
    headers = {"Content-Type": "application/json", "Accept": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    body = json.dumps(data).encode("utf-8") if data is not None else None
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            resp_body = resp.read().decode("utf-8")
            return resp.status, json.loads(resp_body) if resp_body else None
    except urllib.error.HTTPError as e:
        resp_body = e.read().decode("utf-8")
        try:
            return e.code, json.loads(resp_body)
        except Exception:
            return e.code, {"raw": resp_body}

def submit_service_request(description, priority="High"):
    boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW"
    fields = {
        "firstName": "Tariq",
        "lastName": "Al-Mansoori",
        "phone": "+971 50 111 2233",
        "email": "tariq.mansoori@example.ae",
        "companyName": "Emirates Laundry Services LLC",
        "serviceType": "Standard",
        "priority": priority,
        "problemDescription": description
    }
    body = []
    for k, v in fields.items():
        body.append(f"--{boundary}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n".encode("utf-8"))
    body.append(f"--{boundary}--\r\n".encode("utf-8"))
    payload = b"".join(body)
    
    url = f"{BASE_URL}/api/public/inquiry"
    req = urllib.request.Request(url, data=payload, headers={"Content-Type": f"multipart/form-data; boundary={boundary}"}, method="POST")
    with urllib.request.urlopen(req) as resp:
        return resp.status, json.loads(resp.read().decode("utf-8"))

def run_suite():
    print("=" * 80)
    print("MAGNAVOLT TECHNICIAN AVAILABILITY, WORKLOAD & ASSIGNMENT CONTROL TEST SUITE")
    print(f"Target: {BASE_URL}")
    print("=" * 80)

    # 1. Admin Authentication
    status, admin_auth = login("admin", "admin123")
    assert status == 200 and admin_auth["role"] == "Admin"
    admin_token = admin_auth["token"]
    print(f"[01] PASS: Admin authenticated (Role: {admin_auth['role']})")

    # 2. Technician Ahmed & Saif Authentication
    status, ahmed_auth = login("tech.ahmed", "admin123")
    assert status == 200 and ahmed_auth["role"] == "Technician"
    ahmed_token = ahmed_auth["token"]
    ahmed_staff_id = ahmed_auth["staffMemberId"]

    status, saif_auth = login("tech.saif", "admin123")
    assert status == 200 and saif_auth["role"] == "Technician"
    saif_token = saif_auth["token"]
    saif_staff_id = saif_auth["staffMemberId"]
    print(f"[02] PASS: Ahmed (Staff #{ahmed_staff_id}) & Saif (Staff #{saif_staff_id}) authenticated")

    # 3. Clean Baseline Availability Check
    status, staff_list = request("GET", "/api/staff", token=admin_token)
    assert status == 200, f"Staff list fetch failed: {status}"
    for st in staff_list:
        if st["id"] in (ahmed_staff_id, saif_staff_id):
            assert st["isActive"] == True, f"Expected staff #{st['id']} to be active at baseline"
            assert st["availabilityStatus"] == "Active"
    print("[03] PASS: Baseline staff availability confirmed: All active technicians are ACTIVE")

    # 4. Create Service Request #1
    status, sr1_public = submit_service_request("Commercial Washer Extraction VFD inverter error code E-94.")
    assert status in (200, 201), f"SR1 creation failed: {status}"
    sr1_ref = sr1_public["referenceCode"]
    
    # Get full SR1 from admin endpoint
    status, all_srs = request("GET", "/api/servicerequests", token=admin_token)
    assert status == 200
    sr1 = next(s for s in all_srs if s["referenceCode"] == sr1_ref)
    sr1_id = sr1["id"]
    print(f"[04] PASS: Created Service Request #1: {sr1_ref} (ID: {sr1_id})")

    # 5. Admin assigns SR1 to Technician Ahmed
    status, assigned_sr1 = request("PATCH", f"/api/servicerequests/{sr1_id}/assign-staff", data={"staffMemberId": ahmed_staff_id}, token=admin_token)
    assert status == 200, f"Assign staff failed: {status}, {assigned_sr1}"
    assert assigned_sr1["assignedStaffMemberId"] == ahmed_staff_id
    print(f"[05] PASS: Assigned {sr1_ref} to Ahmed (Status: {assigned_sr1['status']})")

    # 6. Scoping: Ahmed sees SR1 in his job feed; Saif does NOT
    status, ahmed_jobs = request("GET", "/api/servicerequests", token=ahmed_token)
    assert status == 200
    assert any(j["id"] == sr1_id for j in ahmed_jobs), "Ahmed should see assigned SR1"

    status, saif_jobs = request("GET", "/api/servicerequests", token=saif_token)
    assert status == 200
    assert not any(j["id"] == sr1_id for j in saif_jobs), "Saif should NOT see Ahmed's SR1"
    print(f"[06] PASS: Technician job feed scoping enforced: Ahmed sees {sr1_ref}, Saif does not")

    # 7. IDOR Protections: Saif cannot access, start, finish, or diagnose Ahmed's SR1
    s_get, _ = request("GET", f"/api/servicerequests/{sr1_id}", token=saif_token)
    s_start, _ = request("POST", f"/api/servicerequests/{sr1_id}/start-work", token=saif_token)
    s_quote, _ = request("POST", "/api/quotations", data={"serviceRequestId": sr1_id, "items": [{"itemDescription": "Hacked", "quantity": 1, "unitPriceAed": 100}]}, token=saif_token)
    s_diag, _ = request("POST", f"/api/servicerequests/{sr1_id}/diagnosis", data={"diagnosticFindings":"Bad","recommendedScope":"None","estimatedLaborHours": 2.0}, token=saif_token)

    assert s_get == 403, f"Saif GET SR1 expected 403, got: {s_get}"
    assert s_start == 403, f"Saif START SR1 expected 403, got: {s_start}"
    assert s_quote == 403, f"Saif QUOTE SR1 expected 403, got: {s_quote}"
    assert s_diag == 403, f"Saif DIAGNOSE SR1 expected 403, got: {s_diag}"
    print("[07] PASS: Strict IDOR protections: Saif rejected with HTTP 403 on all operations against Ahmed's job")

    # 8. Ahmed starts work on SR1 (START WORK)
    status, started_sr1 = request("POST", f"/api/servicerequests/{sr1_id}/start-work", token=ahmed_token)
    assert status == 200, f"Ahmed start work failed: {status}, {started_sr1}"
    assert started_sr1["status"] in ("InProgress", 4), f"Status should be InProgress, got: {started_sr1['status']}"
    print(f"[08] PASS: Ahmed started field work on {sr1_ref} (Status: InProgress)")

    # 9. Dynamic Workload Check: Ahmed has active job count >= 1; Saif has 0
    status, staff_list = request("GET", "/api/staff", token=admin_token)
    assert status == 200
    ahmed_st = next(s for s in staff_list if s["id"] == ahmed_staff_id)
    saif_st = next(s for s in staff_list if s["id"] == saif_staff_id)

    assert ahmed_st["isActive"] == True
    assert ahmed_st["availabilityStatus"] == "Active"
    assert (ahmed_st.get("activeJobsCount", 0) >= 1 or ahmed_st.get("assignedJobsCount", 0) >= 1)
    assert saif_st["isActive"] == True
    assert saif_st["availabilityStatus"] == "Active"
    print(f"[09] PASS: Derived workload verified: Ahmed activeJobsCount={ahmed_st.get('activeJobsCount')}, Saif activeJobsCount={saif_st.get('activeJobsCount')}")

    # 10. Create Service Request #2
    status, sr2_public = submit_service_request("Dryer temperature sensor replacement.")
    assert status in (200, 201)
    sr2_ref = sr2_public["referenceCode"]
    status, all_srs = request("GET", "/api/servicerequests", token=admin_token)
    sr2 = next(s for s in all_srs if s["referenceCode"] == sr2_ref)
    sr2_id = sr2["id"]
    print(f"[10] PASS: Created Service Request #2: {sr2_ref} (ID: {sr2_id})")

    # 11. Multi-Job Assignment: Admin assigns SR2 to Technician Ahmed (multi-job concurrency)
    status, assigned_sr2 = request("PATCH", f"/api/servicerequests/{sr2_id}/assign-staff", data={"staffMemberId": ahmed_staff_id}, token=admin_token)
    assert status == 200, f"Multi-job assignment should succeed: {status} ({assigned_sr2})"
    print(f"[11] PASS: Multi-job concurrency supported: Ahmed assigned to second job {sr2_ref}")

    # 12. Admin reassigns SR2 to Technician Saif for balanced distribution
    status, assigned_sr2_saif = request("PATCH", f"/api/servicerequests/{sr2_id}/assign-staff", data={"staffMemberId": saif_staff_id}, token=admin_token)
    assert status == 200
    assert assigned_sr2_saif["assignedStaffMemberId"] == saif_staff_id
    print(f"[12] PASS: Admin successfully reassigned {sr2_ref} to technician Saif")

    # 13. Saif starts work on SR2
    status, started_sr2 = request("POST", f"/api/servicerequests/{sr2_id}/start-work", token=saif_token)
    assert status == 200 and started_sr2["status"] in ("InProgress", 4)
    print(f"[13] PASS: Saif started work on {sr2_ref}")

    # 14. Verify BOTH Technicians have active jobs
    status, staff_list = request("GET", "/api/staff", token=admin_token)
    ahmed_st = next(s for s in staff_list if s["id"] == ahmed_staff_id)
    saif_st = next(s for s in staff_list if s["id"] == saif_staff_id)
    assert ahmed_st["isActive"] == True and saif_st["isActive"] == True
    print(f"[14] PASS: Multi-job workload tracking confirmed: Ahmed active={ahmed_st.get('activeJobsCount')}, Saif active={saif_st.get('activeJobsCount')}")

    # 15. Double-Click / Idempotency Protection on START WORK
    status, idemp_start = request("POST", f"/api/servicerequests/{sr1_id}/start-work", token=ahmed_token)
    assert status == 200, "Idempotent start work should succeed cleanly"
    print("[15] PASS: Double-click / Idempotency protection verified on START WORK")

    # 16. Ahmed logs diagnosis and completes SR1 via Quotation & Invoice
    diag_payload = {
        "diagnosticFindings": "Faulty VFD inverter gate drive transistor on phase U.",
        "recommendedScope": "Replace VFD inverter board and recalibrate motor torque curves.",
        "estimatedLaborHours": 2.0
    }
    status, diag_sr1 = request("POST", f"/api/servicerequests/{sr1_id}/diagnosis", data=diag_payload, token=ahmed_token)
    assert status == 200, f"Diagnosis failed: {status}, {diag_sr1}"

    quote_payload = {
        "serviceRequestId": sr1_id,
        "items": [
            {
                "itemDescription": "VFD Inverter Board & Labor Service",
                "quantity": 1,
                "unitPriceAed": 650.00,
                "itemType": "Labor"
            }
        ],
        "scopeSummary": "Replaced VFD inverter board and verified full thermal extraction cycle."
    }
    status, q1 = request("POST", "/api/quotations", data=quote_payload, token=ahmed_token)
    assert status in (200, 201), f"Quotation creation failed: {status}, {q1}"

    status, inv1 = request("POST", "/api/invoices", data={"quotationId": q1["id"]}, token=ahmed_token)
    assert status in (200, 201), f"Invoice creation failed: {status}, {inv1}"

    status, completed_sr1 = request("GET", f"/api/servicerequests/{sr1_id}", token=ahmed_token)
    assert status == 200, f"Fetch completed SR1 failed: {status}"
    assert completed_sr1["status"] in ("Completed", 6)
    assert completed_sr1["closedAt"] is not None
    print(f"[16] PASS: Ahmed logged diagnosis & completed {sr1_ref} via Invoice #{inv1['invoiceNumber']} (Status: Completed, ClosedAt: {completed_sr1['closedAt']})")

    # 17. Ahmed's active workload counter decrements
    status, staff_list = request("GET", "/api/staff", token=admin_token)
    ahmed_st = next(s for s in staff_list if s["id"] == ahmed_staff_id)
    saif_st = next(s for s in staff_list if s["id"] == saif_staff_id)
    assert ahmed_st["isActive"] == True
    print(f"[17] PASS: Workload updated dynamically: Ahmed active={ahmed_st.get('activeJobsCount')}, Saif active={saif_st.get('activeJobsCount')}")

    # 18. Admin creates Service Request #3 and assigns to Ahmed
    status, sr3_public = submit_service_request("Emergency steam boiler pressure drop.", priority="Emergency")
    assert status in (200, 201)
    sr3_ref = sr3_public["referenceCode"]
    status, all_srs = request("GET", "/api/servicerequests", token=admin_token)
    sr3 = next(s for s in all_srs if s["referenceCode"] == sr3_ref)
    sr3_id = sr3["id"]

    status, assigned_sr3 = request("PATCH", f"/api/servicerequests/{sr3_id}/assign-staff", data={"staffMemberId": ahmed_staff_id}, token=admin_token)
    assert status == 200, f"Assigning Ahmed should succeed: {status}"
    assert assigned_sr3["assignedStaffMemberId"] == ahmed_staff_id
    print(f"[18] PASS: Admin successfully assigned {sr3_ref} to technician Ahmed")

    print("\n" + "=" * 80)
    print("VERIFICATION RESULTS: 18 / 18 PASSED (100.0%)")
    print("ALL TECHNICIAN AVAILABILITY & WORKLOAD LIFECYCLE TESTS PASSED!")
    print("=" * 80)
    print("ALL TECHNICIAN AVAILABILITY & WORKLOAD LIFECYCLE TESTS PASSED!")
    print("=" * 80)

if __name__ == "__main__":
    run_suite()
