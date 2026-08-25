#!/usr/bin/env python3
"""
MAGNAVOLT PDF CONTENT PARITY & DATA INTEGRITY VERIFICATION SUITE
----------------------------------------------------------------
Programmatically tests and asserts complete content parity between:
1. Database & API Data
2. Frontend Document Preview Requirements
3. Binary Generated QuestPDF Output

Audited Document Types:
- Case A: Service Quotation with Multiple Parts + Labor (QT-2026-0001)
- Case B: Revised Service Quotation Family (QT-2026-0002-R2)
- Case C: Admin Override Service Quotation (QT-2026-0004)
- Case D: Standalone Commercial Quotation (CQ-2026-0017)
- Case E: Tax Invoice Paid in Full with Cash Settlement (INV-2026-0001)
- Case F: Tax Invoice Unpaid on Net 30 Days Terms (INV-2026-0002)
- Case G: Admin Tax Invoice Settled via Bank Transfer (INV-2026-0003)
- Case H: Unsupported Boilerplate Regression Assertions
"""

import urllib.request
import json
import io
import sys
import pypdf

BASE_URL = "http://localhost:5042/api"

total_tests = 0
passed_tests = 0
failed_tests = 0

def assert_test(condition, message):
    global total_tests, passed_tests, failed_tests
    total_tests += 1
    if condition:
        print(f"  [PASS] {message}")
        passed_tests += 1
    else:
        print(f"  [FAIL] {message}")
        failed_tests += 1

def login(username, password):
    data = json.dumps({"username": username, "password": password}).encode("utf-8")
    req = urllib.request.Request(f"{BASE_URL}/auth/login", data=data, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req) as resp:
        return json.loads(resp.read().decode("utf-8"))["token"]

def get_json(endpoint, token):
    req = urllib.request.Request(f"{BASE_URL}{endpoint}", headers={"Authorization": f"Bearer {token}"})
    with urllib.request.urlopen(req) as resp:
        return json.loads(resp.read().decode("utf-8"))

def get_pdf_text(endpoint, token):
    req = urllib.request.Request(f"{BASE_URL}{endpoint}", headers={"Authorization": f"Bearer {token}"})
    with urllib.request.urlopen(req) as resp:
        pdf_bytes = resp.read()
    reader = pypdf.PdfReader(io.BytesIO(pdf_bytes))
    return len(pdf_bytes), "\n".join([page.extract_text() for page in reader.pages])

def run_suite():
    print("=" * 80)
    print("MAGNAVOLT PDF CONTENT PARITY & BINARY DATA EXTRACTION SUITE")
    print("=" * 80)

    admin_token = login("admin", "admin123")
    tech_token = login("tech.ahmed", "admin123")
    assert_test(bool(admin_token), "Admin authentication successful")
    assert_test(bool(tech_token), "Technician authentication successful")

    quotations = get_json("/quotations?pageSize=50", admin_token)
    invoices = get_json("/invoices?pageSize=50", admin_token)

    # -------------------------------------------------------------------------
    # CASE A: Service Quotation With Multiple Items (QT-2026-0001)
    # -------------------------------------------------------------------------
    print("\n--- CASE A: Service Quotation Full Content Parity (QT-2026-0001) ---")
    q1 = next((q for q in quotations if q["quotationNumber"] == "QT-2026-0001"), None)
    assert_test(q1 is not None, "Found QT-2026-0001 in ledger")
    
    q1_size, q1_text = get_pdf_text(f"/quotations/{q1['id']}/pdf", admin_token)
    
    assert_test(q1_size > 50000, f"QT-2026-0001 PDF binary size is valid ({q1_size} bytes)")
    assert_test("REPLACEMENT SPARE PARTS & HARDWARE" in q1_text, "PDF contains Spare Parts section header")
    assert_test("Silicon Carbide Mechanical Seal 28mm" in q1_text, "PDF contains Part 1: Silicon Carbide Seal")
    assert_test("UV Optical Flame Detector Sensor" in q1_text, "PDF contains Part 2: UV Flame Sensor")
    assert_test("750.00" in q1_text, "PDF contains Part 1 total AED 750.00")
    assert_test("650.00" in q1_text, "PDF contains Part 2 total AED 650.00")
    assert_test("1,400.00 AED" in q1_text, "PDF contains Parts Subtotal: 1,400.00 AED")
    
    assert_test("LABOR & TECHNICAL SERVICE CHARGES" in q1_text, "PDF contains Labor Charges section header")
    assert_test("Field Diagnostic & Installation Labor" in q1_text, "PDF contains Labor item description")
    assert_test("450.00" in q1_text, "PDF contains Labor Charge AED 450.00")
    
    assert_test("1,850.00 AED" in q1_text, "PDF contains Gross Subtotal: 1,850.00 AED")
    assert_test("92.50 AED" in q1_text, "PDF contains UAE VAT 5% AED 92.50")
    assert_test("1,942.50 AED" in q1_text, "PDF contains GRAND TOTAL: 1,942.50 AED")
    
    assert_test("Ahmed Rahman" in q1_text, "PDF contains authentic creator 'Ahmed Rahman'")
    assert_test("Senior Technician — Steam Systems" in q1_text, "PDF contains authentic creator role")
    assert_test("Mohammed Al-Amri" in q1_text, "PDF contains management signatory 'Mohammed Al-Amri'")

    # -------------------------------------------------------------------------
    # CASE B: Revised Service Quotation (QT-2026-0002-R2)
    # -------------------------------------------------------------------------
    print("\n--- CASE B: Revised Service Quotation Parity (QT-2026-0002-R2) ---")
    qt2_r2 = next((q for q in quotations if q["quotationNumber"] == "QT-2026-0002-R2"), None)
    assert_test(qt2_r2 is not None, "Found QT-2026-0002-R2 in ledger")
    
    qt2_r2_size, qt2_r2_text = get_pdf_text(f"/quotations/{qt2_r2['id']}/pdf", admin_token)
    assert_test(qt2_r2_size > 50000, f"QT-2026-0002-R2 PDF binary size is valid ({qt2_r2_size} bytes)")
    assert_test("9kW Immersion Heater Element" in qt2_r2_text, "PDF contains Part 1: 9kW Immersion Heater Element")
    assert_test("Chamber Door Viton Gasket Set" in qt2_r2_text, "PDF contains Part 2: Viton Gasket Set")
    assert_test("Optical Solvent Level Sensor Probe" in qt2_r2_text, "PDF contains Part 3: Level Sensor Probe")
    assert_test("Complete Overhaul & Calibration Labor" in qt2_r2_text, "PDF contains Labor item")
    assert_test("2,600.00 AED" in qt2_r2_text, "PDF contains Spare Parts Subtotal 2,600.00 AED")
    assert_test("600.00 AED" in qt2_r2_text, "PDF contains Labor Subtotal 600.00 AED")
    assert_test("3,200.00 AED" in qt2_r2_text, "PDF contains Gross Subtotal 3,200.00 AED")
    assert_test("160.00 AED" in qt2_r2_text, "PDF contains VAT 5% 160.00 AED")
    assert_test("3,360.00 AED" in qt2_r2_text, "PDF contains Grand Total 3,360.00 AED")

    # -------------------------------------------------------------------------
    # CASE C: Admin Override Service Quotation (QT-2026-0004)
    # -------------------------------------------------------------------------
    print("\n--- CASE C: Admin Override Service Quotation (QT-2026-0004) ---")
    qt4 = next((q for q in quotations if q["quotationNumber"] == "QT-2026-0004"), None)
    assert_test(qt4 is not None, "Found QT-2026-0004 in ledger")
    
    qt4_size, qt4_text = get_pdf_text(f"/quotations/{qt4['id']}/pdf", admin_token)
    assert_test(qt4_size > 50000, f"QT-2026-0004 PDF binary size is valid ({qt4_size} bytes)")
    assert_test("Huebsch Gas Ignition Electrode Kit" in qt4_text, "PDF contains Part 1: Ignition Electrode")
    assert_test("Centrifugal Exhaust Blower Assembly" in qt4_text, "PDF contains Part 2: Exhaust Blower")
    assert_test("Combustion Calibration & Field Labor" in qt4_text, "PDF contains Labor item")
    assert_test("1,450.00 AED" in qt4_text, "PDF contains Spare Parts Subtotal 1,450.00 AED")
    assert_test("500.00 AED" in qt4_text, "PDF contains Labor Subtotal 500.00 AED")
    assert_test("1,950.00 AED" in qt4_text, "PDF contains Gross Subtotal 1,950.00 AED")
    assert_test("2,047.50 AED" in qt4_text, "PDF contains Grand Total 2,047.50 AED")
    assert_test("admin" in qt4_text and "Administrator" in qt4_text, "PDF contains Admin Creator role")

    # -------------------------------------------------------------------------
    # CASE D: Commercial Quotation Independence & Parity (CQ-2026-0017)
    # -------------------------------------------------------------------------
    print("\n--- CASE D: Commercial Quotation Parity (CQ-2026-0017) ---")
    cq17 = next((q for q in quotations if q["quotationNumber"] == "CQ-2026-0017"), None)
    assert_test(cq17 is not None, "Found CQ-2026-0017 in ledger")
    
    cq17_size, cq17_text = get_pdf_text(f"/quotations/{cq17['id']}/pdf", admin_token)
    assert_test(cq17_size > 50000, f"CQ-2026-0017 PDF binary size is valid ({cq17_size} bytes)")
    assert_test("COMMERCIAL ITEMS & PRICING SCHEDULE" in cq17_text, "PDF contains Commercial Pricing Schedule table")
    assert_test("Industrial Steam Boiler Maintenance Kit" in cq17_text, "PDF contains Item 1: Steam Boiler Kit")
    assert_test("High-Temp Rotary Steam Union 1.5 inch" in cq17_text, "PDF contains Item 2: Rotary Steam Union")
    assert_test("7,000.00" in cq17_text, "PDF contains Item 1 Total AED 7,000.00")
    assert_test("3,000.00" in cq17_text, "PDF contains Item 2 Total AED 3,000.00")
    assert_test("10,000.00 AED" in cq17_text, "PDF contains Grand Total 10,000.00 AED")
    assert_test("VAT" not in cq17_text, "Commercial quotation is VAT-free as per system rule")
    assert_test("Linked Service Ticket" not in cq17_text, "Commercial quotation has zero service ticket leakage")

    # -------------------------------------------------------------------------
    # CASE E: Tax Invoice Paid in Full with Cash Settlement (INV-2026-0001)
    # -------------------------------------------------------------------------
    print("\n--- CASE E: Tax Invoice Paid in Full (INV-2026-0001) ---")
    inv1 = next((i for i in invoices if i["invoiceNumber"] == "INV-2026-0001"), None)
    assert_test(inv1 is not None, "Found INV-2026-0001 in ledger")
    
    inv1_size, inv1_text = get_pdf_text(f"/invoices/{inv1['id']}/pdf", admin_token)
    assert_test(inv1_size > 50000, f"INV-2026-0001 PDF binary size is valid ({inv1_size} bytes)")
    assert_test("OEM Heat Resistant Drive Belt" in inv1_text, "PDF contains Invoiced Part 1: OEM Heat Resistant Drive Belt")
    assert_test("Digital PT100 Temperature Probe" in inv1_text, "PDF contains Invoiced Part 2: Digital PT100 Temperature Probe")
    assert_test("Labor: Calibration & Labor Charge" in inv1_text, "PDF contains Invoiced Labor Charge")
    assert_test("450.00" in inv1_text, "PDF contains Part 1 total 450.00 AED")
    assert_test("380.00" in inv1_text, "PDF contains Part 2 total 380.00 AED")
    assert_test("350.00" in inv1_text, "PDF contains Labor total 350.00 AED")
    assert_test("1,180.00 AED" in inv1_text, "PDF contains Gross Subtotal 1,180.00 AED")
    assert_test("59.00 AED" in inv1_text, "PDF contains UAE VAT (5%) 59.00 AED")
    assert_test("1,239.00 AED" in inv1_text, "PDF contains TOTAL AMOUNT: 1,239.00 AED")
    assert_test("PAID" in inv1_text, "PDF contains Paid status badge")
    assert_test("Settled Amount: 1,239.00 AED" in inv1_text, "PDF contains Settled Amount 1,239.00 AED")
    assert_test("Outstanding Balance Due: 0.00 AED" in inv1_text, "PDF contains Outstanding Balance 0.00 AED")

    # -------------------------------------------------------------------------
    # CASE F: Tax Invoice Unpaid on Terms (INV-2026-0002)
    # -------------------------------------------------------------------------
    print("\n--- CASE F: Tax Invoice Unpaid on Terms (INV-2026-0002) ---")
    inv2 = next((i for i in invoices if i["invoiceNumber"] == "INV-2026-0002"), None)
    assert_test(inv2 is not None, "Found INV-2026-0002 in ledger")
    
    inv2_size, inv2_text = get_pdf_text(f"/invoices/{inv2['id']}/pdf", admin_token)
    assert_test(inv2_size > 50000, f"INV-2026-0002 PDF binary size is valid ({inv2_size} bytes)")
    assert_test("Motorized Drain Valve Assembly 3 inch" in inv2_text, "PDF contains Part 1: Motorized Drain Valve")
    assert_test("Labor: Installation & Commissioning Labor" in inv2_text, "PDF contains Labor Charge")
    assert_test("850.00 AED" in inv2_text, "PDF contains Gross Subtotal 850.00 AED")
    assert_test("42.50 AED" in inv2_text, "PDF contains VAT 5% 42.50 AED")
    assert_test("892.50 AED" in inv2_text, "PDF contains Total 892.50 AED")
    assert_test("Net 30 Days" in inv2_text, "PDF contains explicitly chosen 'Net 30 Days' terms")
    assert_test("BANK PAYMENT REMITTANCE DETAILS" in inv2_text, "PDF contains Bank Remittance section")

    # -------------------------------------------------------------------------
    # CASE G: Admin Tax Invoice Settled via Bank Transfer (INV-2026-0003)
    # -------------------------------------------------------------------------
    print("\n--- CASE G: Admin Tax Invoice Settled via Bank Transfer (INV-2026-0003) ---")
    inv3 = next((i for i in invoices if i["invoiceNumber"] == "INV-2026-0003"), None)
    assert_test(inv3 is not None, "Found INV-2026-0003 in ledger")
    
    inv3_size, inv3_text = get_pdf_text(f"/invoices/{inv3['id']}/pdf", admin_token)
    assert_test(inv3_size > 50000, f"INV-2026-0003 PDF binary size is valid ({inv3_size} bytes)")
    assert_test("Huebsch Gas Ignition Electrode Kit" in inv3_text, "PDF contains Part 1: Ignition Electrode")
    assert_test("Centrifugal Exhaust Blower Assembly" in inv3_text, "PDF contains Part 2: Exhaust Blower")
    assert_test("Labor: Combustion Calibration & Field Labor" in inv3_text, "PDF contains Labor Charge")
    assert_test("Settled Amount: 2,047.50 AED" in inv3_text, "PDF contains Settled Amount: 2,047.50 AED")
    assert_test("Outstanding Balance Due: 0.00 AED" in inv3_text, "PDF contains Outstanding Balance Due: 0.00 AED")

    # -------------------------------------------------------------------------
    # CASE H: Unsupported Boilerplate Regression Assertions
    # -------------------------------------------------------------------------
    print("\n--- CASE H: Unsupported Boilerplate Regression Assertions ---")
    documents_without_warranty = [
        ("QT-2026-0001", q1_text),
        ("QT-2026-0002-R2", qt2_r2_text),
        ("QT-2026-0004", qt4_text),
        ("CQ-2026-0017", cq17_text),
        ("INV-2026-0001", inv1_text),
        ("INV-2026-0003", inv3_text)
    ]
    
    for doc_num, text in documents_without_warranty:
        assert_test("Warranty Terms: 90 Days" not in text, f"{doc_num}: ZERO unentered 'Warranty Terms: 90 Days'")
        assert_test("Fabricated" not in text, f"{doc_num}: ZERO fallback strings")

    print("\n" + "=" * 80)
    print(f"TOTAL AUDIT ASSERTIONS: {total_tests} | PASSED: {passed_tests} | FAILED: {failed_tests}")
    print("=" * 80)

    if failed_tests > 0:
        sys.exit(1)

if __name__ == "__main__":
    run_suite()
