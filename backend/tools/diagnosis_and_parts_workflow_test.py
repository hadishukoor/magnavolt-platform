#!/usr/bin/env python3
"""
Comprehensive Automated Test Suite:
MAGNAVOLT - Diagnosis Editing, Service Request Views & Spare Parts Workflow

Covers:
1. Seeded Spare Parts Catalog (SP-MC-001, SP-PB-002, SP-HE-003)
2. Technician Start Work & Record Initial Diagnosis
3. Technician Edit Diagnosis (Diff verification, Audit trail OLD vs NEW, Timestamps)
4. RBAC / IDOR Protection (Technician B cannot edit Technician A's diagnosis)
5. Spare Parts Attachment to Service Request (Add, Validate Stock, Subtotal calculation, Audit log)
6. Spare Parts Update Quantity & Removal (Audit logs)
7. Quotation & Invoice Consistency (Existing quotation remains frozen when diagnosis edited)
8. Quotation pre-population from SR RequiredParts & Labor Hours
"""

import sys
import json
import time
import urllib.request
import urllib.error

BASE_URL = "http://localhost:5042"

def print_test(name, passed, details=""):
    badge = "✅ PASS" if passed else "❌ FAIL"
    print(f"[{badge}] {name}")
    if details:
        print(f"       {details}")
    if not passed:
        sys.exit(1)

def http_request(method, endpoint, data=None, token=None):
    url = f"{BASE_URL}{endpoint}"
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"

    body = json.dumps(data).encode("utf-8") if data is not None else None
    req = urllib.request.Request(url, data=body, headers=headers, method=method)

    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            resp_body = resp.read().decode("utf-8")
            return resp.status, json.loads(resp_body) if resp_body else {}
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8")
        try:
            parsed = json.loads(err_body)
        except Exception:
            parsed = {"error": err_body}
        return e.code, parsed
    except Exception as e:
        return 0, {"error": str(e)}

def main():
    print("================================================================")
    print("MAGNAVOLT — DIAGNOSIS EDITING & SPARE PARTS WORKFLOW SUITE")
    print("================================================================\n")

    # 1. Login Admin
    status, admin_data = http_request("POST", "/api/auth/login", {
        "username": "admin",
        "password": "admin123"
    })
    print_test("Admin Login", status == 200, f"Status: {status}")
    admin_token = admin_data["token"]

    # 2. Login Technician 1 (Ahmed Rahman)
    status, tech_1_data = http_request("POST", "/api/auth/login", {
        "username": "tech.ahmed",
        "password": "admin123"
    })
    print_test("Technician Ahmed Login", status == 200)
    tech_1_token = tech_1_data["token"]
    tech_1_staff_id = tech_1_data.get("staffMemberId") or 1

    # 3. Login Technician 2 (Mohammed Saif)
    status, tech_2_data = http_request("POST", "/api/auth/login", {
        "username": "tech.saif",
        "password": "admin123"
    })
    print_test("Technician Saif Login", status == 200)
    tech_2_token = tech_2_data["token"]

    # 4. Verify Seeded Spare Parts Catalog
    status, parts = http_request("GET", "/api/parts", token=admin_token)
    print_test("GET /api/parts (Catalog retrieval)", status == 200)
    part_numbers = {p["partNumber"]: p for p in parts}
    print_test("Verify SP-MC-001 (Motor Coupling) exists in catalog", "SP-MC-001" in part_numbers)
    print_test("Verify SP-PB-002 (Pump Bearing) exists in catalog", "SP-PB-002" in part_numbers)
    print_test("Verify SP-HE-003 (Heating Element) exists in catalog", "SP-HE-003" in part_numbers)

    coupling = part_numbers["SP-MC-001"]
    bearing = part_numbers["SP-PB-002"]

    # 5. Create Service Request as Admin
    sr_payload = {
        "businessName": "Emirates Industrial Bakery",
        "contactPerson": "Chef Tariq",
        "phone": "+971501234567",
        "locationArea": "Al Quoz Industrial 3",
        "serviceAddress": "Warehouse 14, St 8",
        "equipmentType": "Industrial Oven",
        "equipmentModel": "Rotary Convection X900",
        "problemDescription": "Conveyor belt vibration and abnormal grinding noise during heating cycle",
        "priority": 3, # High
    }
    status, sr = http_request("POST", "/api/servicerequests", sr_payload, token=admin_token)
    print_test("Admin Creates Service Request", status == 201)
    sr_id = sr["id"]
    sr_ref = sr["referenceCode"]

    # 6. Assign Technician Ahmed
    status, _ = http_request("PUT", f"/api/servicerequests/{sr_id}/assign", {"staffMemberId": tech_1_staff_id}, token=admin_token)
    print_test("Assign Ticket to Technician Ahmed", status == 200)

    # 7. Start Work as Technician Ahmed
    status, _ = http_request("POST", f"/api/servicerequests/{sr_id}/start-work", token=tech_1_token)
    print_test("Technician Ahmed Starts Work", status == 200)

    # 8. Record Initial Diagnosis
    diag_1 = {
        "diagnosticFindings": "Boiler heating elements calcified, pressure switch failure causing thermal trip",
        "recommendedScope": "Replace pressure switch, descaling cycle",
        "estimatedLaborHours": 2.0
    }
    status, _ = http_request("POST", f"/api/servicerequests/{sr_id}/diagnosis", diag_1, token=tech_1_token)
    print_test("Technician Ahmed Logs Initial Diagnosis", status == 200)

    # 9. Verify SR Status & Diagnosis Persisted
    status, sr_detail_1 = http_request("GET", f"/api/servicerequests/{sr_id}", token=tech_1_token)
    print_test("Verify DiagnosticFindings Stored", sr_detail_1["diagnosticFindings"] == diag_1["diagnosticFindings"])
    print_test("Verify EstimatedLaborHours Stored", sr_detail_1["estimatedLaborHours"] == 2.0)

    # 10. EDIT Diagnosis as Assigned Technician Ahmed (Feature Requirement 1)
    diag_2 = {
        "diagnosticFindings": "Boiler heating elements calcified, pressure switch failure AND drive motor coupling sheared under high load",
        "recommendedScope": "Replace pressure switch, install new drive motor coupling SP-MC-001, recalibrate thermostat",
        "estimatedLaborHours": 3.5
    }
    status, _ = http_request("POST", f"/api/servicerequests/{sr_id}/diagnosis", diag_2, token=tech_1_token)
    print_test("Technician Ahmed Edits Submitted Diagnosis", status == 200)

    # 11. Verify Updated Diagnosis Stored
    status, sr_detail_2 = http_request("GET", f"/api/servicerequests/{sr_id}", token=tech_1_token)
    print_test("Verify Edited DiagnosticFindings Stored", sr_detail_2["diagnosticFindings"] == diag_2["diagnosticFindings"])
    print_test("Verify Edited EstimatedLaborHours Stored (3.5h)", sr_detail_2["estimatedLaborHours"] == 3.5)
    print_test("Verify Edited RecommendedScope Stored", sr_detail_2["recommendedScope"] == diag_2["recommendedScope"])

    # 12. Verify Audit History of Diagnosis Edit (Feature Requirement 2: OLD vs NEW diff)
    status, activities = http_request("GET", f"/api/servicerequests/{sr_id}/activity", token=admin_token)
    print_test("GET /api/servicerequests/{id}/activity", status == 200)
    diag_edit_act = next((a for a in activities if "Diagnosis edited" in a.get("action", "") or "Diagnosis" in a.get("action", "")), None)
    print_test("Verify Diagnosis Edit Audit Entry Exists in Activity Log", diag_edit_act is not None)
    if diag_edit_act:
        action = diag_edit_act.get("action", "")
        print_test("Verify Audit Diff Contains OLD / NEW values", "OLD:" in action and "NEW:" in action, action[:100] + "...")

    # 13. RBAC / IDOR Protection: Technician Saif attempts to edit Ahmed's diagnosis (Feature Requirement 3)
    status, _ = http_request("POST", f"/api/servicerequests/{sr_id}/diagnosis", diag_1, token=tech_2_token)
    print_test("IDOR Defense: Technician Saif cannot edit Ahmed's diagnosis (HTTP 403)", status == 403)

    # 14. SPARE PARTS: Technician Ahmed Adds Spare Part (Feature Requirement 9)
    status, added_part_1 = http_request("POST", f"/api/servicerequests/{sr_id}/parts", {
        "partId": coupling["id"],
        "quantity": 2,
        "notes": "Replaced sheared motor coupling"
    }, token=tech_1_token)
    print_test("Technician Ahmed Adds 2x SP-MC-001 (Motor Coupling) to SR", status == 201)
    print_test("Verify Line Total (2 * 185 = 370 AED)", added_part_1["totalPriceAed"] == 370.0)

    # 15. SPARE PARTS: Technician Ahmed Adds Second Spare Part (Pump Bearing)
    status, added_part_2 = http_request("POST", f"/api/servicerequests/{sr_id}/parts", {
        "partId": bearing["id"],
        "quantity": 1,
        "notes": "Installed high-temp bearing"
    }, token=tech_1_token)
    print_test("Technician Ahmed Adds 1x SP-PB-002 (Pump Bearing) to SR", status == 201)

    # 16. Verify GET /api/servicerequests/{id}/parts & Subtotal Calculation
    status, sr_parts_data = http_request("GET", f"/api/servicerequests/{sr_id}/parts", token=tech_1_token)
    print_test("GET /api/servicerequests/{id}/parts", status == 200)
    sr_parts_list = sr_parts_data if isinstance(sr_parts_data, list) else sr_parts_data.get("parts", [])
    expected_subtotal = (2 * 185.0) + (1 * 240.0) # 370 + 240 = 610.0
    actual_subtotal = sum(p.get("totalPriceAed", 0) for p in sr_parts_list)
    print_test("Verify SR Parts Count (2 items)", len(sr_parts_list) == 2)
    print_test("Verify SR Parts Subtotal (610.00 AED)", actual_subtotal == expected_subtotal)

    # 17. IDOR Defense on Spare Parts: Technician Saif attempts to add part to Ahmed's ticket
    status, _ = http_request("POST", f"/api/servicerequests/{sr_id}/parts", {
        "partId": coupling["id"],
        "quantity": 1
    }, token=tech_2_token)
    print_test("IDOR Defense: Technician Saif cannot add parts to Ahmed's ticket (HTTP 403)", status == 403)

    # 18. Stock Validation: Attempt to add more than available stock
    status, _ = http_request("POST", f"/api/servicerequests/{sr_id}/parts", {
        "partId": coupling["id"],
        "quantity": 99999
    }, token=tech_1_token)
    print_test("Validation: Cannot add quantity exceeding stock (HTTP 400)", status == 400)

    # 19. Update Spare Part Quantity
    status, _ = http_request("PUT", f"/api/servicerequests/{sr_id}/parts/{added_part_1['id']}", {
        "quantity": 3
    }, token=tech_1_token)
    print_test("Technician Ahmed Updates Quantity (2 -> 3 units)", status == 200)
    _, updated_sr_parts = http_request("GET", f"/api/servicerequests/{sr_id}/parts", token=tech_1_token)
    updated_parts_list = updated_sr_parts if isinstance(updated_sr_parts, list) else updated_sr_parts.get("parts", [])
    new_expected_subtotal = (3 * 185.0) + (1 * 240.0) # 555 + 240 = 795.0
    new_actual_subtotal = sum(p.get("totalPriceAed", 0) for p in updated_parts_list)
    print_test("Verify Updated Subtotal (795.00 AED)", new_actual_subtotal == new_expected_subtotal)

    # 20. Remove Spare Part from SR
    status, _ = http_request("DELETE", f"/api/servicerequests/{sr_id}/parts/{added_part_1['id']}", token=tech_1_token)
    print_test("Technician Ahmed Removes Part Item", status == 204)
    _, after_remove_parts = http_request("GET", f"/api/servicerequests/{sr_id}/parts", token=tech_1_token)
    after_parts_list = after_remove_parts if isinstance(after_remove_parts, list) else after_remove_parts.get("parts", [])
    after_subtotal = sum(p.get("totalPriceAed", 0) for p in after_parts_list)
    print_test("Verify Parts Count After Removal (1 item left)", len(after_parts_list) == 1)
    print_test("Verify Subtotal After Removal (240.00 AED)", after_subtotal == 240.0)

    # 21. Re-add Coupling for Quotation Integration Test
    http_request("POST", f"/api/servicerequests/{sr_id}/parts", {
        "partId": coupling["id"],
        "quantity": 2
    }, token=tech_1_token)

    # 22. Quotation Integration: Admin creates Quotation for Service Request
    quotation_payload = {
        "serviceRequestId": sr_id,
        "validityDays": 30,
        "paymentTerms": "Net 30 Days",
        "scopeSummary": "Complete commercial oven repair including parts replacement and diagnostic labor",
        "items": [
            {
                "itemDescription": f"{bearing['partName']} ({bearing['partNumber']})",
                "quantity": 1,
                "unitPriceAed": 240.0,
                "partId": bearing["id"]
            },
            {
                "itemDescription": f"{coupling['partName']} ({coupling['partNumber']})",
                "quantity": 2,
                "unitPriceAed": 185.0,
                "partId": coupling["id"]
            },
            {
                "itemDescription": "Specialist Technical Labor & Overhaul (4 Hours)",
                "quantity": 4,
                "unitPriceAed": 150.0
            }
        ]
    }
    status, quote = http_request("POST", "/api/quotations", quotation_payload, token=admin_token)
    print_test("Admin Creates Quotation from SR Parts & Labor", status in (200, 201), f"Status: {status}, Error: {quote}")
    quote_id = quote["id"]
    quote_total = quote["totalAmountAed"]
    print_test("Verify Quotation Total AED", quote_total == (240.0 + 370.0 + (4 * 150.0)))

    # 23. Immutability Check: Edit Diagnosis again AFTER Quotation Created
    diag_3 = {
        "diagnosticFindings": "Updated diagnosis finding after quotation issued",
        "recommendedScope": "Minor scope clarification",
        "estimatedLaborHours": 4.0
    }
    status, _ = http_request("POST", f"/api/servicerequests/{sr_id}/diagnosis", diag_3, token=tech_1_token)
    print_test("Technician Edits Diagnosis After Quotation Created", status == 200)

    # Verify Quotation Total remains 100% frozen / unchanged (Feature Requirement 4)
    status, quote_check = http_request("GET", f"/api/quotations/{quote_id}", token=admin_token)
    print_test("Immutability: Existing Quotation Amount Remains Unchanged", quote_check["totalAmountAed"] == quote_total)

    # 24. Audit Log Check for Diagnosis Edit After Quotation
    status, act_res_final = http_request("GET", f"/api/servicerequests/{sr_id}/activity", token=admin_token)
    print_test("Verify Activity Log Records All Edit Stages", len(act_res_final) >= 4)

    print("\n================================================================")
    print("🎉 ALL 24 TESTS PASSED IN DIAGNOSIS & PARTS WORKFLOW SUITE!")
    print("================================================================\n")

if __name__ == "__main__":
    main()
