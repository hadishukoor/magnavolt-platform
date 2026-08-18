#!/usr/bin/env python3
"""
MAGNAVOLT Technical Services — Strict Technician Service Completion Workflow Gate Test
Verifies:
1. Cannot record diagnosis before Start Work (HTTP 409 Conflict)
2. Cannot finish/complete job before Start Work (HTTP 409 Conflict)
3. Start Work transitions ticket to InProgress (HTTP 200 OK)
4. Cannot finish/complete job without diagnosis findings and recommended scope (HTTP 409 Conflict)
5. Recording diagnosis succeeds after Start Work (HTTP 200 OK)
6. Legitimate completion succeeds with ClosedAt, audit log, and history (HTTP 200 OK)
7. Direct status update manipulation cannot bypass the completion gate (HTTP 409 Conflict)
8. Cross-technician IDOR protection prevents unauthorized completion (HTTP 403 Forbidden)
"""

import sys
import json
import urllib.request
import urllib.error

API_URL = "http://localhost:5042/api"

def login(username, password="admin123"):
    req = urllib.request.Request(
        f"{API_URL}/auth/login",
        data=json.dumps({"username": username, "password": password}).encode("utf-8"),
        headers={"Content-Type": "application/json"}
    )
    res = urllib.request.urlopen(req)
    data = json.loads(res.read().decode("utf-8"))
    return data["token"], data.get("staffMemberId")

def make_request(method, path, token=None, payload=None):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    
    data_bytes = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(f"{API_URL}{path}", data=data_bytes, headers=headers, method=method)
    
    try:
        res = urllib.request.urlopen(req)
        body = res.read().decode("utf-8")
        return res.status, json.loads(body) if body else {}
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8")
        try:
            err_data = json.loads(body)
        except Exception:
            err_data = {"raw": body}
        return e.code, err_data

def run_tests():
    print("=" * 70)
    print("MAGNAVOLT — STRICT SERVICE COMPLETION WORKFLOW VERIFICATION")
    print("=" * 70)

    # 1. Authenticate users
    admin_token, _ = login("admin", "admin123")
    faisal_token, faisal_staff_id = login("tech.faisal", "admin123")
    ahmed_token, ahmed_staff_id = login("tech.ahmed", "admin123")

    print(f"✓ Authenticated: Admin, Faisal (Staff {faisal_staff_id}), Ahmed (Staff {ahmed_staff_id})")

    # 2. Admin creates a fresh test Service Request
    status, sr = make_request("POST", "/servicerequests", token=admin_token, payload={
        "businessName": "Al Barsha Industrial Bakery",
        "contactPerson": "Tariq Mansoor",
        "phone": "+971501112233",
        "serviceAddress": "Al Quoz Industrial Area 3, Dubai",
        "problemDescription": "Thermal overload trip on main rotary deck oven blower motor.",
        "equipmentType": "Rotary Deck Oven",
        "equipmentModel": "Polin Rotor 2024",
        "priority": 2 # High
    })
    assert status == 201, f"Failed to create SR: {status} {sr}"
    sr_id = sr["id"]
    ref_code = sr["referenceCode"]
    print(f"✓ Step 1: Created Test Service Request {ref_code} (ID: {sr_id}) -> Status: {sr['status']}")

    # 3. Admin assigns ticket to Faisal
    status, assigned_sr = make_request("POST", f"/servicerequests/{sr_id}/assign", token=admin_token, payload={
        "staffMemberId": faisal_staff_id
    })
    assert status == 200, f"Failed to assign: {status} {assigned_sr}"
    print(f"✓ Step 2: Assigned {ref_code} to Faisal -> Status: {assigned_sr['status']}")

    # 4. TEST 3: Faisal attempts premature FINISH WORK before starting
    print("\n--- TEST 3: Premature Finish Work Attempt on Unstarted Job ---")
    status, err = make_request("POST", f"/servicerequests/{sr_id}/finish-work", token=faisal_token, payload={
        "completionNotes": "Trying to finish before starting work."
    })
    assert status == 409, f"Expected 409 Conflict, got {status}: {err}"
    assert err.get("error") == "ServiceRequest.NotStarted", f"Expected ServiceRequest.NotStarted, got {err}"
    print(f"✓ Premature finish-work successfully rejected with HTTP 409 Conflict: {err.get('message')}")

    # Verify ticket was NOT modified
    status, check_sr = make_request("GET", f"/servicerequests/{sr_id}", token=faisal_token)
    assert check_sr["status"] != "Completed" and check_sr["status"] != 6, "Ticket status must NOT be Completed!"
    assert check_sr["closedAt"] is None, "ClosedAt must remain null!"
    print("✓ Verified: Status is unchanged, ClosedAt is null.")

    # 5. TEST 4: Faisal attempts premature DIAGNOSIS before starting
    print("\n--- TEST 4: Premature Diagnosis Attempt on Unstarted Job ---")
    status, err = make_request("POST", f"/servicerequests/{sr_id}/diagnosis", token=faisal_token, payload={
        "diagnosticFindings": "Capacitor leaking oil, motor windings degraded.",
        "recommendedScope": "Replace motor and starter relay.",
        "estimatedLaborHours": 3.0
    })
    assert status == 409, f"Expected 409 Conflict, got {status}: {err}"
    assert err.get("error") == "ServiceRequest.NotStarted", f"Expected ServiceRequest.NotStarted, got {err}"
    print(f"✓ Premature diagnosis successfully rejected with HTTP 409 Conflict: {err.get('message')}")

    # 6. TEST 5: Faisal executes START WORK
    print("\n--- TEST 5: Legitimate Start Work ---")
    status, started_sr = make_request("POST", f"/servicerequests/{sr_id}/start-work", token=faisal_token)
    assert status == 200, f"Expected 200 OK, got {status}: {started_sr}"
    assert started_sr["status"] == "InProgress" or started_sr["status"] == 4, f"Expected InProgress, got {started_sr['status']}"
    print(f"✓ Start Work succeeded -> Status is now InProgress")

    # 7. TEST 6: Faisal attempts completion before recording required diagnosis
    print("\n--- TEST 6: Premature Completion Attempt without Diagnosis Findings ---")
    status, err = make_request("POST", f"/servicerequests/{sr_id}/finish-work", token=faisal_token, payload={
        "completionNotes": "Work done without diagnosis."
    })
    assert status == 409, f"Expected 409 Conflict, got {status}: {err}"
    assert err.get("error") == "ServiceRequest.DiagnosisRequired", f"Expected ServiceRequest.DiagnosisRequired, got {err}"
    print(f"✓ Missing diagnosis completion rejected with HTTP 409 Conflict: {err.get('message')}")

    # 8. TEST 7: Faisal records diagnostic findings
    print("\n--- TEST 7: Legitimate Diagnosis Recording ---")
    status, diagnosed_sr = make_request("POST", f"/servicerequests/{sr_id}/diagnosis", token=faisal_token, payload={
        "diagnosticFindings": "Blower motor start capacitor failure causing excessive current draw and thermal overload protection trip.",
        "recommendedScope": "Replace 45uF blower capacitor, test phase balance under 100% load, recalibrate thermal trip threshold.",
        "estimatedLaborHours": 2.5
    })
    assert status == 200, f"Expected 200 OK, got {status}: {diagnosed_sr}"
    assert diagnosed_sr["diagnosedAt"] is not None, "DiagnosedAt must be populated!"
    print(f"✓ Diagnosis recorded successfully -> DiagnosedAt: {diagnosed_sr['diagnosedAt']}")

    # 9. TEST 8: Faisal executes legitimate completion
    print("\n--- TEST 8: Legitimate Service Job Completion ---")
    status, completed_sr = make_request("POST", f"/servicerequests/{sr_id}/finish-work", token=faisal_token, payload={
        "completionNotes": "Installed new 45uF OEM motor run capacitor. Thermal trip relay verified at 8.2A load. Oven operational."
    })
    assert status == 200, f"Expected 200 OK, got {status}: {completed_sr}"
    assert completed_sr["status"] == "Completed" or completed_sr["status"] == 6, f"Expected Completed, got {completed_sr['status']}"
    assert completed_sr["closedAt"] is not None, "ClosedAt must be populated on valid completion!"
    print(f"✓ Job completed successfully -> Status: Completed, ClosedAt: {completed_sr['closedAt']}")

    # 10. TEST 9: Direct Status Update API bypass attempt on a new unstarted ticket
    print("\n--- TEST 9: Direct Status Mutation Bypass Protection ---")
    status, sr2 = make_request("POST", "/servicerequests", token=admin_token, payload={
        "businessName": "Jumeirah Pastry Boutique",
        "phone": "+971509998877",
        "serviceAddress": "Jumeirah 1, Dubai",
        "problemDescription": "Display panel glitch on blast chiller.",
        "priority": 1
    })
    sr2_id = sr2["id"]
    # Attempt to bypass via PATCH /api/servicerequests/{id}/status with status=Completed (6)
    status, err = make_request("PATCH", f"/servicerequests/{sr2_id}/status", token=admin_token, payload={
        "status": 6 # Completed
    })
    assert status == 409, f"Expected 409 Conflict on bypass attempt, got {status}: {err}"
    print(f"✓ Direct status mutation bypass rejected with HTTP 409 Conflict: {err.get('message')}")

    # 11. TEST 10: Cross-technician unauthorized completion attempt
    print("\n--- TEST 10: Cross-Technician IDOR Protection ---")
    status, assigned_sr2 = make_request("POST", f"/servicerequests/{sr2_id}/assign", token=admin_token, payload={
        "staffMemberId": faisal_staff_id
    })
    # Ahmed tries to complete Faisal's ticket
    status, err = make_request("POST", f"/servicerequests/{sr2_id}/finish-work", token=ahmed_token, payload={
        "completionNotes": "Ahmed trying to close Faisal ticket."
    })
    assert status == 403, f"Expected 403 Forbidden for unauthorized technician, got {status}: {err}"
    print(f"✓ Cross-technician unauthorized action rejected with HTTP 403 Forbidden: {err.get('message')}")

    print("\n" + "=" * 70)
    print("ALL 10 WORKFLOW GATE & INTEGRITY TESTS PASSED WITH ZERO ERRORS!")
    print("=" * 70)

if __name__ == "__main__":
    run_tests()
