#!/usr/bin/env python3
"""
MAGNAVOLT Persistent Login & Refresh Token Test Suite
Verifies:
1. Login issues short-lived JWT + long-lived database-backed refresh token.
2. Token refresh rotates refresh token and issues fresh JWT access token.
3. Protected endpoint access with refreshed JWT.
4. Token reuse / revoked token rejection (HTTP 401).
5. Explicit logout revokes refresh token session.
6. Account deactivation cascade (deactivated user blocked from refresh).
7. Independent multi-tab / multi-user session isolation (Admin, Faisal, Ahmed).
"""

import urllib.request
import urllib.error
import json
import sys
import time

BASE_URL = "http://localhost:5042"

def make_request(method, endpoint, payload=None, token=None):
    url = f"{BASE_URL}{endpoint}" if endpoint.startswith("/api") else f"{BASE_URL}/api{endpoint}"
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"

    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            body = resp.read().decode("utf-8")
            return resp.status, json.loads(body) if body else {}
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8")
        try:
            parsed = json.loads(body)
        except Exception:
            parsed = {"error": body}
        return e.code, parsed

def run_tests():
    print("=" * 80)
    print("MAGNAVOLT PERSISTENT AUTHENTICATION & REFRESH TOKEN VERIFICATION SUITE")
    print("=" * 80)

    # 1. Login as Admin
    print("\n--- TEST 1: Login and Token Issuance ---")
    status, login_res = make_request("POST", "/auth/login", {
        "username": "admin",
        "password": "admin123",
        "sessionId": "session-admin-test01"
    })
    assert status == 200, f"Login failed: {status}, {login_res}"
    assert "token" in login_res, "Access token missing"
    assert "refreshToken" in login_res and login_res["refreshToken"].startswith("mrt_"), "Refresh token missing or malformed"
    assert "sessionId" in login_res and login_res["sessionId"] == "session-admin-test01", "Session ID mismatch"
    assert "expiresAt" in login_res, "ExpiresAt missing"
    assert "refreshTokenExpiresAt" in login_res, "RefreshTokenExpiresAt missing"
    
    admin_access_token = login_res["token"]
    admin_refresh_token = login_res["refreshToken"]
    print(f"✓ Admin authenticated successfully:")
    print(f"   - Access Token: {admin_access_token[:20]}... (Expires: {login_res['expiresAt']})")
    print(f"   - Refresh Token: {admin_refresh_token[:20]}... (Expires: {login_res['refreshTokenExpiresAt']})")
    print(f"   - Session ID: {login_res['sessionId']}")

    # 2. Access protected endpoint with access token
    print("\n--- TEST 2: Protected Resource Access with Initial JWT ---")
    status, me_res = make_request("GET", "/auth/me", token=admin_access_token)
    assert status == 200, f"GET /api/auth/me failed: {status}, {me_res}"
    assert me_res["username"] == "admin" and me_res["role"] == "Admin", "User claims mismatch"
    print(f"✓ /api/auth/me returned correct claims: User {me_res['username']} (Role: {me_res['role']})")

    # 3. Refresh Token Rotation
    print("\n--- TEST 3: Refresh Token Rotation & Access Token Renewal ---")
    status, refresh_res = make_request("POST", "/auth/refresh", {
        "token": admin_access_token,
        "refreshToken": admin_refresh_token,
        "sessionId": "session-admin-test01"
    })
    assert status == 200, f"Token refresh failed: {status}, {refresh_res}"
    assert refresh_res["token"] != admin_access_token, "Access token was not renewed"
    assert refresh_res["refreshToken"] != admin_refresh_token, "Refresh token was not rotated"
    assert refresh_res["sessionId"] == "session-admin-test01", "Session ID altered on refresh"
    
    new_access_token = refresh_res["token"]
    new_refresh_token = refresh_res["refreshToken"]
    print(f"✓ Token successfully refreshed & rotated:")
    print(f"   - New Access Token: {new_access_token[:20]}...")
    print(f"   - New Refresh Token: {new_refresh_token[:20]}...")

    # 4. Access protected endpoint with NEW access token
    print("\n--- TEST 4: Protected Resource Access with Renewed JWT ---")
    status, me_res2 = make_request("GET", "/auth/me", token=new_access_token)
    assert status == 200, f"GET /api/auth/me failed with new token: {status}"
    assert me_res2["username"] == "admin"
    print(f"✓ Access verified with renewed JWT.")

    # 5. Old/Revoked Refresh Token Rejection
    print("\n--- TEST 5: Rejection of Old / Replaced Refresh Token ---")
    status, rejected_refresh = make_request("POST", "/auth/refresh", {
        "refreshToken": admin_refresh_token,
        "sessionId": "session-admin-test01"
    })
    assert status == 401, f"Expected 401 for old refresh token, got {status}"
    print(f"✓ Correctly rejected old refresh token with HTTP 401: {rejected_refresh.get('message')}")

    # 6. Multi-User Multi-Tab Session Isolation
    print("\n--- TEST 6: Multi-User / Multi-Tab Session Isolation ---")
    # Tab 1: Admin
    # Tab 2: Faisal
    status, faisal_login = make_request("POST", "/auth/login", {
        "username": "tech.faisal",
        "password": "admin123",
        "sessionId": "session-faisal-tab02"
    })
    assert status == 200, f"Faisal login failed: {status}"
    faisal_token = faisal_login["token"]
    faisal_refresh = faisal_login["refreshToken"]

    # Tab 3: Ahmed
    status, ahmed_login = make_request("POST", "/auth/login", {
        "username": "tech.ahmed",
        "password": "admin123",
        "sessionId": "session-ahmed-tab03"
    })
    assert status == 200, f"Ahmed login failed: {status}"
    ahmed_token = ahmed_login["token"]
    ahmed_refresh = ahmed_login["refreshToken"]

    # Verify each tab gets its own identity
    s_adm, res_adm = make_request("GET", "/auth/me", token=new_access_token)
    s_fai, res_fai = make_request("GET", "/auth/me", token=faisal_token)
    s_ahm, res_ahm = make_request("GET", "/auth/me", token=ahmed_token)

    assert res_adm["username"] == "admin" and res_adm["role"] == "Admin"
    assert res_fai["username"] == "tech.faisal" and res_fai["role"] == "Technician" and res_fai["staffMemberId"] == 3
    assert res_ahm["username"] == "tech.ahmed" and res_ahm["role"] == "Technician" and res_ahm["staffMemberId"] == 1

    print(f"✓ Tab 1 (Admin)     -> {res_adm['username']} (Role: {res_adm['role']})")
    print(f"✓ Tab 2 (Faisal)    -> {res_fai['username']} (Role: {res_fai['role']}, Staff: #{res_fai['staffMemberId']})")
    print(f"✓ Tab 3 (Ahmed)     -> {res_ahm['username']} (Role: {res_ahm['role']}, Staff: #{res_ahm['staffMemberId']})")

    # 7. Independent Refresh of Tab 2 (Faisal) without affecting Tab 1 or Tab 3
    print("\n--- TEST 7: Independent Refresh of Faisal Tab ---")
    status, faisal_refreshed = make_request("POST", "/auth/refresh", {
        "refreshToken": faisal_refresh,
        "sessionId": "session-faisal-tab02"
    })
    assert status == 200, f"Faisal refresh failed: {status}"
    new_faisal_token = faisal_refreshed["token"]
    new_faisal_refresh = faisal_refreshed["refreshToken"]
    
    # Confirm Faisal's new token works
    status, res_fai2 = make_request("GET", "/auth/me", token=new_faisal_token)
    assert res_fai2["username"] == "tech.faisal"

    # Confirm Tab 1 and Tab 3 remain fully active and unaltered
    status, res_adm2 = make_request("GET", "/auth/me", token=new_access_token)
    assert res_adm2["username"] == "admin"
    status, res_ahm2 = make_request("GET", "/auth/me", token=ahmed_token)
    assert res_ahm2["username"] == "tech.ahmed"
    print("✓ Tab 2 refreshed independently; Tab 1 and Tab 3 unaffected!")

    # 8. Explicit Logout of Tab 2 (Faisal)
    print("\n--- TEST 8: Explicit Logout Session Termination ---")
    status, logout_res = make_request("POST", "/auth/logout", {
        "refreshToken": new_faisal_refresh
    })
    assert status == 200, f"Logout failed: {status}"
    
    # Faisal refresh attempt must now fail
    status, fai_refresh_after_logout = make_request("POST", "/auth/refresh", {
        "refreshToken": new_faisal_refresh,
        "sessionId": "session-faisal-tab02"
    })
    assert status == 401, f"Expected 401 after logout, got {status}"
    print("✓ Faisal refresh session successfully revoked.")

    # Confirm Tab 1 (Admin) and Tab 3 (Ahmed) STILL remain fully authenticated and active
    status, res_adm3 = make_request("GET", "/auth/me", token=new_access_token)
    assert res_adm3["username"] == "admin", "Admin session was affected by Faisal logout!"
    status, res_ahm3 = make_request("GET", "/auth/me", token=ahmed_token)
    assert res_ahm3["username"] == "tech.ahmed", "Ahmed session was affected by Faisal logout!"
    print("✓ Tab 1 (Admin) and Tab 3 (Ahmed) remain fully authenticated after Faisal logged out!")

    # 9. Account Deactivation Block
    print("\n--- TEST 9: Account Deactivation Cascade Security Check ---")
    import pymysql
    conn = pymysql.connect(host="localhost", port=3306, user="root", password="", database="magnavolt_db", autocommit=True)
    cursor = conn.cursor()
    
    # Temporarily deactivate Ahmed's user account
    cursor.execute("UPDATE users SET is_active = 0 WHERE username = 'tech.ahmed';")
    
    # Refresh attempt for Ahmed must now be rejected
    status, ahmed_deactivated_refresh = make_request("POST", "/auth/refresh", {
        "refreshToken": ahmed_refresh,
        "sessionId": "session-ahmed-tab03"
    })
    assert status == 401, f"Expected 401 for deactivated account, got {status}"
    print(f"✓ Deactivated account refresh rejected with HTTP 401: {ahmed_deactivated_refresh.get('message')}")
    
    # Restore Ahmed's account
    cursor.execute("UPDATE users SET is_active = 1 WHERE username = 'tech.ahmed';")
    cursor.close()
    conn.close()
    print("✓ Restored active status for testing.")

    print("\n" + "=" * 80)
    print("ALL 9 PERSISTENT AUTHENTICATION & REFRESH TOKEN TESTS PASSED! (100% GREEN)")
    print("=" * 80)

if __name__ == "__main__":
    run_tests()
