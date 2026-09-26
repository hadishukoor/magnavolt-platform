#!/usr/bin/env python3
"""
MAGNAVOLT ACTIVE USER SESSIONS & SECURITY ACCESS CONTROL LIFECYCLE SUITE
Tests all 14 mandatory security and lifecycle criteria:
1. Unrevoked + unexpired token appears as active.
2. Revoked + unexpired token does NOT appear as active.
3. Unrevoked + expired token does NOT appear as active.
4. Revoked + expired token does NOT appear as active.
5. Inactive user sessions do NOT appear as active.
6. Multiple refresh tokens with the same session_id are grouped correctly.
7. Current session is correctly identified (isCurrent == True).
8. Single-session revoke only revokes the selected session.
9. Revoke-all revokes all sessions for the selected user.
10. Expired refresh token cannot be used to refresh authentication.
11. Revoked refresh token cannot be used to refresh authentication.
12. Valid unexpired refresh token can still refresh successfully (with token rotation).
13. Existing login flow still works.
14. Existing logout flow still works.
"""

import sys
import os
import json
import urllib.request
import urllib.error
import subprocess
from datetime import datetime, timedelta, timezone

BASE_URL = "http://localhost:5042"

def run_db_sql(sql):
    cmd = ['docker', 'exec', 'magnavolt-mysql', 'mysql', '-uroot', 'magnavolt_db', '-N', '-e', sql]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Database query failed: {res.stderr}\nSQL: {sql}")
    return res.stdout.strip()

def api_call(method, path, body=None, token=None):
    url = f"{BASE_URL}{path}" if path.startswith("/api") else f"{BASE_URL}/api{path}"
    data = json.dumps(body).encode('utf-8') if body is not None else None
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            resp_body = resp.read().decode('utf-8')
            return resp.status, json.loads(resp_body) if resp_body else {}
    except urllib.error.HTTPError as e:
        resp_body = e.read().decode('utf-8')
        try:
            parsed = json.loads(resp_body)
        except Exception:
            parsed = {"raw": resp_body}
        return e.code, parsed

def main():
    print("=" * 80)
    print("MAGNAVOLT ACTIVE USER SESSIONS HARDENING & VERIFICATION SUITE")
    print("=" * 80)

    # Clean up any leftover test tokens from previous runs
    run_db_sql("DELETE FROM refresh_tokens WHERE session_id LIKE 'test-%' OR token LIKE 'test_%';")

    # Step 0: Login as Admin to get auth token
    admin_session_id = f"test-admin-session-{int(datetime.now().timestamp())}"
    status, login_res = api_call("POST", "/auth/login", {
        "username": "admin",
        "password": "admin123",
        "sessionId": admin_session_id
    })
    assert status == 200, f"Admin login failed: {status} {login_res}"
    admin_token = login_res["token"]
    admin_refresh = login_res["refreshToken"]
    print(f"✓ Step 0: Admin logged in with sessionId: {admin_session_id}")

    # Set up timestamps
    now = datetime.now(timezone.utc)
    future_str = (now + timedelta(days=7)).strftime('%Y-%m-%d %H:%M:%S')
    past_str = (now - timedelta(days=2)).strftime('%Y-%m-%d %H:%M:%S')
    now_str = now.strftime('%Y-%m-%d %H:%M:%S')

    # Test 1: Unrevoked + Unexpired token appears as active
    t1_session = f"test-case1-active-{int(datetime.now().timestamp())}"
    run_db_sql(f"""
        INSERT INTO refresh_tokens (user_id, token, session_id, expires_at, created_at, created_by_ip)
        VALUES (2, 'test_token_1_valid', '{t1_session}', '{future_str}', '{now_str}', '192.168.1.101');
    """)
    status, sessions = api_call("GET", "/auth/admin/sessions", token=admin_token)
    assert status == 200, f"Get active sessions failed: {status}"
    found_1 = next((s for s in sessions if s.get("sessionId") == t1_session), None)
    assert found_1 is not None, f"Test 1 FAILED: Unrevoked + unexpired session {t1_session} not found in active sessions"
    assert found_1["username"] == "tech.ahmed"
    assert found_1["expiresAt"] is not None
    print(f"[PASS 1] Unrevoked + unexpired session appears as active: {t1_session}")

    # Test 2: Revoked + Unexpired token does NOT appear as active
    t2_session = f"test-case2-revoked-{int(datetime.now().timestamp())}"
    run_db_sql(f"""
        INSERT INTO refresh_tokens (user_id, token, session_id, expires_at, created_at, revoked_at, revoked_by_ip)
        VALUES (2, 'test_token_2_revoked', '{t2_session}', '{future_str}', '{now_str}', '{now_str}', '127.0.0.1');
    """)
    status, sessions = api_call("GET", "/auth/admin/sessions", token=admin_token)
    found_2 = next((s for s in sessions if s.get("sessionId") == t2_session), None)
    assert found_2 is None, f"Test 2 FAILED: Revoked + unexpired session {t2_session} appeared in active sessions"
    print(f"[PASS 2] Revoked + unexpired session correctly EXCLUDED: {t2_session}")

    # Test 3: Unrevoked + Expired token does NOT appear as active (Core Bug Fix!)
    t3_session = f"test-case3-expired-{int(datetime.now().timestamp())}"
    run_db_sql(f"""
        INSERT INTO refresh_tokens (user_id, token, session_id, expires_at, created_at)
        VALUES (2, 'test_token_3_expired', '{t3_session}', '{past_str}', '{past_str}');
    """)
    status, sessions = api_call("GET", "/auth/admin/sessions", token=admin_token)
    found_3 = next((s for s in sessions if s.get("sessionId") == t3_session), None)
    assert found_3 is None, f"Test 3 FAILED: Unrevoked + expired session {t3_session} appeared in active sessions"
    print(f"[PASS 3] Unrevoked + expired session correctly EXCLUDED: {t3_session}")

    # Test 4: Revoked + Expired token does NOT appear as active
    t4_session = f"test-case4-both-{int(datetime.now().timestamp())}"
    run_db_sql(f"""
        INSERT INTO refresh_tokens (user_id, token, session_id, expires_at, created_at, revoked_at)
        VALUES (2, 'test_token_4_both', '{t4_session}', '{past_str}', '{past_str}', '{now_str}');
    """)
    status, sessions = api_call("GET", "/auth/admin/sessions", token=admin_token)
    found_4 = next((s for s in sessions if s.get("sessionId") == t4_session), None)
    assert found_4 is None, f"Test 4 FAILED: Revoked + expired session {t4_session} appeared in active sessions"
    print(f"[PASS 4] Revoked + expired session correctly EXCLUDED: {t4_session}")

    # Test 5: Inactive user sessions do NOT appear as active
    # User 3 (tech.saif) is is_active = 0
    t5_session = f"test-case5-inactive-user-{int(datetime.now().timestamp())}"
    run_db_sql(f"""
        INSERT INTO refresh_tokens (user_id, token, session_id, expires_at, created_at)
        VALUES (3, 'test_token_5_inactive_user', '{t5_session}', '{future_str}', '{now_str}');
    """)
    status, sessions = api_call("GET", "/auth/admin/sessions", token=admin_token)
    found_5 = next((s for s in sessions if s.get("sessionId") == t5_session), None)
    assert found_5 is None, f"Test 5 FAILED: Inactive user session {t5_session} appeared in active sessions"
    print(f"[PASS 5] Inactive user session correctly EXCLUDED: {t5_session}")

    # Test 6: Multiple refresh tokens with same session_id are grouped correctly
    t6_session = f"test-case6-grouped-{int(datetime.now().timestamp())}"
    older_created = (now - timedelta(hours=2)).strftime('%Y-%m-%d %H:%M:%S')
    newer_created = (now - timedelta(minutes=10)).strftime('%Y-%m-%d %H:%M:%S')
    run_db_sql(f"""
        INSERT INTO refresh_tokens (user_id, token, session_id, expires_at, created_at, created_by_ip)
        VALUES (2, 'test_token_6a', '{t6_session}', '{future_str}', '{older_created}', '192.168.1.101');
        INSERT INTO refresh_tokens (user_id, token, session_id, expires_at, created_at, created_by_ip)
        VALUES (2, 'test_token_6b', '{t6_session}', '{future_str}', '{newer_created}', '192.168.1.102');
    """)
    status, sessions = api_call("GET", "/auth/admin/sessions", token=admin_token)
    matches_6 = [s for s in sessions if s.get("sessionId") == t6_session]
    assert len(matches_6) == 1, f"Test 6 FAILED: Expected exactly 1 grouped session, got {len(matches_6)}"
    grouped_item = matches_6[0]
    assert grouped_item["sessionId"] == t6_session
    print(f"[PASS 6] Multiple tokens with same session_id grouped into exactly 1 record: {t6_session}")

    # Test 7: Current session is correctly identified
    admin_session_item = next((s for s in sessions if s.get("sessionId") == admin_session_id), None)
    assert admin_session_item is not None, f"Test 7 FAILED: Admin current session {admin_session_id} not found"
    assert admin_session_item["isCurrent"] is True, f"Test 7 FAILED: Expected isCurrent == True for {admin_session_id}"
    other_sessions = [s for s in sessions if s.get("sessionId") != admin_session_id]
    for other in other_sessions:
        assert other["isCurrent"] is False, f"Test 7 FAILED: Expected isCurrent == False for non-admin session {other.get('sessionId')}"
    print(f"[PASS 7] Current session correctly identified with isCurrent=True: {admin_session_id}")

    # Test 8: Single-session revoke only revokes the selected session
    t8_session_a = f"test-case8a-{int(datetime.now().timestamp())}"
    t8_session_b = f"test-case8b-{int(datetime.now().timestamp())}"
    run_db_sql(f"""
        INSERT INTO refresh_tokens (user_id, token, session_id, expires_at, created_at)
        VALUES (2, 'test_token_8a', '{t8_session_a}', '{future_str}', '{now_str}');
        INSERT INTO refresh_tokens (user_id, token, session_id, expires_at, created_at)
        VALUES (2, 'test_token_8b', '{t8_session_b}', '{future_str}', '{now_str}');
    """)
    # Revoke session A
    status, rev_res = api_call("POST", f"/auth/admin/sessions/{t8_session_a}/revoke", token=admin_token)
    assert status == 200, f"Revoke single session failed: {status} {rev_res}"
    # Verify DB: Session A revoked, Session B still unrevoked
    rev_a = run_db_sql(f"SELECT revoked_at FROM refresh_tokens WHERE session_id = '{t8_session_a}';")
    rev_b = run_db_sql(f"SELECT revoked_at FROM refresh_tokens WHERE session_id = '{t8_session_b}';")
    assert rev_a != "NULL" and rev_a != "", f"Expected Session A to be revoked, got {rev_a}"
    assert rev_b == "NULL", f"Expected Session B to remain NULL, got {rev_b}"
    print(f"[PASS 8] Single-session revoke only revokes targeted session {t8_session_a}; session {t8_session_b} unharmed")

    # Test 9: Revoke-all revokes all sessions for the selected user
    t9_user2_sessions = [f"test-case9a-{int(datetime.now().timestamp())}", f"test-case9b-{int(datetime.now().timestamp())}"]
    for s_id in t9_user2_sessions:
        run_db_sql(f"""
            INSERT INTO refresh_tokens (user_id, token, session_id, expires_at, created_at)
            VALUES (2, 'test_token_{s_id}', '{s_id}', '{future_str}', '{now_str}');
        """)
    status, rev_all_res = api_call("POST", "/auth/admin/users/2/revoke-sessions", token=admin_token)
    assert status == 200, f"Revoke all user sessions failed: {status} {rev_all_res}"
    unrevoked_user2_count = run_db_sql("SELECT COUNT(*) FROM refresh_tokens WHERE user_id = 2 AND revoked_at IS NULL;")
    assert unrevoked_user2_count == "0", f"Test 9 FAILED: User 2 still has {unrevoked_user2_count} unrevoked tokens"
    print(f"[PASS 9] Revoke-all revoked all sessions for User 2 (unrevoked count: 0)")

    # Test 10: Expired refresh token cannot be used to refresh authentication
    t10_token = "test_expired_refresh_token_string"
    run_db_sql(f"""
        INSERT INTO refresh_tokens (user_id, token, session_id, expires_at, created_at)
        VALUES (2, '{t10_token}', 'test-session-10', '{past_str}', '{past_str}');
    """)
    status, exp_ref_res = api_call("POST", "/auth/refresh", {
        "refreshToken": t10_token,
        "sessionId": "test-session-10"
    })
    assert status == 401, f"Test 10 FAILED: Expected 401 on expired refresh token, got {status}: {exp_ref_res}"
    assert "expired" in exp_ref_res.get("message", "").lower(), f"Unexpected message: {exp_ref_res}"
    print(f"[PASS 10] Expired refresh token rejected with 401: {exp_ref_res.get('message')}")

    # Test 11: Revoked refresh token cannot be used to refresh authentication
    t11_token = "test_revoked_refresh_token_string"
    run_db_sql(f"""
        INSERT INTO refresh_tokens (user_id, token, session_id, expires_at, created_at, revoked_at)
        VALUES (2, '{t11_token}', 'test-session-11', '{future_str}', '{now_str}', '{now_str}');
    """)
    status, rev_ref_res = api_call("POST", "/auth/refresh", {
        "refreshToken": t11_token,
        "sessionId": "test-session-11"
    })
    assert status == 401, f"Test 11 FAILED: Expected 401 on revoked refresh token, got {status}: {rev_ref_res}"
    assert "revoked" in rev_ref_res.get("message", "").lower(), f"Unexpected message: {rev_ref_res}"
    print(f"[PASS 11] Revoked refresh token rejected with 401: {rev_ref_res.get('message')}")

    # Test 12: Valid unexpired refresh token can refresh successfully with rotation
    t12_session = f"test-session-12-rotate-{int(datetime.now().timestamp())}"
    status, login12 = api_call("POST", "/auth/login", {
        "username": "tech.ahmed",
        "password": "admin123",
        "sessionId": t12_session
    })
    assert status == 200, f"Login 12 failed: {status}"
    initial_refresh = login12["refreshToken"]

    status, refresh_res = api_call("POST", "/auth/refresh", {
        "refreshToken": initial_refresh,
        "sessionId": t12_session
    })
    assert status == 200, f"Test 12 FAILED: Refresh valid token returned {status}: {refresh_res}"
    new_refresh = refresh_res["refreshToken"]
    assert new_refresh != initial_refresh, "Test 12 FAILED: Refresh token was not rotated!"
    assert refresh_res["sessionId"] == t12_session, "Test 12 FAILED: Session ID changed during refresh"
    # Old token should now be marked revoked
    old_status = run_db_sql(f"SELECT revoked_at, replaced_by_token FROM refresh_tokens WHERE token = '{initial_refresh}';")
    assert old_status != "NULL\tNULL", f"Old token was not revoked/linked: {old_status}"
    print(f"[PASS 12] Valid unexpired token refreshed successfully with rotation and session preservation")

    # Test 13: Existing login flow still works
    test_login_session = f"test-login-flow-{int(datetime.now().timestamp())}"
    status, login_res_13 = api_call("POST", "/auth/login", {
        "username": "admin",
        "password": "admin123",
        "sessionId": test_login_session
    })
    assert status == 200, f"Test 13 FAILED: Login failed with {status}"
    assert "token" in login_res_13 and "refreshToken" in login_res_13
    assert login_res_13["sessionId"] == test_login_session
    print(f"[PASS 13] Standard login flow verified successfully with JWT and refresh token")

    # Test 14: Existing logout flow still works
    logout_refresh = login_res_13["refreshToken"]
    status, logout_res = api_call("POST", "/auth/logout", {
        "refreshToken": logout_refresh
    })
    assert status == 200, f"Test 14 FAILED: Logout failed with {status}: {logout_res}"
    logout_db_status = run_db_sql(f"SELECT revoked_at FROM refresh_tokens WHERE token = '{logout_refresh}';")
    assert logout_db_status != "NULL" and logout_db_status != "", f"Logged-out token was not marked revoked: {logout_db_status}"
    print(f"[PASS 14] Standard logout flow verified: token and session revoked in database")

    # Clean up test rows
    run_db_sql("DELETE FROM refresh_tokens WHERE session_id LIKE 'test-%' OR token LIKE 'test_%';")

    print("\n" + "=" * 80)
    print("ALL 14 SESSION LIFECYCLE & SECURITY TESTS PASSED WITH 100% SUCCESS")
    print("=" * 80)

if __name__ == "__main__":
    main()
