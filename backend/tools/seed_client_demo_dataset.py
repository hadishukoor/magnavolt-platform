#!/usr/bin/env python3
"""
MAGNAVOLT — PRE-DEPLOYMENT DEMO DATASET SEEDER
Cleans all transactional test records and seeds a comprehensive, realistic,
and mathematically reconciled client demonstration dataset covering:
1. SR-2026-0001: NEW / UNASSIGNED (No technician, no diagnosis, no quotation, no invoice)
2. SR-2026-0002: ASSIGNED / WAITING (Assigned to Ahmed Rahman, waiting for visit)
3. SR-2026-0003: IN PROGRESS (Assigned to Ahmed Rahman, active on-site work)
4. SR-2026-0004: DIAGNOSIS COMPLETED (Assigned to Ahmed Rahman, diagnosis recorded, no quotation yet)
5. SR-2026-0005: QUOTATION GENERATED (Quotation with spare parts + multiple lump-sum labor charges + VAT)
6. SR-2026-0006: QUOTATION -> UNPAID INVOICE (Quotation with catalog part + custom part -> Issued Invoice, 0 AED paid)
7. SR-2026-0007: PARTIALLY PAID INVOICE (Quotation -> Invoice -> Partial payment recorded, 50% balance outstanding)
8. SR-2026-0008: PAID INVOICE (Quotation -> Invoice -> Fully settled, 0 AED balance)
9. SR-2026-0009: QUICK FIX (Direct Rapid Service -> Invoice -> Immediate Cash Settlement, NO Quotation)
"""

import sys
import json
import urllib.request
import urllib.error
import subprocess
from datetime import datetime, timezone

BASE_URL = "http://localhost:5042"

def request(method, path, body=None, token=None):
    url = f"{BASE_URL}{path}"
    data = json.dumps(body).encode("utf-8") if body is not None else None
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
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
            parsed = {"raw": content}
        return e.code, parsed
    except Exception as e:
        print(f"Network error connecting to {url}: {e}", file=sys.stderr)
        return 0, {"error": str(e)}

def main():
    print("=" * 85)
    print("🚀 MAGNAVOLT — PRE-DEPLOYMENT DEMO DATASET SEEDER")
    print("=" * 85)

    # 1. Clean current transactional database state
    print("\n--- STEP 1: Executing Safe Transactional Cleanup ---")
    clean_proc = subprocess.run([sys.executable, "backend/tools/clean_transactional_data.py"], capture_output=True, text=True)
    if clean_proc.returncode != 0:
        print("❌ Transactional cleanup failed:", clean_proc.stderr, file=sys.stderr)
        sys.exit(1)
    print(clean_proc.stdout.strip())
    print("✓ Transactional data cleaned. Auto-increments reset to baseline.")

    # 2. Authenticate as Admin & Technician
    print("\n--- STEP 2: Authenticating Users ---")
    status, auth_admin = request("POST", "/api/auth/login", {"username": "admin", "password": "admin123"})
    if status != 200:
        print("❌ Admin login failed:", auth_admin, file=sys.stderr)
        sys.exit(1)
    admin_token = auth_admin["token"]
    print("✓ Admin authenticated (admin@magnavolt.ae).")

    status, auth_tech = request("POST", "/api/auth/login", {"username": "tech.ahmed", "password": "admin123"})
    if status != 200:
        print("❌ Technician login failed:", auth_tech, file=sys.stderr)
        sys.exit(1)
    tech_token = auth_tech["token"]
    print("✓ Lead Technician authenticated (tech.ahmed / Ahmed Rahman - Staff ID 1).")

    # =========================================================================
    # SCENARIO 1: SR-2026-0001 (NEW / UNASSIGNED)
    # =========================================================================
    print("\n--- Creating Scenario 1: NEW / UNASSIGNED (SR-2026-0001) ---")
    sr1_payload = {
        "businessName": "Gulf Precision Fabrication LLC",
        "contactPerson": "Mansoor Al-Nuaimi (Operations Manager)",
        "phone": "+971504441122",
        "whatsappNumber": "+971504441122",
        "locationArea": "Dubai Industrial City (DIC), Dubai",
        "serviceAddress": "Plot 598-1122, Phase 2, Industrial Avenue",
        "landmarkNotes": "Opposite Al Marai Logistics Warehouse Gate 3",
        "equipmentType": "Industrial Fiber Laser Cutting Chiller",
        "equipmentModel": "IPG Chiller-5000",
        "problemDescription": "Laser cutting head auxiliary chiller exhibiting low coolant flow error (Alarm E-04). Water pump pressure transducer reading zero.",
        "priority": 1, # Normal
        "preferredVisitDate": "2026-08-19T10:00:00Z",
        "additionalNotes": "Unassigned ticket for client demonstration of dispatcher triage & technician allocation."
    }
    s, sr1 = request("POST", "/api/servicerequests", sr1_payload, token=admin_token)
    assert s == 201, f"Failed to create SR 1: {sr1}"
    print(f"✓ Created {sr1['referenceCode']} (ID: {sr1['id']}) - Status: {sr1['status']} (Unassigned)")

    # =========================================================================
    # SCENARIO 2: SR-2026-0002 (ASSIGNED / WAITING)
    # =========================================================================
    print("\n--- Creating Scenario 2: ASSIGNED / WAITING (SR-2026-0002) ---")
    sr2_payload = {
        "businessName": "Deira Golden Roast Coffee Roastery",
        "contactPerson": "Khalid Al-Marri (Plant Director)",
        "phone": "+971524567890",
        "whatsappNumber": "+971524567890",
        "locationArea": "Deira, Al Khabisi, Dubai",
        "serviceAddress": "Industrial Unit 14, 8th Street, Near Dnata Cargo",
        "landmarkNotes": "Near Dnata Cargo Village exit",
        "equipmentType": "Commercial Drum Coffee Roaster 15kg",
        "equipmentModel": "Probat Probatone-15",
        "problemDescription": "Airflow exhaust blower motor vibrating excessively during cooling cycle. Chaff collector vacuum pressure fluctuating erratically.",
        "priority": 2, # High
        "preferredVisitDate": "2026-08-19T11:30:00Z",
        "additionalNotes": "Scheduled diagnostic visit assigned to Lead Technician Ahmed Rahman."
    }
    s, sr2 = request("POST", "/api/servicerequests", sr2_payload, token=admin_token)
    assert s == 201, f"Failed to create SR 2: {sr2}"
    
    # Assign to Ahmed Rahman (Staff ID 1)
    s, sr2_assigned = request("PUT", f"/api/servicerequests/{sr2['id']}/assign", {"staffMemberId": 1}, token=admin_token)
    assert s == 200, f"Failed to assign SR 2: {sr2_assigned}"
    print(f"✓ Created {sr2['referenceCode']} (ID: {sr2['id']}) - Assigned to Ahmed Rahman - Status: {sr2_assigned['status']}")

    # =========================================================================
    # SCENARIO 3: SR-2026-0003 (IN PROGRESS)
    # =========================================================================
    print("\n--- Creating Scenario 3: IN PROGRESS (SR-2026-0003) ---")
    sr3_payload = {
        "businessName": "Downtown Crystal Fabric Care",
        "contactPerson": "Sarah Al-Haddad (Facility Lead)",
        "phone": "+971545678901",
        "whatsappNumber": "+971545678901",
        "locationArea": "Downtown Dubai",
        "serviceAddress": "Boulevard Plaza Tower 2, Basement Service Area",
        "landmarkNotes": "Near Loading Bay 3, Sheikh Mohammed bin Rashid Blvd",
        "equipmentType": "Industrial Tumble Dryer 35kg",
        "equipmentModel": "Alliance IPS-075",
        "problemDescription": "Gas burner igniter clicks repeatedly but fails to establish steady flame. Error code 'F-03 Ignition Lockout'.",
        "priority": 2, # High
        "preferredVisitDate": "2026-08-19T09:00:00Z",
        "additionalNotes": "Active field inspection in progress."
    }
    s, sr3 = request("POST", "/api/servicerequests", sr3_payload, token=admin_token)
    assert s == 201, f"Failed to create SR 3: {sr3}"
    request("PUT", f"/api/servicerequests/{sr3['id']}/assign", {"staffMemberId": 1}, token=admin_token)
    s, sr3_progress = request("POST", f"/api/servicerequests/{sr3['id']}/start-work", token=tech_token)
    assert s == 200, f"Failed to start work on SR 3: {sr3_progress}"
    print(f"✓ Created {sr3['referenceCode']} (ID: {sr3['id']}) - Work Started - Status: {sr3_progress['status']}")

    # =========================================================================
    # SCENARIO 4: SR-2026-0004 (DIAGNOSIS COMPLETED)
    # =========================================================================
    print("\n--- Creating Scenario 4: DIAGNOSIS COMPLETED (SR-2026-0004) ---")
    sr4_payload = {
        "businessName": "Jumeirah Elite Dry Cleaners",
        "contactPerson": "Farhan Ali (Branch Supervisor)",
        "phone": "+971563456789",
        "whatsappNumber": "+971563456789",
        "locationArea": "Jumeirah 3, Dubai",
        "serviceAddress": "Villa 18, Commercial Block, Jumeirah Beach Road",
        "landmarkNotes": "Opposite Jumeirah Beach Park main gate",
        "equipmentType": "Industrial Steam Finishing Iron & Boiler",
        "equipmentModel": "Pony Silver-SV",
        "problemDescription": "Safety relief valve weeping steam continuously. Steam pressure fails to build past 2.2 bar (target 4.5 bar).",
        "priority": 2, # High
        "preferredVisitDate": "2026-08-19T08:00:00Z",
        "additionalNotes": "On-site diagnosis completed. Ready for commercial proposal preparation."
    }
    s, sr4 = request("POST", "/api/servicerequests", sr4_payload, token=admin_token)
    assert s == 201, f"Failed to create SR 4: {sr4}"
    request("PUT", f"/api/servicerequests/{sr4['id']}/assign", {"staffMemberId": 1}, token=admin_token)
    request("POST", f"/api/servicerequests/{sr4['id']}/start-work", token=tech_token)
    
    diag4_payload = {
        "diagnosticFindings": "Safety relief valve seat worn and calcified due to hard water deposit. Boiler pressure sensor calibrated correctly.",
        "recommendedScope": "Replace 5-bar safety relief valve assembly, chemical descale of steam chamber, pressure hold test at 5.0 bar.",
        "estimatedLaborHours": 3.0
    }
    s, sr4_diag = request("POST", f"/api/servicerequests/{sr4['id']}/diagnosis", diag4_payload, token=tech_token)
    assert s == 200, f"Failed to record diagnosis for SR 4: {sr4_diag}"
    print(f"✓ Created {sr4['referenceCode']} (ID: {sr4['id']}) - Diagnosis Recorded - Status: {sr4_diag['status']}")

    # =========================================================================
    # SCENARIO 5: SR-2026-0005 (QUOTATION GENERATED)
    # =========================================================================
    print("\n--- Creating Scenario 5: QUOTATION GENERATED (SR-2026-0005 -> QT-2026-0001) ---")
    sr5_payload = {
        "businessName": "Al Barsha Artisanal Bakery & Pastry",
        "contactPerson": "Tariq Mahmood (Head Baker)",
        "phone": "+971501234567",
        "whatsappNumber": "+971501234567",
        "locationArea": "Al Barsha 1, Dubai",
        "serviceAddress": "Warehouse 8, Street 4B, Behind Mall of the Emirates",
        "landmarkNotes": "Near Al Barsha Police Station backside gate",
        "equipmentType": "Heavy Duty Spiral Dough Mixer 120L",
        "equipmentModel": "Polin Spiral-120",
        "problemDescription": "Severe grinding noise from main transmission gearbox during 2nd speed cycle. Motor drawing excess current.",
        "priority": 2, # High
        "preferredVisitDate": "2026-08-18T10:30:00Z",
        "additionalNotes": "Quotation generated with multiple lump-sum labor charges + catalog spare parts."
    }
    s, sr5 = request("POST", "/api/servicerequests", sr5_payload, token=admin_token)
    assert s == 201, f"Failed to create SR 5: {sr5}"
    request("PUT", f"/api/servicerequests/{sr5['id']}/assign", {"staffMemberId": 1}, token=admin_token)
    request("POST", f"/api/servicerequests/{sr5['id']}/start-work", token=tech_token)
    request("POST", f"/api/servicerequests/{sr5['id']}/diagnosis", {
        "diagnosticFindings": "Main transmission gearbox drive bearings severely pitted. Dual-speed motor misaligned by 1.8mm causing high current draw.",
        "recommendedScope": "Replace 2x industrial pump & drive bearings, overhaul transmission gearbox, realign motor and calibrate current sensors.",
        "estimatedLaborHours": 4.5
    }, token=tech_token)

    # Create Quotation 1
    qt1_payload = {
        "serviceRequestId": sr5["id"],
        "discountAmountAed": 0.00,
        "validityDays": 30,
        "isVatApplied": True,
        "vatRate": 5.0,
        "paymentTerms": "Net 30 Days",
        "warrantyDuration": 90,
        "warrantyUnit": "Days",
        "warrantyDescription": "Commercial warranty on OEM spare parts & mechanical alignment",
        "scopeSummary": "Complete mechanical overhaul of primary transmission and electronic drive calibration.",
        "notes": "Commercial proposal for Al Barsha Bakery spiral mixer gearbox overhaul. Includes 90-day warranty on mechanical parts and re-alignment service.",
        "items": [
            {
                "itemType": "Part",
                "partId": 2, # Industrial Pump Bearing (SP-PB-002)
                "itemDescription": "Industrial Pump & Drive Bearing Assembly (SP-PB-002)",
                "quantity": 2,
                "unitPriceAed": 240.00
            },
            {
                "itemType": "Labor",
                "itemDescription": "Transmission Gearbox Overhaul & Dual-Speed Motor Re-alignment",
                "chargeAmountAed": 450.00
            },
            {
                "itemType": "Labor",
                "itemDescription": "Electronic Current Sensor Calibration & Full Load Stress Testing",
                "chargeAmountAed": 150.00
            }
        ]
    }
    s, qt1 = request("POST", "/api/quotations", qt1_payload, token=admin_token)
    assert s == 201, f"Failed to create Quotation 1: {qt1}"
    print(f"✓ Created {sr5['referenceCode']} (ID: {sr5['id']}) -> {qt1['quotationNumber']} (ID: {qt1['id']})")
    print(f"    Parts: 480.00 AED + Labor: 600.00 AED = Subtotal: {qt1['subtotalAed']} AED, VAT: {qt1['vatAmountAed']} AED, Grand Total: {qt1['totalAmountAed']} AED")

    # =========================================================================
    # SCENARIO 6: SR-2026-0006 (QUOTATION -> UNPAID INVOICE)
    # =========================================================================
    print("\n--- Creating Scenario 6: QUOTATION -> UNPAID INVOICE (SR-2026-0006 -> QT-2026-0002 -> INV-2026-0001) ---")
    sr6_payload = {
        "businessName": "Al Quoz Central Commercial Laundry",
        "contactPerson": "Rajesh Pillai (Plant Engineer)",
        "phone": "+971506789012",
        "whatsappNumber": "+971506789012",
        "locationArea": "Al Quoz Industrial 4, Dubai",
        "serviceAddress": "Complex 9, Road 22A, Warehouse 5",
        "landmarkNotes": "Behind Grand City Mall, Near Emirates Glass",
        "equipmentType": "Flatwork Cylinder Ironer 3.2m",
        "equipmentModel": "Jensen Calender-3200",
        "problemDescription": "Pneumatic chest pressure actuator leaking compressed air on right cylinder. Feeding belts misaligning during high speed.",
        "priority": 1, # Normal
        "preferredVisitDate": "2026-08-18T14:00:00Z",
        "additionalNotes": "Demonstrates Custom / External spare part workflow + uncollected invoice."
    }
    s, sr6 = request("POST", "/api/servicerequests", sr6_payload, token=admin_token)
    assert s == 201, f"Failed to create SR 6: {sr6}"
    request("PUT", f"/api/servicerequests/{sr6['id']}/assign", {"staffMemberId": 1}, token=admin_token)
    request("POST", f"/api/servicerequests/{sr6['id']}/start-work", token=tech_token)
    request("POST", f"/api/servicerequests/{sr6['id']}/diagnosis", {
        "diagnosticFindings": "Right cylinder pneumatic seals hardened and blown out under 7 bar air pressure. Coupling elastomer worn.",
        "recommendedScope": "Rebuild pneumatic actuator cylinder with custom Festo seal kit, replace motor flexible coupling, and adjust chest pressure.",
        "estimatedLaborHours": 4.0
    }, token=tech_token)

    # Create Quotation 2 (Includes Catalog Part + Custom/External Part + Labor)
    qt2_payload = {
        "serviceRequestId": sr6["id"],
        "discountAmountAed": 0.00,
        "validityDays": 30,
        "isVatApplied": True,
        "vatRate": 5.0,
        "paymentTerms": "Net 30 Days",
        "warrantyDuration": 90,
        "warrantyUnit": "Days",
        "warrantyDescription": "Commercial warranty on pneumatic overhaul & elastomer couplings",
        "scopeSummary": "Pneumatic cylinder rebuilding, seal replacement, and chest pressure calibration.",
        "notes": "Commercial quotation for Jensen 3.2m flatwork ironer pneumatic chest actuator repair.",
        "items": [
            {
                "itemType": "Part",
                "partId": 1, # Catalog Part (SP-MC-001)
                "itemDescription": "Washing Machine Motor Coupling (SP-MC-001)",
                "quantity": 1,
                "unitPriceAed": 185.00
            },
            {
                "itemType": "Part",
                "partId": None, # CUSTOM / EXTERNAL PART
                "itemDescription": "Pneumatic Cylinder Seal Kit 63mm (Festo)",
                "quantity": 2,
                "unitPriceAed": 160.00
            },
            {
                "itemType": "Labor",
                "itemDescription": "Pneumatic Actuator Rebuilding & Chest Alignment",
                "chargeAmountAed": 550.00
            }
        ]
    }
    s, qt2 = request("POST", "/api/quotations", qt2_payload, token=admin_token)
    assert s == 201, f"Failed to create Quotation 2: {qt2}"

    # Generate Invoice from Quotation 2
    s, inv1 = request("POST", "/api/invoices", {"quotationId": qt2["id"]}, token=admin_token)
    assert s == 201, f"Failed to create Invoice 1: {inv1}"
    print(f"✓ Created {sr6['referenceCode']} -> {qt2['quotationNumber']} -> {inv1['invoiceNumber']} (ID: {inv1['id']})")
    print(f"    Grand Total: {inv1['totalAmountAed']} AED | Paid: {inv1['amountPaidAed']} AED | Balance Due: {inv1['balanceDueAed']} AED - Status: {inv1['status']} (UNPAID)")

    # =========================================================================
    # SCENARIO 7: SR-2026-0007 (PARTIALLY PAID INVOICE)
    # =========================================================================
    print("\n--- Creating Scenario 7: PARTIALLY PAID INVOICE (SR-2026-0007 -> QT-2026-0003 -> INV-2026-0002) ---")
    sr7_payload = {
        "businessName": "Emirates Modern Industrial Catering",
        "contactPerson": "Chef Zaid Al-Hashimi (Operations Director)",
        "phone": "+971509988112",
        "whatsappNumber": "+971509988112",
        "locationArea": "Dubai Investment Park (DIP 1), Dubai",
        "serviceAddress": "Central Production Kitchen, Complex C-12, DIP 1",
        "landmarkNotes": "Near DIP Metro Station / Green Community Roundabout",
        "equipmentType": "Commercial Tunnel Dishwasher 220 Racks/Hr",
        "equipmentModel": "Hobart FTN-ECO",
        "problemDescription": "Rinse booster heater element tripped main circuit. Descale system blocked; wash pump pressure degraded.",
        "priority": 2, # High
        "preferredVisitDate": "2026-08-17T09:00:00Z",
        "additionalNotes": "Commercial catering dishwasher overhaul. 50% advance payment received."
    }
    s, sr7 = request("POST", "/api/servicerequests", sr7_payload, token=admin_token)
    assert s == 201, f"Failed to create SR 7: {sr7}"
    request("PUT", f"/api/servicerequests/{sr7['id']}/assign", {"staffMemberId": 1}, token=admin_token)
    request("POST", f"/api/servicerequests/{sr7['id']}/start-work", token=tech_token)
    request("POST", f"/api/servicerequests/{sr7['id']}/diagnosis", {
        "diagnosticFindings": "Booster tank immersion elements burned out due to scale encrustation. Circulation pump lower bearing worn.",
        "recommendedScope": "Install 2x 9kW immersion heating elements, replace pump bearing, chemical descale of booster tank, and calibrate thermostat.",
        "estimatedLaborHours": 6.0
    }, token=tech_token)

    # Create Quotation 3
    qt3_payload = {
        "serviceRequestId": sr7["id"],
        "discountAmountAed": 40.00,
        "validityDays": 30,
        "isVatApplied": True,
        "vatRate": 5.0,
        "paymentTerms": "50% Advance, 50% Upon Completion",
        "warrantyDuration": 90,
        "warrantyUnit": "Days",
        "warrantyDescription": "Commercial warranty on 9kW heating elements & pump overhaul",
        "scopeSummary": "Booster heater element replacement, chemical descaling, and wash pump overhaul.",
        "notes": "Commercial quotation for Hobart commercial dishwasher booster heater and pump overhaul.",
        "items": [
            {
                "itemType": "Part",
                "partId": 3, # Heating Element 9kW (SP-HE-003)
                "itemDescription": "Heating Element 9kW 3-Phase Incoloy (SP-HE-003)",
                "quantity": 2,
                "unitPriceAed": 350.00
            },
            {
                "itemType": "Part",
                "partId": 2, # Industrial Pump Bearing (SP-PB-002)
                "itemDescription": "Industrial Pump Bearing (SP-PB-002)",
                "quantity": 1,
                "unitPriceAed": 240.00
            },
            {
                "itemType": "Labor",
                "itemDescription": "Booster Heating Chamber Overhaul & Chemical Flush",
                "chargeAmountAed": 650.00
            },
            {
                "itemType": "Labor",
                "itemDescription": "Wash Pump Impeller Re-seating & Calibration",
                "chargeAmountAed": 250.00
            }
        ]
    }
    s, qt3 = request("POST", "/api/quotations", qt3_payload, token=admin_token)
    assert s == 201, f"Failed to create Quotation 3: {qt3}"

    # Generate Invoice from Quotation 3
    s, inv2 = request("POST", "/api/invoices", {"quotationId": qt3["id"]}, token=admin_token)
    assert s == 201, f"Failed to create Invoice 2: {inv2}"

    # Record 50% Partial Payment (945.00 AED of 1,890.00 AED)
    pay2_payload = {
        "amount": 945.00,
        "paymentDate": "2026-08-18T10:00:00Z",
        "paymentMethod": "Bank Transfer",
        "paymentReference": "TRX-CBD-992140",
        "notes": "50% advance deposit received via CBD Corporate Transfer."
    }
    s, inv2_paid = request("POST", f"/api/invoices/{inv2['id']}/payments", pay2_payload, token=admin_token)
    assert s == 200, f"Failed to record partial payment on Invoice 2: {inv2_paid}"
    print(f"✓ Created {sr7['referenceCode']} -> {qt3['quotationNumber']} -> {inv2['invoiceNumber']} (ID: {inv2['id']})")
    print(f"    Grand Total: {inv2_paid['totalAmountAed']} AED | Paid: {inv2_paid['amountPaidAed']} AED | Balance Due: {inv2_paid['balanceDueAed']} AED - Status: {inv2_paid['status']} (PARTIALLY PAID)")

    # =========================================================================
    # SCENARIO 8: SR-2026-0008 (PAID INVOICE & COMPLETED SERVICE)
    # =========================================================================
    print("\n--- Creating Scenario 8: PAID INVOICE (SR-2026-0008 -> QT-2026-0004 -> INV-2026-0003) ---")
    sr8_payload = {
        "businessName": "Marina Breeze Express Laundromat",
        "contactPerson": "Kareem Zaid (Operations Manager)",
        "phone": "+971552345678",
        "whatsappNumber": "+971552345678",
        "locationArea": "Dubai Marina, Marina Promenade",
        "serviceAddress": "Tower B, Retail Shop 4, Marina Promenade",
        "landmarkNotes": "Next to Spinneys Supermarket on Marina Walk",
        "equipmentType": "Commercial Washer Extractor 28kg",
        "equipmentModel": "Primus RX-280",
        "problemDescription": "VFD inverter trips on high-speed spin cycle with error code 'E-12 Overvoltage'. Water drainage is sluggish.",
        "priority": 3, # Emergency
        "preferredVisitDate": "2026-08-17T08:30:00Z",
        "additionalNotes": "Service fully completed and settled via credit card payment."
    }
    s, sr8 = request("POST", "/api/servicerequests", sr8_payload, token=admin_token)
    assert s == 201, f"Failed to create SR 8: {sr8}"
    request("PUT", f"/api/servicerequests/{sr8['id']}/assign", {"staffMemberId": 1}, token=admin_token)
    request("POST", f"/api/servicerequests/{sr8['id']}/start-work", token=tech_token)
    request("POST", f"/api/servicerequests/{sr8['id']}/diagnosis", {
        "diagnosticFindings": "Motor elastomer coupling degraded causing rotational slippage and VFD deceleration overvoltage surge.",
        "recommendedScope": "Replace motor flexible coupling, adjust deceleration ramp parameters on VFD, and test full speed extraction cycle.",
        "estimatedLaborHours": 2.5
    }, token=tech_token)

    # Create Quotation 4
    qt4_payload = {
        "serviceRequestId": sr8["id"],
        "discountAmountAed": 0.00,
        "validityDays": 30,
        "isVatApplied": True,
        "vatRate": 5.0,
        "paymentTerms": "Immediate Settlement",
        "warrantyDuration": 90,
        "warrantyUnit": "Days",
        "warrantyDescription": "Commercial warranty on elastomer motor coupling & drive calibration",
        "scopeSummary": "Motor coupling replacement, VFD inverter parameter tuning, and spin cycle extraction test.",
        "notes": "Commercial quotation for Primus washer extractor motor coupling and inverter tuning.",
        "items": [
            {
                "itemType": "Part",
                "partId": 1, # Washing Machine Motor Coupling (SP-MC-001)
                "itemDescription": "Washing Machine Motor Coupling (SP-MC-001)",
                "quantity": 1,
                "unitPriceAed": 185.00
            },
            {
                "itemType": "Labor",
                "itemDescription": "VFD Frequency Inverter Parameter Tuning & Spin Test",
                "chargeAmountAed": 350.00
            }
        ]
    }
    s, qt4 = request("POST", "/api/quotations", qt4_payload, token=admin_token)
    assert s == 201, f"Failed to create Quotation 4: {qt4}"

    # Generate Invoice from Quotation 4
    s, inv3 = request("POST", "/api/invoices", {"quotationId": qt4["id"]}, token=admin_token)
    assert s == 201, f"Failed to create Invoice 3: {inv3}"

    # Record 100% Full Payment (561.75 AED)
    pay3_payload = {
        "amount": 561.75,
        "paymentDate": "2026-08-17T14:30:00Z",
        "paymentMethod": "Credit Card",
        "paymentReference": "CC-AUTH-88219",
        "notes": "Full settlement processed via FAB merchant terminal."
    }
    s, inv3_paid = request("POST", f"/api/invoices/{inv3['id']}/payments", pay3_payload, token=admin_token)
    assert s == 200, f"Failed to record full payment on Invoice 3: {inv3_paid}"
    print(f"✓ Created {sr8['referenceCode']} -> {qt4['quotationNumber']} -> {inv3['invoiceNumber']} (ID: {inv3['id']})")
    print(f"    Grand Total: {inv3_paid['totalAmountAed']} AED | Paid: {inv3_paid['amountPaidAed']} AED | Balance Due: {inv3_paid['balanceDueAed']} AED - Status: {inv3_paid['status']} (PAID)")

    # =========================================================================
    # SCENARIO 9: SR-2026-0009 (QUICK FIX RAPID SERVICE & DIRECT INVOICE)
    # =========================================================================
    print("\n--- Creating Scenario 9: QUICK FIX RAPID SERVICE (SR-2026-0009 -> INV-2026-0004 - NO QUOTATION) ---")
    qf_payload = {
        "scopeOfWork": "Emergency replacement of High-Temp Steam Solenoid Valve on Tunnel Oven.",
        "customerName": "Hussain Al-Balooshi (Branch Manager)",
        "customerPhone": "+971501234567",
        "companyName": "Emirates Rapid Laundry LLC",
        "assignedStaffMemberId": 1,
        "laborCharge": 300.00,
        "isVatApplied": True,
        "vatRate": 5.0,
        "paymentTerms": "Immediate Payment",
        "immediatePayment": {
            "amount": 315.00,
            "paymentMethod": "Cash",
            "paymentReference": "CASH-REC-0041",
            "notes": "Full on-site cash payment collected upon quick fix completion."
        },
        "notes": "Quick Fix rapid response service completed on-site. System restored to operational condition."
    }
    s, qf_res = request("POST", "/api/quickfix", qf_payload, token=tech_token)
    if s != 200:
        # Fallback to /api/quick-fix if route differs
        s, qf_res = request("POST", "/api/quick-fix", qf_payload, token=tech_token)
    assert s == 200, f"Failed to create Quick Fix: status {s}, response: {qf_res}"
    qf_sr = qf_res.get("serviceRequest", {})
    qf_inv = qf_res.get("invoice", {})
    print(f"✓ Created Quick Fix Job: ServiceRequest ID {qf_sr.get('id')} ({qf_sr.get('referenceCode')}) -> Invoice {qf_inv.get('invoiceNumber')} (ID: {qf_inv.get('id')})")
    print(f"    Invoice Total: {qf_inv.get('totalAmountAed')} AED | Paid: {qf_inv.get('amountPaidAed')} AED | Balance: {qf_inv.get('balanceDueAed')} AED (QUICK FIX PAID)")

    # =========================================================================
    # STEP 3: FINANCIAL DASHBOARD RECONCILIATION & VALIDATION
    # =========================================================================
    print("\n--- STEP 3: Financial Dashboard Live Reconciliation ---")
    s, dash = request("GET", "/api/dashboard/summary", token=admin_token)
    assert s == 200, f"Failed to get dashboard: {dash}"

    total_sr = dash.get("totalServiceRequests", 0)
    total_q = dash.get("totalQuotations", 0)
    total_inv = dash.get("totalInvoices", 0)
    paid_inv = dash.get("paidInvoicesCount", 0)
    part_inv = dash.get("partiallyPaidInvoicesCount", 0)
    unpaid_inv = dash.get("unpaidInvoicesCount", 0)
    invoiced_rev = float(dash.get("totalInvoicedAed", 0))
    collected_rev = float(dash.get("totalReceivedAed", 0))
    outstanding_ar = float(dash.get("totalOutstandingAed", 0))

    print(f"  Total Service Requests:     {total_sr}")
    print(f"  Total Quotations Created:   {total_q}")
    print(f"  Total Invoices Generated:   {total_inv}")
    print(f"  - Paid Invoices:            {paid_inv}")
    print(f"  - Partially Paid Invoices:  {part_inv}")
    print(f"  - Unpaid Invoices:          {unpaid_inv}")
    print(f"  Financial Revenue Overview:")
    print(f"  - Total Invoiced:           {invoiced_rev:.2f} AED")
    print(f"  - Collected Revenue:        {collected_rev:.2f} AED")
    print(f"  - Outstanding Receivables:  {outstanding_ar:.2f} AED")

    # Invariant checks
    assert total_sr == 9, f"Expected 9 SRs, got {total_sr}"
    assert total_q == 4, f"Expected 4 Quotations, got {total_q}"
    assert total_inv == 4, f"Expected 4 Invoices, got {total_inv}"
    assert paid_inv == 2, f"Expected 2 Paid Invoices, got {paid_inv}"
    assert part_inv == 1, f"Expected 1 Partially Paid Invoice, got {part_inv}"
    assert unpaid_inv == 1, f"Expected 1 Unpaid Invoice, got {unpaid_inv}"
    
    expected_invoiced = 1107.75 + 1890.00 + 561.75 + 315.00 # 3874.50
    expected_collected = 0.00 + 945.00 + 561.75 + 315.00    # 1821.75
    expected_outstanding = 1107.75 + 945.00 + 0.00 + 0.00   # 2052.75

    assert abs(invoiced_rev - expected_invoiced) < 0.01, f"Invoiced mismatch: {invoiced_rev} != {expected_invoiced}"
    assert abs(collected_rev - expected_collected) < 0.01, f"Collected mismatch: {collected_rev} != {expected_collected}"
    assert abs(outstanding_ar - expected_outstanding) < 0.01, f"Outstanding mismatch: {outstanding_ar} != {expected_outstanding}"
    assert abs(invoiced_rev - (collected_rev + outstanding_ar)) < 0.01, "Parity check failed: Invoiced != Collected + Outstanding"

    print("\n" + "=" * 85)
    print("🎉 DEMO DATASET SEEDING & FINANCIAL PARITY 100% RECONCILED AND VERIFIED!")
    print("=" * 85)

if __name__ == "__main__":
    main()
