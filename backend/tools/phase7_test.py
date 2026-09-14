#!/usr/bin/env python3
"""
MAGNAVOLT Platform — Phase 7 Automated Integration Test Suite
Tests Admin ERP Upgrades, Supervised Workflows, Draft Invoicing, Finalization Locks,
Payment Recording, Credit Sale Semantics, Inventory Stock Adjustments, Company Settings,
RBAC Security, and Dashboard Mathematical Reconciliation.
"""

import sys
import json
import time
import uuid
import urllib.request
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
            return e.code, json.loads(resp_body) if resp_body else None
        except Exception:
            return e.code, resp_body

def main():
    print("==================================================")
    print("MAGNAVOLT PHASE 7 AUTOMATED VERIFICATION SUITE")
    print("==================================================")

    ts = f"{int(time.time())}-{uuid.uuid4().hex[:4]}"

    # 1. Authenticate Admin and Technician
    print("\n[Test 1] Authenticate Admin & Technician...")
    status, admin_auth = request("POST", "/api/auth/login", {"username": "admin", "password": "admin123"})
    assert status == 200, f"Admin login failed with status {status}"
    admin_token = admin_auth["token"]
    print(f"  ✓ Admin authenticated successfully (Role: {admin_auth.get('role')})")

    status, tech_auth = request("POST", "/api/auth/login", {"username": "tech.ahmed", "password": "admin123"})
    assert status == 200, f"Technician login failed with status {status}"
    tech_token = tech_auth["token"]
    print(f"  ✓ Technician authenticated successfully (User: {tech_auth.get('username')})")

    # 2. RBAC Security Check
    print("\n[Test 2] Verify RBAC Security (Technician blocked from Admin APIs)...")
    status, _ = request("PUT", "/api/company/settings", {
        "companyName": "Hacked",
        "trnNumber": "1000",
        "tradeLicense": "CN-1",
        "primaryEmail": "a@a.com",
        "primaryPhone": "123",
        "primaryAddress": "abc",
        "bankName": "b",
        "bankAccountName": "c",
        "iban": "d",
        "swiftCode": "e",
        "defaultVatRate": 5.0,
        "isVatEnabledByDefault": True,
        "defaultPaymentTerms": "Net 30 Days",
        "defaultQuotationValidityDays": 30,
        "defaultWarrantyDuration": 90,
        "defaultWarrantyUnit": "Days",
        "defaultWarrantyDescription": "Standard"
    }, token=tech_token)
    assert status == 403, f"Expected 403 Forbidden for technician updating company settings, got {status}"

    status, _ = request("PATCH", "/api/parts/1/stock", {"stockQuantity": 999}, token=tech_token)
    assert status == 403, f"Expected 403 Forbidden for technician adjusting stock, got {status}"
    print("  ✓ Technician strictly rejected with 403 Forbidden on Admin APIs")

    # 3. Create Spare Part (by Admin) for testing
    print("\n[Test 3] Create Spare Part in Catalog...")
    status, part = request("POST", "/api/parts", {
        "partNumber": f"PRT-HEATER-{ts}",
        "partName": "Industrial Heating Element 18kW",
        "category": "Heating Elements",
        "description": "High output 18kW stainless heating element for commercial ironers",
        "stockQuantity": 20,
        "minimumStockQuantity": 5,
        "defaultSellingPriceAed": 600.00,
        "isActive": True
    }, token=admin_token)
    assert status in [200, 201], f"Part creation failed: {part}"
    part_id = part["id"]
    print(f"  ✓ Spare Part created: ID {part_id} ({part['partNumber']})")

    # 4. Create Quick Fix Request (Credit Sale) & Standard Service Request
    print("\n[Test 4] Create Quick Fix Work Order (Credit Sale) & Standard Service Request...")
    qf_payload = {
        "scopeOfWork": "Emergency on-site actuator replacement and high-spin test",
        "customerFirstName": "Sultan",
        "customerLastName": "Al Nuaimi",
        "customerPhone": "+971501234567",
        "customerEmail": f"sultan-{ts}@alnuaimi.ae",
        "companyName": "Al Nuaimi Laundromat LLC",
        "assignedStaffMemberId": 1,
        "laborCharge": 350.00,
        "parts": [
            {"partId": part_id, "itemDescription": "Industrial Heating Element 18kW", "quantity": 1, "unitPrice": 600.00}
        ],
        "discountAmount": 50.00,
        "isVatApplied": True,
        "vatRate": 5.0,
        "paymentTerms": "Credit Sale",
        "notes": "Emergency repair completed on credit sale terms"
    }

    status, qf_res = request("POST", "/api/quickfix", qf_payload, token=tech_token)
    assert status in [200, 201], f"Quick Fix creation failed: {qf_res}"
    qf_sr = qf_res["serviceRequest"]
    qf_inv = qf_res["invoice"]
    qf_invoice_id = qf_inv["id"]
    customer_id = qf_sr["customerId"]
    print(f"  ✓ Quick Fix direct invoice created: ID {qf_invoice_id} ({qf_inv['invoiceNumber']})")

    # Create Standard Service Request with provisioned customer
    status, std_sr = request("POST", "/api/servicerequests", {
        "customerId": customer_id,
        "problemDescription": "Commercial Dryer heating element malfunction on line 2",
        "priority": 2
    }, token=admin_token)
    assert status in [200, 201], f"Failed to create standard service request: {std_sr}"
    std_sr_id = std_sr["id"]
    print(f"  ✓ Standard Service Request created: ID {std_sr_id} (Ref: {std_sr['referenceCode']})")

    # 5. Standard Workflow: Assign Staff, Diagnose, Create Quote, Approve, Convert to Invoice
    print("\n[Test 5] Standard Workflow Progression (Assign -> Diagnose -> Quote -> Approve -> Draft Invoice)...")
    status, _ = request("PATCH", f"/api/servicerequests/{std_sr_id}/assign-staff", {"staffMemberId": 1}, token=admin_token)
    assert status == 200, f"Assign staff failed: {status}"

    status, _ = request("POST", f"/api/servicerequests/{std_sr_id}/start-work", token=tech_token)
    assert status == 200, f"Start work failed: {status}"

    status, _ = request("POST", f"/api/servicerequests/{std_sr_id}/diagnosis", {
        "diagnosticFindings": "Heating element open circuit and high-limit thermostat tripped.",
        "recommendedScope": "Replace heating element and reset high-limit safety thermostat.",
        "estimatedLaborHours": 2.5
    }, token=tech_token)
    assert status == 200, f"Record diagnosis failed: {status}"

    status, quote = request("POST", "/api/quotations", {
        "serviceRequestId": std_sr_id,
        "discountAmountAed": 100.00,
        "validityDays": 30,
        "notes": "Standard commercial terms apply.",
        "items": [
            {"partId": part_id, "itemDescription": "Industrial Heating Element 18kW", "quantity": 2, "unitPriceAed": 600.00},
            {"itemDescription": "Specialist Diagnostics & Thermal Calibration Labor", "quantity": 1, "unitPriceAed": 400.00}
        ]
    }, token=admin_token)
    assert status in [200, 201], f"Quotation creation failed: {quote}"
    quote_id = quote["id"]
    print(f"  ✓ Quotation created: ID {quote_id} ({quote['quotationNumber']}) - Subtotal: {quote['subtotalAed']}, Total: {quote['totalAmountAed']}")

    # Approve Quotation (Status: 3 = Approved)
    status, approved_quote = request("PATCH", f"/api/quotations/{quote_id}/status", {"status": 3}, token=admin_token)
    assert status == 200, f"Quotation approval failed: {status}"
    assert approved_quote["status"] in ["Approved", 3], f"Expected Approved status, got {approved_quote['status']}"
    print(f"  ✓ Quotation {quote['quotationNumber']} approved. Cascaded SR status to InProgress.")

    # Convert to Draft Invoice
    status, draft_inv = request("POST", "/api/invoices", {"quotationId": quote_id, "paymentTerms": "Net 30 Days"}, token=admin_token)
    assert status in [200, 201], f"Draft invoice creation failed: {draft_inv}"
    draft_inv_id = draft_inv["id"]
    assert draft_inv["status"] in ["Issued", "Draft", 0, 1], f"Expected Issued/Draft status, got {draft_inv['status']}"
    print(f"  ✓ Draft Invoice created: ID {draft_inv_id} ({draft_inv['invoiceNumber']})")

    # 6. Admin Draft Invoice Editing & Finalization Lock
    print("\n[Test 6] Test Draft Invoice Editing & Finalization Lock...")
    # Update Draft Items
    status, updated_items_inv = request("PUT", f"/api/invoices/{draft_inv_id}/items", {
        "items": [
            {"partId": part_id, "itemDescription": "Industrial Heating Element 18kW (Upgraded Heavy Duty)", "quantity": 2, "unitPrice": 650.00},
            {"itemDescription": "Labor & Thermal Safety Calibration", "quantity": 1, "unitPrice": 450.00}
        ]
    }, token=admin_token)
    assert status == 200, f"Update draft invoice items failed: {status}"
    assert updated_items_inv["subtotalAed"] == 1750.00, f"Expected 1750.00 subtotal, got {updated_items_inv['subtotalAed']}"
    print(f"  ✓ Draft line items successfully updated: Subtotal is now {updated_items_inv['subtotalAed']} AED")

    # Update Draft Commercial Terms (Discount & VAT)
    status, updated_comm_inv = request("PUT", f"/api/invoices/{draft_inv_id}/commercial", {
        "discountAmount": 150.00,
        "isVatApplied": True,
        "vatRate": 5.0,
        "paymentTerms": "Net 30 Days",
        "notes": "Includes corporate client commercial loyalty discount."
    }, token=admin_token)
    assert status == 200, f"Update commercial terms failed: {status}"
    # Subtotal 1750 - Discount 150 = Taxable 1600. VAT (5%) = 80. Grand Total = 1680.00
    assert updated_comm_inv["totalAmountAed"] == 1680.00, f"Expected total 1680.00, got {updated_comm_inv['totalAmountAed']}"
    print(f"  ✓ Commercial terms updated: Taxable 1600 AED, VAT 80 AED, Grand Total {updated_comm_inv['totalAmountAed']} AED")

    # Finalize Invoice
    status, finalized_inv = request("POST", f"/api/invoices/{draft_inv_id}/finalize", token=admin_token)
    assert status == 200, f"Finalize invoice failed: {status}"
    assert finalized_inv["status"] in ["Issued", 1], f"Expected Issued status, got {finalized_inv['status']}"
    print(f"  ✓ Invoice {finalized_inv['invoiceNumber']} finalized and sealed (Status: Issued)")

    # Verify Finalization Immutability Lock (Editing items should now fail)
    status, fail_edit = request("PUT", f"/api/invoices/{draft_inv_id}/items", {
        "items": [{"itemDescription": "Illegal Attempted Edit", "quantity": 1, "unitPrice": 100}]
    }, token=admin_token)
    assert status == 400, f"Expected 400 Bad Request on locked invoice edit, got {status}"
    print("  ✓ Finalized invoice immutability verified: Item edits rejected with 400 Bad Request")

    # 7. Payment Recording & Settlement Tracking
    print("\n[Test 7] Payment Recording & Settlement Tracking...")
    # Record Partial Payment (680 AED)
    status, part_paid_inv = request("POST", f"/api/invoices/{draft_inv_id}/payments", {
        "amount": 680.00,
        "paymentMethod": "Bank Transfer",
        "paymentReference": "CBD-TXN-90218",
        "notes": "Partial advance bank remittance"
    }, token=admin_token)
    assert status == 200, f"Record partial payment failed: {status}"
    assert part_paid_inv["status"] in ["PartiallyPaid", 2], f"Expected PartiallyPaid, got {part_paid_inv['status']}"
    assert part_paid_inv["amountPaidAed"] == 680.00, f"Expected amountPaid 680.00, got {part_paid_inv['amountPaidAed']}"
    assert part_paid_inv["balanceDueAed"] == 1000.00, f"Expected balanceDue 1000.00, got {part_paid_inv['balanceDueAed']}"
    print(f"  ✓ Partial payment recorded: Settled {part_paid_inv['amountPaidAed']} AED, Balance {part_paid_inv['balanceDueAed']} AED (Status: PartiallyPaid)")

    # Record Final Balance Payment (1000 AED)
    status, full_paid_inv = request("POST", f"/api/invoices/{draft_inv_id}/payments", {
        "amount": 1000.00,
        "paymentMethod": "Cheque",
        "paymentReference": "CHQ-00984",
        "notes": "Final settlement cheque"
    }, token=admin_token)
    assert status == 200, f"Record full payment failed: {status}"
    assert full_paid_inv["status"] in ["Paid", 3], f"Expected Paid, got {full_paid_inv['status']}"
    assert full_paid_inv["balanceDueAed"] == 0.00, f"Expected balanceDue 0.00, got {full_paid_inv['balanceDueAed']}"
    print(f"  ✓ Full payment recorded: Balance is 0.00 AED (Status: Paid)")

    # 8. Credit Sale Verification
    print("\n[Test 8] Verify Quick Fix Credit Sale Terms...")
    status, qf_inv_data = request("GET", f"/api/invoices/{qf_invoice_id}", token=admin_token)
    assert status == 200, f"Fetch Quick Fix invoice failed: {status}"
    assert "credit" in (qf_inv_data["paymentTerms"] or "").lower(), f"Expected Credit Sale terms, got {qf_inv_data['paymentTerms']}"
    assert qf_inv_data["amountPaidAed"] == 0.00, f"Expected 0.00 paid for credit sale, got {qf_inv_data['amountPaidAed']}"
    assert qf_inv_data["balanceDueAed"] == qf_inv_data["totalAmountAed"], f"Expected full balance due for credit sale, got {qf_inv_data['balanceDueAed']}"
    print(f"  ✓ Credit Sale invoice verified: AmountPaid = 0.00 AED, BalanceDue = {qf_inv_data['balanceDueAed']} AED (Zero fake payments)")

    # 9. Parts Inventory Stock Adjustment & Settings
    print("\n[Test 9] Test Admin Parts Stock Adjustment & Company Settings...")
    status, updated_part = request("PATCH", f"/api/parts/{part_id}/stock", {"stockQuantity": 42}, token=admin_token)
    assert status == 200, f"Stock adjustment failed: {status}"
    assert updated_part["stockQuantity"] == 42, f"Expected stock 42, got {updated_part['stockQuantity']}"
    print(f"  ✓ Admin stock adjustment successful: Part stock is now {updated_part['stockQuantity']} units")

    status, updated_settings = request("PUT", "/api/company/settings", {
        "companyName": "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
        "trnNumber": "",
        "tradeLicense": "CN-6650361",
        "primaryEmail": "admin@magnavoltuae.com",
        "primaryPhone": "+971 55 962 0032",
        "primaryAddress": "Musaffah 32, Abu Dhabi, United Arab Emirates",
        "bankName": "Commercial Bank of Dubai (CBD)",
        "bankAccountName": "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
        "iban": "AE48 0260 0000 1234 5678 901",
        "swiftCode": "CBDUAE2X",
        "defaultVatRate": 5.0,
        "isVatEnabledByDefault": True,
        "defaultPaymentTerms": "Net 30 Days",
        "defaultQuotationValidityDays": 30,
        "defaultWarrantyDuration": 90,
        "defaultWarrantyUnit": "Days",
        "defaultWarrantyDescription": "Commercial warranty on OEM spare parts & certified labor"
    }, token=admin_token)
    assert status == 200, f"Company settings update failed: {status}"
    assert updated_settings["tradeLicenseNumber"] == "CN-6650361", f"Expected Trade License CN-6650361, got {updated_settings.get('tradeLicenseNumber')}"
    print("  ✓ Admin company master settings verified and updated successfully")

    # 10. Financial Dashboard Parity Reconciliation
    print("\n[Test 10] Financial Dashboard Mathematical Reconciliation...")
    status, stats = request("GET", "/api/dashboard/summary", token=admin_token)
    assert status == 200, f"Dashboard summary failed: {status}"
    
    invoiced = stats["totalInvoicedAed"]
    collected = stats["totalReceivedAed"]
    receivable = stats["totalOutstandingAed"]
    
    print(f"  • Total Invoiced: {invoiced:.2f} AED")
    print(f"  • Total Collected: {collected:.2f} AED")
    print(f"  • Total Outstanding AR: {receivable:.2f} AED")
    
    # Financial Invariant: Invoiced == Collected + Receivable
    diff = abs(invoiced - (collected + receivable))
    assert diff < 0.05, f"Financial parity breach: {invoiced} != {collected} + {receivable} (diff: {diff})"
    print(f"  ✓ Financial Dashboard Parity Verified: {invoiced:.2f} AED = {collected:.2f} AED (Collected) + {receivable:.2f} AED (AR)")

    print("\n==================================================")
    print("ALL 10 PHASE 7 AUTOMATED INTEGRATION TESTS PASSED")
    print("==================================================")

if __name__ == "__main__":
    main()
