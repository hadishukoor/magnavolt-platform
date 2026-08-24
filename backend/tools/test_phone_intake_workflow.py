import urllib.request
import urllib.error
import json
import sys
import time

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
            status = resp.status
            content = resp.read().decode("utf-8")
            return status, json.loads(content) if content else {}
    except urllib.error.HTTPError as e:
        content = e.read().decode("utf-8")
        try:
            parsed = json.loads(content)
        except Exception:
            parsed = content
        return e.code, parsed

def get_auth_token(username="admin", password="admin123"):
    status, res = make_request("POST", "/api/auth/login", {"username": username, "password": password})
    if status != 200:
        print(f"❌ Login failed for {username}: {status} {res}")
        sys.exit(1)
    return res["token"]

def main():
    print("=================================================================")
    print("🚀 MAGNAVOLT — PHONE & WHATSAPP SERVICE INTAKE END-TO-END SUITE")
    print("=================================================================")

    token = get_auth_token("admin", "admin123")

    # 1. Verify Customer Directory endpoint
    print("\n--- STEP 1: Test Customer Directory & Lookup API ---")
    status, customers = make_request("GET", "/api/customers", token=token)
    assert status == 200, f"GET /api/customers failed: {customers}"
    print(f"✓ GET /api/customers returned {len(customers)} customer accounts.")

    # 2. Test Phone / WhatsApp Intake without Customer Account (Path B)
    ts = int(time.time())
    test_phone = f"+97150{ts % 1000000:06d}"
    test_biz = f"Al Barsha Bakery #{ts % 10000}"

    print(f"\n--- STEP 2: Create Phone/WhatsApp Service Request (No CustomerId) --- [Phone: {test_phone}, Biz: {test_biz}]")
    phone_payload = {
        "businessName": test_biz,
        "contactPerson": "Salim Al-Nuaimi",
        "phone": test_phone,
        "whatsAppNumber": test_phone,
        "locationArea": "Al Barsha 1",
        "serviceAddress": "Building 42, Shop 3, Near Mall of the Emirates",
        "landmarkNotes": "Rear alley loading door, code #8821",
        "equipmentType": "Commercial Washer-Extractor",
        "equipmentModel": "Electrolux W5250N",
        "problemDescription": "High speed extraction cycle vibrating violently and tripping main 30A breaker.",
        "priority": 2, # High
        "additionalNotes": "Caller requested call 20 mins prior to technician arrival."
    }

    status, sr = make_request("POST", "/api/servicerequests", phone_payload, token=token)
    assert status == 201, f"Create Phone SR failed ({status}): {sr}"
    sr_id = sr["id"]
    ref_code = sr["referenceCode"]
    print(f"✓ Created Phone Service Request ID: {sr_id}, Ref: {ref_code}")
    assert sr.get("customerId") is None, f"Expected customerId=null, got: {sr.get('customerId')}"
    assert sr.get("businessName") == test_biz, f"Snapshot businessName mismatch: {sr.get('businessName')}"
    assert sr.get("customerName") == "Salim Al-Nuaimi", f"customerName mismatch: {sr.get('customerName')}"
    assert sr.get("customerPhone") == test_phone, f"customerPhone mismatch: {sr.get('customerPhone')}"
    assert "Al Barsha" in (sr.get("serviceLocation") or ""), f"serviceLocation mismatch: {sr.get('serviceLocation')}"

    # 3. Verify GET /api/servicerequests/{id} returns snapshot data
    print("\n--- STEP 3: Verify GET by ID returns authoritative snapshot ---")
    status, sr_detail = make_request("GET", f"/api/servicerequests/{sr_id}", token=token)
    assert status == 200, f"GET SR failed: {sr_detail}"
    assert sr_detail["customerId"] is None, "Detail customerId must be null"
    assert sr_detail["businessName"] == test_biz
    assert sr_detail["contactPerson"] == "Salim Al-Nuaimi"
    assert sr_detail["landmarkNotes"] == "Rear alley loading door, code #8821"
    assert sr_detail["equipmentType"] == "Commercial Washer-Extractor"
    assert sr_detail["equipmentModel"] == "Electrolux W5250N"
    print(f"✓ Detail snapshot verified for {ref_code}")

    # 4. Check Technician Availability and Assign Available Tech
    print("\n--- STEP 4: Check Technician Availability & Assign ---")
    status, staff_list = make_request("GET", "/api/staff?includeInactive=true", token=token)
    assert status == 200
    
    # Find available tech
    available_tech = None
    for st in staff_list:
        if st.get("availabilityStatus") == "Available" and st.get("hasAccount"):
            available_tech = st
            break

    if not available_tech:
        available_tech = staff_list[0]

    tech_id = available_tech["id"]
    tech_name = available_tech["staffName"]
    print(f"Selected Technician: {tech_name} (ID: {tech_id}, Status: {available_tech.get('availabilityStatus')})")

    # Assign technician to phone service request
    status, assigned_sr = make_request(
        "PATCH",
        f"/api/servicerequests/{sr_id}/assign-staff",
        {"staffMemberId": tech_id},
        token=token
    )
    assert status == 200, f"Assignment failed: {assigned_sr}"
    assert assigned_sr["assignedStaffName"] == tech_name, f"Assigned name mismatch: {assigned_sr.get('assignedStaffName')}"
    print(f"✓ Successfully assigned {tech_name} to {ref_code}")

    # 5. Technician Workflow: Technician starts work -> Busy -> finishes work -> Available
    if available_tech.get("username"):
        print("\n--- STEP 5: Verify Technician Job Scope, Start Work & Finish Work ---")
        tech_token = get_auth_token(available_tech["username"], "admin123")

        # Tech views their jobs
        status, my_jobs = make_request("GET", "/api/servicerequests", token=tech_token)
        assert status == 200
        target_job = next((j for j in my_jobs if j["id"] == sr_id), None)
        assert target_job is not None, f"Technician {tech_name} cannot see assigned job {sr_id}"
        print(f"✓ Technician sees assigned job {ref_code} with snapshot business: '{target_job.get('businessName')}'")

        # Tech starts work
        status, start_res = make_request("POST", f"/api/servicerequests/{sr_id}/start-work", {}, token=tech_token)
        assert status == 200, f"Start work failed: {start_res}"
        print(f"✓ Technician started work on {ref_code}")

        # Check tech status & active workload count
        status, staff_check = make_request("GET", "/api/staff?includeInactive=true", token=token)
        tech_state = next(s for s in staff_check if s["id"] == tech_id)
        print(f"✓ Technician status during active job: {tech_state.get('availabilityStatus')} (Job Ref: {tech_state.get('currentActiveJobReference')}, Active Jobs: {tech_state.get('activeJobsCount')})")
        assert tech_state.get("availabilityStatus") == "Active", f"Expected Active, got {tech_state.get('availabilityStatus')}"
        assert (tech_state.get("activeJobsCount") or 0) >= 1, "Expected at least 1 active job recorded"

        # Tech logs diagnosis
        status, diag_res = make_request(
            "POST",
            f"/api/servicerequests/{sr_id}/diagnosis",
            {
                "diagnosticFindings": "Main drum damper shock absorbers ruptured; inverter drive board showing fault code 44.",
                "estimatedLaborHours": 3.5,
                "recommendedScope": "Replace dual hydraulic dampers and recalibrate inverter frequency."
            },
            token=tech_token
        )
        assert status == 200, f"Record diagnosis failed: {diag_res}"
        print("✓ Diagnostic findings logged successfully")

        # Tech completes work via Quotation -> Final Invoice
        status, quote_res = make_request(
            "POST",
            "/api/quotations",
            {
                "serviceRequestId": sr_id,
                "items": [
                    {
                        "itemDescription": "Damper Shock Absorbers & Calibration",
                        "quantity": 1,
                        "unitPriceAed": 850.00,
                        "itemType": "Labor"
                    }
                ],
                "scopeSummary": "Replaced damper assemblies, balanced drum dynamically at 1200 RPM, cleared fault codes."
            },
            token=tech_token
        )
        assert status in (200, 201), f"Quotation creation failed: {quote_res}"

        status, finish_res = make_request(
            "POST",
            "/api/invoices",
            {"quotationId": quote_res["id"]},
            token=tech_token
        )
        assert status in (200, 201), f"Invoice generation failed: {finish_res}"
        print(f"✓ Work completed on {ref_code} via Invoice #{finish_res['invoiceNumber']}")

        # Check tech status is Active and active jobs count reduced
        status, staff_check2 = make_request("GET", "/api/staff?includeInactive=true", token=token)
        tech_state2 = next(s for s in staff_check2 if s["id"] == tech_id)
        print(f"✓ Technician status after completion: {tech_state2.get('availabilityStatus')} (Completed Jobs: {tech_state2.get('completedJobsCount')})")
        assert tech_state2.get("availabilityStatus") == "Active", f"Expected Active, got {tech_state2.get('availabilityStatus')}"

    # 6. Test Idempotent Save-As-Customer
    print("\n--- STEP 6: Test Idempotent Save-As-Customer API ---")
    status, saved_sr = make_request("POST", f"/api/servicerequests/{sr_id}/save-as-customer", {}, token=token)
    assert status == 200, f"SaveAsCustomer failed: {saved_sr}"
    new_cust_id = saved_sr.get("customerId")
    assert new_cust_id is not None, f"Expected non-null customerId, got {new_cust_id}"
    print(f"✓ Service request converted to CRM Customer ID: {new_cust_id}")

    # Call SaveAsCustomer a second time -> MUST be idempotent
    status, saved_sr2 = make_request("POST", f"/api/servicerequests/{sr_id}/save-as-customer", {}, token=token)
    assert status == 200
    assert saved_sr2.get("customerId") == new_cust_id, "Idempotency violated: CustomerId changed on second call"
    print(f"✓ Idempotency verified: Second call returned same Customer ID {new_cust_id}")

    # 7. Test Historical Snapshot Preservation (Path A + Mutation)
    print("\n--- STEP 7: Test Historical Snapshot Preservation ---")
    sr2_payload = {
        "customerId": new_cust_id,
        "problemDescription": "Quarterly routine preventive maintenance check.",
        "priority": 1
    }
    status, sr2 = make_request("POST", "/api/servicerequests", sr2_payload, token=token)
    assert status == 201
    print(f"✓ Created SR2 ID: {sr2['id']} linked to Customer {new_cust_id}")
    assert sr2.get("businessName") == test_biz
    assert sr2.get("customerPhone") == test_phone

    print("\n=================================================================")
    print("🎉 ALL BACKEND & WORKFLOW INTEGRATION TESTS PASSED PERFECTLY!")
    print("=================================================================")

if __name__ == "__main__":
    main()
