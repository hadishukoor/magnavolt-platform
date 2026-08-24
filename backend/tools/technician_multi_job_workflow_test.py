#!/usr/bin/env python3
"""
MAGNAVOLT — TECHNICIAN ASSIGNMENT, MULTI-JOB WORKFLOW & PROGRESS TRACKING TEST SUITE
Verifies:
1. Admin authentication.
2. Ahmed, Faisal, Saif authentication.
3. Creation of 3 service requests (SR-001, SR-002, SR-003).
4. Assignment of all 3 service requests to Faisal (Staff ID 3).
5. Verification that all 3 assignments succeed without "TechnicianBusy" errors.
6. Verification that Faisal sees all 3 assigned jobs.
7. Start work on SR-001.
8. Save inspection & diagnosis on SR-001.
9. Start work on SR-002 while SR-001 is active.
10. Save inspection & diagnosis on SR-002.
11. Start work on SR-003 while SR-001 and SR-002 are active.
12. Save inspection & diagnosis on SR-003.
13. Verify all 3 jobs remain active simultaneously in the database.
14. Return to SR-001 and verify saved diagnostic progress is completely intact.
15. Verify SR-002 & SR-003 findings are not mixed with SR-001.
16. Complete SR-001 workflow.
17. Verify SR-001 becomes Completed while SR-002 & SR-003 remain InProgress.
18. Verify Faisal still sees SR-002 & SR-003.
19. IDOR protection: Verify Saif cannot access/modify Faisal's jobs.
20. IDOR protection: Verify Saif cannot complete Faisal's jobs.
21. Admin workload: Verify Admin sees accurate workload metrics (Assigned, Active, Waiting) for all technicians.
"""

import sys
import json
import urllib.request
import urllib.error
import subprocess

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
    print("=" * 80)
    print("🚀 MAGNAVOLT MULTI-JOB WORKFLOW & TECHNICIAN WORKLOAD INTEGRATION TEST")
    print("=" * 80)

    # 0. Clean transactional data first
    print("\n--- STEP 0: Clean Transactional Database State ---")
    clean_proc = subprocess.run([sys.executable, "backend/tools/clean_transactional_data.py"], capture_output=True, text=True)
    if clean_proc.returncode != 0:
        print("❌ Transactional cleanup failed:", clean_proc.stderr)
        sys.exit(1)
    print("✓ Clean database state established.")

    # 1. Admin Authentication
    print("\n--- TEST 1: Admin Authentication ---")
    status, res = request("POST", "/api/auth/login", {"username": "admin", "password": "admin123"})
    assert status == 200, f"Admin login failed: {res}"
    admin_token = res["token"]
    print("✓ Admin authenticated successfully.")

    # 2. Authenticate Ahmed, Faisal, Saif
    print("\n--- TEST 2: Multi-Technician Authentication (Ahmed, Faisal, Saif) ---")
    status, res = request("POST", "/api/auth/login", {"username": "tech.ahmed", "password": "admin123"})
    assert status == 200, f"Ahmed login failed: {res}"
    ahmed_token = res["token"]
    print("✓ Technician Ahmed authenticated.")

    status, res = request("POST", "/api/auth/login", {"username": "tech.faisal", "password": "admin123"})
    assert status == 200, f"Faisal login failed: {res}"
    faisal_token = res["token"]
    print("✓ Technician Faisal authenticated.")

    status, res = request("POST", "/api/auth/login", {"username": "tech.saif", "password": "admin123"})
    assert status == 200, f"Saif login failed: {res}"
    saif_token = res["token"]
    print("✓ Technician Saif authenticated.")

    # 3. Create 3 Service Requests
    print("\n--- TEST 3: Create 3 Service Requests (Phone / WhatsApp Enquiries) ---")
    sr1_payload = {
        "businessName": "Al Barsha Industrial Bakery",
        "contactPerson": "Tariq Mahmood",
        "phone": "+971501112233",
        "whatsappNumber": "+971501112233",
        "locationArea": "Al Barsha 1",
        "serviceAddress": "Warehouse 12, Street 4B",
        "landmarkNotes": "Near Mall of the Emirates backside gate",
        "equipmentType": "Heavy Duty Spiral Mixer",
        "equipmentModel": "SM-200-PRO",
        "problemDescription": "Motor bearing grinding noise during high-speed cycle",
        "priority": 2, # High
        "preferredVisitDate": "2026-08-20T09:00:00Z"
    }
    status, sr1 = request("POST", "/api/servicerequests", sr1_payload, token=admin_token)
    assert status == 201, f"Failed to create SR1: {sr1}"
    sr1_id = sr1["id"]
    sr1_ref = sr1["referenceCode"]
    print(f"✓ Created Job 1: ID {sr1_id} ({sr1_ref})")

    sr2_payload = {
        "businessName": "Marina Laundromat LLC",
        "contactPerson": "Kareem Zaid",
        "phone": "+971552223344",
        "whatsappNumber": "+971552223344",
        "locationArea": "Dubai Marina",
        "serviceAddress": "Tower A, Retail Shop 3",
        "landmarkNotes": "Next to Marina Walk pharmacy",
        "equipmentType": "Commercial Washer Extractor",
        "equipmentModel": "WE-55-HYDRO",
        "problemDescription": "VFD inverter trip error E-04 during spin extraction",
        "priority": 3, # Emergency
        "preferredVisitDate": "2026-08-20T11:00:00Z"
    }
    status, sr2 = request("POST", "/api/servicerequests", sr2_payload, token=admin_token)
    assert status == 201, f"Failed to create SR2: {sr2}"
    sr2_id = sr2["id"]
    sr2_ref = sr2["referenceCode"]
    print(f"✓ Created Job 2: ID {sr2_id} ({sr2_ref})")

    sr3_payload = {
        "businessName": "Jumeirah Dry Cleaners",
        "contactPerson": "Farhan Ali",
        "phone": "+971563334455",
        "whatsappNumber": "+971563334455",
        "locationArea": "Jumeirah 3",
        "serviceAddress": "Villa 18, Commercial Block",
        "landmarkNotes": "Opposite Jumeirah Beach Park gate",
        "equipmentType": "Industrial Steam Boiler Iron",
        "equipmentModel": "SB-100-ECO",
        "problemDescription": "Safety pressure valve weeping steam continuously",
        "priority": 1, # Normal
        "preferredVisitDate": "2026-08-20T14:00:00Z"
    }
    status, sr3 = request("POST", "/api/servicerequests", sr3_payload, token=admin_token)
    assert status == 201, f"Failed to create SR3: {sr3}"
    sr3_id = sr3["id"]
    sr3_ref = sr3["referenceCode"]
    print(f"✓ Created Job 3: ID {sr3_id} ({sr3_ref})")

    # 4 & 5. Assign all three jobs to Faisal (Staff ID 3)
    print("\n--- TEST 4 & 5: Assign All 3 Jobs to Faisal (No Single-Job Lock) ---")
    status, res = request("PATCH", f"/api/servicerequests/{sr1_id}/assign-staff", {"staffMemberId": 3}, token=admin_token)
    assert status == 200, f"Failed to assign SR1 to Faisal: {res}"
    print(f"✓ Assigned SR1 ({sr1_ref}) to Faisal.")

    status, res = request("PATCH", f"/api/servicerequests/{sr2_id}/assign-staff", {"staffMemberId": 3}, token=admin_token)
    assert status == 200, f"Failed to assign SR2 to Faisal: {res}"
    print(f"✓ Assigned SR2 ({sr2_ref}) to Faisal.")

    status, res = request("PATCH", f"/api/servicerequests/{sr3_id}/assign-staff", {"staffMemberId": 3}, token=admin_token)
    assert status == 200, f"Failed to assign SR3 to Faisal: {res}"
    print(f"✓ Assigned SR3 ({sr3_ref}) to Faisal.")

    # Test Idempotency: Re-assigning Faisal to SR1 succeeds safely
    status, res = request("PATCH", f"/api/servicerequests/{sr1_id}/assign-staff", {"staffMemberId": 3}, token=admin_token)
    assert status == 200, f"Idempotent re-assignment failed: {res}"
    print(f"✓ Duplicate assignment protection verified (idempotent).")

    # 6. Verify Faisal sees all 3 jobs in personal feed
    print("\n--- TEST 6: Verify Faisal's Job Feed Scoping ---")
    status, faisal_jobs = request("GET", "/api/servicerequests", token=faisal_token)
    assert status == 200, f"Failed to fetch Faisal jobs: {faisal_jobs}"
    job_ids = [j["id"] for j in faisal_jobs]
    assert sr1_id in job_ids and sr2_id in job_ids and sr3_id in job_ids, f"Faisal cannot see all 3 jobs: {job_ids}"
    assert len(faisal_jobs) == 3, f"Expected 3 jobs for Faisal, found {len(faisal_jobs)}"
    print(f"✓ Faisal sees all 3 assigned jobs in personal feed ({[j['referenceCode'] for j in faisal_jobs]}).")

    # Verify Ahmed and Saif see 0 jobs
    status, ahmed_jobs = request("GET", "/api/servicerequests", token=ahmed_token)
    assert len(ahmed_jobs) == 0, f"Ahmed should see 0 jobs, found: {len(ahmed_jobs)}"
    status, saif_jobs = request("GET", "/api/servicerequests", token=saif_token)
    assert len(saif_jobs) == 0, f"Saif should see 0 jobs, found: {len(saif_jobs)}"
    print("✓ Scoping verified: Ahmed and Saif see 0 jobs.")

    # 7 & 8. Start SR-001 & Save Diagnosis
    print("\n--- TEST 7 & 8: Start SR1 & Save Diagnostic Progress ---")
    status, res = request("POST", f"/api/servicerequests/{sr1_id}/start-work", token=faisal_token)
    assert status == 200, f"Failed to start SR1: {res}"
    assert res["status"] in ["InProgress", 4], f"Expected InProgress, got {res['status']}"
    print(f"✓ Faisal started work on {sr1_ref}.")

    diag1 = {
        "diagnosticFindings": "Main drive motor front bearing damaged. High mechanical friction observed.",
        "estimatedLaborHours": 3.5,
        "recommendedScope": "Replace SKF 6205 bearing and front lip seal."
    }
    status, res = request("POST", f"/api/servicerequests/{sr1_id}/diagnosis", diag1, token=faisal_token)
    assert status == 200, f"Failed to record diagnosis on SR1: {res}"
    print(f"✓ Diagnostic findings recorded for {sr1_ref}.")

    # 9 & 10. Start SR-002 & Save Diagnosis while SR-001 is InProgress
    print("\n--- TEST 9 & 10: Start SR2 & Save Diagnosis Concurrently ---")
    status, res = request("POST", f"/api/servicerequests/{sr2_id}/start-work", token=faisal_token)
    assert status == 200, f"Failed to start SR2 concurrently: {res}"
    assert res["status"] in ["InProgress", 4], f"Expected InProgress, got {res['status']}"
    print(f"✓ Faisal started work on {sr2_ref} (concurrent active job).")

    diag2 = {
        "diagnosticFindings": "Inverter heat-sink clogged with lint. Internal cooling fan seized.",
        "estimatedLaborHours": 2.0,
        "recommendedScope": "Replace 24V cooling fan and clean heat sink."
    }
    status, res = request("POST", f"/api/servicerequests/{sr2_id}/diagnosis", diag2, token=faisal_token)
    assert status == 200, f"Failed to record diagnosis on SR2: {res}"
    print(f"✓ Diagnostic findings recorded for {sr2_ref}.")

    # 11 & 12. Start SR-003 & Save Diagnosis while SR-001 & SR-002 are InProgress
    print("\n--- TEST 11 & 12: Start SR3 & Save Diagnosis Concurrently ---")
    status, res = request("POST", f"/api/servicerequests/{sr3_id}/start-work", token=faisal_token)
    assert status == 200, f"Failed to start SR3 concurrently: {res}"
    assert res["status"] in ["InProgress", 4], f"Expected InProgress, got {res['status']}"
    print(f"✓ Faisal started work on {sr3_ref} (3rd concurrent active job).")

    diag3 = {
        "diagnosticFindings": "Pressure safety valve diaphragm degraded due to mineral scale.",
        "estimatedLaborHours": 1.5,
        "recommendedScope": "Replace 5-bar safety relief valve and flush steam header."
    }
    status, res = request("POST", f"/api/servicerequests/{sr3_id}/diagnosis", diag3, token=faisal_token)
    assert status == 200, f"Failed to record diagnosis on SR3: {res}"
    print(f"✓ Diagnostic findings recorded for {sr3_ref}.")

    # 13. Verify all 3 jobs are simultaneously active in the database
    print("\n--- TEST 13: Verify Simultaneous Concurrent Active Jobs in DB ---")
    status, s1 = request("GET", f"/api/servicerequests/{sr1_id}", token=admin_token)
    status, s2 = request("GET", f"/api/servicerequests/{sr2_id}", token=admin_token)
    status, s3 = request("GET", f"/api/servicerequests/{sr3_id}", token=admin_token)
    assert s1["status"] in ["InProgress", 4], f"SR1 not in progress: {s1['status']}"
    assert s2["status"] in ["InProgress", 4], f"SR2 not in progress: {s2['status']}"
    assert s3["status"] in ["InProgress", 4], f"SR3 not in progress: {s3['status']}"
    print("✓ All 3 ServiceRequests verified InProgress simultaneously in database.")

    # 14 & 15. Return to SR-001 and verify state preservation and data isolation
    print("\n--- TEST 14 & 15: Return to SR1 & Verify Resumable State & Data Isolation ---")
    status, s1_resumed = request("GET", f"/api/servicerequests/{sr1_id}", token=faisal_token)
    assert status == 200
    assert "SKF 6205" in s1_resumed["recommendedScope"], f"SR1 recommended scope corrupted: {s1_resumed}"
    assert s1_resumed["estimatedLaborHours"] == 3.5, f"SR1 labor hours corrupted: {s1_resumed}"
    assert "heat-sink" not in s1_resumed["diagnosticFindings"], "SR2 data leaked into SR1!"
    assert "diaphragm" not in s1_resumed["diagnosticFindings"], "SR3 data leaked into SR1!"
    print("✓ Resumable workflow state confirmed: SR1 retains original findings without data cross-talk.")

    # 16 & 17. Complete SR-001 via Quotation -> Final Invoice workflow
    print("\n--- TEST 16 & 17: Complete SR1 via Quotation & Final Invoice & Verify SR2/SR3 Remain Active ---")
    quote_payload = {
        "serviceRequestId": sr1_id,
        "items": [
            {
                "itemDescription": "Industrial Pump Bearing (SP-PB-002)",
                "quantity": 1,
                "unitPriceAed": 240.00,
                "itemType": "Part"
            },
            {
                "itemDescription": "Specialist Bearing Replacement Labor",
                "quantity": 1,
                "unitPriceAed": 350.00,
                "itemType": "Labor"
            }
        ],
        "scopeSummary": "New SKF 6205 bearing installed with high-temp grease. Vibration test normal at 1400 RPM."
    }
    status, q1 = request("POST", "/api/quotations", quote_payload, token=faisal_token)
    assert status in [200, 201], f"Failed to create quotation for SR1: {q1}"
    
    status, inv1 = request("POST", "/api/invoices", {"quotationId": q1["id"]}, token=faisal_token)
    assert status in [200, 201], f"Failed to generate invoice for SR1: {inv1}"

    status, s1_completed = request("GET", f"/api/servicerequests/{sr1_id}", token=faisal_token)
    assert status == 200, f"Failed to fetch SR1: {s1_completed}"
    assert s1_completed["status"] in ["Completed", 6], f"SR1 not completed: {s1_completed['status']}"
    print(f"✓ SR1 ({sr1_ref}) completed successfully via Invoice #{inv1['invoiceNumber']}.")

    # Check SR2 & SR3 status
    status, s2_check = request("GET", f"/api/servicerequests/{sr2_id}", token=faisal_token)
    status, s3_check = request("GET", f"/api/servicerequests/{sr3_id}", token=faisal_token)
    assert s2_check["status"] in ["InProgress", 4], f"SR2 prematurely modified: {s2_check['status']}"
    assert s3_check["status"] in ["InProgress", 4], f"SR3 prematurely modified: {s3_check['status']}"
    print(f"✓ SR2 ({sr2_ref}) and SR3 ({sr3_ref}) remain active InProgress.")

    # 18. Verify Faisal still sees all active jobs
    print("\n--- TEST 18: Verify Faisal's Remaining Active Jobs Feed ---")
    status, remaining_jobs = request("GET", "/api/servicerequests", token=faisal_token)
    assert len(remaining_jobs) == 3, f"Expected 3 jobs in total history, found {len(remaining_jobs)}"
    active_jobs = [j for j in remaining_jobs if j["status"] not in ["Completed", 6]]
    assert len(active_jobs) == 2, f"Expected 2 active jobs for Faisal, found {len(active_jobs)}"
    print(f"✓ Faisal sees 2 remaining active jobs ({[j['referenceCode'] for j in active_jobs]}) and 1 completed job.")

    # 19 & 20. IDOR Protections
    print("\n--- TEST 19 & 20: IDOR Protections (Saif cannot access/modify Faisal's jobs) ---")
    status, res = request("GET", f"/api/servicerequests/{sr2_id}", token=saif_token)
    assert status == 403, f"Expected 403 Forbidden for Saif on SR2 GET, got {status}"
    print("✓ IDOR PASS: Saif denied viewing Faisal's SR2 (403 Forbidden).")

    status, res = request("POST", f"/api/servicerequests/{sr2_id}/diagnosis", diag2, token=saif_token)
    assert status == 403, f"Expected 403 Forbidden for Saif on SR2 Diagnosis, got {status}"
    print("✓ IDOR PASS: Saif denied modifying Faisal's SR2 diagnosis (403 Forbidden).")

    status, res = request("POST", "/api/quotations", {"serviceRequestId": sr2_id, "items": [{"itemDescription": "Unauthorized Item", "quantity": 1, "unitPriceAed": 100}]}, token=saif_token)
    assert status == 403, f"Expected 403 Forbidden for Saif on SR2 Quotation, got {status}"
    print("✓ IDOR PASS: Saif denied creating quotation on Faisal's SR2 (403 Forbidden).")

    # 21. Admin Workload Oversight
    print("\n--- TEST 21: Admin Workload Breakdown Verification ---")
    status, staff_list = request("GET", "/api/staff", token=admin_token)
    assert status == 200, f"Failed to fetch staff list: {staff_list}"
    
    faisal_staff = next((s for s in staff_list if s["id"] == 3), None)
    assert faisal_staff is not None, "Faisal staff record missing!"
    print(f"Faisal Workload Metrics:")
    print(f"  - Assigned Jobs: {faisal_staff.get('assignedJobsCount')}")
    print(f"  - Active Jobs: {faisal_staff.get('activeJobsCount')}")
    print(f"  - Completed Jobs: {faisal_staff.get('completedJobsCount')}")
    print(f"  - Status: {faisal_staff.get('availabilityStatus')}")
    print(f"  - Active Jobs List: {[j['referenceCode'] + ' (' + j['stageName'] + ')' for j in faisal_staff.get('activeJobs', [])]}")

    assert faisal_staff.get("assignedJobsCount") == 2, f"Expected 2 assigned jobs, got {faisal_staff.get('assignedJobsCount')}"
    assert faisal_staff.get("activeJobsCount") == 2, f"Expected 2 active jobs, got {faisal_staff.get('activeJobsCount')}"
    assert faisal_staff.get("completedJobsCount") == 1, f"Expected 1 completed job, got {faisal_staff.get('completedJobsCount')}"
    assert faisal_staff.get("availabilityStatus") == "Active", f"Expected Active status, got {faisal_staff.get('availabilityStatus')}"
    assert len(faisal_staff.get("activeJobs", [])) == 2, f"Expected 2 active jobs in summary list, got {len(faisal_staff.get('activeJobs', []))}"

    print("\n" + "=" * 80)
    print("🎉 ALL 21 MULTI-JOB WORKFLOW, IDOR & WORKLOAD INTEGRATION TESTS PASSED 100%!")
    print("=" * 80)

if __name__ == "__main__":
    main()
