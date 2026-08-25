import sys
import json
import urllib.request
import urllib.error
import urllib.parse
import time
import uuid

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

def run_suite():
    print("=" * 80)
    print("MAGNAVOLT STAFF DIRECTORY & TECHNICIAN ACCOUNT LIFECYCLE AUDIT SUITE")
    print(f"Target: {BASE_URL}")
    print("=" * 80)

    # 1. Admin Authentication
    status, admin_auth = login("admin", "admin123")
    assert status == 200 and admin_auth["role"] == "Admin"
    admin_token = admin_auth["token"]
    print(f"[01] PASS: Admin authenticated (Role: {admin_auth['role']})")

    # 2. Register New Staff Engineer with Technician Login Account
    uid = uuid.uuid4().hex[:4]
    tech_username = f"tech.tariq_{uid}"
    tech_email = f"tariq_{uid}@magnavoltuae.com"
    new_tech_payload = {
        "staffName": "Eng. Tariq Al-Mansoori",
        "phoneNumber": "+971 50 999 1122",
        "expertise": "Steam Boilers, Girbau Extraction",
        "remarks": "Senior Field Specialist for Northern Emirates",
        "isActive": True,
        "createTechnicianAccount": True,
        "username": tech_username,
        "email": tech_email,
        "password": "tariqPassword123"
    }
    status, created_staff = request("POST", "/api/staff", data=new_tech_payload, token=admin_token)
    assert status in (200, 201), f"Staff creation failed: {status}, {created_staff}"
    tariq_staff_id = created_staff["id"]
    tariq_user_id = created_staff["userId"]
    assert created_staff["username"] == tech_username
    assert created_staff["userRole"] == "Technician"
    assert created_staff["hasAccount"] == True
    print(f"[02] PASS: Registered Staff Member #{tariq_staff_id} with linked User #{tariq_user_id} (Role: Technician)")

    # 3. Duplicate Username Validation
    status, dup_err = request("POST", "/api/staff", data=new_tech_payload, token=admin_token)
    assert status == 400, f"Duplicate username should be rejected with 400, got: {status}"
    print(f"[03] PASS: Duplicate username '{tech_username}' rejected (HTTP 400: {dup_err.get('message', '')})")

    # 4. Short Password Validation (< 6 chars)
    invalid_pw_payload = dict(new_tech_payload)
    invalid_pw_payload["username"] = f"tech.short_{uid}"
    invalid_pw_payload["password"] = "123"
    status, pw_err = request("POST", "/api/staff", data=invalid_pw_payload, token=admin_token)
    assert status == 400, f"Short password should be rejected with 400, got: {status}"
    print("[04] PASS: Short password (<6 chars) rejected (HTTP 400)")

    # 5. New Technician Login Verification
    status, tariq_auth = login(tech_username, "tariqPassword123")
    assert status == 200, f"Tariq login failed: {status}, {tariq_auth}"
    tariq_token = tariq_auth["token"]
    assert tariq_auth["role"] == "Technician"
    assert tariq_auth["staffMemberId"] == tariq_staff_id
    print(f"[05] PASS: Technician '{tech_username}' successfully logged in (Role: {tariq_auth['role']}, Staff ID: {tariq_auth['staffMemberId']})")

    # 6. Verify Identity Claims on /api/auth/me
    status, me = request("GET", "/api/auth/me", token=tariq_token)
    assert status == 200 and me["role"] == "Technician" and me["username"] == tech_username
    print(f"[06] PASS: /api/auth/me confirmed role: {me['role']}, user: {me['username']}")

    # 7. Security & RBAC: Technician attempting Admin endpoints
    s_staff, _ = request("GET", "/api/staff", token=tariq_token)
    s_dash, _ = request("GET", "/api/dashboard/summary", token=tariq_token)
    s_comp, _ = request("PUT", "/api/company/settings", data={"companyName":"Hacked"}, token=tariq_token)
    assert s_staff == 403 and s_dash == 403 and s_comp == 403, f"Technician not blocked: staff={s_staff}, dash={s_dash}, comp={s_comp}"
    print("[07] PASS: RBAC strictly enforced: Technician rejected from Admin APIs with HTTP 403 Forbidden")

    # 8. Admin edits technician profile (Leave password blank)
    edit_payload = {
        "staffName": "Eng. Tariq Al-Mansoori (Lead)",
        "phoneNumber": "+971 50 999 8877",
        "expertise": "Steam Boilers, Girbau, Electrolux Lead Specialist",
        "remarks": "Promoted to Lead Specialist",
        "isActive": True,
        "isUserActive": True
    }
    status, updated_staff = request("PUT", f"/api/staff/{tariq_staff_id}", data=edit_payload, token=admin_token)
    assert status == 200, f"Edit staff failed: {status}, {updated_staff}"
    assert updated_staff["staffName"] == "Eng. Tariq Al-Mansoori (Lead)"
    assert updated_staff["expertise"] == "Steam Boilers, Girbau, Electrolux Lead Specialist"
    print("[08] PASS: Admin updated technician profile successfully (Profile name & expertise updated)")

    # 9. Password blank on edit -> original password continues to work
    status, tariq_auth_after_edit = login(tech_username, "tariqPassword123")
    assert status == 200, f"Original password should remain valid when left blank, got: {status}"
    print("[09] PASS: Blank password update preserved existing credentials")

    # 10. Admin resets password to new password
    reset_pw_payload = dict(edit_payload)
    reset_pw_payload["password"] = "tariqNewSecurePass2026"
    status, updated_with_pw = request("PUT", f"/api/staff/{tariq_staff_id}", data=reset_pw_payload, token=admin_token)
    assert status == 200, f"Password reset failed: {status}"

    # Verify old password fails
    status, old_pw_res = login(tech_username, "tariqPassword123")
    assert status == 401, f"Old password should fail with 401, got: {status}"
    # Verify new password succeeds
    status, new_pw_res = login(tech_username, "tariqNewSecurePass2026")
    assert status == 200, f"New password login failed: {status}"
    tariq_token = new_pw_res["token"]
    print("[10] PASS: Password reset verified: Old password rejected (401), New password accepted (200)")

    # 11. Admin disables technician account (isUserActive: false)
    disable_payload = dict(edit_payload)
    disable_payload["isUserActive"] = False
    status, disabled_res = request("PUT", f"/api/staff/{tariq_staff_id}", data=disable_payload, token=admin_token)
    assert status == 200
    # Authentication attempt must fail
    status, disabled_login = login(tech_username, "tariqNewSecurePass2026")
    assert status == 401, f"Disabled technician should be rejected at login, got: {status}"
    print("[11] PASS: Disabled technician account rejected at login (HTTP 401)")

    # 12. Admin re-enables technician account (isUserActive: true)
    enable_payload = dict(edit_payload)
    enable_payload["isUserActive"] = True
    status, enabled_res = request("PUT", f"/api/staff/{tariq_staff_id}", data=enable_payload, token=admin_token)
    assert status == 200
    status, enabled_login = login(tech_username, "tariqNewSecurePass2026")
    assert status == 200
    print("[12] PASS: Re-enabled technician account successfully authenticates (HTTP 200)")

    # 13. Soft Deactivation via DELETE /api/staff/{id}
    status, _ = request("DELETE", f"/api/staff/{tariq_staff_id}", token=admin_token)
    assert status == 204 or status == 200
    status, staff_detail = request("GET", f"/api/staff/{tariq_staff_id}", token=admin_token)
    assert status == 200 and staff_detail["isActive"] == False
    status, deact_login = login(tech_username, "tariqNewSecurePass2026")
    assert status == 401, f"Deactivated staff member's login must be rejected, got: {status}"
    print("[13] PASS: Soft deactivation preserves staff record & disables login account (HTTP 401 on login)")

    # 14. Scoping & IDOR between Ahmed (Staff 1) and Saif (Staff 2)
    status, ahmed_auth = login("tech.ahmed", "admin123")
    ahmed_token = ahmed_auth["token"]
    status, saif_auth = login("tech.saif", "admin123")
    saif_token = saif_auth["token"]

    # Ahmed creates Quick Fix
    qf_payload = {
        "scopeOfWork": "Replaced thermal sensor on commercial dryer.",
        "customerFirstName": "Hassan",
        "customerLastName": "Al-Zarooni",
        "customerPhone": "+971 50 333 4455",
        "customerEmail": "hassan@example.ae",
        "companyName": "Marina Dry Cleaners",
        "laborCharge": 300.00,
        "isVatApplied": True,
        "vatRate": 5.00,
        "immediatePayment": {
            "amount": 315.00,
            "paymentMethod": "Cash",
            "paymentReference": "RCPT-STAFF-AUDIT-001"
        }
    }
    status, qf_res = request("POST", "/api/quickfix", data=qf_payload, token=ahmed_token)
    assert status in (200, 201)
    sr_id = qf_res.get("serviceRequest", {}).get("id")

    # Saif cannot access Ahmed's SR
    status, _ = request("GET", f"/api/servicerequests/{sr_id}", token=saif_token)
    assert status in (403, 404), f"Saif should not access Ahmed SR, got: {status}"
    print(f"[14] PASS: Scoping & IDOR verified: Saif cannot access Ahmed's Service Request #{sr_id} (HTTP {status})")

    print("\n" + "=" * 80)
    print("VERIFICATION RESULTS: 14 / 14 PASSED (100.0%)")
    print("ALL STAFF DIRECTORY & TECHNICIAN ACCOUNT AUDIT TESTS PASSED!")
    print("=" * 80)

if __name__ == "__main__":
    run_suite()
