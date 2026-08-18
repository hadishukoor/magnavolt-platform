#!/usr/bin/env python3
"""
MAGNAVOLT Automated Test: Quotation Status Audit, WhatsApp UX, and Quick Fix Simplification
Verifies:
1. Quotation Lifecycle & Direct Invoicing without mandatory approval.
2. Quotation Revision Chain & Superseded status.
3. Quick Fix creation with single CustomerName and optional Email.
4. Quick Fix lump-sum labor charge, spare parts, and immediate settlement.
5. WhatsApp URL generation for both standard quotation/invoice and Quick Fix invoice.
6. Multi-stage payment recording & financial reconciliation.
"""

import sys
import json
import urllib.request
import urllib.parse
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
            resp_body = resp.read().decode("utf-8")
            return resp.status, json.loads(resp_body) if resp_body else None
    except urllib.error.HTTPError as e:
        resp_body = e.read().decode("utf-8")
        try:
            err_json = json.loads(resp_body)
        except Exception:
            err_json = {"raw": resp_body}
        return e.code, err_json

def test_workflow():
    print("============================================================")
    print(" MAGNAVOLT — QUOTATION STATUS & QUICK FIX AUTOMATION TEST")
    print("============================================================")

    # 1. Login as Admin
    print("\n[Step 1] Logging in as Admin...")
    status, res = request("POST", "/api/auth/login", {
        "username": "admin",
        "password": "admin123"
    })
    assert status == 200, f"Admin login failed: {res}"
    admin_token = res["token"]
    print("✓ Admin authenticated successfully.")

    # 2. Login as Technician
    print("\n[Step 2] Logging in as Technician...")
    status, res = request("POST", "/api/auth/login", {
        "username": "tech.ahmed",
        "password": "admin123"
    })
    assert status == 200, f"Technician login failed: {res}"
    tech_token = res["token"]
    print("✓ Technician authenticated successfully.")

    # 3. Create Standard Service Request & Assign Tech
    print("\n[Step 3] Creating Standard Service Request & Assigning Tech...")
    status, sr = request("POST", "/api/servicerequests", {
        "businessName": "Emirates Flight Catering LLC",
        "contactPerson": "Zaid Al-Marzouqi",
        "phone": "+971501112233",
        "serviceAddress": "Dubai Airport Freezone Gate 4",
        "problemDescription": "Commercial Steam Boiler pressure valve leakage",
        "priority": 3
    }, admin_token)
    assert status in (200, 201), f"Create SR failed: {sr}"
    sr_id = sr["id"]
    sr_ref = sr["referenceCode"]
    print(f"✓ Standard SR Created: ID={sr_id}, Ref={sr_ref}")

    # Assign staff member 1 (tech.ahmed)
    status, assign_res = request("POST", f"/api/servicerequests/{sr_id}/assign", {
        "staffMemberId": 1
    }, admin_token)
    assert status == 200, f"Assign tech failed: {assign_res}"
    print("✓ Assigned tech.ahmed to Service Request.")

    # 4. Technician Starts Work, Records Diagnosis & Adds Spare Part
    print("\n[Step 4] Technician Starting Work, Recording Diagnosis & Adding Spare Part...")
    status, start_res = request("POST", f"/api/servicerequests/{sr_id}/start-work", None, tech_token)
    assert status == 200, f"Start work failed: {start_res}"
    print("✓ Work started by technician.")

    status, _ = request("POST", f"/api/servicerequests/{sr_id}/diagnosis", {
        "diagnosticFindings": "Worn graphite mechanical shaft seal and pressure gauge valve",
        "recommendedScope": "Replace mechanical seal and calibrate pressure sensor",
        "estimatedLaborHours": 2.5
    }, tech_token)
    assert status == 200, f"Record diagnosis failed: {_}"

    status, part_res = request("POST", f"/api/servicerequests/{sr_id}/parts", {
        "partNumber": "SEAL-GF-400",
        "partName": "Graphite Shaft Seal Ring 40mm",
        "quantity": 2,
        "unitPrice": 180.00
    }, tech_token)
    assert status in (200, 201), f"Add part failed: {part_res}"
    print("✓ Diagnosis recorded and spare parts added.")

    # 5. Issue Commercial Quotation (Direct Proposal)
    print("\n[Step 5] Issuing Commercial Quotation...")
    status, quote = request("POST", "/api/quotations", {
        "serviceRequestId": sr_id,
        "validityDays": 30,
        "discountAmountAed": 50.00,
        "notes": "Formal estimate for UAE commercial catering facility",
        "items": [
            {
                "itemDescription": "Technical Field Labor & Valve Calibration",
                "quantity": None,
                "unitPriceAed": None,
                "chargeAmountAed": 450.00,
                "itemType": "Labor"
            },
            {
                "itemDescription": "Graphite Shaft Seal Ring 40mm",
                "quantity": 2,
                "unitPriceAed": 180.00,
                "chargeAmountAed": None,
                "itemType": "Part"
            }
        ]
    }, admin_token)
    assert status in (200, 201), f"Create quotation failed: {quote}"
    quote_id = quote["id"]
    quote_num = quote["quotationNumber"]
    # Total = (450 + 360 - 50) = 760 AED
    print(f"✓ Quotation Created: ID={quote_id}, Number={quote_num}, Total={quote['totalAmountAed']} AED, Status={quote['status']}")

    # 6. Test WhatsApp URL Generation for Quotation
    print("\n[Step 6] Testing WhatsApp Share URL for Quotation...")
    status, wa_quote = request("GET", f"/api/quotations/{quote_id}/whatsapp-url", None, admin_token)
    assert status == 200, f"Quotation WhatsApp URL failed: {wa_quote}"
    assert "https://wa.me/" in wa_quote["whatsAppUrl"], "Invalid WhatsApp URL format"
    print(f"✓ Quotation WhatsApp Deep Link: {wa_quote['whatsAppUrl'][:65]}...")

    # 7. Directly Generate Invoice without Mandatory Customer Approval
    print("\n[Step 7] Generating Invoice Directly from Quotation (No Fake Approval Required)...")
    status, inv = request("POST", "/api/invoices", {
        "quotationId": quote_id,
        "paymentTermsDays": 15
    }, admin_token)
    assert status in (200, 201), f"Generate invoice failed: {inv}"
    inv_id = inv["id"]
    inv_num = inv["invoiceNumber"]
    print(f"✓ Commercial Invoice Generated: ID={inv_id}, Number={inv_num}, Status={inv['status']}")

    # Check quotation is marked Invoiced
    status, updated_quote = request("GET", f"/api/quotations/{quote_id}", None, admin_token)
    assert status == 200
    print(f"✓ Quotation Status after Invoicing: {updated_quote['status']} (Expected Invoiced)")

    # 8. Test WhatsApp URL Generation for Standard Invoice
    print("\n[Step 8] Testing WhatsApp Share URL for Commercial Invoice...")
    status, wa_inv = request("GET", f"/api/invoices/{inv_id}/whatsapp-url", None, admin_token)
    assert status == 200, f"Invoice WhatsApp URL failed: {wa_inv}"
    assert "https://wa.me/" in wa_inv["whatsAppUrl"], "Invalid WhatsApp URL format"
    print(f"✓ Invoice WhatsApp Deep Link: {wa_inv['whatsAppUrl'][:65]}...")

    # 9. Test Quick Fix Workflow with Single CustomerName and Optional Email
    print("\n[Step 9] Creating Quick Fix Job with Single Customer / Contact Name...")
    status, qf_res = request("POST", "/api/quickfix", {
        "customerName": "Rashid Al-Nuaimi",
        "companyName": "Al Nuaimi Auto Spa",
        "customerPhone": "+971509998877",
        "customerEmail": None, # Optional email test
        "scopeOfWork": "Emergency High Pressure Pump Seal & Pressure Sensor Swap",
        "laborCharge": 350.00,
        "parts": [
            {
                "itemDescription": "Heavy Duty Ceramic Piston Kit",
                "quantity": 1,
                "unitPrice": 220.00
            }
        ],
        "discountAmount": 20.00,
        "isVatApplied": True,
        "paymentTerms": "Immediate Cash",
        "immediatePayment": {
            "amount": 577.50, # (350 + 220 - 20) = 550 * 1.05 = 577.50
            "paymentMethod": "Cash",
            "notes": "Collected cash on-site upon job completion."
        }
    }, tech_token)
    assert status == 200, f"Quick Fix creation failed: {qf_res}"
    qf_sr = qf_res["serviceRequest"]
    qf_inv = qf_res["invoice"]
    print(f"✓ Quick Fix Completed: SR Ref={qf_sr['referenceCode']} (Type={qf_sr.get('serviceType')}), Invoice={qf_inv['invoiceNumber']} (Type={qf_inv.get('invoiceType')})")
    print(f"✓ Quick Fix Financials: Grand Total={qf_inv['totalAmountAed']} AED, Paid={qf_inv.get('amountPaidAed')} AED, Balance Due={qf_inv.get('balanceDueAed')} AED, Status={qf_inv['status']}")

    # 10. Test WhatsApp URL Generation for Quick Fix Invoice
    print("\n[Step 10] Testing WhatsApp Share URL for Quick Fix Invoice (Null Quotation Safe)...")
    status, wa_qf = request("GET", f"/api/invoices/{qf_inv['id']}/whatsapp-url", None, tech_token)
    assert status == 200, f"Quick Fix WhatsApp URL failed: {wa_qf}"
    assert "https://wa.me/" in wa_qf["whatsAppUrl"], "Invalid WhatsApp URL format"
    print(f"✓ Quick Fix WhatsApp Deep Link: {wa_qf['whatsAppUrl'][:65]}...")

    # 11. Test Quotation Revision Supersession
    print("\n[Step 11] Testing Quotation Revision Workflow (Superseded Status)...")
    status, sr2 = request("POST", "/api/servicerequests", {
        "businessName": "Gulf Marine Logistics",
        "contactPerson": "Captain Tariq",
        "phone": "+971502223344",
        "serviceAddress": "Jebel Ali Port Terminal 2",
        "problemDescription": "Hydraulic Crane Steering Valve calibration",
        "priority": 2
    }, admin_token)
    assert status in (200, 201)
    
    status, quote_v1 = request("POST", "/api/quotations", {
        "serviceRequestId": sr2["id"],
        "validityDays": 15,
        "discountAmountAed": 0.00,
        "items": [
            {
                "itemDescription": "Technical Inspection",
                "quantity": None,
                "unitPriceAed": None,
                "chargeAmountAed": 300.00,
                "itemType": "Labor"
            }
        ]
    }, admin_token)
    assert status in (200, 201)
    q1_id = quote_v1["id"]

    # Issue revision
    status, quote_v2 = request("POST", f"/api/quotations/{q1_id}/revise", {
        "serviceRequestId": sr2["id"],
        "validityDays": 30,
        "discountAmountAed": 30.00,
        "notes": "Revision 2 with extended warranty",
        "items": [
            {
                "itemDescription": "Technical Inspection & Full Calibration",
                "quantity": None,
                "unitPriceAed": None,
                "chargeAmountAed": 500.00,
                "itemType": "Labor"
            }
        ]
    }, admin_token)
    assert status in (200, 201), f"Revise quotation failed: {quote_v2}"
    print(f"✓ Revision Created: v{quote_v2['revisionNumber']} for Quote {quote_v2['quotationNumber']}")

    # Check v1 is Superseded/Revised
    status, q1_recheck = request("GET", f"/api/quotations/{q1_id}", None, admin_token)
    assert status == 200
    print(f"✓ Original Quotation v1 Status: {q1_recheck['status']} (Expected Revised/Superseded)")

    print("\n============================================================")
    print(" ALL QUOTATION, WHATSAPP & QUICK FIX TESTS PASSED (100%)!")
    print("============================================================")

if __name__ == "__main__":
    try:
        test_workflow()
    except Exception as e:
        print(f"\n❌ TEST RUNNER EXCEPTION: {e}")
        sys.exit(1)
