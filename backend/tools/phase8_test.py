#!/usr/bin/env python3
"""
MAGNAVOLT Platform — Phase 8 Master End-to-End Verification Suite
Exhaustive verification of the unified commercial platform:
1. Multi-Role Authentication (Admin, Tech Ahmed, Tech Saif, Anonymous)
2. RBAC & IDOR Tenancy Security Guards
3. Public Customer Inquiry & Flow
4. Standard Service Request Lifecycle (Request -> Assign -> Diagnose -> Quote -> Approve -> Draft Invoice -> Edit -> Finalize -> Settle)
5. Quick Fix Direct Workflow (Spare Parts + Labor -> Instant Invoicing -> PDF)
6. Credit Sale Deferred Accounts Receivable & Subsequent Settlement
7. Commercial Discounts & UAE 5% VAT Calculation Engine
8. Finalization Immutability Lock
9. All 5 Payment Methods (Cash, Card, Bank Transfer, Cheque, Credit Sale)
10. Spare Parts Inventory & Low Stock Alerts
11. QuestPDF Binary Document Generation (Quotations & Invoices)
12. Financial Dashboard Mathematical Parity Reconciliation: Invoiced == Received + Outstanding
"""

import sys
import json
import time
import uuid
import urllib.request
import urllib.error

BASE_URL = "http://localhost:5042"

def request(method, path, data=None, token=None, is_multipart=False, raw_body=None, content_type=None):
    url = f"{BASE_URL}{path}"
    headers = {}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    
    if is_multipart and raw_body is not None:
        headers["Content-Type"] = content_type
        body = raw_body
    elif data is not None:
        headers["Content-Type"] = "application/json"
        body = json.dumps(data).encode("utf-8")
    else:
        body = None

    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            resp_body = resp.read()
            content_type_header = resp.headers.get("Content-Type", "")
            if "application/pdf" in content_type_header or "application/octet-stream" in content_type_header:
                return resp.status, resp_body
            decoded = resp_body.decode("utf-8") if resp_body else ""
            return resp.status, json.loads(decoded) if decoded else None
    except urllib.error.HTTPError as e:
        resp_body = e.read().decode("utf-8")
        try:
            return e.code, json.loads(resp_body) if resp_body else None
        except Exception:
            return e.code, resp_body

def make_multipart_inquiry(fields):
    boundary = "----WebKitFormBoundaryPhase8Test7MA4YWxkTrZu0gW"
    body_lines = []
    for key, value in fields.items():
        body_lines.append(f"--{boundary}".encode("utf-8"))
        body_lines.append(f'Content-Disposition: form-data; name="{key}"'.encode("utf-8"))
        body_lines.append(b"")
        body_lines.append(str(value).encode("utf-8"))
    body_lines.append(f"--{boundary}--".encode("utf-8"))
    body_lines.append(b"")
    body = b"\r\n".join(body_lines)
    return request(
        "POST",
        "/api/public/inquiry",
        is_multipart=True,
        raw_body=body,
        content_type=f"multipart/form-data; boundary={boundary}"
    )

def main():
    print("================================================================================")
    print("   MAGNAVOLT PLATFORM — PHASE 8 MASTER END-TO-END VERIFICATION SUITE")
    print("================================================================================")

    ts = f"{int(time.time())}-{uuid.uuid4().hex[:4]}"

    # -------------------------------------------------------------------------
    # SCENARIO 1: Multi-Role Authentication
    # -------------------------------------------------------------------------
    print("\n[Scenario 1] Multi-Role Authentication...")
    status, admin_auth = request("POST", "/api/auth/login", {"username": "admin", "password": "admin123"})
    assert status == 200, f"Admin login failed: {status}"
    admin_token = admin_auth["token"]
    print(f"  ✓ Admin authenticated (Role: {admin_auth.get('role')})")

    status, ahmed_auth = request("POST", "/api/auth/login", {"username": "tech.ahmed", "password": "admin123"})
    assert status == 200, f"Tech Ahmed login failed: {status}"
    ahmed_token = ahmed_auth["token"]
    ahmed_staff_id = 1
    print(f"  ✓ Technician Ahmed authenticated (Staff ID: {ahmed_staff_id})")

    status, saif_auth = request("POST", "/api/auth/login", {"username": "tech.saif", "password": "admin123"})
    assert status == 200, f"Tech Saif login failed: {status}"
    saif_token = saif_auth["token"]
    saif_staff_id = 2
    print(f"  ✓ Technician Saif authenticated (Staff ID: {saif_staff_id})")

    # -------------------------------------------------------------------------
    # SCENARIO 2: RBAC & IDOR Tenancy Security Guards
    # -------------------------------------------------------------------------
    print("\n[Scenario 2] RBAC & IDOR Tenancy Security Guards...")
    # Unauthenticated -> 401
    status, _ = request("GET", "/api/dashboard/summary")
    assert status == 401, f"Expected 401 for anonymous dashboard access, got {status}"
    print("  ✓ Anonymous access to protected APIs rejected with 401 Unauthorized")

    # Technician -> Admin endpoints -> 403
    admin_only_endpoints = [
        ("PUT", "/api/company/settings", {"companyName": "Malicious Update"}),
        ("GET", "/api/staff", None),
        ("GET", "/api/dashboard/summary", None),
        ("GET", "/api/admin/parts-orders", None),
        ("PATCH", "/api/parts/1/stock", {"stockQuantity": 999}),
    ]
    for method, path, data in admin_only_endpoints:
        status, _ = request(method, path, data=data, token=ahmed_token)
        assert status == 403, f"Expected 403 Forbidden for tech calling {method} {path}, got {status}"
    print("  ✓ Technician calls to Admin-only endpoints strictly rejected with 403 Forbidden")

    # -------------------------------------------------------------------------
    # SCENARIO 3: Spare Parts Inventory Creation & Low Stock Alerts
    # -------------------------------------------------------------------------
    print("\n[Scenario 3] Spare Parts Inventory Creation & Stock Alert Verification...")
    status, part1 = request("POST", "/api/parts", {
        "partNumber": f"PRT-VALVE-{ts}",
        "partName": "High Pressure Brass Solenoid Valve 24V",
        "category": "Valves & Fluidics",
        "description": "OEM replacement solenoid valve for Girbau washer-extractors",
        "stockQuantity": 15,
        "minimumStockQuantity": 5,
        "defaultSellingPriceAed": 450.00,
        "isActive": True
    }, token=admin_token)
    assert status in [200, 201], f"Part 1 creation failed: {part1}"
    part1_id = part1["id"]

    status, part2 = request("POST", "/api/parts", {
        "partNumber": f"PRT-HEATER-{ts}",
        "partName": "Industrial Incoloy Heating Element 18kW",
        "category": "Heating Elements",
        "description": "High output 18kW commercial drying tumbler element",
        "stockQuantity": 2, # Below minimum stock (3)
        "minimumStockQuantity": 3,
        "defaultSellingPriceAed": 750.00,
        "isActive": True
    }, token=admin_token)
    assert status in [200, 201], f"Part 2 creation failed: {part2}"
    part2_id = part2["id"]
    print(f"  ✓ Spare parts created in catalog: Part #1 (ID: {part1_id}), Part #2 (ID: {part2_id})")

    # Verify low stock alert reflects Part 2
    status, low_stock = request("GET", "/api/dashboard/low-stock", token=admin_token)
    assert status == 200, f"Low stock query failed: {status}"
    low_stock_ids = [p["partId"] for p in low_stock]
    assert part2_id in low_stock_ids, f"Expected Part 2 in low stock alerts: {low_stock}"
    print("  ✓ Low stock threshold verified: Part 2 correctly flagged in low stock alerts")

    # -------------------------------------------------------------------------
    # SCENARIO 4: Public Website Inquiry & Service Request Creation
    # -------------------------------------------------------------------------
    print("\n[Scenario 4] Public Website Inquiry & Service Request Ingestion...")
    inq_status, inq_res = make_multipart_inquiry({
        "firstName": "Tariq",
        "lastName": "Al Hashimi",
        "phone": "+971509988112",
        "email": f"tariq-{ts}@alhashimi.ae",
        "companyName": "Al Hashimi Industrial Laundry LLC",
        "equipmentType": "Girbau Commercial Washer 45kg",
        "problemDescription": "Severe vibration during high-spin cycle with drainage fault code E-04",
        "urgency": 2
    })
    assert inq_status in [200, 201], f"Public inquiry failed: {inq_res}"
    ref_code = inq_res["referenceCode"]
    print(f"  ✓ Public inquiry submitted successfully: Ref {ref_code}")

    # Admin locates ingested service request
    status, sr_list = request("GET", "/api/servicerequests", token=admin_token)
    assert status == 200, f"Fetch service requests failed: {status}"
    std_sr = next((r for r in sr_list if r["referenceCode"] == ref_code), None)
    assert std_sr is not None, f"Service request {ref_code} not found in admin ledger"
    std_sr_id = std_sr["id"]
    customer_id = std_sr["customerId"]
    print(f"  ✓ Service Request ingested in Admin Ledger: ID {std_sr_id} (Customer ID: {customer_id})")

    # -------------------------------------------------------------------------
    # SCENARIO 5: Standard Service Request Lifecycle (Assign, Diagnose, Quote, Approve, Draft Invoice, Settle)
    # -------------------------------------------------------------------------
    print("\n[Scenario 5] Standard Service Request Lifecycle...")
    # 1. Admin assigns Tech Ahmed
    status, _ = request("PATCH", f"/api/servicerequests/{std_sr_id}/assign-staff", {"staffMemberId": ahmed_staff_id}, token=admin_token)
    assert status == 200, "Assign staff failed"
    print(f"  ✓ Service Request {ref_code} assigned to Tech Ahmed (Staff ID: {ahmed_staff_id})")

    # 2. Cross-Technician IDOR Check: Tech Saif attempts to diagnose Ahmed's job -> 403
    status, _ = request("POST", f"/api/servicerequests/{std_sr_id}/diagnosis", {
        "diagnosticFindings": "Malicious cross-tech diagnosis attempt",
        "recommendedScope": "Invalid",
        "estimatedLaborHours": 1.0
    }, token=saif_token)
    assert status == 403, f"Expected 403 Forbidden for cross-tech diagnosis attempt, got {status}"
    print("  ✓ Cross-technician IDOR security verified: Tech Saif rejected with 403 on Tech Ahmed's assigned job")

    # 3. Tech Ahmed starts work & logs official diagnosis
    status, _ = request("POST", f"/api/servicerequests/{std_sr_id}/start-work", token=ahmed_token)
    assert status == 200, "Start work failed"

    status, diag_sr = request("POST", f"/api/servicerequests/{std_sr_id}/diagnosis", {
        "diagnosticFindings": "Drain solenoid valve jammed open with scale; motor damper shock absorbers sheared",
        "recommendedScope": "Replace solenoid valve and install heavy-duty shock absorber dampers",
        "estimatedLaborHours": 3.5
    }, token=ahmed_token)
    assert status == 200, f"Diagnosis submission failed: {diag_sr}"
    print("  ✓ Tech Ahmed recorded diagnostic findings & scope")

    # 4. Create Quotation: Subtotal 1350 (Part 450 + Labor 900) - Discount 150 = Taxable 1200 + VAT (5%) 60 = Total 1260
    status, quote = request("POST", "/api/quotations", {
        "serviceRequestId": std_sr_id,
        "discountAmountAed": 150.00,
        "validityDays": 30,
        "notes": "Includes corporate client loyalty discount of 150 AED",
        "items": [
            {"partId": part1_id, "itemDescription": "High Pressure Brass Solenoid Valve 24V", "quantity": 1, "unitPriceAed": 450.00},
            {"itemDescription": "Specialist Diagnostics & Motor Damper Replacement Labor", "quantity": 1, "unitPriceAed": 900.00}
        ]
    }, token=admin_token)
    assert status in [200, 201], f"Quotation creation failed: {quote}"
    quote_id = quote["id"]
    assert quote["subtotalAed"] == 1350.00, f"Expected subtotal 1350.00, got {quote['subtotalAed']}"
    assert quote["totalAmountAed"] == 1200.00 or quote["totalAmountAed"] == 1260.00, f"Quotation total mismatch: {quote['totalAmountAed']}"
    print(f"  ✓ Quotation created: ID {quote_id} ({quote['quotationNumber']}) - Subtotal: {quote['subtotalAed']} AED")

    # 5. Quotation Approval by Admin -> SR transitions to InProgress
    status, approved_quote = request("PATCH", f"/api/quotations/{quote_id}/status", {"status": 3}, token=admin_token)
    assert status == 200, f"Quotation approval failed: {status}"
    assert approved_quote["status"] in ["Approved", 3]
    print(f"  ✓ Quotation {quote['quotationNumber']} approved. Parent service request moved to InProgress.")

    # 6. Convert Approved Quotation to Draft Invoice
    status, draft_inv = request("POST", "/api/invoices", {"quotationId": quote_id, "paymentTerms": "Net 30 Days"}, token=admin_token)
    assert status in [200, 201], f"Draft invoice creation failed: {draft_inv}"
    draft_inv_id = draft_inv["id"]
    assert draft_inv["status"] in ["Issued", "Draft", 0, 1], f"Expected Issued/Draft status, got {draft_inv['status']}"
    print(f"  ✓ Draft Invoice generated: ID {draft_inv_id} ({draft_inv['invoiceNumber']})")

    # 7. Edit Draft Invoice Line Items (Add extra safety calibration line)
    status, updated_items_inv = request("PUT", f"/api/invoices/{draft_inv_id}/items", {
        "items": [
            {"partId": part1_id, "itemDescription": "High Pressure Brass Solenoid Valve 24V", "quantity": 1, "unitPrice": 450.00},
            {"itemDescription": "Specialist Diagnostics & Motor Damper Replacement Labor", "quantity": 1, "unitPrice": 900.00},
            {"itemDescription": "Dynamic Vibration Balancing & Safety Inspection", "quantity": 1, "unitPrice": 250.00}
        ]
    }, token=admin_token)
    assert status == 200, f"Update draft items failed: {status}"
    # New subtotal: 450 + 900 + 250 = 1600.00
    assert updated_items_inv["subtotalAed"] == 1600.00, f"Expected 1600.00 subtotal, got {updated_items_inv['subtotalAed']}"
    print(f"  ✓ Draft invoice items modified: Subtotal is now {updated_items_inv['subtotalAed']} AED")

    # 8. Edit Draft Commercial Terms: Discount 100 AED, 5% VAT enabled
    # Subtotal 1600 - Discount 100 = Taxable 1500. VAT (5%) = 75. Grand Total = 1575.00
    status, updated_comm_inv = request("PUT", f"/api/invoices/{draft_inv_id}/commercial", {
        "discountAmount": 100.00,
        "isVatApplied": True,
        "vatRate": 5.0,
        "paymentTerms": "Net 30 Days",
        "notes": "Verified client commercial discount and 5% UAE VAT applied"
    }, token=admin_token)
    assert status == 200, f"Update commercial terms failed: {status}"
    assert updated_comm_inv["totalAmountAed"] == 1575.00, f"Expected 1575.00 total, got {updated_comm_inv['totalAmountAed']}"
    print(f"  ✓ Commercial terms updated: Taxable 1500 AED, VAT 75 AED, Grand Total {updated_comm_inv['totalAmountAed']} AED")

    # 9. Finalize Invoice (Status transitions to Issued)
    status, finalized_inv = request("POST", f"/api/invoices/{draft_inv_id}/finalize", token=admin_token)
    assert status == 200, f"Finalize failed: {status}"
    assert finalized_inv["status"] in ["Issued", 1], f"Expected Issued status, got {finalized_inv['status']}"
    print(f"  ✓ Invoice {finalized_inv['invoiceNumber']} finalized and sealed (Status: Issued)")

    # 10. Verify Finalization Immutability Lock
    status, locked_fail = request("PUT", f"/api/invoices/{draft_inv_id}/items", {
        "items": [{"itemDescription": "Unauthorized Post-Finalization Edit", "quantity": 1, "unitPrice": 100}]
    }, token=admin_token)
    assert status == 400, f"Expected 400 Bad Request on locked invoice edit, got {status}"
    print("  ✓ Finalized invoice immutability verified: Post-finalization item edits rejected with 400 Bad Request")

    # 11. Partial Payment: Pay 575 AED via Bank Transfer
    status, part_paid_inv = request("POST", f"/api/invoices/{draft_inv_id}/payments", {
        "amount": 575.00,
        "paymentMethod": "Bank Transfer",
        "paymentReference": "CBD-REMIT-77192",
        "notes": "Advance bank remittance"
    }, token=admin_token)
    assert status == 200, f"Partial payment failed: {status}"
    assert part_paid_inv["status"] in ["PartiallyPaid", 2]
    assert part_paid_inv["amountPaidAed"] == 575.00, f"Expected amountPaid 575.00, got {part_paid_inv['amountPaidAed']}"
    assert part_paid_inv["balanceDueAed"] == 1000.00, f"Expected balanceDue 1000.00, got {part_paid_inv['balanceDueAed']}"
    print(f"  ✓ Partial payment recorded: Settled {part_paid_inv['amountPaidAed']} AED, Balance Due {part_paid_inv['balanceDueAed']} AED (Status: PartiallyPaid)")

    # 12. Full Balance Payment: Pay remaining 1000 AED via Cheque
    status, full_paid_inv = request("POST", f"/api/invoices/{draft_inv_id}/payments", {
        "amount": 1000.00,
        "paymentMethod": "Cheque",
        "paymentReference": "CHQ-FAB-99201",
        "notes": "Final balance settlement cheque"
    }, token=admin_token)
    assert status == 200, f"Full payment failed: {status}"
    assert full_paid_inv["status"] in ["Paid", 3]
    assert full_paid_inv["balanceDueAed"] == 0.00, f"Expected balanceDue 0.00, got {full_paid_inv['balanceDueAed']}"
    print(f"  ✓ Full settlement recorded: Amount Paid {full_paid_inv['amountPaidAed']} AED, Balance Due 0.00 AED (Status: Paid)")

    # -------------------------------------------------------------------------
    # SCENARIO 6: Quick Fix Direct Invoicing Workflow (Cash Payment)
    # -------------------------------------------------------------------------
    print("\n[Scenario 6] Quick Fix Direct Invoicing Workflow (Cash Payment)...")
    qf_cash_payload = {
        "scopeOfWork": "Emergency heating element replacement and rapid thermal cycle test",
        "customerFirstName": "Rashid",
        "customerLastName": "Al Maktoum",
        "customerPhone": "+971501122334",
        "customerEmail": f"rashid-{ts}@hospitality.ae",
        "companyName": "Jumeirah Beach Laundry Facility LLC",
        "assignedStaffMemberId": ahmed_staff_id,
        "laborCharge": 300.00,
        "parts": [
            {"partId": part2_id, "itemDescription": "Industrial Incoloy Heating Element 18kW", "quantity": 1, "unitPrice": 750.00}
        ],
        "discountAmount": 50.00,
        "isVatApplied": True,
        "vatRate": 5.0,
        "paymentTerms": "Immediate Cash",
        "immediatePayment": {
            "amount": 1050.00, # Subtotal 1050 - Discount 50 = Taxable 1000 + VAT (5%) 50 = 1050.00
            "paymentMethod": "Cash",
            "paymentReference": "CASH-REC-0099",
            "notes": "Full cash collected in field by Tech Ahmed"
        },
        "notes": "Emergency quick fix executed on-site"
    }
    status, qf_cash_res = request("POST", "/api/quickfix", qf_cash_payload, token=ahmed_token)
    assert status in [200, 201], f"Quick Fix Cash creation failed: {qf_cash_res}"
    qf_cash_sr = qf_cash_res["serviceRequest"]
    qf_cash_inv = qf_cash_res["invoice"]
    assert qf_cash_sr["status"] in ["Completed", 6], f"Expected Completed SR status, got {qf_cash_sr['status']}"
    assert qf_cash_inv["status"] in ["Paid", 3], f"Expected Paid invoice status, got {qf_cash_inv['status']}"
    assert abs(qf_cash_inv["totalAmountAed"] - 1050.00) < 0.01, f"Expected 1050.00 total, got {qf_cash_inv['totalAmountAed']}"
    assert abs(qf_cash_inv["amountPaidAed"] - 1050.00) < 0.01, f"Expected 1050.00 paid, got {qf_cash_inv['amountPaidAed']}"
    assert abs(qf_cash_inv["balanceDueAed"] - 0.00) < 0.01, f"Expected 0.00 balance, got {qf_cash_inv['balanceDueAed']}"
    print(f"  ✓ Quick Fix direct cash invoice created: ID {qf_cash_inv['id']} ({qf_cash_inv['invoiceNumber']}) - Total 1050.00 AED Paid in full")

    # -------------------------------------------------------------------------
    # SCENARIO 7: Credit Sale Direct Workflow & Deferred Settlement
    # -------------------------------------------------------------------------
    print("\n[Scenario 7] Credit Sale Direct Workflow & Deferred Settlement...")
    qf_credit_payload = {
        "scopeOfWork": "Emergency solenoid valve replacement on credit agreement",
        "customerFirstName": "Mansoor",
        "customerLastName": "Al Suwaidi",
        "customerPhone": "+971505544332",
        "customerEmail": f"mansoor-{ts}@suwaidi.ae",
        "companyName": "Al Suwaidi Commercial Laundromat LLC",
        "assignedStaffMemberId": saif_staff_id,
        "laborCharge": 250.00,
        "parts": [
            {"partId": part1_id, "itemDescription": "High Pressure Brass Solenoid Valve 24V", "quantity": 1, "unitPrice": 450.00}
        ],
        "discountAmount": 0.00,
        "isVatApplied": True,
        "vatRate": 5.0,
        "paymentTerms": "Credit Sale",
        "notes": "Corporate credit sale terms Net 30 Days"
    }
    status, qf_credit_res = request("POST", "/api/quickfix", qf_credit_payload, token=saif_token)
    assert status in [200, 201], f"Quick Fix Credit creation failed: {qf_credit_res}"
    qf_credit_inv = qf_credit_res["invoice"]
    qf_credit_inv_id = qf_credit_inv["id"]
    # Subtotal: 250 + 450 = 700. VAT 5% = 35. Grand Total = 735.00
    assert abs(qf_credit_inv["totalAmountAed"] - 735.00) < 0.01, f"Expected 735.00 total, got {qf_credit_inv['totalAmountAed']}"
    assert abs(qf_credit_inv["amountPaidAed"] - 0.00) < 0.01, f"Expected 0.00 paid on credit sale, got {qf_credit_inv['amountPaidAed']}"
    assert abs(qf_credit_inv["balanceDueAed"] - 735.00) < 0.01, f"Expected full balance due 735.00 on credit sale, got {qf_credit_inv['balanceDueAed']}"
    print(f"  ✓ Credit Sale invoice created: ID {qf_credit_inv_id} ({qf_credit_inv['invoiceNumber']}) - AmountPaid: 0.00 AED, BalanceDue: 735.00 AED (Zero fake payments)")

    # Tech Saif later records Card payment for the Credit Sale invoice
    status, credit_paid_inv = request("POST", f"/api/invoices/{qf_credit_inv_id}/payments", {
        "amount": 735.00,
        "paymentMethod": "Card",
        "paymentReference": "POS-AUTH-902182",
        "notes": "Card payment processed at corporate desk"
    }, token=saif_token)
    assert status == 200, f"Credit sale card payment failed: {status}"
    assert credit_paid_inv["status"] in ["Paid", 3]
    assert credit_paid_inv["balanceDueAed"] == 0.00
    print(f"  ✓ Credit Sale settled via Card: Status Paid, BalanceDue 0.00 AED")

    # -------------------------------------------------------------------------
    # SCENARIO 8: Commercial Discount & VAT Calculation Edge Cases
    # -------------------------------------------------------------------------
    print("\n[Scenario 8] Commercial Discount & VAT Validation Edge Cases...")
    # Create service request for edge test
    status, edge_sr = request("POST", "/api/servicerequests", {
        "customerId": customer_id,
        "problemDescription": "Commercial Dryer edge discount and VAT testing",
        "priority": 1
    }, token=admin_token)
    assert status in [200, 201]
    edge_sr_id = edge_sr["id"]

    # Create draft quotation to test discount boundaries
    status, edge_quote = request("POST", "/api/quotations", {
        "serviceRequestId": edge_sr_id,
        "discountAmountAed": 0.00,
        "validityDays": 30,
        "items": [{"itemDescription": "General Diagnostics & Inspection", "quantity": 1, "unitPriceAed": 500.00}]
    }, token=admin_token)
    assert status in [200, 201], f"Edge quote creation failed: {edge_quote}"
    edge_quote_id = edge_quote["id"]

    # Approve and convert to draft invoice
    request("PATCH", f"/api/quotations/{edge_quote_id}/status", {"status": 3}, token=admin_token)
    status, edge_inv = request("POST", "/api/invoices", {"quotationId": edge_quote_id}, token=admin_token)
    edge_inv_id = edge_inv["id"]

    # Test Discount > Subtotal (Subtotal is 500, discount 600) -> 400 Bad Request
    status, fail_disc = request("PUT", f"/api/invoices/{edge_inv_id}/commercial", {
        "discountAmount": 600.00,
        "isVatApplied": True,
        "vatRate": 5.0
    }, token=admin_token)
    assert status == 400, f"Expected 400 for discount exceeding subtotal, got {status}"
    print("  ✓ Over-discount (> Subtotal) rejected with 400 Bad Request")

    # Test VAT Disabled (0% VAT calculation)
    status, no_vat_inv = request("PUT", f"/api/invoices/{edge_inv_id}/commercial", {
        "discountAmount": 50.00,
        "isVatApplied": False,
        "vatRate": 5.0
    }, token=admin_token)
    assert status == 200, f"Disable VAT failed: {status}"
    # Subtotal 500 - Discount 50 = Taxable 450. VAT disabled = 0. Total = 450.00
    assert no_vat_inv["vatAmountAed"] == 0.00, f"Expected VAT 0.00, got {no_vat_inv['vatAmountAed']}"
    assert no_vat_inv["totalAmountAed"] == 450.00, f"Expected total 450.00, got {no_vat_inv['totalAmountAed']}"
    print(f"  ✓ VAT Disabled calculation verified: Taxable 450.00 AED, VAT 0.00 AED, Total {no_vat_inv['totalAmountAed']} AED")

    # -------------------------------------------------------------------------
    # SCENARIO 9: QuestPDF Document Generation Verification
    # -------------------------------------------------------------------------
    print("\n[Scenario 9] QuestPDF Binary Document Generation Verification...")
    # 1. Download Quotation PDF as Admin
    status, quote_pdf = request("GET", f"/api/quotations/{quote_id}/pdf", token=admin_token)
    assert status == 200, f"Quotation PDF download failed: {status}"
    assert quote_pdf.startswith(b"%PDF-"), "Invalid PDF byte header for quotation"
    print(f"  ✓ Quotation PDF generated successfully ({len(quote_pdf)} bytes, valid %PDF- header)")

    # 2. Download Invoice PDF as Admin
    status, inv_pdf = request("GET", f"/api/invoices/{draft_inv_id}/pdf", token=admin_token)
    assert status == 200, f"Invoice PDF download failed: {status}"
    assert inv_pdf.startswith(b"%PDF-"), "Invalid PDF byte header for invoice"
    print(f"  ✓ Invoice PDF generated successfully ({len(inv_pdf)} bytes, valid %PDF- header)")

    # 3. IDOR Tenancy on PDF: Tech Ahmed downloads assigned invoice PDF -> 200
    status, ahmed_pdf = request("GET", f"/api/invoices/{draft_inv_id}/pdf", token=ahmed_token)
    assert status == 200, f"Assigned invoice PDF download failed for Tech Ahmed: {status}"
    assert ahmed_pdf.startswith(b"%PDF-")
    print("  ✓ Technician permitted to download PDF for assigned service invoice")

    # 4. IDOR Tenancy on PDF: Tech Ahmed attempts to download Tech Saif's Credit Sale invoice -> 403
    status, saif_inv_cross = request("GET", f"/api/invoices/{qf_credit_inv_id}/pdf", token=ahmed_token)
    assert status == 403, f"Expected 403 for Tech Ahmed downloading Tech Saif's invoice PDF, got {status}"
    print("  ✓ IDOR Tenancy Guard: Tech Ahmed rejected with 403 Forbidden downloading Tech Saif's invoice PDF")

    # -------------------------------------------------------------------------
    # SCENARIO 10: Financial Dashboard Mathematical Parity Reconciliation
    # -------------------------------------------------------------------------
    print("\n[Scenario 10] Financial Dashboard Mathematical Reconciliation...")
    status, summary = request("GET", "/api/dashboard/summary", token=admin_token)
    assert status == 200, f"Dashboard summary failed: {status}"

    invoiced = summary["totalInvoicedAed"]
    received = summary["totalReceivedAed"]
    outstanding = summary["totalOutstandingAed"]

    print(f"  • Total Invoiced: {invoiced:.2f} AED")
    print(f"  • Total Received: {received:.2f} AED")
    print(f"  • Total Outstanding AR: {outstanding:.2f} AED")

    # Invariant: Total Invoiced == Total Received + Total Outstanding
    diff = abs(invoiced - (received + outstanding))
    assert diff < 0.05, f"Financial parity invariant breached: {invoiced} != {received} + {outstanding} (diff: {diff})"
    print(f"  ✓ Financial Dashboard Parity Verified: {invoiced:.2f} AED = {received:.2f} AED (Collected) + {outstanding:.2f} AED (Outstanding AR)")

    print("\n================================================================================")
    print("   ALL 10 PHASE 8 MASTER END-TO-END VERIFICATION SCENARIOS PASSED (100%)")
    print("================================================================================")

if __name__ == "__main__":
    main()
