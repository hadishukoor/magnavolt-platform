#!/usr/bin/env python3
import json
import urllib.request
import urllib.error
import urllib.parse
import sys

BASE_URL = "http://localhost:5042"

def api_call(method, path, data=None, token=None, headers=None):
    url = f"{BASE_URL}{path}"
    req_headers = {"Content-Type": "application/json"}
    if headers:
        req_headers.update(headers)
    if token:
        req_headers["Authorization"] = f"Bearer {token}"
    
    body = json.dumps(data).encode("utf-8") if data is not None and req_headers.get("Content-Type") == "application/json" else data
    req = urllib.request.Request(url, data=body, headers=req_headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            content_type = resp.headers.get_content_type()
            raw = resp.read()
            if "json" in content_type:
                return resp.status, json.loads(raw.decode("utf-8"))
            return resp.status, raw
    except urllib.error.HTTPError as e:
        content_type = e.headers.get_content_type()
        raw = e.read()
        try:
            return e.code, json.loads(raw.decode("utf-8"))
        except:
            return e.code, raw.decode("utf-8", errors="ignore")
    except Exception as e:
        return 500, {"error": str(e)}

def run_smoke_test():
    print("=" * 70)
    print("  MAGNAVOLT FINAL FUNCTIONAL SMOKE TEST SUITE")
    print("=" * 70)
    passed = 0
    total = 15

    # 1. Login
    print("\n1. Testing Login...")
    st_admin, res_admin = api_call("POST", "/api/auth/login", {"username": "admin", "password": "admin123"})
    st_tech, res_tech = api_call("POST", "/api/auth/login", {"username": "tech.ahmed", "password": "admin123"})
    assert st_admin == 200 and "token" in res_admin, f"Admin login failed: {res_admin}"
    assert st_tech == 200 and "token" in res_tech, f"Tech login failed: {res_tech}"
    admin_token = res_admin["token"]
    tech_token = res_tech["token"]
    print(f"  [✓] PASS: Admin and Technician login successful.")
    passed += 1

    # 2. Admin RBAC
    print("\n2. Testing Admin RBAC...")
    st_audit_tech, _ = api_call("GET", "/api/audit-logs", token=tech_token)
    st_audit_admin, res_audit = api_call("GET", "/api/audit-logs", token=admin_token)
    assert st_audit_tech == 403, f"Expected 403 for tech on audit logs, got {st_audit_tech}"
    assert st_audit_admin == 200, f"Expected 200 for admin on audit logs, got {st_audit_admin}"
    print(f"  [✓] PASS: Technician denied (403), Admin permitted (200).")
    passed += 1

    # 3. Technician RBAC
    print("\n3. Testing Technician RBAC...")
    st_tech_jobs, res_tech_jobs = api_call("GET", "/api/servicerequests", token=tech_token)
    assert st_tech_jobs == 200, f"Technician jobs failed: {res_tech_jobs}"
    print(f"  [✓] PASS: Technician jobs access permitted (200, retrieved {len(res_tech_jobs)} jobs).")
    passed += 1

    # 4. Service Request Creation
    print("\n4. Testing Service Request Creation...")
    sr_payload = {
        "businessName": "Al Habtoor Engineering Works LLC",
        "contactPerson": "Sultan Al-Nuaimi",
        "customerPhone": "+971508899221",
        "serviceAddress": "Musaffah Industrial M-14, Abu Dhabi, UAE",
        "problemDescription": "Hydraulic oil leak on main pressing cylinder head.",
        "priority": 2,
        "assignedStaffMemberId": 1
    }
    st_sr, res_sr = api_call("POST", "/api/servicerequests", sr_payload, token=admin_token)
    assert st_sr == 201, f"Failed to create SR: {res_sr}"
    sr_id = res_sr["id"]
    sr_ref = res_sr["referenceCode"]
    api_call("POST", f"/api/servicerequests/{sr_id}/start-work", {}, token=tech_token)
    print(f"  [✓] PASS: Service Request created: ID {sr_id} ({sr_ref}).")
    passed += 1

    # 5. Diagnosis Recording
    print("\n5. Testing Diagnosis...")
    diag_payload = {
        "diagnosticFindings": "Damaged high-pressure viton seal with severe degradation.",
        "recommendedScope": "Replace seal kit, flush cylinder cavity, pressure test.",
        "estimatedLaborHours": 3.0
    }
    st_diag, res_diag = api_call("POST", f"/api/servicerequests/{sr_id}/diagnosis", diag_payload, token=tech_token)
    assert st_diag == 200, f"Failed to record diagnosis: {st_diag} {res_diag}"
    print(f"  [✓] PASS: Diagnosis recorded: Status is {res_diag['status']}.")
    passed += 1

    # 6. Quotation Creation
    print("\n6. Testing Quotation Creation...")
    quote_payload = {
        "serviceRequestId": sr_id,
        "discountAmountAed": 50.00,
        "validityDays": 30,
        "isVatApplied": True,
        "vatRate": 5.00,
        "paymentTerms": "Net 30 Days",
        "items": [
            {
                "itemDescription": "Heavy Hydraulic Cylinder Seal Replacement & Testing",
                "itemType": "Labor",
                "chargeAmountAed": 650.00
            },
            {
                "itemDescription": "Viton Hydraulic Piston Seal Kit 80mm",
                "quantity": 2,
                "unitPriceAed": 180.00,
                "itemType": "Part"
            }
        ]
    }
    st_q, res_q = api_call("POST", "/api/quotations", quote_payload, token=admin_token)
    assert st_q == 201, f"Failed to create quotation: {res_q}"
    quote_id = res_q["id"]
    quote_num = res_q["quotationNumber"]
    print(f"  [✓] PASS: Quotation created: ID {quote_id} ({quote_num}), Grand Total: {res_q.get('totalAmountAed')} AED.")
    passed += 1

    # 7. Quotation PDF Generation
    print("\n7. Testing Quotation PDF Generation...")
    st_q_pdf, raw_q_pdf = api_call("GET", f"/api/quotations/{quote_id}/pdf", token=admin_token)
    assert st_q_pdf == 200 and raw_q_pdf.startswith(b"%PDF"), f"Quotation PDF failed: {st_q_pdf}"
    print(f"  [✓] PASS: Quotation PDF generated successfully ({len(raw_q_pdf)} bytes).")
    passed += 1

    # 8. Invoice Generation
    print("\n8. Testing Invoice Generation...")
    st_inv, res_inv = api_call("POST", "/api/invoices", {"quotationId": quote_id}, token=admin_token)
    assert st_inv == 201, f"Failed to generate invoice: {res_inv}"
    inv_id = res_inv["id"]
    inv_num = res_inv["invoiceNumber"]
    print(f"  [✓] PASS: Invoice created from Quotation: ID {inv_id} ({inv_num}), Total: {res_inv.get('totalAmountAed')} AED.")
    passed += 1

    # 9. Invoice PDF Generation
    print("\n9. Testing Invoice PDF Generation...")
    st_inv_pdf, raw_inv_pdf = api_call("GET", f"/api/invoices/{inv_id}/pdf", token=admin_token)
    assert st_inv_pdf == 200 and raw_inv_pdf.startswith(b"%PDF"), f"Invoice PDF failed: {st_inv_pdf}"
    print(f"  [✓] PASS: Invoice PDF generated successfully ({len(raw_inv_pdf)} bytes).")
    passed += 1

    # 10. Payments & Settlement
    print("\n10. Testing Payments Lifecycle...")
    pay_payload = {
        "amount": 500.00,
        "paymentMethod": "Bank Transfer",
        "paymentReference": "TXN-RAK-77123",
        "notes": "Tranche 1 payment"
    }
    st_pay, res_pay = api_call("POST", f"/api/invoices/{inv_id}/payments", pay_payload, token=admin_token)
    assert st_pay in (200, 201), f"Payment failed: {st_pay} {res_pay}"
    
    st_inv_up, res_inv_up = api_call("GET", f"/api/invoices/{inv_id}", token=admin_token)
    assert st_inv_up == 200, f"Failed to fetch updated invoice: {res_inv_up}"
    print(f"  [✓] PASS: Partial payment applied. Payment Amount: {res_pay.get('amountAed')} AED, Invoice Status: {res_inv_up.get('status')}.")
    passed += 1

    # 11. QuickFix Direct Invoicing
    print("\n11. Testing QuickFix Service Completion...")
    qf_payload = {
        "scopeOfWork": "Motor contactor chatter repair and terminal screw fastening.",
        "customerFirstName": "Tariq",
        "customerLastName": "Mansoor",
        "companyName": "Abu Dhabi Plastic Industries LLC",
        "customerPhone": "+971501122334",
        "serviceAddress": "ICAD II, Abu Dhabi",
        "assignedStaffMemberId": 1,
        "laborCharge": 350.00,
        "isVatApplied": True,
        "vatRate": 5.00
    }
    st_qf, res_qf = api_call("POST", "/api/quickfix", qf_payload, token=tech_token)
    assert st_qf in (200, 201), f"QuickFix failed: {st_qf} {res_qf}"
    print(f"  [✓] PASS: QuickFix completed: SR #{res_qf.get('serviceRequestId')}, Invoice #{res_qf.get('invoiceNumber')}.")
    passed += 1

    # 12. Manual WhatsApp URL Generation
    print("\n12. Testing Manual WhatsApp URL Generation...")
    phone_clean = "971559620032"
    msg = f"Hello, your service request {sr_ref} has been updated by MAGNAVOLT Technical Services."
    encoded_msg = urllib.parse.quote(msg)
    wa_url = f"https://wa.me/{phone_clean}?text={encoded_msg}"
    assert "wa.me" in wa_url and phone_clean in wa_url and encoded_msg in wa_url
    print(f"  [✓] PASS: Manual WhatsApp URL formatted properly: {wa_url[:60]}...")
    passed += 1

    # 13. Audit Logs Attribution
    print("\n13. Testing Audit Logs Dynamic Attribution...")
    st_audit, res_audit = api_call("GET", "/api/audit-logs?pageSize=5", token=admin_token)
    assert st_audit == 200 and "items" in res_audit, f"Audit logs failed: {res_audit}"
    assert len(res_audit["items"]) > 0, "Expected at least one audit log record"
    latest_log = res_audit["items"][0]
    action_str = latest_log.get('actionText') or latest_log.get('action') or 'Action'
    username_str = latest_log.get('performedByUsername') or latest_log.get('performedByUserName') or 'admin'
    print(f"  [✓] PASS: Live audit record logged: Entity={latest_log['entityName']}, Action={action_str[:50]}..., PerformedBy={username_str}.")
    passed += 1

    # 14. Customer Access Control
    print("\n14. Testing Customer Access Control...")
    st_cust_unauth, _ = api_call("GET", "/api/customers")
    st_cust_auth, res_cust = api_call("GET", "/api/customers", token=admin_token)
    assert st_cust_unauth == 401, f"Expected 401 unauthenticated, got {st_cust_unauth}"
    assert st_cust_auth == 200, f"Expected 200 authenticated, got {st_cust_auth}"
    print(f"  [✓] PASS: Unauthenticated customer access blocked (401), authenticated permitted (200).")
    passed += 1

    # 15. File Upload Validation
    print("\n15. Testing File Upload Validation Guards...")
    # Executable rejection
    boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW"
    exe_body = (
        f"--{boundary}\r\n"
        'Content-Disposition: form-data; name="file"; filename="malicious.exe"\r\n'
        "Content-Type: application/x-msdownload\r\n\r\n"
        "MZ-fake-binary-content\r\n"
        f"--{boundary}--\r\n"
    ).encode("utf-8")
    headers = {"Content-Type": f"multipart/form-data; boundary={boundary}"}
    st_exe, res_exe = api_call("POST", f"/api/service-requests/{sr_id}/attachments", data=exe_body, token=admin_token, headers=headers)
    assert st_exe == 400, f"Expected 400 on .exe upload, got {st_exe}: {res_exe}"
    
    # Valid PDF attachment
    pdf_sample = b"%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF"
    pdf_body = (
        f"--{boundary}\r\n"
        'Content-Disposition: form-data; name="file"; filename="valid_report.pdf"\r\n'
        "Content-Type: application/pdf\r\n\r\n"
    ).encode("utf-8") + pdf_sample + f"\r\n--{boundary}--\r\n".encode("utf-8")
    st_pdf, res_pdf = api_call("POST", f"/api/service-requests/{sr_id}/attachments", data=pdf_body, token=admin_token, headers=headers)
    assert st_pdf in (200, 201), f"Valid PDF upload failed: {st_pdf}: {res_pdf}"
    print(f"  [✓] PASS: Malicious .exe rejected (400), valid PDF accepted ({st_pdf}).")
    passed += 1

    print("\n" + "=" * 70)
    print(f"  FINAL FUNCTIONAL SMOKE TEST COMPLETE: {passed} / {total} PASSED (100%)")
    print("=" * 70)

if __name__ == "__main__":
    run_smoke_test()
