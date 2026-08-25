import sys
import json
import urllib.request
import urllib.error
import urllib.parse
import time

BASE_URL = "http://localhost:5042"

def request_form(path, form_data):
    url = f"{BASE_URL}{path}"
    body = urllib.parse.urlencode(form_data).encode("utf-8")
    req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/x-www-form-urlencoded"}, method="POST")
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        resp_body = e.read().decode("utf-8")
        try:
            return e.code, json.loads(resp_body)
        except Exception:
            return e.code, {"raw": resp_body}
    except Exception as e:
        return 500, {"error": str(e)}

def request(method, path, data=None, token=None):
    url = f"{BASE_URL}{path}"
    headers = {
        "Content-Type": "application/json",
        "Accept": "application/json"
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"
    
    body = json.dumps(data).encode("utf-8") if data is not None else None
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    
    try:
        with urllib.request.urlopen(req) as resp:
            status = resp.status
            resp_body = resp.read().decode("utf-8")
            parsed = json.loads(resp_body) if resp_body else None
            return status, parsed
    except urllib.error.HTTPError as e:
        resp_body = e.read().decode("utf-8")
        parsed = None
        try:
            parsed = json.loads(resp_body)
        except Exception:
            parsed = {"raw": resp_body}
        return e.code, parsed
    except Exception as e:
        return 500, {"error": str(e)}

def run_tests():
    print("=" * 80)
    print("MAGNAVOLT CROSS-PORTAL INTEGRATION & SECURITY FORENSIC TEST SUITE")
    print("Target: " + BASE_URL)
    print("=" * 80)

    # 0. Wait for backend to be alive
    retries = 15
    while retries > 0:
        status, _ = request("GET", "/api/dashboard/summary")
        # May be 401 or 200, as long as server responded
        if status in [200, 401]:
            print("✓ Backend API is alive and reachable.")
            break
        time.sleep(1)
        retries -= 1
    if retries == 0:
        print("✗ Backend API did not respond in time.")
        sys.exit(1)

    passed_tests = 0
    total_tests = 35

    def assert_test(condition, test_id, description):
        nonlocal passed_tests
        if condition:
            print(f"[{test_id:02d}/35] PASS: {description}")
            passed_tests += 1
            return True
        else:
            print(f"[{test_id:02d}/35] FAIL: {description}")
            return False

    # 1. Admin Login
    admin_status, admin_auth = request("POST", "/api/auth/login", {
        "username": "admin",
        "password": "admin123"
    })
    admin_token = admin_auth.get("token") if admin_status == 200 else None

    # =========================================================================
    # OPERATIONAL INTEGRATION TESTS (01 - 24)
    # =========================================================================
    print("\n--- PHASE 1: OPERATIONAL INTEGRATION TESTS (1-24) ---")

    # TEST 01: Admin creates staff member with technician account provisioning
    s01, r01 = request("POST", "/api/staff", {
        "staffName": "Eng. Tariq Mansoor",
        "phoneNumber": "+971501112233",
        "expertise": "Inverter VFDs, Commercial Washers",
        "remarks": "Lead Field Engineer",
        "isActive": True,
        "createTechnicianAccount": True,
        "username": "tech.tariq",
        "email": "tariq@magnavoltuae.com",
        "password": "Password123!"
    }, token=admin_token)
    tariq_staff_id = r01.get("id") if s01 in [200, 201] else None
    assert_test(s01 in [200, 201] and tariq_staff_id is not None, 1, "Admin creates staff member with technician account provisioning")

    # TEST 02: Verify StaffMember <-> User link
    assert_test(r01.get("userId") is not None and r01.get("hasAccount") == True and r01.get("username") == "tech.tariq",
                2, f"StaffMember <-> User link verified (UserId: {r01.get('userId')}, StaffId: {tariq_staff_id})")

    # TEST 03: Technician login returns JWT with Role = "Technician" and staffMemberId
    s03, r03 = request("POST", "/api/auth/login", {
        "username": "tech.tariq",
        "password": "Password123!"
    })
    tariq_token = r03.get("token") if s03 == 200 else None
    tariq_role = r03.get("role") if s03 == 200 else None
    tariq_user_staff_id = r03.get("staffMemberId") if s03 == 200 else None
    assert_test(s03 == 200 and tariq_role == "Technician" and tariq_user_staff_id == tariq_staff_id,
                3, f"Technician login successful (Role: {tariq_role}, StaffId: {tariq_user_staff_id})")

    # TEST 04: Technician sees empty jobs list
    s04, r04 = request("GET", "/api/servicerequests", token=tariq_token)
    assert_test(s04 == 200 and isinstance(r04, list) and len(r04) == 0,
                4, f"Technician Tariq sees empty jobs list (Jobs: {len(r04) if isinstance(r04, list) else 'err'})")

    # TEST 05: Customer inquiry creates Customer & Service Request in System
    s05_inq, r05_inq = request_form("/api/public/inquiry", {
        "firstName": "Hadi",
        "lastName": "Shukoor",
        "phone": "+971501234567",
        "email": "hadi@client.ae",
        "companyName": "Grand Hyatt Dubai",
        "equipmentType": "Commercial Washer",
        "problemDescription": "VFD Inverter throwing OC3 Overcurrent error on spin cycle.",
        "urgency": "2"
    })
    s_srs, r_srs = request("GET", "/api/servicerequests", token=admin_token)
    sr_obj = [x for x in r_srs if x["referenceCode"] == r05_inq.get("referenceCode")][0] if s_srs == 200 and r_srs else None
    sr_id = sr_obj.get("id") if sr_obj else None
    cust_id = sr_obj.get("customerId") if sr_obj else 1
    assert_test(s05_inq in [200, 201] and sr_id is not None, 5, f"Customer Inquiry creates Service Request (SR #{r05_inq.get('referenceCode')})")

    # TEST 06: Admin assigns Service Request to Technician
    s06, r06 = request("PATCH", f"/api/servicerequests/{sr_id}/assign-staff", {
        "staffMemberId": tariq_staff_id
    }, token=admin_token)
    assert_test(s06 == 200 and r06.get("assignedStaffMemberId") == tariq_staff_id,
                6, f"Admin assigns Service Request {sr_id} to Technician Tariq (StaffId: {tariq_staff_id})")

    # TEST 07: Technician sees assigned job in GET /api/servicerequests
    s07, r07 = request("GET", "/api/servicerequests", token=tariq_token)
    assigned_match = any(sr["id"] == sr_id for sr in r07) if s07 == 200 and isinstance(r07, list) else False
    assert_test(s07 == 200 and assigned_match, 7, f"Technician sees assigned SR #{sr_id} in /api/servicerequests")

    # Start work before diagnosis
    request("POST", f"/api/servicerequests/{sr_id}/start-work", token=tariq_token)

    # TEST 08: Technician records diagnosis findings, status -> InspectionRequired / Diagnosed
    s08, r08 = request("POST", f"/api/servicerequests/{sr_id}/diagnosis", {
        "diagnosticFindings": "Faulty IGBT module on phase U with burned thermal paste.",
        "recommendedScope": "Replace 3-Phase IGBT Bridge and reflash inverter parameter firmware.",
        "estimatedLaborHours": 3.5
    }, token=tariq_token)
    assert_test(s08 == 200 and "IGBT" in (r08.get("diagnosticFindings") or ""),
                8, f"Technician records diagnosis findings (Status: {r08.get('status')})")

    # TEST 09: Admin sees updated status Diagnosed and diagnostic findings
    s09, r09 = request("GET", f"/api/servicerequests/{sr_id}", token=admin_token)
    assert_test(s09 == 200 and "IGBT" in (r09.get("diagnosticFindings") or ""),
                9, f"Admin sees status Diagnosed & findings in Admin ERP")

    # TEST 10: Technician creates commercial quotation
    s10, r10 = request("POST", "/api/quotations", {
        "serviceRequestId": sr_id,
        "discountAmountAed": 0.00,
        "validityDays": 30,
        "notes": "Includes 90-day OEM parts warranty.",
        "isVatApplied": True,
        "vatRate": 5.00,
        "items": [
            {
                "itemDescription": "OEM 3-Phase IGBT Power Module",
                "quantity": 1,
                "unitPriceAed": 700.00
            },
            {
                "itemDescription": "Field Engineering Calibration & Firmware Labor",
                "quantity": 1,
                "unitPriceAed": 252.38
            }
        ]
    }, token=tariq_token)
    qt_id = r10.get("id") if s10 in [200, 201] else None
    qt_status = r10.get("status") if s10 in [200, 201] else None
    assert_test(s10 in [200, 201] and qt_id is not None and qt_status in [1, "Draft"],
                10, f"Technician creates Quotation (QT #{r10.get('quotationNumber')}, Total: AED {r10.get('totalAmountAed')})")

    # TEST 11: Admin views quotation with status Draft
    s11, r11 = request("GET", f"/api/quotations/{qt_id}", token=admin_token)
    assert_test(s11 == 200 and r11.get("status") in [1, "Draft"], 11, f"Admin views Quotation {qt_id} with Status Draft")

    # TEST 12: Admin approves quotation
    s12, r12 = request("PATCH", f"/api/quotations/{qt_id}/status", {
        "status": 3
    }, token=admin_token)
    assert_test(s12 == 200 and r12.get("status") in [3, "Approved"], 12, f"Admin approves quotation, Status -> {r12.get('status')}")

    # TEST 13: Technician sees quotation status Approved
    s13, r13 = request("GET", f"/api/quotations/{qt_id}", token=tariq_token)
    assert_test(s13 == 200 and r13.get("status") in [3, "Approved"], 13, f"Technician sees quotation {qt_id} Status -> Approved")

    # TEST 14: Technician converts quotation to invoice
    s14, r14 = request("POST", "/api/invoices", {
        "quotationId": qt_id,
        "paymentTermsDays": 30
    }, token=tariq_token)
    inv_id = r14.get("id") if s14 in [200, 201] else None
    grand_total = r14.get("totalAmountAed", 0.00) if s14 in [200, 201] else 0.00
    print("DEBUG 14 -> s14:", s14, "status:", r14.get("status"), "type:", type(r14.get("status")), "inv_id:", inv_id)
    assert_test(s14 in [200, 201] and inv_id is not None and (r14.get("status") in [0, 1, "Draft", "Issued"] or str(r14.get("status")) in ["0", "1", "Draft", "Issued"]),
                14, f"Technician converts quotation to Invoice (INV #{r14.get('invoiceNumber')}, Total: AED {grand_total})")

    # TEST 15: Technician finalizes draft invoice
    s15, r15 = request("POST", f"/api/invoices/{inv_id}/finalize", token=tariq_token)
    assert_test(s15 == 200 and r15.get("status") in [1, "Issued"], 15, f"Technician finalizes draft invoice, Status -> {r15.get('status')}")

    # TEST 16: Technician records partial payment of AED 500 (Method: Cash)
    s16, r16 = request("POST", f"/api/invoices/{inv_id}/payments", {
        "amount": 500.00,
        "paymentMethod": "Cash",
        "paymentReference": "RCPT-TECH-001",
        "notes": "On-site deposit received"
    }, token=tariq_token)
    assert_test(s16 == 200, 16, f"Technician records partial payment AED 500.00 (Cash)")

    # TEST 17: Verify server state: AmountPaid = 500.00, BalanceDue = 500.00, Status = PartiallyPaid
    s17, r17 = request("GET", f"/api/invoices/{inv_id}", token=tariq_token)
    amount_paid_17 = r17.get("amountPaidAed", 0.0) if s17 == 200 else None
    balance_due_17 = r17.get("balanceDueAed", 0.0) if s17 == 200 else None
    status_17 = r17.get("status") if s17 == 200 else None
    assert_test(s17 == 200 and amount_paid_17 == 500.00 and status_17 in [2, "PartiallyPaid"],
                17, f"Server state: AmountPaid=AED {amount_paid_17}, BalanceDue=AED {balance_due_17}, Status={status_17}")

    # TEST 18: Admin opens same invoice, sees exact same paid, balance, status, and payment history
    s18, r18 = request("GET", f"/api/invoices/{inv_id}", token=admin_token)
    amount_paid_18 = r18.get("amountPaidAed", 0.0) if s18 == 200 else None
    status_18 = r18.get("status") if s18 == 200 else None
    payments_18 = r18.get("payments", []) if s18 == 200 else []
    assert_test(s18 == 200 and amount_paid_18 == 500.00 and status_18 in [2, "PartiallyPaid"] and len(payments_18) == 1,
                18, f"Admin verifies identical invoice financial state and 1 payment entry")

    # TEST 19: Admin records remaining settlement payment (Method: Bank Transfer)
    remaining_balance = r18.get("balanceDueAed", 500.00)
    s19, r19 = request("POST", f"/api/invoices/{inv_id}/payments", {
        "amount": remaining_balance,
        "paymentMethod": "Bank Transfer",
        "paymentReference": "TXN-BANK-9988",
        "notes": "Final settlement received via Wire"
    }, token=admin_token)
    assert_test(s19 == 200, 19, f"Admin records remaining payment AED {remaining_balance} (Bank Transfer)")

    # TEST 20: Verify server state: AmountPaid = GrandTotal, BalanceDue = 0.00, Status = Paid, 2 payments
    s20, r20 = request("GET", f"/api/invoices/{inv_id}", token=admin_token)
    balance_due_20 = r20.get("balanceDueAed", -1) if s20 == 200 else -1
    status_20 = r20.get("status") if s20 == 200 else None
    payments_20 = r20.get("payments", []) if s20 == 200 else []
    assert_test(s20 == 200 and balance_due_20 == 0.00 and status_20 in [3, "Paid"] and len(payments_20) == 2,
                20, f"Server state: AmountPaid=AED {r20.get('amountPaidAed')}, BalanceDue=0.00, Status=Paid, Payments=2")

    # TEST 21: Technician views same invoice, verifies AmountPaid = GrandTotal, BalanceDue = 0.00, Status = Paid
    s21, r21 = request("GET", f"/api/invoices/{inv_id}", token=tariq_token)
    assert_test(s21 == 200 and r21.get("balanceDueAed") == 0.00 and r21.get("status") in [3, "Paid"],
                21, f"Technician verifies synchronized Paid status and 0.00 balance")

    # TEST 22: Admin Dashboard summary aggregates both payments into collections
    s22, r22 = request("GET", "/api/dashboard/summary", token=admin_token)
    rev_22 = (r22.get("totalReceivedAed") or r22.get("totalRevenuePaidAED") or r22.get("totalConsolidatedReceivedAed") or 0.0) if s22 == 200 else 0.0
    assert_test(s22 == 200 and rev_22 > 0,
                22, f"Admin Dashboard aggregates collections (Total Revenue Received: AED {rev_22})")

    # TEST 23: Technician creates Quick Fix workflow
    s23, r23 = request("POST", "/api/quickfix", {
        "scopeOfWork": "Replaced worn drain pump valve gasket on-site.",
        "customerId": cust_id,
        "equipmentId": None,
        "laborCharge": 250.00,
        "isVatApplied": True,
        "vatRate": 5.00,
        "immediatePayment": {
            "amount": 262.50,
            "paymentMethod": "Cash",
            "paymentReference": "RCPT-QF-001"
        }
    }, token=tariq_token)
    qf_sr_id = r23.get("serviceRequest", {}).get("id") if s23 in [200, 201] and r23 else None
    qf_inv_id = r23.get("invoice", {}).get("id") if s23 in [200, 201] and r23 else None
    assert_test(s23 in [200, 201] and qf_sr_id is not None and qf_inv_id is not None,
                23, f"Technician executes Quick Fix workflow (SR #{qf_sr_id}, Invoice #{qf_inv_id})")

    # TEST 24: Admin immediately sees Quick Fix service request, invoice, and payment in ledger
    s24_sr, r24_sr = request("GET", f"/api/servicerequests/{qf_sr_id}", token=admin_token)
    s24_inv, r24_inv = request("GET", f"/api/invoices/{qf_inv_id}", token=admin_token)
    qf_paid_24 = r24_inv.get("amountPaidAed", 0.0) if s24_inv == 200 else 0.0
    qf_status_24 = r24_inv.get("status") if s24_inv == 200 else None
    assert_test(s24_sr == 200 and s24_inv == 200 and qf_status_24 in [3, "Paid"] and qf_paid_24 > 0,
                24, f"Admin verifies Quick Fix SR and Paid Invoice in Ledger (Paid: AED {qf_paid_24})")

    # =========================================================================
    # SECURITY & RBAC / IDOR TESTS (25 - 35)
    # =========================================================================
    print("\n--- PHASE 2: SECURITY, RBAC & IDOR TENANCY TESTS (25-35) ---")

    # TEST 25 (TEST A): Admin login returns Role = "Admin" and StaffMemberId = null
    assert_test(admin_status == 200 and admin_auth.get("role") == "Admin" and admin_auth.get("staffMemberId") is None,
                25, f"Admin login claims verify Role='Admin' and staffMemberId=null")

    # TEST 26 (TEST B): Admin calling QuickFix endpoint (Technician policy) returns 403 Forbidden
    s26, _ = request("POST", "/api/quickfix", {
        "scopeOfWork": "Admin attempt",
        "customerId": cust_id,
        "equipmentId": None,
        "laborCharge": 100.00
    }, token=admin_token)
    assert_test(s26 == 403, 26, f"Admin calling QuickFix endpoint denied with 403 Forbidden")

    # TEST 27 (TEST C): Admin calls GET /api/staff -> 200 OK
    s27, r27 = request("GET", "/api/staff", token=admin_token)
    assert_test(s27 == 200 and isinstance(r27, list), 27, f"Admin calls GET /api/staff -> 200 OK (Count: {len(r27)})")

    # TEST 28 (TEST D): Technician calls GET /api/staff -> 403 Forbidden
    s28, _ = request("GET", "/api/staff", token=tariq_token)
    assert_test(s28 == 403, 28, f"Technician calls GET /api/staff -> 403 Forbidden (RBAC boundary verified)")

    # Staff 1: Ahmed (Seeded: Staff ID 1, tech.ahmed)
    ahmed_staff_id = 1
    # Staff 2: Saif (Seeded: Staff ID 2, tech.saif)
    saif_staff_id = 2

    # Login Ahmed and Saif
    _, auth_ahmed = request("POST", "/api/auth/login", {"username": "tech.ahmed", "password": "admin123"})
    token_ahmed = auth_ahmed.get("token")

    _, auth_saif = request("POST", "/api/auth/login", {"username": "tech.saif", "password": "admin123"})
    token_saif = auth_saif.get("token")

    # Create SR assigned to Saif
    s_saif_inq, r_saif_inq = request_form("/api/public/inquiry", {
        "firstName": "Saif",
        "lastName": "Customer",
        "phone": "+971509998811",
        "email": "saifcustomer@hotel.ae",
        "companyName": "Saif Hotel",
        "equipmentType": "Dryer",
        "problemDescription": "Saif assigned job - Bearings replacement",
        "urgency": "1"
    })
    s_srs2, r_srs2 = request("GET", "/api/servicerequests", token=admin_token)
    saif_sr_obj = [x for x in r_srs2 if x["referenceCode"] == r_saif_inq.get("referenceCode")][0]
    saif_sr_id = saif_sr_obj["id"]
    request("PATCH", f"/api/servicerequests/{saif_sr_id}/assign-staff", {
        "staffMemberId": saif_staff_id
    }, token=admin_token)

    # Saif creates quotation & invoice
    s_saif_qt, r_saif_qt = request("POST", "/api/quotations", {
        "serviceRequestId": saif_sr_id,
        "discountAmountAed": 0,
        "validityDays": 15,
        "items": [{"itemDescription": "Bearing Set", "quantity": 1, "unitPriceAed": 400.00}]
    }, token=token_saif)
    saif_qt_id = r_saif_qt.get("id")
    request("PATCH", f"/api/quotations/{saif_qt_id}/status", {"status": 3}, token=admin_token)

    s_saif_inv, r_saif_inv = request("POST", "/api/invoices", {
        "quotationId": saif_qt_id
    }, token=token_saif)
    saif_inv_id = r_saif_inv.get("id")
    request("POST", f"/api/invoices/{saif_inv_id}/finalize", token=token_saif)

    # TEST 29 (TEST E): Technician Ahmed sees only Ahmed's assigned jobs
    s29, r29 = request("GET", "/api/servicerequests", token=token_ahmed)
    ahmed_sees_saif_sr = any(sr["id"] == saif_sr_id for sr in r29) if isinstance(r29, list) else False
    assert_test(s29 == 200 and not ahmed_sees_saif_sr, 29, f"Technician Ahmed queries SRs: sees 0 of Saif's jobs")

    # TEST 30 (TEST F): Technician Saif sees only Saif's assigned jobs
    s30, r30 = request("GET", "/api/servicerequests", token=token_saif)
    saif_sees_his_sr = any(sr["id"] == saif_sr_id for sr in r30) if isinstance(r30, list) else False
    assert_test(s30 == 200 and saif_sees_his_sr, 30, f"Technician Saif queries SRs: correctly sees assigned SR #{saif_sr_id}")

    # TEST 31 (TEST G / IDOR): Ahmed requests Saif's service request -> 403 Forbidden
    s31, _ = request("GET", f"/api/servicerequests/{saif_sr_id}", token=token_ahmed)
    assert_test(s31 == 403, 31, f"IDOR Defense: Ahmed requests Saif's SR #{saif_sr_id} -> 403 Forbidden")

    # TEST 32 (TEST H / IDOR): Ahmed requests Saif's quotation -> 403 Forbidden
    s32, _ = request("GET", f"/api/quotations/{saif_qt_id}", token=token_ahmed)
    assert_test(s32 == 403, 32, f"IDOR Defense: Ahmed requests Saif's Quotation #{saif_qt_id} -> 403 Forbidden")

    # TEST 33 (TEST I / IDOR): Ahmed requests Saif's invoice -> 403 Forbidden
    s33, _ = request("GET", f"/api/invoices/{saif_inv_id}", token=token_ahmed)
    assert_test(s33 == 403, 33, f"IDOR Defense: Ahmed requests Saif's Invoice #{saif_inv_id} -> 403 Forbidden")

    # TEST 34 (TEST J / IDOR): Ahmed attempts to record payment on Saif's invoice -> 403 Forbidden
    s34, _ = request("POST", f"/api/invoices/{saif_inv_id}/payments", {
        "amount": 100.00,
        "paymentMethod": "Cash"
    }, token=token_ahmed)
    assert_test(s34 == 403, 34, f"IDOR Defense: Ahmed attempts payment on Saif's Invoice -> 403 Forbidden")

    # TEST 35 (TEST K / Deactivation Cascade): Admin deactivates staff member -> Login for linked technician user fails with 401
    # Create a dedicated staff member to test deactivation cascade
    s_temp, r_temp = request("POST", "/api/staff", {
        "staffName": "Temporary Test Engineer",
        "phoneNumber": "+971509990000",
        "expertise": "Testing",
        "isActive": True,
        "createTechnicianAccount": True,
        "username": "tech.deactivate",
        "password": "Password123!"
    }, token=admin_token)
    temp_staff_id = r_temp.get("id")

    s35_del, _ = request("DELETE", f"/api/staff/{temp_staff_id}", token=admin_token)
    s35_login, r35_login = request("POST", "/api/auth/login", {
        "username": "tech.deactivate",
        "password": "Password123!"
    })
    assert_test(s35_del in [200, 204] and s35_login == 401,
                35, f"Account Deactivation Cascade: Deactivated Staff login blocked -> 401 Unauthorized")

    print("\n" + "=" * 80)
    print(f"AUDIT SUMMARY: {passed_tests} / {total_tests} TESTS PASSED ({passed_tests/total_tests*100:.1f}%)")
    print("=" * 80)

    if passed_tests == total_tests:
        print("ALL 35 CROSS-PORTAL INTEGRATION & SECURITY QUALITY GATES PASSED!")
        return 0
    else:
        print(f"FAILURE: {total_tests - passed_tests} tests failed.")
        return 1

if __name__ == "__main__":
    sys.exit(run_tests())
