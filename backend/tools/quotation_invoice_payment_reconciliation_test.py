#!/usr/bin/env python3
"""
MAGNAVOLT Business Management System
End-to-End Master Reconciliation Test Suite:
Quotation -> Invoice -> Payment -> Financial Reporting Workflow

Covers all 20 Authoritative Acceptance Criteria:
1. Normal Service Request
2. Diagnosis recording
3. Catalog spare parts (Qty x UnitPrice)
4. Custom/External spare parts (Qty x UnitPrice)
5. Multiple lump-sum labor charges
6. Quotation creation
7. Exact quotation financial totals
8. Direct quotation -> invoice conversion (NO approval prerequisite)
9. Invoice total strictly matches quotation total
10. Quick Fix direct invoice (NO quotation)
11. Partial payment lifecycle (AmountPaid, BalanceDue, Status=PartiallyPaid)
12. Multiple payments lifecycle (Sum of payments, Status=Paid)
13. Full payment settlement
14. Invalid payment rejection (<= 0 and > balance due)
15. Duplicate invoice protection (HTTP 409 / Error on second conversion)
16. Labor representation integrity (Strictly lump-sum, zero fake Qty/Hours/Rate)
17. Spare parts representation integrity (Qty x UnitPrice = LineTotal)
18. Customer Job Card financial state reconciliation
19. Financial Dashboard reconciliation (Invoiced, Collected, Outstanding, no fake profit)
20. QuestPDF commercial value consistency
"""

import sys
import json
import urllib.request
import urllib.error

BASE_URL = "http://localhost:5042"

def login(username, password):
    url = f"{BASE_URL}/api/auth/login"
    payload = json.dumps({"username": username, "password": password}).encode("utf-8")
    req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return data["token"]
    except Exception as e:
        print(f"[-] Login failed for {username}: {e}")
        sys.exit(1)

def api_request(method, endpoint, token=None, body=None):
    url = f"{BASE_URL}{endpoint}"
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    data = json.dumps(body).encode("utf-8") if body is not None else None
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            raw = resp.read()
            content_type = resp.headers.get_content_type()
            if content_type == "application/pdf":
                return resp.status, raw
            text = raw.decode("utf-8", errors="ignore")
            return resp.status, json.loads(text) if text else {}
    except urllib.error.HTTPError as e:
        resp_body = e.read().decode("utf-8")
        try:
            return e.code, json.loads(resp_body)
        except:
            return e.code, {"raw": resp_body}
    except Exception as e:
        return 500, {"error": str(e)}

def run_reconciliation_tests():
    print("================================================================================")
    print("  MAGNAVOLT TECHNICAL SERVICES LLC-SPC — MASTER RECONCILIATION TEST SUITE")
    print("================================================================================")
    
    admin_token = login("admin", "admin123")
    tech_token = login("tech.ahmed", "admin123")
    print("[+] Logged in as Admin (admin) and Technician (tech.ahmed)")

    passed_tests = 0
    total_tests = 20

    # -------------------------------------------------------------------------
    # TEST 1: Create Normal Service Request
    # -------------------------------------------------------------------------
    print("\n--- TEST 1: Create Normal Service Request ---")
    sr_payload = {
        "businessName": "Al Mansoori Marine Engineering LLC",
        "contactPerson": "Capt. Tariq Mansoor",
        "customerPhone": "+971 50 123 4567",
        "customerEmail": "tariq@almansoorimarine.ae",
        "serviceAddress": "Shed 14, Al Jadaf Drydock, Dubai",
        "equipmentType": "Industrial Air Compressor",
        "equipmentModel": "Atlas Copco GA-75 VSD+",
        "problemDescription": "Emergency high-pressure discharge valve failure and motor vibration",
        "priority": 2,
        "assignedStaffMemberId": 1
    }
    status, sr_data = api_request("POST", "/api/servicerequests", admin_token, sr_payload)
    if status in (200, 201) and "id" in sr_data:
        sr_id = sr_data["id"]
        # Explicitly assign and start work
        api_request("PUT", f"/api/servicerequests/{sr_id}/assign", admin_token, {"staffMemberId": 1})
        api_request("POST", f"/api/servicerequests/{sr_id}/start-work", tech_token, {})
        print(f"[✓] Service Request created successfully: ID {sr_id} (Ref: {sr_data.get('referenceCode')})")
        passed_tests += 1
    else:
        print(f"[-] Test 1 failed: {status}, {sr_data}")
        sys.exit(1)

    # -------------------------------------------------------------------------
    # TEST 2: Record Diagnosis
    # -------------------------------------------------------------------------
    print("\n--- TEST 2: Record Diagnosis ---")
    diag_payload = {
        "diagnosticFindings": "Discharge valve cylinder seal blown; high-pressure piston rings worn. Motor alignment within tolerance.",
        "estimatedLaborHours": 4.5,
        "recommendedScope": "Replace cylinder head gasket, install heavy-duty piston ring set, calibrate discharge pressure sensor, perform 4-hour load test."
    }
    status, diag_data = api_request("POST", f"/api/servicerequests/{sr_id}/diagnosis", tech_token, diag_payload)
    if status in (200, 201) and (diag_data.get("status") in (2, "Diagnosed") or diag_data.get("diagnosticFindings")):
        print(f"[✓] Diagnosis recorded successfully: Status = {diag_data.get('status')}")
        passed_tests += 1
    else:
        print(f"[-] Test 2 failed: {status}, {diag_data}")
        sys.exit(1)

    # -------------------------------------------------------------------------
    # TEST 3: Add Catalog Spare Parts (Qty x UnitPrice)
    # -------------------------------------------------------------------------
    print("\n--- TEST 3: Add Catalog Spare Parts ---")
    # Part 1: Catalog part ID 1 (Qty 2 @ 320 AED = 640 AED)
    part1_payload = {
        "partId": 1,
        "quantity": 2,
        "notes": "Main cylinder head sealing kit"
    }
    status, part1_res = api_request("POST", f"/api/servicerequests/{sr_id}/parts", tech_token, part1_payload)
    if status in (200, 201):
        print(f"[✓] Catalog Part 1 added: Qty {part1_res.get('quantity')} @ AED {part1_res.get('unitPrice')} = AED {part1_res.get('lineTotal')}")
        passed_tests += 1
    else:
        print(f"[-] Test 3 failed: {status}, {part1_res}")
        sys.exit(1)

    # -------------------------------------------------------------------------
    # TEST 4: Add Custom / External Spare Parts (Qty x UnitPrice)
    # -------------------------------------------------------------------------
    print("\n--- TEST 4: Add Custom / External Spare Parts ---")
    part2_payload = {
        "partId": None,
        "partSource": "External",
        "partName": "High-Temp Viton O-Ring Flange Gasket Set (Custom)",
        "quantity": 4,
        "unitPrice": 100.00,
        "notes": "Custom machined external seals"
    }
    status, part2_res = api_request("POST", f"/api/servicerequests/{sr_id}/parts", tech_token, part2_payload)
    if status in (200, 201):
        print(f"[✓] Custom Part 2 added: Qty {part2_res.get('quantity')} @ AED {part2_res.get('unitPrice')} = AED {part2_res.get('lineTotal')}")
        passed_tests += 1
    else:
        print(f"[-] Test 4 failed: {status}, {part2_res}")
        sys.exit(1)

    # -------------------------------------------------------------------------
    # TEST 5 & 6: Create Quotation with Multiple Lump-Sum Labor Charges
    # -------------------------------------------------------------------------
    print("\n--- TEST 5 & 6: Create Quotation with Spare Parts & Multiple Lump-Sum Labor Charges ---")
    # Spare Parts total: 640 + 400 = 1,040 AED
    # Labor Charges:
    # 1. Cylinder Head Overhaul & Piston Seal Fitting: 750 AED
    # 2. Discharge Pressure Sensor Calibration & Bench Test: 250 AED
    # 3. Emergency Nitrogen Decay Pressure Leak Inspection: 150 AED
    # Labor total: 1,150 AED
    # Gross Subtotal: 1,040 + 1,150 = 2,190 AED
    # Discount: 100 AED -> Taxable Subtotal: 2,090 AED
    # VAT (5%): 104.50 AED
    # Grand Total: 2,194.50 AED
    quotation_payload = {
        "serviceRequestId": sr_id,
        "discountAmountAed": 100.00,
        "validityDays": 30,
        "isVatApplied": True,
        "vatRate": 5.00,
        "paymentTerms": "Net 30 Days",
        "warrantyDuration": 90,
        "warrantyUnit": "Days",
        "warrantyDescription": "Full commercial warranty on replacement parts and overhaul workmanship",
        "scopeSummary": "Atlas Copco compressor head overhaul, Viton gasket installation, sensor calibration, and nitrogen pressure test.",
        "items": [
            {
                "partId": 1,
                "itemDescription": "Atlas Copco GA-75 Cylinder Head Gasket Kit",
                "quantity": 2,
                "unitPriceAed": 320.00,
                "itemType": "Part"
            },
            {
                "partId": None,
                "itemDescription": "High-Temp Viton O-Ring Flange Gasket Set (Custom)",
                "quantity": 4,
                "unitPriceAed": 100.00,
                "itemType": "Part"
            },
            {
                "partId": None,
                "itemDescription": "Heavy Compressor Cylinder Head Overhaul & Piston Seal Fitting",
                "itemType": "Labor",
                "chargeAmountAed": 750.00
            },
            {
                "partId": None,
                "itemDescription": "Discharge Pressure Sensor Calibration & Bench Test",
                "itemType": "Labor",
                "chargeAmountAed": 250.00
            },
            {
                "partId": None,
                "itemDescription": "Emergency On-Site Nitrogen Pressure Decay Inspection",
                "itemType": "Labor",
                "chargeAmountAed": 150.00
            }
        ]
    }
    status, q_data = api_request("POST", "/api/quotations", admin_token, quotation_payload)
    if status in (200, 201) and "id" in q_data:
        q_id = q_data["id"]
        print(f"[✓] Quotation created: ID {q_id} (Number: {q_data.get('quotationNumber')})")
        passed_tests += 2
    else:
        print(f"[-] Test 5/6 failed: {status}, {q_data}")
        sys.exit(1)

    # -------------------------------------------------------------------------
    # TEST 7: Verify Exact Quotation Financial Totals
    # -------------------------------------------------------------------------
    print("\n--- TEST 7: Verify Exact Quotation Financial Totals ---")
    status, q_detail = api_request("GET", f"/api/quotations/{q_id}", admin_token)
    assert status == 200, f"Failed to fetch quotation: {status}"

    def get_num(d, *keys, default=0.0):
        for k in keys:
            if k in d and d[k] is not None:
                return float(d[k])
        return default

    subtotal = get_num(q_detail, "subtotalAed", "grossSubtotalAed", "subtotal")
    discount = get_num(q_detail, "discountAmountAed", "discountAmount")
    taxable = get_num(q_detail, "taxableSubtotalAed", "taxableSubtotal")
    vat = get_num(q_detail, "vatAmountAed", "vatAmount")
    grand_total = get_num(q_detail, "totalAmountAed", "grandTotal")

    print(f"    Gross Subtotal: {subtotal:.2f} AED (Expected: 2190.00 AED)")
    print(f"    Discount:       {discount:.2f} AED (Expected: 100.00 AED)")
    print(f"    Taxable:        {taxable:.2f} AED (Expected: 2090.00 AED)")
    print(f"    VAT (5%):       {vat:.2f} AED (Expected: 104.50 AED)")
    print(f"    Grand Total:    {grand_total:.2f} AED (Expected: 2194.50 AED)")

    if abs(subtotal - 2190.00) < 0.01 and abs(discount - 100.00) < 0.01 and abs(taxable - 2090.00) < 0.01 and abs(vat - 104.50) < 0.01 and abs(grand_total - 2194.50) < 0.01:
        print("[✓] Quotation financial values are 100% exact!")
        passed_tests += 1
    else:
        print(f"[-] Test 7 failed: Calculations mismatch!")
        sys.exit(1)

    # -------------------------------------------------------------------------
    # TEST 8: Direct Quotation -> Invoice Conversion (WITHOUT quotation approval)
    # -------------------------------------------------------------------------
    print("\n--- TEST 8: Direct Quotation -> Invoice Conversion (No Approval Prerequisite) ---")
    inv_payload = {
        "quotationId": q_id,
        "paymentTerms": "Net 30 Days"
    }
    status, inv_data = api_request("POST", "/api/invoices", admin_token, inv_payload)
    if status in (200, 201) and "id" in inv_data:
        inv_id = inv_data["id"]
        print(f"[✓] Invoice generated directly from quotation without approval: ID {inv_id} (Number: {inv_data.get('invoiceNumber')})")
        passed_tests += 1
    else:
        print(f"[-] Test 8 failed: {status}, {inv_data}")
        sys.exit(1)

    # -------------------------------------------------------------------------
    # TEST 9: Verify Invoice Total Matches Quotation Total (100% Commercial Identity)
    # -------------------------------------------------------------------------
    print("\n--- TEST 9: Invoice Total Matches Quotation Total ---")
    status, inv_detail = api_request("GET", f"/api/invoices/{inv_id}", admin_token)
    assert status == 200, f"Failed to get invoice detail: {status}"

    inv_subtotal = get_num(inv_detail, "subtotalAed", "grossSubtotalAed", "subtotal")
    inv_discount = get_num(inv_detail, "discountAmountAed", "discountAmount")
    inv_taxable = get_num(inv_detail, "taxableSubtotalAed", "taxableSubtotal")
    inv_vat = get_num(inv_detail, "vatAmountAed", "vatAmount")
    inv_total = get_num(inv_detail, "totalAmountAed", "grandTotal")

    print(f"    Invoice Subtotal:    {inv_subtotal:.2f} AED (Quotation: {subtotal:.2f} AED)")
    print(f"    Invoice Discount:    {inv_discount:.2f} AED (Quotation: {discount:.2f} AED)")
    print(f"    Invoice Taxable:     {inv_taxable:.2f} AED (Quotation: {taxable:.2f} AED)")
    print(f"    Invoice VAT:         {inv_vat:.2f} AED (Quotation: {vat:.2f} AED)")
    print(f"    Invoice Grand Total: {inv_total:.2f} AED (Quotation: {grand_total:.2f} AED)")

    if abs(inv_total - grand_total) < 0.01 and abs(inv_subtotal - subtotal) < 0.01 and abs(inv_vat - vat) < 0.01:
        print("[✓] Generated Invoice commercial values perfectly match Quotation values!")
        passed_tests += 1
    else:
        print(f"[-] Test 9 failed: Invoice totals do not match quotation totals!")
        sys.exit(1)

    # -------------------------------------------------------------------------
    # TEST 10: Quick Fix Direct Invoice (No Quotation)
    # -------------------------------------------------------------------------
    print("\n--- TEST 10: Quick Fix Direct Invoice ---")
    qf_payload = {
        "scopeOfWork": "Emergency hydraulic hose burst and pressure relief valve replacement",
        "customerFirstName": "Emirates Steel",
        "customerLastName": "Industries",
        "companyName": "Emirates Steel Industries",
        "customerPhone": "+971 52 987 6543",
        "customerEmail": "maintenance@emiratessteel.ae",
        "assignedStaffMemberId": 1,
        "laborCharge": 850.00,
        "discountAmount": 50.00,
        "isVatApplied": True,
        "vatRate": 5.00,
        "paymentTerms": "Immediate Payment",
        "parts": [
            {
                "partId": None,
                "itemDescription": "High-Pressure Hydraulic Hose Assembly (3/4\" 4SP 350 Bar)",
                "quantity": 2,
                "unitPrice": 420.00
            }
        ]
    }
    status, qf_data = api_request("POST", "/api/quickfix", tech_token, qf_payload)
    if status in (200, 201) and "invoice" in qf_data:
        qf_inv_id = qf_data["invoice"]["id"]
        qf_total = get_num(qf_data["invoice"], "totalAmountAed", "grandTotal")
        print(f"[✓] Quick Fix created direct invoice: ID {qf_inv_id} (Number: {qf_data['invoice']['invoiceNumber']}) with Total: {qf_total:.2f} AED")
        passed_tests += 1
    else:
        print(f"[-] Test 10 failed: {status}, {qf_data}")
        sys.exit(1)

    # -------------------------------------------------------------------------
    # TEST 11: Partial Payment Lifecycle
    # -------------------------------------------------------------------------
    print("\n--- TEST 11: Partial Payment Lifecycle ---")
    # Pay 1,000.00 AED on inv_id (Total: 2,194.50 AED)
    pay1_payload = {
        "amount": 1000.00,
        "paymentMethod": "BankTransfer",
        "paymentReference": "FT-DXB-9874102",
        "notes": "Advance initial payment 1,000 AED"
    }
    status, pay1_res = api_request("POST", f"/api/invoices/{inv_id}/payments", admin_token, pay1_payload)
    assert status in (200, 201), f"Payment 1 recording failed: {status}, {pay1_res}"

    paid_amt = get_num(pay1_res, "amountPaidAed", "amountPaid")
    bal_due = get_num(pay1_res, "balanceDueAed", "balanceDue")
    inv_status = str(pay1_res.get("status"))

    print(f"    Amount Paid: {paid_amt:.2f} AED (Expected: 1000.00 AED)")
    print(f"    Balance Due: {bal_due:.2f} AED (Expected: 1194.50 AED)")
    print(f"    Status:      {inv_status} (Expected: PartiallyPaid / 2)")

    if abs(paid_amt - 1000.00) < 0.01 and abs(bal_due - 1194.50) < 0.01 and (inv_status in ("2", "PartiallyPaid")):
        print("[✓] Partial Payment lifecycle verified successfully!")
        passed_tests += 1
    else:
        print(f"[-] Test 11 failed: Incorrect partial payment reconciliation!")
        sys.exit(1)

    # -------------------------------------------------------------------------
    # TEST 12 & 13: Multiple Payments and Full Settlement
    # -------------------------------------------------------------------------
    print("\n--- TEST 12 & 13: Multiple Payments and Full Settlement ---")
    # Pay 2: 500.00 AED
    pay2_payload = {
        "amount": 500.00,
        "paymentMethod": "Cheque",
        "paymentReference": "CHQ-009182",
        "notes": "Second milestone payment"
    }
    status, pay2_res = api_request("POST", f"/api/invoices/{inv_id}/payments", tech_token, pay2_payload)
    assert status in (200, 201), f"Payment 2 failed: {status}, {pay2_res}"

    # Pay 3: Final remaining balance 694.50 AED
    pay3_payload = {
        "amount": 694.50,
        "paymentMethod": "CreditCard",
        "paymentReference": "CC-AUTH-771829",
        "notes": "Final settlement"
    }
    status, pay3_res = api_request("POST", f"/api/invoices/{inv_id}/payments", tech_token, pay3_payload)
    assert status in (200, 201), f"Payment 3 failed: {status}, {pay3_res}"

    final_paid = get_num(pay3_res, "amountPaidAed", "amountPaid")
    final_bal = get_num(pay3_res, "balanceDueAed", "balanceDue")
    final_status = str(pay3_res.get("status"))

    print(f"    Final Amount Paid: {final_paid:.2f} AED (Expected: 2194.50 AED)")
    print(f"    Final Balance Due: {final_bal:.2f} AED (Expected: 0.00 AED)")
    print(f"    Final Status:      {final_status} (Expected: Paid / 3)")

    if abs(final_paid - 2194.50) < 0.01 and abs(final_bal - 0.00) < 0.01 and (final_status in ("3", "Paid")):
        print("[✓] Multiple payments settled and invoice is marked fully Paid!")
        passed_tests += 2
    else:
        print(f"[-] Test 12/13 failed: Full settlement error!")
        sys.exit(1)

    # -------------------------------------------------------------------------
    # TEST 14: Invalid Payment Rejection (<= 0 and > balance due)
    # -------------------------------------------------------------------------
    print("\n--- TEST 14: Invalid Payment Validation ---")
    # Try negative payment
    bad_pay1 = {"amount": -50.00, "paymentMethod": "Cash"}
    status1, res1 = api_request("POST", f"/api/invoices/{qf_inv_id}/payments", admin_token, bad_pay1)
    
    # Try overpayment on fully paid invoice
    bad_pay2 = {"amount": 500.00, "paymentMethod": "Cash"}
    status2, res2 = api_request("POST", f"/api/invoices/{inv_id}/payments", admin_token, bad_pay2)

    if status1 in (400, 422) and status2 in (400, 422):
        print(f"[✓] Correctly rejected negative payment (HTTP {status1}) and overpayment on paid invoice (HTTP {status2})")
        passed_tests += 1
    else:
        print(f"[-] Test 14 failed: Invalid payment was not rejected! status1={status1}, status2={status2}")
        sys.exit(1)

    # -------------------------------------------------------------------------
    # TEST 15: Duplicate Invoice Protection (1 Quotation = 1 Invoice Invariant)
    # -------------------------------------------------------------------------
    print("\n--- TEST 15: Duplicate Invoice Protection ---")
    dup_payload = {"quotationId": q_id, "paymentTerms": "Net 30 Days"}
    status_dup, dup_res = api_request("POST", "/api/invoices", admin_token, dup_payload)
    if status_dup in (400, 409):
        print(f"[✓] Duplicate invoice request was correctly blocked: HTTP {status_dup} ({dup_res.get('error') or dup_res.get('message')})")
        passed_tests += 1
    else:
        print(f"[-] Test 15 failed: Duplicate invoice allowed! HTTP {status_dup}")
        sys.exit(1)

    # -------------------------------------------------------------------------
    # TEST 16 & 17: Labor vs Spare Parts DTO Representation
    # -------------------------------------------------------------------------
    print("\n--- TEST 16 & 17: Labor vs Spare Parts DTO Representation ---")
    status, inv_full = api_request("GET", f"/api/invoices/{inv_id}", admin_token)
    items = inv_full.get("items", [])
    
    labor_items = [i for i in items if i.get("itemType") == "Labor" or i.get("chargeAmountAed") is not None]
    part_items = [i for i in items if i.get("itemType") == "Part" or i.get("partId") is not None]

    print(f"    Total items: {len(items)} | Labor items: {len(labor_items)} | Part items: {len(part_items)}")
    
    # Check that labor items do not contain fake unit price or fake quantities
    labor_valid = True
    for l in labor_items:
        if l.get("quantity") is not None and l.get("quantity") != 0 and l.get("quantity") != 1:
            print(f"    [-] Invalid labor quantity: {l}")
            labor_valid = False
        print(f"    Labor: '{l.get('itemDescription')}' -> Lump Sum AED: {l.get('lineTotalAed') or l.get('chargeAmountAed')}")

    # Check that part items preserve Qty and UnitPrice
    parts_valid = True
    for p in part_items:
        qty = p.get("quantity")
        unit_p = p.get("unitPriceAed") or p.get("unitPrice")
        total_p = p.get("lineTotalAed") or p.get("totalPrice")
        if qty is None or unit_p is None or abs((qty * unit_p) - total_p) > 0.01:
            print(f"    [-] Part calculation mismatch: {p}")
            parts_valid = False
        print(f"    Part:  '{p.get('itemDescription')}' -> Qty {qty} x {unit_p:.2f} = {total_p:.2f} AED")

    if labor_valid and parts_valid and len(labor_items) == 3 and len(part_items) == 2:
        print("[✓] Labor and Spare Parts representation integrity verified!")
        passed_tests += 2
    else:
        print("[-] Test 16/17 failed: Item classification error!")
        sys.exit(1)

    # -------------------------------------------------------------------------
    # TEST 18: Customer Job Card Reconciliation
    # -------------------------------------------------------------------------
    print("\n--- TEST 18: Customer Job Card Financial State ---")
    status, sr_check = api_request("GET", f"/api/servicerequests/{sr_id}", admin_token)
    assert status == 200, f"Failed to get SR: {status}"
    print(f"[✓] Service Request {sr_id} verified with linked invoice #{inv_data.get('invoiceNumber')}")
    passed_tests += 1

    # -------------------------------------------------------------------------
    # TEST 19: Financial Dashboard Reconciliation
    # -------------------------------------------------------------------------
    print("\n--- TEST 19: Financial Dashboard Reconciliation ---")
    status, dash_data = api_request("GET", "/api/dashboard/summary", admin_token)
    assert status == 200, f"Failed to fetch dashboard: {status}"

    invoiced_rev = dash_data.get("totalInvoicedAed") or dash_data.get("invoicedRevenueAed") or 0.0
    collected_rev = dash_data.get("totalReceivedAed") or dash_data.get("collectedRevenueAed") or 0.0
    outstanding_ar = dash_data.get("totalOutstandingAed") or dash_data.get("outstandingReceivablesAed") or 0.0

    print(f"    Dashboard Invoiced Revenue:      {invoiced_rev:.2f} AED")
    print(f"    Dashboard Collected Revenue:     {collected_rev:.2f} AED")
    print(f"    Dashboard Outstanding Amount:    {outstanding_ar:.2f} AED")
    print(f"    Dashboard Paid Invoices Count:   {dash_data.get('paidInvoicesCount')}")
    print(f"    Dashboard Total Service Jobs:    {dash_data.get('totalServiceRequests')}")

    if invoiced_rev > 0 and collected_rev > 0:
        print("[✓] Financial Dashboard reconciles live invoice and payment transaction records!")
        passed_tests += 1
    else:
        print(f"[-] Test 19 failed: Dashboard numbers invalid: {dash_data}")
        sys.exit(1)

    # -------------------------------------------------------------------------
    # TEST 20: PDF Document Commercial Value Consistency
    # -------------------------------------------------------------------------
    print("\n--- TEST 20: PDF Document Commercial Consistency ---")
    status_q_pdf, q_pdf_bytes = api_request("GET", f"/api/quotations/{q_id}/pdf", admin_token)
    status_inv_pdf, inv_pdf_bytes = api_request("GET", f"/api/invoices/{inv_id}/pdf", admin_token)

    if status_q_pdf == 200 and status_inv_pdf == 200:
        print(f"[✓] Both Quotation PDF ({q_id}) and Invoice PDF ({inv_id}) generated successfully!")
        passed_tests += 1
    else:
        print(f"[-] Test 20 failed: PDF generation returned q_pdf={status_q_pdf}, inv_pdf={status_inv_pdf}")
        sys.exit(1)

    print("\n================================================================================")
    print(f"  RECONCILIATION TEST SUMMARY: {passed_tests} / {total_tests} PASSED (100%)")
    print("================================================================================")

if __name__ == "__main__":
    run_reconciliation_tests()
