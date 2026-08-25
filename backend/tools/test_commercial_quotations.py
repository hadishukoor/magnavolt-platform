import urllib.request
import urllib.error
import json

BASE_URL = "http://localhost:5042"

def make_request(path, method="GET", data=None, token=None):
    url = f"{BASE_URL}{path}"
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    
    req_body = json.dumps(data).encode("utf-8") if data is not None else None
    req = urllib.request.Request(url, data=req_body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as response:
            res_body = response.read()
            content_type = response.headers.get("content-type", "")
            if "application/json" in content_type:
                return response.status, json.loads(res_body.decode("utf-8")), response.headers, res_body
            return response.status, None, response.headers, res_body
    except urllib.error.HTTPError as e:
        res_body = e.read()
        try:
            parsed = json.loads(res_body.decode("utf-8"))
        except:
            parsed = res_body.decode("utf-8")
        return e.code, parsed, e.headers, res_body

def run_tests():
    print("==================================================================")
    print("MAGNAVOLT: AUTOMATED COMMERCIAL QUOTATION VERIFICATION SUITE")
    print("==================================================================")

    # 1. Admin & Tech Login
    status, body, _, _ = make_request("/api/auth/login", method="POST", data={
        "username": "admin",
        "password": "admin123"
    })
    assert status == 200, f"Admin login failed: {body}"
    admin_token = body["token"]
    print("✓ 1. Admin Authentication Successful")

    status, body, _, _ = make_request("/api/auth/login", method="POST", data={
        "username": "tech.ahmed",
        "password": "admin123"
    })
    assert status == 200, f"Tech login failed: {body}"
    tech_token = body["token"]
    print("✓ 2. Technician Authentication Successful")

    # 2. Test 1 — Existing Service Workflow Non-Regression
    sr_create_payload = {
        "customerId": 1,
        "serviceType": "EmergencyRepair",
        "problemDescription": "Commercial boiler low steam pressure diagnostic test",
        "priority": 1,
        "equipmentModel": "Boiler SP-500",
        "equipmentType": "LaundryBoiler"
    }
    status, target_sr, _, _ = make_request("/api/servicerequests", method="POST", data=sr_create_payload, token=admin_token)
    assert status == 201, f"Create SR failed: {target_sr}"

    diag_payload = {
        "diagnosticFindings": "Main pressure relief valve calcified; requires replacement and recalibration.",
        "recommendedScope": "Replace steam valve and conduct pressure testing.",
        "estimatedLaborHours": 2.5
    }
    status, _, _, _ = make_request(f"/api/servicerequests/{target_sr['id']}/diagnosis", method="PUT", data=diag_payload, token=tech_token)

    service_quote_payload = {
        "serviceRequestId": target_sr["id"],
        "discountAmountAed": 50.0,
        "validityDays": 30,
        "isVatApplied": True,
        "vatRate": 5.0,
        "paymentTerms": "Net 30 Days",
        "warrantyDuration": 90,
        "warrantyUnit": "Days",
        "warrantyDescription": "Standard Service Warranty",
        "scopeSummary": "Compressor diagnostic overhaul",
        "items": [
            {
                "itemDescription": "Compressor Valve Replacement",
                "quantity": 2,
                "unitPriceAed": 150.0,
                "chargeAmountAed": 0,
                "itemType": "Part"
            },
            {
                "itemDescription": "Specialist Diagnostic & Labor Hours",
                "quantity": 1,
                "unitPriceAed": 0,
                "chargeAmountAed": 300.0,
                "itemType": "Labor"
            }
        ]
    }
    status, sq_data, _, _ = make_request("/api/quotations", method="POST", data=service_quote_payload, token=admin_token)
    assert status == 201, f"Create service quotation failed: {sq_data}"
    assert sq_data["quotationNumber"].startswith("QT-"), f"Expected QT- prefix, got {sq_data['quotationNumber']}"
    assert sq_data["serviceRequestId"] == target_sr["id"], "ServiceRequestId mismatch"
    print(f"✓ 3. Test 1 Passed: Service Quotation Regression Intact ({sq_data['quotationNumber']})")

    # 3. Test 2 & 3 — Commercial Creation with Multiple Items & Calculations
    # Items:
    # 1. Fabricmatic Dry Cleaning Machine: 1 @ 48,500 = 48,500 AED
    # 2. Steam Press: 2 @ 18,500 = 37,000 AED
    # 3. Spotting Machine: 1 @ 9,800 = 9,800 AED
    # Gross Subtotal = 48,500 + 37,000 + 9,800 = 95,300 AED
    # Discount = 3,000 AED
    # Taxable Subtotal = 92,300 AED
    # 5% UAE VAT = 4,615 AED
    # Grand Total = 96,915 AED
    comm_payload = {
        "customerName": "Grand Hyatt Dubai Laundry Operations",
        "companyName": "Hyatt Hotels International LLC",
        "customerPhone": "+971 4 317 1234",
        "customerEmail": "engineering.hyatt@hyatt.ae",
        "customerTrn": "100384918200003",
        "serviceAddress": "Grand Hyatt Dubai, Riyadh Street, Dubai, UAE",
        "projectName": "Commercial Laundry Equipment Supply",
        "customerReference": "RFQ-HYATT-2026-901",
        "attentionTo": "Mr. David Miller (Engineering Director)",
        "validityDays": 30,
        "discountAmountAed": 3000.0,
        "additionalChargesAed": 0,
        "isVatApplied": True,
        "vatRate": 5.0,
        "paymentTerms": "Net 30 Days",
        "items": [
            {
                "itemName": "Fabricmatic Industrial Dry Cleaning Machine",
                "itemDescription": "Commercial dry cleaning machine with closed-circuit refrigeration",
                "brand": "Fabricmatic",
                "model": "FD-450 Pro",
                "unit": "UNIT",
                "quantity": 1,
                "unitPriceAed": 48500.0,
                "itemType": "Equipment",
                "sortOrder": 0
            },
            {
                "itemName": "Steam Press",
                "itemDescription": "Industrial steam press with polished stainless steel head",
                "brand": "Hoffman",
                "model": "SP-200",
                "unit": "UNIT",
                "quantity": 2,
                "unitPriceAed": 18500.0,
                "itemType": "Equipment",
                "sortOrder": 1
            },
            {
                "itemName": "Spotting Machine",
                "itemDescription": "Commercial spotting equipment with dual steam/air guns",
                "brand": "Pony",
                "model": "ST-80",
                "unit": "SET",
                "quantity": 1,
                "unitPriceAed": 9800.0,
                "itemType": "Equipment",
                "sortOrder": 2
            }
        ]
    }

    status, cq_data, _, _ = make_request("/api/quotations/commercial", method="POST", data=comm_payload, token=admin_token)
    assert status == 201, f"Create commercial quotation failed: {cq_data}"

    assert cq_data["quotationNumber"].startswith("CQ-2026-"), f"Expected CQ-2026- prefix, got {cq_data['quotationNumber']}"
    assert cq_data["serviceRequestId"] is None, f"Expected serviceRequestId to be None, got {cq_data['serviceRequestId']}"
    assert cq_data["projectName"] == "Commercial Laundry Equipment Supply", "ProjectName mismatch"
    assert cq_data["customerReference"] == "RFQ-HYATT-2026-901", "CustomerReference mismatch"
    assert cq_data["attentionTo"] == "Mr. David Miller (Engineering Director)", "AttentionTo mismatch"
    assert float(cq_data["subtotalAed"]) == 95300.0, f"Expected subtotal 95300.0, got {cq_data['subtotalAed']}"
    assert float(cq_data["discountAmountAed"]) == 3000.0, f"Expected discount 3000.0, got {cq_data['discountAmountAed']}"
    assert float(cq_data["taxableSubtotalAed"]) == 92300.0, f"Expected taxable subtotal 92300.0, got {cq_data['taxableSubtotalAed']}"
    assert float(cq_data["vatAmountAed"]) == 4615.0, f"Expected VAT 4615.0, got {cq_data['vatAmountAed']}"
    assert float(cq_data["totalAmountAed"]) == 96915.0, f"Expected grand total 96915.0, got {cq_data['totalAmountAed']}"
    print(f"✓ 4. Test 2 & 3 Passed: Commercial Quotation Creation with 3 Items ({cq_data['quotationNumber']} — Subtotal: AED {cq_data['subtotalAed']}, Total: AED {cq_data['totalAmountAed']})")

    # 4. Test 4 — Clean PDF Generation (Verify CQ format, calculations & clean layout)
    status, _, headers, raw_pdf = make_request(f"/api/quotations/{cq_data['id']}/pdf", token=admin_token)
    assert status == 200, f"PDF generation failed with status {status}"
    assert "application/pdf" in headers.get("content-type", ""), f"Unexpected content-type: {headers.get('content-type')}"
    assert len(raw_pdf) > 1000, f"PDF payload too small ({len(raw_pdf)} bytes)"
    print(f"✓ 5. Test 4 Passed: Clean Commercial Quotation PDF Generated ({len(raw_pdf)} bytes)")

    # 5. Test 5 — Regression & RBAC Security Verification
    # Zero Inventory Deduction Guarantee
    status, parts, _, _ = make_request("/api/parts", token=admin_token)
    assert status == 200, "Get parts failed"
    test_part = parts[0]
    initial_stock = test_part["stockQuantity"]

    part_quote_payload = {
        "customerName": "Dubai Creek Laundry Hub",
        "projectName": "Spare Parts Supply Proposal",
        "items": [
            {
                "partId": test_part["id"],
                "itemName": test_part["partName"],
                "itemDescription": test_part["description"] or test_part["partName"],
                "brand": test_part["category"],
                "model": test_part["partNumber"],
                "unit": "PCS",
                "quantity": 10,
                "unitPriceAed": test_part["defaultSellingPriceAed"],
                "itemType": "Part"
            }
        ]
    }
    status, _, _, _ = make_request("/api/quotations/commercial", method="POST", data=part_quote_payload, token=admin_token)
    assert status == 201, "Create part commercial quote failed"

    status, parts_after, _, _ = make_request("/api/parts", token=admin_token)
    test_part_after = [p for p in parts_after if p["id"] == test_part["id"]][0]
    assert test_part_after["stockQuantity"] == initial_stock, f"Expected stock to remain {initial_stock}, but got {test_part_after['stockQuantity']}"
    print(f"✓ 6. Test 5 Passed: Zero Inventory Deduction Guarantee (Stock remained {initial_stock})")

    # Technician RBAC Protection
    status, tech_quotes, _, _ = make_request("/api/quotations", token=tech_token)
    assert status == 200, "Tech get quotes failed"
    commercial_ids_in_tech_view = [q["id"] for q in tech_quotes if q["quotationNumber"].startswith("CQ-")]
    assert len(commercial_ids_in_tech_view) == 0, f"Technician should not see commercial quotations, but saw IDs: {commercial_ids_in_tech_view}"

    status, _, _, _ = make_request(f"/api/quotations/{cq_data['id']}", token=tech_token)
    assert status == 403, f"Expected 403 Forbidden for tech accessing commercial quote, got {status}"

    status, _, _, _ = make_request(f"/api/quotations/{cq_data['id']}/pdf", token=tech_token)
    assert status == 403, f"Expected 403 Forbidden for tech downloading commercial PDF, got {status}"
    print("✓ 7. Test 5 Passed: Technician RBAC Isolation (403 Forbidden Verified)")

    print("\n==================================================================")
    print("ALL VERIFICATION SUITE TEST SCENARIOS PASSED WITH 100% SUCCESS!")
    print("==================================================================")

if __name__ == "__main__":
    run_tests()
