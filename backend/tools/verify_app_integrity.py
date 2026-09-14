#!/usr/bin/env python3
"""
MAGNAVOLT Full Application Integrity & Login/Role Access Verification Script
Tests end-to-end authentication, role routing, authorization, IDOR boundaries, and session handling.
"""

import sys
import json
import urllib.request
import urllib.error

BASE_URL = "http://localhost:5042"

def request(method, path, data=None, token=None):
    url = f"{BASE_URL}{path}"
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    
    body = json.dumps(data).encode("utf-8") if data is not None else None
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    
    try:
        with urllib.request.urlopen(req) as resp:
            status = resp.status
            resp_body = resp.read().decode("utf-8")
            try:
                json_data = json.loads(resp_body) if resp_body else {}
            except Exception:
                json_data = resp_body
            return status, json_data
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8")
        try:
            json_data = json.loads(err_body) if err_body else {}
        except Exception:
            json_data = err_body
        return e.code, json_data
    except Exception as ex:
        return 0, str(ex)

results = []

def record(test_num, name, expected, actual, passed):
    status_str = "PASS" if passed else "FAIL"
    results.append({
        "num": test_num,
        "name": name,
        "expected": expected,
        "actual": actual,
        "passed": passed
    })
    print(f"[{test_num:02d}] {status_str}: {name}")
    if not passed:
        print(f"     Expected: {expected}")
        print(f"     Actual:   {actual}")

print("=" * 80)
print("MAGNAVOLT FULL APPLICATION INTEGRITY & AUTH/ROLE VERIFICATION TEST SUITE")
print("Target:", BASE_URL)
print("=" * 80)

# 1. Empty username & password
status, res = request("POST", "/api/auth/login", {"username": "", "password": ""})
record(1, "Empty credentials rejected", "HTTP 401", f"HTTP {status}", status == 401)

# 2. Empty password
status, res = request("POST", "/api/auth/login", {"username": "admin", "password": ""})
record(2, "Empty password rejected", "HTTP 401", f"HTTP {status}", status == 401)

# 3. Invalid password
status, res = request("POST", "/api/auth/login", {"username": "admin", "password": "WrongPassword999!"})
record(3, "Invalid password rejected", "HTTP 401", f"HTTP {status}", status == 401)

# 4. Unknown username
status, res = request("POST", "/api/auth/login", {"username": "nonexistent_user", "password": "Password123!"})
record(4, "Unknown username rejected", "HTTP 401", f"HTTP {status}", status == 401)

# 5. Admin Login via username
status, res = request("POST", "/api/auth/login", {"username": "admin", "password": "admin123"})
admin_token = res.get("token") if isinstance(res, dict) else None
admin_role = res.get("role") if isinstance(res, dict) else None
record(5, "Admin login via username 'admin'", "HTTP 200 & Role=Admin", f"HTTP {status} & Role={admin_role}", status == 200 and admin_role == "Admin" and bool(admin_token))

# 6. Admin Login via email
status, res = request("POST", "/api/auth/login", {"username": "admin@magnavolt.ae", "password": "admin123"})
record(6, "Admin login via email 'admin@magnavolt.ae'", "HTTP 200 & Role=Admin", f"HTTP {status} & Role={res.get('role') if isinstance(res, dict) else None}", status == 200 and res.get("role") == "Admin")

# 7. Technician 1 Login via username
status, res = request("POST", "/api/auth/login", {"username": "tech.ahmed", "password": "admin123"})
tech_ahmed_token = res.get("token") if isinstance(res, dict) else None
tech_ahmed_role = res.get("role") if isinstance(res, dict) else None
tech_ahmed_staff_id = res.get("staffMemberId") if isinstance(res, dict) else None
record(7, "Technician Ahmed login via username", "HTTP 200 & Role=Technician & StaffId=1", f"HTTP {status} & Role={tech_ahmed_role} & StaffId={tech_ahmed_staff_id}", status == 200 and tech_ahmed_role == "Technician" and tech_ahmed_staff_id == 1)

# 8. Technician 1 Login via email
status, res = request("POST", "/api/auth/login", {"username": "ahmed.rahman@magnavolt.ae", "password": "admin123"})
record(8, "Technician Ahmed login via email", "HTTP 200 & Role=Technician", f"HTTP {status} & Role={res.get('role') if isinstance(res, dict) else None}", status == 200 and res.get("role") == "Technician")

# 9. Technician 2 Login via username
status, res = request("POST", "/api/auth/login", {"username": "tech.saif", "password": "admin123"})
tech_saif_token = res.get("token") if isinstance(res, dict) else None
tech_saif_role = res.get("role") if isinstance(res, dict) else None
tech_saif_staff_id = res.get("staffMemberId") if isinstance(res, dict) else None
record(9, "Technician Saif login via username", "HTTP 200 & Role=Technician & StaffId=2", f"HTTP {status} & Role={tech_saif_role} & StaffId={tech_saif_staff_id}", status == 200 and tech_saif_role == "Technician" and tech_saif_staff_id == 2)

# 10. Technician 2 Login via email
status, res = request("POST", "/api/auth/login", {"username": "mohammed.saif@magnavolt.ae", "password": "admin123"})
record(10, "Technician Saif login via email", "HTTP 200 & Role=Technician", f"HTTP {status} & Role={res.get('role') if isinstance(res, dict) else None}", status == 200 and res.get("role") == "Technician")

# 11. /api/auth/me with Admin Token
status, res = request("GET", "/api/auth/me", token=admin_token)
record(11, "/api/auth/me returns Admin claims", "HTTP 200 & Role=Admin & staffMemberId=null", f"HTTP {status} & Role={res.get('role') if isinstance(res, dict) else None} & StaffId={res.get('staffMemberId') if isinstance(res, dict) else None}", status == 200 and res.get("role") == "Admin" and res.get("staffMemberId") is None)

# 12. /api/auth/me with Tech Ahmed Token
status, res = request("GET", "/api/auth/me", token=tech_ahmed_token)
record(12, "/api/auth/me returns Technician claims", "HTTP 200 & Role=Technician & staffMemberId=1", f"HTTP {status} & Role={res.get('role') if isinstance(res, dict) else None} & StaffId={res.get('staffMemberId') if isinstance(res, dict) else None}", status == 200 and res.get("role") == "Technician" and res.get("staffMemberId") == 1)

# 13. Admin accessing Admin Staff Directory
status, res = request("GET", "/api/staff", token=admin_token)
record(13, "Admin accessing /api/staff", "HTTP 200", f"HTTP {status}", status == 200)

# 14. Technician accessing Admin Staff Directory (RBAC boundary)
status, res = request("GET", "/api/staff", token=tech_ahmed_token)
record(14, "Technician accessing /api/staff denied", "HTTP 403", f"HTTP {status}", status == 403)

# 15. Admin updating Company Settings
status, res = request("PUT", "/api/company/settings", {"companyName": "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C", "contactEmail": "admin@magnavoltuae.com"}, token=admin_token)
record(15, "Admin updating /api/company/settings", "HTTP 200", f"HTTP {status}", status == 200)

# 16. Technician updating Company Settings (RBAC boundary)
status, res = request("PUT", "/api/company/settings", {"companyName": "Hacked"}, token=tech_ahmed_token)
record(16, "Technician updating /api/company/settings denied", "HTTP 403", f"HTTP {status}", status == 403)

# 17. Admin accessing Dashboard Summary
status, res = request("GET", "/api/dashboard/summary", token=admin_token)
record(17, "Admin accessing /api/dashboard/summary", "HTTP 200", f"HTTP {status}", status == 200)

# 18. Technician accessing Dashboard Summary (RBAC boundary)
status, res = request("GET", "/api/dashboard/summary", token=tech_ahmed_token)
record(18, "Technician accessing /api/dashboard/summary denied", "HTTP 403", f"HTTP {status}", status == 403)

# 19. Admin accessing Admin Spare Parts Orders
status, res = request("GET", "/api/admin/parts-orders", token=admin_token)
record(19, "Admin accessing /api/admin/parts-orders", "HTTP 200", f"HTTP {status}", status == 200)

# 20. Technician accessing Admin Spare Parts Orders (RBAC boundary)
status, res = request("GET", "/api/admin/parts-orders", token=tech_ahmed_token)
record(20, "Technician accessing /api/admin/parts-orders denied", "HTTP 403", f"HTTP {status}", status == 403)

# 21. Anonymous accessing /api/servicerequests
status, res = request("GET", "/api/servicerequests")
record(21, "Anonymous accessing /api/servicerequests denied", "HTTP 401", f"HTTP {status}", status == 401)

# 22. Anonymous accessing /api/invoices
status, res = request("GET", "/api/invoices")
record(22, "Anonymous accessing /api/invoices denied", "HTTP 401", f"HTTP {status}", status == 401)

# 23. Anonymous accessing /api/quotations
status, res = request("GET", "/api/quotations")
record(23, "Anonymous accessing /api/quotations denied", "HTTP 401", f"HTTP {status}", status == 401)

# 24. Anonymous accessing /api/staff
status, res = request("GET", "/api/staff")
record(24, "Anonymous accessing /api/staff denied", "HTTP 401", f"HTTP {status}", status == 401)

# 25. Admin calling QuickFix endpoint (RBAC boundary)
quick_fix_payload = {
    "scopeOfWork": "Replaced high pressure valve kit on-site.",
    "customerFirstName": "Rashid",
    "customerLastName": "Al-Nuaimi",
    "customerPhone": "+971 50 777 8899",
    "customerEmail": "rashid@example.ae",
    "companyName": "Al-Quoz Technical LLC",
    "laborCharge": 250.00,
    "isVatApplied": True,
    "vatRate": 5.00,
    "immediatePayment": {
        "amount": 262.50,
        "paymentMethod": "Cash",
        "paymentReference": "RCPT-QF-001"
    }
}
status, res = request("POST", "/api/quickfix", quick_fix_payload, token=admin_token)
record(25, "Admin executing QuickFix denied (Role boundary)", "HTTP 403", f"HTTP {status}", status == 403)

# 26. Technician Ahmed executing QuickFix
status, res = request("POST", "/api/quickfix", quick_fix_payload, token=tech_ahmed_token)
record(26, "Technician Ahmed executing QuickFix allowed", "HTTP 200/201", f"HTTP {status}", status in (200, 201))
qf_sr_id = res.get("serviceRequest", {}).get("id") if isinstance(res, dict) else None
qf_inv_id = res.get("invoice", {}).get("id") if isinstance(res, dict) else None

# 27. Technician Saif querying jobs: Ahmed's QuickFix SR not in Saif's job feed
status, res = request("GET", "/api/servicerequests", token=tech_saif_token)
saif_job_ids = [j.get("id") for j in res] if isinstance(res, list) else []
record(27, "Technician Saif cannot see Ahmed's SR in job feed", f"{qf_sr_id} NOT in list", f"Saif saw jobs {saif_job_ids}", qf_sr_id not in saif_job_ids)

# 28. IDOR: Technician Saif directly requesting Ahmed's SR
if qf_sr_id:
    status, res = request("GET", f"/api/servicerequests/{qf_sr_id}", token=tech_saif_token)
    record(28, "IDOR: Technician Saif requesting Ahmed's SR denied", "HTTP 403", f"HTTP {status}", status == 403)
else:
    record(28, "IDOR: Technician Saif requesting Ahmed's SR denied", "HTTP 403", "Skipped - no SR ID", False)

# 29. IDOR: Technician Saif directly requesting Ahmed's Invoice
if qf_inv_id:
    status, res = request("GET", f"/api/invoices/{qf_inv_id}", token=tech_saif_token)
    record(29, "IDOR: Technician Saif requesting Ahmed's Invoice denied", "HTTP 403", f"HTTP {status}", status == 403)
else:
    record(29, "IDOR: Technician Saif requesting Ahmed's Invoice denied", "HTTP 403", "Skipped - no Inv ID", False)

# 30. IDOR: Technician Saif attempting payment on Ahmed's Invoice
if qf_inv_id:
    status, res = request("POST", f"/api/invoices/{qf_inv_id}/payments", {"amount": 50.0, "paymentMethod": "Cash"}, token=tech_saif_token)
    record(30, "IDOR: Technician Saif paying Ahmed's Invoice denied", "HTTP 403", f"HTTP {status}", status == 403)
else:
    record(30, "IDOR: Technician Saif paying Ahmed's Invoice denied", "HTTP 403", "Skipped - no Inv ID", False)

# 31. IDOR: Technician Saif downloading PDF of Ahmed's Invoice
if qf_inv_id:
    status, res = request("GET", f"/api/invoices/{qf_inv_id}/pdf", token=tech_saif_token)
    record(31, "IDOR: Technician Saif downloading Ahmed's Invoice PDF denied", "HTTP 403", f"HTTP {status}", status == 403)
else:
    record(31, "IDOR: Technician Saif downloading Ahmed's Invoice PDF denied", "HTTP 403", "Skipped - no Inv ID", False)

# 32. Technician Ahmed can access his own SR
if qf_sr_id:
    status, res = request("GET", f"/api/servicerequests/{qf_sr_id}", token=tech_ahmed_token)
    record(32, "Technician Ahmed can access own SR", "HTTP 200", f"HTTP {status}", status == 200)
else:
    record(32, "Technician Ahmed can access own SR", "HTTP 200", "Skipped", False)

# 33. Technician Ahmed can access his own Invoice
if qf_inv_id:
    status, res = request("GET", f"/api/invoices/{qf_inv_id}", token=tech_ahmed_token)
    record(33, "Technician Ahmed can access own Invoice", "HTTP 200", f"HTTP {status}", status == 200)
else:
    record(33, "Technician Ahmed can access own Invoice", "HTTP 200", "Skipped", False)

# 34. Admin can view the QuickFix SR in Admin ERP
if qf_sr_id:
    status, res = request("GET", f"/api/servicerequests/{qf_sr_id}", token=admin_token)
    record(34, "Admin can view QuickFix SR in ERP", "HTTP 200", f"HTTP {status}", status == 200)
else:
    record(34, "Admin can view QuickFix SR in ERP", "HTTP 200", "Skipped", False)

# 35. Admin can view the QuickFix Invoice in Admin ERP
if qf_inv_id:
    status, res = request("GET", f"/api/invoices/{qf_inv_id}", token=admin_token)
    record(35, "Admin can view QuickFix Invoice in ERP", "HTTP 200", f"HTTP {status}", status == 200)
else:
    record(35, "Admin can view QuickFix Invoice in ERP", "HTTP 200", "Skipped", False)

print("\n" + "=" * 80)
passed_count = sum(1 for r in results if r["passed"])
total_count = len(results)
print(f"VERIFICATION RESULTS: {passed_count} / {total_count} PASSED ({passed_count/total_count*100:.1f}%)")
print("=" * 80)

if passed_count == total_count:
    print("ALL 35 APPLICATION INTEGRITY, ROLE ROUTING & SECURITY TESTS PASSED!")
    sys.exit(0)
else:
    print(f"FAILURES DETECTED: {total_count - passed_count} tests failed.")
    sys.exit(1)
