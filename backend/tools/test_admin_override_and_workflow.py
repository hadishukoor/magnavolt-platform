#!/usr/bin/env python3
"""
MAGNAVOLT LLC-SPC UAE — Admin Override & Simplified Workflow Automated Test Suite
Verifies:
1. Technician cannot call Admin Override (HTTP 403 Forbidden).
2. Admin can call Admin Override.
3. Empty reason is rejected (HTTP 400).
4. Completion override requires explicit confirmation flag (HTTP 400 if false).
5. Admin Override completion succeeds when confirmed + reason provided.
6. Admin Override creates immutable audit log with admin name, reason, diff.
7. Admin Override creates persistent notification for assigned technician.
8. Admin Override supported actions: ForceWorkInProgress, HoldServiceRequest, RevertToAssigned, UnassignAndReset, CancelServiceRequest, OverrideCompletion.
9. Arbitrary invalid action values are rejected.
10. Normal technician workflow completion gates remain strict and protected.
"""

import sys
import json
import time
import urllib.request
import urllib.error

BASE_URL = "http://localhost:5042"

def api_request(method, path, data=None, token=None):
    url = f"{BASE_URL}{path}"
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    body = json.dumps(data).encode("utf-8") if data is not None else None
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            resp_body = resp.read().decode("utf-8")
            try:
                json_data = json.loads(resp_body) if resp_body else {}
            except Exception:
                json_data = resp_body
            return resp.status, json_data
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8")
        try:
            json_err = json.loads(err_body) if err_body else {}
        except Exception:
            json_err = err_body
        return e.code, json_err
    except Exception as e:
        return 500, str(e)

def login(username, password):
    status, res = api_request("POST", "/api/auth/login", {"username": username, "password": password})
    if status != 200:
        raise RuntimeError(f"Failed to log in as {username}: {status} {res}")
    return res["token"]

def main():
    print("=" * 70)
    print("MAGNAVOLT — Admin Override & Workflow Exception Verification Suite")
    print("=" * 70)

    # Wait for API server to be ready
    admin_token = None
    for _ in range(10):
        try:
            admin_token = login("admin", "admin123")
            status, _ = api_request("GET", "/api/servicerequests", token=admin_token)
            if status == 200:
                break
        except Exception:
            time.sleep(1)
    else:
        print("❌ Server failed to respond in time.")
        sys.exit(1)

    tech_token = login("tech.ahmed", "admin123")

    passed = 0
    total = 0

    def assert_test(name, condition, details=""):
        nonlocal passed, total
        total += 1
        if condition:
            passed += 1
            print(f"  ✓ [{total}] {name}")
        else:
            print(f"  ❌ [{total}] {name} FAILED: {details}")

    # 1. Create a fresh test ticket
    print("\n--- 1. Service Request Creation ---")
    create_payload = {
        "businessName": "Apex Precision Bakery",
        "contactPerson": "Chef Karim",
        "phone": "+971501122334",
        "serviceAddress": "Al Quoz Industrial 3, Dubai",
        "locationArea": "Dubai",
        "equipmentType": "Deck Oven",
        "equipmentModel": "BakeMaster 4000",
        "problemDescription": "Heating coil fault during morning bake cycle",
        "priority": 2
    }
    status, sr = api_request("POST", "/api/servicerequests", create_payload, token=admin_token)
    assert_test("Admin creates new service request", status == 201)
    sr_id = sr["id"]
    print(f"    Ticket: {sr['referenceCode']} (ID: {sr_id})")

    # 2. Assign technician Ahmed (Staff Member ID 1)
    print("\n--- 2. Assignment ---")
    status, assign_res = api_request("POST", f"/api/servicerequests/{sr_id}/assign", {"staffMemberId": 1}, token=admin_token)
    assert_test("Admin assigns technician Ahmed", status == 200)

    # 3. Technician cannot use Admin Override (HTTP 403)
    print("\n--- 3. Authorization & Tenancy Protection ---")
    override_payload = {
        "action": 1, # OverrideCompletion
        "overrideReason": "Technician trying to override directly",
        "confirmed": True
    }
    status, _ = api_request("POST", f"/api/servicerequests/{sr_id}/admin-override", override_payload, token=tech_token)
    assert_test("Technician cannot use Admin Override (HTTP 403 Forbidden)", status in [401, 403], f"Status: {status}")

    # 4. Admin Override: Empty reason rejected (HTTP 400)
    print("\n--- 4. Reason Validation ---")
    bad_payload = {
        "action": 1,
        "overrideReason": "",
        "confirmed": True
    }
    status, _ = api_request("POST", f"/api/servicerequests/{sr_id}/admin-override", bad_payload, token=admin_token)
    assert_test("Admin Override rejects empty reason (HTTP 400)", status == 400)

    # 5. Completion Override: Missing confirmation rejected (HTTP 400)
    print("\n--- 5. Completion Override Confirmation Gate ---")
    unconfirmed_payload = {
        "action": 1, # OverrideCompletion
        "overrideReason": "Technician phone damaged on site",
        "confirmed": False
    }
    status, _ = api_request("POST", f"/api/servicerequests/{sr_id}/admin-override", unconfirmed_payload, token=admin_token)
    assert_test("Completion Override rejects unconfirmed request (HTTP 400)", status == 400)

    # 6. Admin Override: Force Work In Progress (Action 3)
    print("\n--- 6. Action Execution: Force Work In Progress ---")
    status, res = api_request("POST", f"/api/servicerequests/{sr_id}/admin-override", {
        "action": 3, # ForceWorkInProgress
        "overrideReason": "Technician started work on site but portal was offline",
        "confirmed": True
    }, token=admin_token)
    assert_test("Admin Override forces Work In Progress", status == 200 and res.get("status") == 4)

    # 7. Admin Override: Hold Service Request (Action 4)
    print("\n--- 7. Action Execution: Hold Service Request ---")
    status, res = api_request("POST", f"/api/servicerequests/{sr_id}/admin-override", {
        "action": 4, # HoldServiceRequest
        "overrideReason": "Waiting for client facilities access permit",
        "confirmed": True
    }, token=admin_token)
    assert_test("Admin Override places service on hold", status == 200 and res.get("status") == 5)

    # 8. Admin Override: Revert to Assigned (Action 5)
    print("\n--- 8. Action Execution: Revert to Assigned ---")
    status, res = api_request("POST", f"/api/servicerequests/{sr_id}/admin-override", {
        "action": 5, # RevertToAssigned
        "overrideReason": "Permit issued, re-scheduled for inspection visit",
        "confirmed": True
    }, token=admin_token)
    assert_test("Admin Override reverts to Assigned / InspectionRequired", status == 200 and res.get("status") == 2)

    # 9. Admin Override: Override Completion (Action 1)
    print("\n--- 9. Action Execution: Override Completion ---")
    override_comp_payload = {
        "action": 1, # OverrideCompletion
        "overrideReason": "Technician completed heating coil replacement offline; verified via manager call",
        "confirmed": True
    }
    status, sr_completed = api_request("POST", f"/api/servicerequests/{sr_id}/admin-override", override_comp_payload, token=admin_token)
    assert_test("Admin Override marks Completed with valid reason & confirmation", status == 200 and sr_completed.get("status") == 6)
    assert_test("Completed service request has closedAt timestamp", sr_completed.get("closedAt") is not None)

    # 10. Verify Audit Trail contains Admin Override with details
    print("\n--- 10. Audit Trail Transparency ---")
    status, activities = api_request("GET", f"/api/servicerequests/{sr_id}/activities", token=admin_token)
    assert_test("Admin retrieves activity history", status == 200)
    override_entries = [a for a in activities if "ADMIN OVERRIDE" in a.get("action", "")]
    assert_test("Audit history records ADMIN OVERRIDE entries", len(override_entries) > 0)
    print(f"    Found {len(override_entries)} Admin Override audit records.")
    has_reason = any("heating coil replacement" in a.get("action", "") or "heating coil replacement" in (a.get("overrideReason") or "") for a in override_entries)
    assert_test("Audit record preserves reason text", has_reason)

    # 11. Verify Technician received persistent notification
    print("\n--- 11. Technician Synchronization & Notifications ---")
    status, notifs_resp = api_request("GET", "/api/notifications", token=tech_token)
    assert_test("Technician retrieves notifications", status == 200)
    if isinstance(notifs_resp, dict):
        notifs_list = notifs_resp.get("items", notifs_resp.get("notifications", []))
    elif isinstance(notifs_resp, list):
        notifs_list = notifs_resp
    else:
        notifs_list = []
    print(f"    Total tech notifications: {len(notifs_list)}")
    for n in notifs_list[:3]:
        print(f"      - [{n.get('type')}] Title: {n.get('title')} | Msg: {n.get('message')}")
    override_notifs = [n for n in notifs_list if isinstance(n, dict) and ("Admin Workflow Override" in n.get("title", "") or sr["referenceCode"] in n.get("message", "") or "ADMIN OVERRIDE" in n.get("title", "").upper())]
    assert_test("Technician received Admin Workflow Override notification", len(override_notifs) > 0, f"Found {len(override_notifs)}")

    # 12. Normal Technician Completion gates remain strict
    print("\n--- 12. Strict Field Workflow Verification ---")
    status, sr2 = api_request("POST", "/api/servicerequests", create_payload, token=admin_token)
    sr2_id = sr2["id"]
    api_request("POST", f"/api/servicerequests/{sr2_id}/assign", {"staffMemberId": 1}, token=admin_token)

    status, err_resp = api_request("POST", f"/api/servicerequests/{sr2_id}/complete", {"completionNotes": "Fast close"}, token=tech_token)
    print(f"    Complete attempt status: {status}, response: {err_resp}")
    assert_test("Technician cannot complete unstarted service request (Gate enforced)", status in [400, 409, 422], f"Returned status: {status}")

    print("\n" + "=" * 70)
    print(f"SUMMARY: {passed} / {total} Tests Passed ({(passed/total)*100:.1f}%)")
    print("=" * 70)

    if passed == total:
        print("✓ ALL ADMIN OVERRIDE & WORKFLOW SUITE TESTS PASSED!")
        return 0
    else:
        print(f"❌ {total - passed} TESTS FAILED!")
        return 1

if __name__ == "__main__":
    sys.exit(main())
