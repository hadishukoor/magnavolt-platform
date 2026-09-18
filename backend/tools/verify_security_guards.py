#!/usr/bin/env python3
import urllib.request
import urllib.parse
import urllib.error
import json
import sys
import os

BASE_URL = "http://localhost:5042"

def test_cors():
    print("--- 1. Testing CORS Origin Filtering ---")
    
    # Allowed origin
    req_allowed = urllib.request.Request(
        f"{BASE_URL}/api/auth/login",
        method="OPTIONS",
        headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "POST"
        }
    )
    with urllib.request.urlopen(req_allowed) as res:
        allow_origin = res.headers.get("Access-Control-Allow-Origin")
        print(f"Allowed origin (http://localhost:3000): header = {allow_origin}")
        assert allow_origin == "http://localhost:3000", f"Expected 'http://localhost:3000', got '{allow_origin}'"

    # Disallowed origin
    req_disallowed = urllib.request.Request(
        f"{BASE_URL}/api/auth/login",
        method="OPTIONS",
        headers={
            "Origin": "http://evil-attacker.com",
            "Access-Control-Request-Method": "POST"
        }
    )
    with urllib.request.urlopen(req_disallowed) as res:
        disallow_origin = res.headers.get("Access-Control-Allow-Origin")
        print(f"Disallowed origin (http://evil-attacker.com): header = {disallow_origin}")
        assert disallow_origin != "http://evil-attacker.com", f"Security violation: Disallowed origin was allowed! Header: {disallow_origin}"
    print("PASS: CORS origin isolation verified.")

def test_security_headers():
    print("\n--- 2. Testing Security Response Headers ---")
    req = urllib.request.Request(f"{BASE_URL}/healthz")
    with urllib.request.urlopen(req) as res:
        headers = res.headers
        print(f"X-Content-Type-Options: {headers.get('X-Content-Type-Options')}")
        print(f"X-Frame-Options: {headers.get('X-Frame-Options')}")
        print(f"Referrer-Policy: {headers.get('Referrer-Policy')}")
        assert headers.get("X-Content-Type-Options") == "nosniff"
        assert headers.get("X-Frame-Options") == "DENY"
        assert headers.get("Referrer-Policy") == "strict-origin-when-cross-origin"
    print("PASS: Security response headers verified.")

def login(username, password):
    payload = json.dumps({"username": username, "password": password}).encode("utf-8")
    req = urllib.request.Request(
        f"{BASE_URL}/api/auth/login",
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST"
    )
    with urllib.request.urlopen(req) as res:
        data = json.loads(res.read().decode("utf-8"))
        return data["token"]

def test_auth_and_rbac():
    print("\n--- 3. Testing Authentication (401) and RBAC (403) ---")
    # 401 Unauthenticated
    try:
        req_no_auth = urllib.request.Request(f"{BASE_URL}/api/audit-logs")
        urllib.request.urlopen(req_no_auth)
        assert False, "Expected 401 Unauthorized"
    except urllib.error.HTTPError as e:
        print(f"Unauthenticated /api/audit-logs status: {e.code}")
        assert e.code == 401, f"Expected 401, got {e.code}"

    # Login as technician
    tech_token = login("tech.ahmed", "admin123")

    # 403 Forbidden on Admin endpoint
    try:
        req_forbidden = urllib.request.Request(
            f"{BASE_URL}/api/audit-logs",
            headers={"Authorization": f"Bearer {tech_token}"}
        )
        urllib.request.urlopen(req_forbidden)
        assert False, "Expected 403 Forbidden"
    except urllib.error.HTTPError as e:
        print(f"Technician access to /api/audit-logs status: {e.code}")
        assert e.code == 403, f"Expected 403, got {e.code}"
    print("PASS: 401 Unauthorized and 403 Forbidden verified.")

def upload_file(url, token, filename, content_bytes, content_type):
    boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW"
    body = bytearray()
    body.extend(f"--{boundary}\r\n".encode("utf-8"))
    body.extend(f'Content-Disposition: form-data; name="file"; filename="{filename}"\r\n'.encode("utf-8"))
    body.extend(f"Content-Type: {content_type}\r\n\r\n".encode("utf-8"))
    body.extend(content_bytes)
    body.extend(f"\r\n--{boundary}--\r\n".encode("utf-8"))

    req = urllib.request.Request(
        url,
        data=bytes(body),
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": f"multipart/form-data; boundary={boundary}"
        },
        method="POST"
    )
    try:
        with urllib.request.urlopen(req) as res:
            return res.code, res.read().decode("utf-8")
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8")

def test_file_upload_guards():
    print("\n--- 4. Testing File Upload Validation Guards ---")
    admin_token = login("admin", "admin123")
    url = f"{BASE_URL}/api/servicerequests/1/attachments"

    # 1. Reject disallowed extension (.exe)
    status_exe, body_exe = upload_file(url, admin_token, "malicious.exe", b"MZ\x90\x00\x03\x00\x00\x00", "application/x-msdownload")
    print(f"Upload .exe status: {status_exe}, response: {body_exe.strip()}")
    assert status_exe == 400, f"Expected 400, got {status_exe}"

    # 2. Reject file > 10 MB
    oversized = b"0" * (11 * 1024 * 1024) # 11 MB
    status_large, _ = upload_file(url, admin_token, "oversized.pdf", oversized, "application/pdf")
    print(f"Upload >10MB status: {status_large}")
    assert status_large in [400, 413], f"Expected 400 or 413, got {status_large}"

    # 3. Accept valid file (<10 MB, .pdf)
    valid_pdf = b"%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF"
    status_valid, body_valid = upload_file(url, admin_token, "test_document.pdf", valid_pdf, "application/pdf")
    print(f"Upload valid .pdf status: {status_valid}, response: {body_valid.strip()}")
    assert status_valid == 200, f"Expected 200, got {status_valid}"
    print("PASS: File upload validation guards verified.")

def main():
    try:
        test_cors()
        test_security_headers()
        test_auth_and_rbac()
        test_file_upload_guards()
        print("\n=======================================================")
        print("ALL SECURITY & GOVERNANCE CHECKS PASSED (100% SUCCESS)!")
        print("=======================================================")
    except Exception as e:
        print(f"\nFAILED: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
