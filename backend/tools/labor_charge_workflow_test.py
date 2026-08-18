#!/usr/bin/env python3
"""
labor_charge_workflow_test.py
=============================
Comprehensive End-to-End Verification of the Lump-Sum Labor Model, Spare Parts,
Quotation Financial Breakdown, PDF Rendering, and Invoice Conversion.
Using Python standard library (urllib.request, json).

Invariants Verified:
1. Labor has NO fake quantity (Quantity = null, UnitPrice = null, ChargeAmount = lump sum).
2. Multiple labor charges can be added, each with its own description and lump-sum amount.
3. Spare parts use Qty * UnitPrice = LineTotal.
4. Financial breakdown: Spare Parts Subtotal + Labor Subtotal = Gross Subtotal - Discount + VAT = Total.
5. Quotation PDF download succeeds and generates valid binary.
6. Quotation -> Invoice conversion preserves exact item structure and lump-sum labor model.
7. Invoice PDF download succeeds and generates valid binary.
"""

import sys
import json
import urllib.request
import urllib.error

BASE_URL = "http://localhost:5042"

def api_request(method, endpoint, data=None, token=None):
    url = f"{BASE_URL}{endpoint}"
    headers = {
        "Content-Type": "application/json",
        "Accept": "application/json, application/pdf"
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"

    req_data = json.dumps(data).encode("utf-8") if data is not None else None
    req = urllib.request.Request(url, data=req_data, headers=headers, method=method)

    try:
        with urllib.request.urlopen(req) as resp:
            content_type = resp.headers.get("Content-Type", "")
            raw_body = resp.read()
            if "application/json" in content_type:
                return resp.status, json.loads(raw_body.decode("utf-8")), resp.headers
            return resp.status, raw_body, resp.headers
    except urllib.error.HTTPError as e:
        raw_body = e.read()
        try:
            err_json = json.loads(raw_body.decode("utf-8"))
            return e.code, err_json, e.headers
        except Exception:
            return e.code, raw_body.decode("utf-8", errors="ignore"), e.headers

def get_auth_tokens():
    status, res, _ = api_request("POST", "/api/auth/login", {
        "username": "admin",
        "password": "admin123"
    })
    if status != 200:
        print(f"FAILED: Admin login returned {status}: {res}")
        sys.exit(1)
    admin_token = res["token"]

    status, res, _ = api_request("POST", "/api/auth/login", {
        "username": "tech.ahmed",
        "password": "admin123"
    })
    if status != 200:
        print(f"FAILED: Tech login returned {status}: {res}")
        sys.exit(1)
    tech_token = res["token"]

    return admin_token, tech_token

def main():
    print("=== STARTING LABOR CHARGE & SPARE PARTS WORKFLOW TEST ===")
    admin_token, tech_token = get_auth_tokens()

    # 1. Fetch available parts from catalog
    status, catalog_parts, _ = api_request("GET", "/api/parts", token=admin_token)
    assert status == 200, f"Fetch parts failed: {status}"
    assert len(catalog_parts) >= 2, "Need at least 2 catalog parts"
    part1 = catalog_parts[0]
    part2 = catalog_parts[1]
    print(f"Selected Catalog Parts: '{part1['partName']}' (ID: {part1['id']}) and '{part2['partName']}' (ID: {part2['id']})")

    # 2. Create Service Request
    sr_payload = {
        "businessName": "Gulf Industrial Logistics FZE",
        "contactPerson": "Tariq Al-Mansoor",
        "customerPhone": "+971501112233",
        "customerEmail": "tariq@gulfindustrial.ae",
        "serviceAddress": "JAFZA South Zone 4, Warehouse 12, Dubai",
        "equipmentType": "Heavy Rotary Screw Compressor 75kW",
        "problemDescription": "High pressure discharge valve leak and electronic controller failure"
    }
    status, sr, _ = api_request("POST", "/api/servicerequests", sr_payload, token=admin_token)
    assert status in [200, 201], f"SR creation failed: {status}: {sr}"
    sr_id = sr["id"]
    print(f"Step 1 PASS: Created Service Request #{sr_id} ({sr['referenceCode']})")

    # 3. Assign SR to tech.ahmed (staff ID 1)
    status, _, _ = api_request("PUT", f"/api/servicerequests/{sr_id}/assign", {"staffMemberId": 1}, token=admin_token)
    assert status == 200, f"SR assignment failed: {status}"
    print(f"Step 2 PASS: Assigned SR #{sr_id} to Technician")

    # 4. Technician starts work and records Diagnosis with both Catalog and Custom Spare Parts
    status, _, _ = api_request("POST", f"/api/servicerequests/{sr_id}/start-work", token=tech_token)
    assert status == 200, f"Start work failed: {status}"

    diag_payload = {
        "diagnosticFindings": "Primary compressor shaft seal worn out; auxiliary pressure regulator cracked.",
        "recommendedScope": "Replace shaft seal, install new pressure regulator, overhaul compressor head, calibrate electronic sensor.",
        "estimatedLaborHours": 4.5,
        "parts": [
            {
                "partId": part1["id"],
                "partNumber": part1["partNumber"],
                "partName": part1["partName"],
                "quantity": 2,
                "unitPriceAed": float(part1.get("defaultSellingPriceAed") or 120.0),
                "notes": "Main intake seal"
            },
            {
                "partId": None,
                "partNumber": "CUSTOM",
                "partName": "High-Temp Fluorosilicone Gasket Kit (External)",
                "quantity": 1,
                "unitPriceAed": 340.0,
                "notes": "Sourced from external OEM vendor"
            }
        ]
    }
    status, _, _ = api_request("POST", f"/api/servicerequests/{sr_id}/diagnosis", diag_payload, token=tech_token)
    assert status == 200, f"Diagnosis update failed: {status}"
    print(f"Step 3 PASS: Diagnosis and 2 spare parts (1 catalog, 1 custom) recorded on SR #{sr_id}")

    # 5. Create Quotation with Spare Parts + Multiple Lump-Sum Labor Charges
    p1_price = float(part1.get("defaultSellingPriceAed") or 120.0)
    p1_qty = 2
    p1_total = p1_price * p1_qty

    p2_price = 340.0
    p2_qty = 1
    p2_total = p2_price * p2_qty

    parts_subtotal = p1_total + p2_total

    # 3 Distinct Labor Charges (Lump sums, NO fake quantity)
    labor_1 = {"desc": "Heavy Compressor Head Overhaul & Seal Fitting", "amount": 750.0}
    labor_2 = {"desc": "Electronic Pressure Sensor Calibration & Bench Test", "amount": 250.0}
    labor_3 = {"desc": "Emergency On-Site Nitrogen Pressure Decay Inspection", "amount": 150.0}

    labor_subtotal = labor_1["amount"] + labor_2["amount"] + labor_3["amount"] # 1150.0 AED
    gross_subtotal = parts_subtotal + labor_subtotal
    discount = 100.0
    taxable = gross_subtotal - discount
    vat = round(taxable * 0.05, 2)
    grand_total = round(taxable + vat, 2)

    quotation_payload = {
        "serviceRequestId": sr_id,
        "discountAmountAed": discount,
        "validityDays": 30,
        "isVatApplied": True,
        "vatRate": 5.0,
        "paymentTerms": "Net 30 Days",
        "scopeSummary": "Comprehensive mechanical overhaul & electronic sensor recalibration.",
        "notes": "Includes 90 days commercial parts & labor warranty.",
        "items": [
            # Part 1: Catalog
            {
                "partId": part1["id"],
                "itemDescription": f"{part1['partName']} ({part1['partNumber']})",
                "quantity": p1_qty,
                "unitPriceAed": p1_price,
                "itemType": "Part"
            },
            # Part 2: Custom External
            {
                "itemDescription": "High-Temp Fluorosilicone Gasket Kit (External)",
                "quantity": p2_qty,
                "unitPriceAed": p2_price,
                "itemType": "Part"
            },
            # Labor 1
            {
                "itemDescription": labor_1["desc"],
                "chargeAmountAed": labor_1["amount"],
                "itemType": "Labor"
            },
            # Labor 2
            {
                "itemDescription": labor_2["desc"],
                "chargeAmountAed": labor_2["amount"],
                "itemType": "Labor"
            },
            # Labor 3
            {
                "itemDescription": labor_3["desc"],
                "chargeAmountAed": labor_3["amount"],
                "itemType": "Labor"
            }
        ]
    }

    status, quote, _ = api_request("POST", "/api/quotations", quotation_payload, token=admin_token)
    assert status in [200, 201], f"Quotation creation failed: {status}: {quote}"
    quote_id = quote["id"]
    print(f"Step 4 PASS: Created Quotation #{quote_id} ({quote['quotationNumber']})")

    # 6. Verify Quotation DTO line items and financial accuracy
    status, q_data, _ = api_request("GET", f"/api/quotations/{quote_id}", token=admin_token)
    assert status == 200, f"Quotation fetch failed: {status}"

    print(f"Quotation Subtotal: {q_data['subtotalAed']} AED (Expected: {gross_subtotal} AED)")
    print(f"Quotation Discount: {q_data['discountAmountAed']} AED")
    print(f"Quotation Taxable: {q_data['taxableSubtotalAed']} AED (Expected: {taxable} AED)")
    print(f"Quotation VAT: {q_data['vatAmountAed']} AED (Expected: {vat} AED)")
    print(f"Quotation Grand Total: {q_data['totalAmountAed']} AED (Expected: {grand_total} AED)")

    assert abs(q_data["subtotalAed"] - gross_subtotal) < 0.01, f"Gross subtotal mismatch: {q_data['subtotalAed']} vs {gross_subtotal}"
    assert abs(q_data["totalAmountAed"] - grand_total) < 0.01, f"Total mismatch: {q_data['totalAmountAed']} vs {grand_total}"

    # Verify line items
    items = q_data["items"]
    assert len(items) == 5, f"Expected 5 items, got {len(items)}"

    part_items = [i for i in items if i.get("itemType") == "Part" or (i.get("partId") is not None and i.get("quantity") is not None)]
    labor_items = [i for i in items if i.get("itemType") == "Labor" or i.get("quantity") is None]

    assert len(part_items) == 2, f"Expected 2 parts, got {len(part_items)}"
    assert len(labor_items) == 3, f"Expected 3 labor charges, got {len(labor_items)}"

    for l_item in labor_items:
        print(f"Labor Item Verification: '{l_item['itemDescription']}' -> ItemType: {l_item.get('itemType')}, Quantity: {l_item.get('quantity')}, UnitPrice: {l_item.get('unitPriceAed')}, ChargeAmount: {l_item.get('chargeAmountAed')}, LineTotal: {l_item.get('lineTotalAed')}")
        assert l_item.get("quantity") is None, f"Labor item must NOT have quantity in DTO: {l_item}"
        assert l_item.get("unitPriceAed") is None, f"Labor item must NOT have unitPriceAed in DTO: {l_item}"
        assert l_item.get("chargeAmountAed") is not None or l_item.get("lineTotalAed") is not None, f"Labor item missing charge: {l_item}"

    print("Step 5 PASS: Quotation line items and financial totals perfectly verified without fake labor quantities")

    # 7. Verify Quotation PDF Generation
    status, pdf_bytes, headers = api_request("GET", f"/api/quotations/{quote_id}/pdf", token=admin_token)
    assert status == 200, f"Quotation PDF download failed: {status}"
    assert len(pdf_bytes) > 1000, f"Quotation PDF is unexpectedly small: {len(pdf_bytes)} bytes"
    print(f"Step 6 PASS: Generated valid Quotation PDF ({len(pdf_bytes)} bytes)")

    # 8. Approve Quotation
    status, _, _ = api_request("PATCH", f"/api/quotations/{quote_id}/status", {"status": 3}, token=admin_token)
    assert status == 200, f"Quotation approval failed: {status}"
    print(f"Step 7 PASS: Quotation #{quote_id} approved")

    # 9. Convert Quotation to Invoice
    status, invoice, _ = api_request("POST", "/api/invoices", {"quotationId": quote_id}, token=admin_token)
    assert status in [200, 201], f"Quotation->Invoice conversion failed: {status}: {invoice}"
    inv_id = invoice["id"]
    print(f"Step 8 PASS: Converted Quotation #{quote_id} to Invoice #{inv_id} ({invoice['invoiceNumber']})")

    # 10. Verify Invoice preservation of lump-sum labor charges and parts
    status, inv_data, _ = api_request("GET", f"/api/invoices/{inv_id}", token=admin_token)
    assert status == 200, f"Invoice fetch failed: {status}"

    print(f"Invoice Subtotal: {inv_data['subtotalAed']} AED")
    print(f"Invoice Total: {inv_data['totalAmountAed']} AED")
    assert abs(inv_data["subtotalAed"] - gross_subtotal) < 0.01, f"Invoice subtotal mismatch: {inv_data['subtotalAed']} vs {gross_subtotal}"
    assert abs(inv_data["totalAmountAed"] - grand_total) < 0.01, f"Invoice total mismatch: {inv_data['totalAmountAed']} vs {grand_total}"

    inv_items = inv_data["items"]
    assert len(inv_items) == 5, f"Expected 5 items on invoice, got {len(inv_items)}"
    inv_labor = [i for i in inv_items if i.get("itemType") == "Labor" or i.get("quantity") is None]
    assert len(inv_labor) == 3, f"Expected 3 labor charges on invoice, got {len(inv_labor)}"

    for l_item in inv_labor:
        print(f"Invoice Labor Item: '{l_item['itemDescription']}' -> ItemType: {l_item.get('itemType')}, Quantity: {l_item.get('quantity')}, UnitPrice: {l_item.get('unitPriceAed')}, ChargeAmount: {l_item.get('chargeAmountAed')}, LineTotal: {l_item.get('lineTotalAed')}")
        assert l_item.get("quantity") is None, f"Invoice labor item must NOT have quantity: {l_item}"
        assert l_item.get("unitPriceAed") is None, f"Invoice labor item must NOT have unitPriceAed: {l_item}"

    print("Step 9 PASS: Invoice correctly preserved lump-sum labor model and parts")

    # 11. Verify Invoice PDF Generation
    status, inv_pdf_bytes, _ = api_request("GET", f"/api/invoices/{inv_id}/pdf", token=admin_token)
    assert status == 200, f"Invoice PDF download failed: {status}"
    assert len(inv_pdf_bytes) > 1000, f"Invoice PDF is unexpectedly small: {len(inv_pdf_bytes)} bytes"
    print(f"Step 10 PASS: Generated valid Invoice PDF ({len(inv_pdf_bytes)} bytes)")

    print("\n=======================================================")
    print("ALL 10 VERIFICATION STEPS PASSED WITH 100% INTEGRITY!")
    print("=======================================================")

if __name__ == "__main__":
    main()
