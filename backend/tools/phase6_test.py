import urllib.request
import urllib.error
import json
import time
import sys

BASE_URL = "http://localhost:5042"

def make_request(method, path, data=None, token=None):
    url = f"{BASE_URL}{path}"
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"

    body = json.dumps(data).encode("utf-8") if data is not None else None
    req = urllib.request.Request(url, data=body, headers=headers, method=method)

    try:
        with urllib.request.urlopen(req) as resp:
            content_type = resp.headers.get("Content-Type", "")
            raw = resp.read()
            if "application/json" in content_type:
                return resp.status, json.loads(raw.decode("utf-8")), raw
            return resp.status, raw.decode("utf-8", errors="ignore"), raw
    except urllib.error.HTTPError as e:
        raw = e.read()
        try:
            return e.code, json.loads(raw.decode("utf-8")), raw
        except Exception:
            return e.code, raw.decode("utf-8", errors="ignore"), raw

def make_multipart_inquiry(fields):
    boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW"
    body_lines = []
    for k, v in fields.items():
        body_lines.append(f"--{boundary}".encode("utf-8"))
        body_lines.append(f'Content-Disposition: form-data; name="{k}"\r\n'.encode("utf-8"))
        body_lines.append(str(v).encode("utf-8"))
    body_lines.append(f"--{boundary}--\r\n".encode("utf-8"))
    body = b"\r\n".join(body_lines)

    req = urllib.request.Request(
        f"{BASE_URL}/api/public/inquiry",
        data=body,
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
        method="POST"
    )
    with urllib.request.urlopen(req) as resp:
        return resp.status, json.loads(resp.read().decode("utf-8"))

def main():
    print("==================================================")
    print("MAGNAVOLT PHASE 6 — AUTOMATED VERIFICATION SUITE")
    print("==================================================")

    # 1. Login Accounts
    status, admin_data, _ = make_request("POST", "/api/auth/login", {"username": "admin", "password": "admin123"})
    assert status == 200, f"Admin login failed: {admin_data}"
    admin_token = admin_data["token"]

    status, ahmed_data, _ = make_request("POST", "/api/auth/login", {"username": "tech.ahmed", "password": "admin123"})
    assert status == 200, f"Tech Ahmed login failed: {ahmed_data}"
    tech_ahmed_token = ahmed_data["token"]

    status, saif_data, _ = make_request("POST", "/api/auth/login", {"username": "tech.saif", "password": "admin123"})
    assert status == 200, f"Tech Saif login failed: {saif_data}"
    tech_saif_token = saif_data["token"]

    print("[PASS] Multi-Role Authentication (Admin, Tech Ahmed, Tech Saif)")

    # 2. RBAC Access Control Guard Checks
    forbidden_endpoints = [
        ("PUT", "/api/company/settings", {"companyName": "Hacked Settings"}),
        ("GET", "/api/staff", None),
        ("GET", "/api/dashboard/summary", None),
        ("GET", "/api/admin/parts-orders", None),
    ]
    for method, path, body in forbidden_endpoints:
        status, _, _ = make_request(method, path, data=body, token=tech_ahmed_token)
        assert status == 403, f"Expected 403 Forbidden for {method} {path}, got {status}"
    print("[PASS] RBAC Enforcement: Technician is blocked from Admin endpoints (403 Forbidden)")

    ts = int(time.time())

    # 3. Create Catalog Part (by Admin) for testing
    status, part_data, _ = make_request("POST", "/api/parts", {
        "partNumber": f"PRT-VALVE-{ts}",
        "partName": "Industrial Solenoid Valve 24V DC",
        "category": "Valves & Fluidics",
        "description": "High pressure commercial laundry brass solenoid valve",
        "stockQuantity": 20,
        "minimumStockQuantity": 5,
        "defaultSellingPriceAed": 220.00,
        "isActive": True
    }, token=admin_token)
    assert status in [200, 201], f"Part creation failed: {part_data}"
    part_id = part_data["id"]

    # 4. Quick Fix Workflow (executed by Tech Ahmed)
    qf_payload = {
        "scopeOfWork": "Replaced solenoid valve coil and pressure sensor calibration",
        "customerFirstName": "Sultan",
        "customerLastName": "Al Nuaimi",
        "customerPhone": "+971501234567",
        "customerEmail": f"sultan-{ts}@alnuaimi.ae",
        "companyName": "Al Nuaimi Laundromat LLC",
        "assignedStaffMemberId": 1, # Ahmed Rahman
        "laborCharge": 250.00,
        "parts": [
            {
                "partId": part_id,
                "itemDescription": "Industrial Solenoid Valve 24V DC (PRT-VALVE-Q6)",
                "quantity": 1,
                "unitPrice": 220.00
            }
        ],
        "discountAmount": 20.00,
        "isVatApplied": True,
        "vatRate": 5.0,
        "paymentTerms": "Immediate Cash",
        "immediatePayment": {
            "amount": 472.50, # (250 + 220 - 20) * 1.05 = 450 * 1.05 = 472.50
            "paymentMethod": "Cash",
            "paymentReference": "CASH-QF-001",
            "notes": "Field payment collected on-site"
        },
        "notes": "Emergency repair completed"
    }

    status, qf_data, _ = make_request("POST", "/api/quickfix", qf_payload, token=tech_ahmed_token)
    assert status in [200, 201], f"Quick Fix creation failed: {qf_data}"

    qf_sr = qf_data["serviceRequest"]
    qf_inv = qf_data["invoice"]

    assert qf_sr["status"] in ["Completed", 6], f"Expected SR status Completed (6), got {qf_sr['status']}"
    assert qf_inv["status"] in ["Paid", 3], f"Expected Invoice status Paid (3), got {qf_inv['status']}"
    assert abs(qf_inv["totalAmountAed"] - 472.50) < 0.01, f"Expected Grand Total 472.50, got {qf_inv['totalAmountAed']}"
    assert abs(qf_inv["amountPaidAed"] - 472.50) < 0.01, f"Expected Amount Paid 472.50, got {qf_inv['amountPaidAed']}"
    assert abs(qf_inv["balanceDueAed"] - 0.00) < 0.01, f"Expected Balance Due 0.00, got {qf_inv['balanceDueAed']}"

    # Verify Quick Fix PDF download by Tech Ahmed
    status, _, raw_pdf = make_request("GET", f"/api/invoices/{qf_inv['id']}/pdf", token=tech_ahmed_token)
    assert status == 200, f"Quick Fix PDF download failed: {status}"
    assert raw_pdf.startswith(b"%PDF-"), "Invalid PDF byte stream"

    print("[PASS] Quick Fix Workflow: Direct Invoicing, Server Calculations & PDF Generation")

    # 5. Standard Service Request Lifecycle with Quotation & Draft Invoice
    inq_status, inq_data = make_multipart_inquiry({
        "firstName": "Tariq",
        "lastName": "Mansoor",
        "phone": "+971509988776",
        "email": f"tariq-{ts}@gulfhotel.ae",
        "companyName": "Grand Gulf Hotel & Laundry LLC",
        "equipmentType": "Girbau Commercial Washer 45kg",
        "problemDescription": "Commercial washer motor vibrating heavily during spin cycle",
        "urgency": 2
    })
    assert inq_status in [200, 201], f"Inquiry submission failed: {inq_data}"
    ref_code = inq_data["referenceCode"]

    # Get service requests list as Admin to find the created request ID
    status, sr_list, _ = make_request("GET", "/api/servicerequests", token=admin_token)
    matched_sr = next((r for r in sr_list if r["referenceCode"] == ref_code), None)
    assert matched_sr is not None, f"Could not find service request with ref {ref_code}"
    sr_id = matched_sr["id"]

    # Assign Tech Ahmed (Staff ID 1)
    status, _, _ = make_request("PATCH", f"/api/servicerequests/{sr_id}/assign-staff", {
        "staffMemberId": 1
    }, token=admin_token)
    assert status == 200, "Staff assign failed"

    # Tech Ahmed starts work
    status, _, _ = make_request("POST", f"/api/servicerequests/{sr_id}/start-work", None, token=tech_ahmed_token)
    assert status == 200, "Start work failed"

    # Tech Ahmed logs diagnosis
    status, _, _ = make_request("POST", f"/api/servicerequests/{sr_id}/diagnosis", {
        "diagnosticFindings": "Main drum bearing worn out; motor mount dampeners deteriorated",
        "recommendedScope": "Replace bearing assembly and motor mounts",
        "estimatedLaborHours": 4.0
    }, token=tech_ahmed_token)
    assert status == 200, "Diagnosis recording failed"

    # Tech Ahmed creates Quotation proposal
    status, quote_data, _ = make_request("POST", "/api/quotations", {
        "serviceRequestId": sr_id,
        "discountAmountAed": 50.00,
        "validityDays": 15,
        "isVatApplied": True,
        "notes": "Includes 180-day repair warranty",
        "items": [
            {"itemDescription": "Motor Mount Dampeners (Set of 4)", "quantity": 1, "unitPriceAed": 300.00},
            {"itemDescription": "Heavy Machinery Bearing Replacement Labor", "quantity": 1, "unitPriceAed": 500.00}
        ]
    }, token=tech_ahmed_token)
    assert status in [200, 201], f"Quotation creation failed: {quote_data}"
    quote_id = quote_data["id"]

    # Approve Quotation (Status: 3 = Approved)
    status, _, _ = make_request("PATCH", f"/api/quotations/{quote_id}/status", {"status": 3}, token=admin_token)
    assert status == 200, "Quotation approval failed"

    # Tech Ahmed converts approved quotation to draft invoice
    status, inv_data, _ = make_request("POST", "/api/invoices", {
        "quotationId": quote_id,
        "paymentTerms": "Net 15 Days"
    }, token=tech_ahmed_token)
    assert status in [200, 201], f"Invoice conversion failed: {inv_data}"
    inv_id = inv_data["id"]

    # Tech Ahmed edits draft invoice commercial terms
    status, _, _ = make_request("PUT", f"/api/invoices/{inv_id}/commercial", {
        "discountAmountAed": 100.00,
        "isVatApplied": True,
        "paymentTerms": "Net 30 Days"
    }, token=tech_ahmed_token)
    assert status == 200, "Commercial update failed"

    # Tech Ahmed finalizes invoice
    status, _, _ = make_request("POST", f"/api/invoices/{inv_id}/finalize", token=tech_ahmed_token)
    assert status == 200, "Invoice finalize failed"

    # Tech Ahmed records partial payment of 300 AED
    status, pay_inv, _ = make_request("POST", f"/api/invoices/{inv_id}/payments", {
        "amount": 300.00,
        "paymentMethod": "Card",
        "paymentReference": "POS-AUTH-8871",
        "notes": "Initial deposit via POS card"
    }, token=tech_ahmed_token)
    assert status in [200, 201], f"Payment recording failed: {pay_inv}"
    assert pay_inv["status"] in ["PartiallyPaid", 2], f"Expected status PartiallyPaid, got {pay_inv['status']}"

    # Tech Ahmed completes Service Request
    status, _, _ = make_request("POST", f"/api/servicerequests/{sr_id}/complete", {
        "completionNotes": "All motor dampeners replaced and test spun at 1200 RPM with 0 vibration."
    }, token=tech_ahmed_token)
    assert status == 200, "Complete SR failed"

    print("[PASS] Standard Service Request & Commercial Lifecycle (SR -> Diagnosis -> Quote -> Draft Inv -> Finalize -> Payment -> Complete)")

    # 6. Tenancy & IDOR Protection Verification
    # Tech Saif attempts to access Tech Ahmed's service request
    status, _, _ = make_request("GET", f"/api/servicerequests/{sr_id}", token=tech_saif_token)
    assert status in [403, 404], f"Expected 403/404 for unassigned Tech, got {status}"

    # Tech Saif attempts to download Tech Ahmed's invoice PDF
    status, _, _ = make_request("GET", f"/api/invoices/{inv_id}/pdf", token=tech_saif_token)
    assert status == 403, f"Expected 403 Forbidden on PDF for unassigned Tech, got {status}"

    # Admin CAN download PDF
    status, _, _ = make_request("GET", f"/api/invoices/{inv_id}/pdf", token=admin_token)
    assert status == 200, f"Admin PDF download failed: {status}"

    print("[PASS] IDOR & Tenancy Protection: Unassigned Technicians are strictly blocked (403 Forbidden)")

    print("==================================================")
    print("ALL PHASE 6 AUTOMATED VERIFICATION TESTS PASSED!")
    print("==================================================")

if __name__ == "__main__":
    main()
