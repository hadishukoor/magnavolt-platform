#!/usr/bin/env python3
"""
MAGNAVOLT — PREPARE CLEAN 6-JOB TECHNICIAN WORKFLOW TEST DATA
Cleans existing transactional data, creates 6 realistic service requests,
and sets initial assignments:
- SR-2026-0001 -> Faisal Khan (Staff ID 3)
- SR-2026-0002 -> Ahmed Rahman (Staff ID 1)
- SR-2026-0003 -> Mohammed Saif (Staff ID 2)
- SR-2026-0004 -> Unassigned (PendingReview)
- SR-2026-0005 -> Unassigned (PendingReview)
- SR-2026-0006 -> Unassigned (PendingReview)

No work is started, providing a pristine baseline dataset for manual browser testing.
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
    print("🔧 MAGNAVOLT — PREPARING CLEAN 6-JOB TEST DATASET")
    print("=" * 80)

    # 1. Clean current transactional database state
    print("\n--- STEP 1: Executing Safe Transactional Cleanup ---")
    clean_proc = subprocess.run([sys.executable, "backend/tools/clean_transactional_data.py"], capture_output=True, text=True)
    if clean_proc.returncode != 0:
        print("❌ Transactional cleanup failed:", clean_proc.stderr, file=sys.stderr)
        sys.exit(1)
    print(clean_proc.stdout.strip())
    print("✓ Transactional data successfully cleaned.")

    # 2. Login as Admin
    print("\n--- STEP 2: Authenticating as Admin ---")
    status, auth_res = request("POST", "/api/auth/login", {"username": "admin", "password": "admin123"})
    if status != 200:
        print("❌ Admin login failed:", auth_res, file=sys.stderr)
        sys.exit(1)
    admin_token = auth_res["token"]
    print("✓ Admin authenticated successfully.")

    # 3. Create 6 realistic service requests
    print("\n--- STEP 3: Creating 6 Realistic Service Requests (Phone/WhatsApp Intake) ---")

    requests_data = [
        {
            "businessName": "Marina Breeze Express Laundromat",
            "contactPerson": "Kareem Zaid (Operations Manager)",
            "phone": "+971552345678",
            "whatsappNumber": "+971552345678",
            "locationArea": "Dubai Marina",
            "serviceAddress": "Tower B, Retail Shop 4, Marina Promenade",
            "landmarkNotes": "Next to Spinneys Supermarket on Marina Walk",
            "equipmentType": "Commercial Washer Extractor 28kg",
            "equipmentModel": "Primus RX-280",
            "problemDescription": "VFD inverter trips on high-speed spin cycle with error code 'E-12 Overvoltage'. Water drainage is sluggish.",
            "priority": 3, # Emergency
            "preferredVisitDate": "2026-08-18T09:00:00Z",
            "additionalNotes": "Key commercial washer offline. 40kg linen backlog pending processing.",
            "assignToStaffId": 3, # Faisal Khan
            "assignToStaffName": "Faisal Khan"
        },
        {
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
            "additionalNotes": "Client requests early morning visit before dough preparation starts at 11:00 AM.",
            "assignToStaffId": 1, # Ahmed Rahman
            "assignToStaffName": "Ahmed Rahman"
        },
        {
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
            "preferredVisitDate": "2026-08-18T13:00:00Z",
            "additionalNotes": "Electrical heating elements recently descaled; bring 5-bar safety valve replacement kit.",
            "assignToStaffId": 2, # Mohammed Saif
            "assignToStaffName": "Mohammed Saif"
        },
        {
            "businessName": "Deira Golden Roast Coffee Roastery",
            "contactPerson": "Mansoor Al-Nuaimi (Master Roaster)",
            "phone": "+971524567890",
            "whatsappNumber": "+971524567890",
            "locationArea": "Deira, Al Khabisi",
            "serviceAddress": "Industrial Unit 14, 8th Street",
            "landmarkNotes": "Near Dnata Cargo Village exit",
            "equipmentType": "Commercial Drum Coffee Roaster 15kg",
            "equipmentModel": "Probat Probatone-15",
            "problemDescription": "Airflow exhaust fan motor vibrating excessively. Chaff collector vacuum pressure fluctuating erratically.",
            "priority": 1, # Normal
            "preferredVisitDate": "2026-08-18T14:30:00Z",
            "additionalNotes": "Intentionally Unassigned — Reserved for manual dispatcher assignment testing in Admin UI.",
            "assignToStaffId": None,
            "assignToStaffName": "Unassigned"
        },
        {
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
            "preferredVisitDate": "2026-08-18T16:00:00Z",
            "additionalNotes": "Intentionally Unassigned — Reserved for manual dispatcher assignment testing in Admin UI.",
            "assignToStaffId": None,
            "assignToStaffName": "Unassigned"
        },
        {
            "businessName": "Al Quoz Central Commercial Laundry",
            "contactPerson": "Rajesh Pillai (Plant Engineer)",
            "phone": "+971506789012",
            "whatsappNumber": "+971506789012",
            "locationArea": "Al Quoz Industrial 4",
            "serviceAddress": "Complex 9, Road 22A, Warehouse 5",
            "landmarkNotes": "Behind Grand City Mall, Near Emirates Glass",
            "equipmentType": "Flatwork Cylinder Ironer 3.2m",
            "equipmentModel": "Jensen Calender-3200",
            "problemDescription": "Pneumatic chest pressure actuator leaking compressed air on right cylinder. Feeding belts misaligning during high speed.",
            "priority": 1, # Normal
            "preferredVisitDate": "2026-08-19T09:30:00Z",
            "additionalNotes": "Intentionally Unassigned — Reserved for manual dispatcher assignment testing in Admin UI.",
            "assignToStaffId": None,
            "assignToStaffName": "Unassigned"
        }
    ]

    created_jobs = []

    for idx, item in enumerate(requests_data, 1):
        payload = {
            "businessName": item["businessName"],
            "contactPerson": item["contactPerson"],
            "phone": item["phone"],
            "whatsappNumber": item["whatsappNumber"],
            "locationArea": item["locationArea"],
            "serviceAddress": item["serviceAddress"],
            "landmarkNotes": item["landmarkNotes"],
            "equipmentType": item["equipmentType"],
            "equipmentModel": item["equipmentModel"],
            "problemDescription": item["problemDescription"],
            "priority": item["priority"],
            "preferredVisitDate": item["preferredVisitDate"],
            "additionalNotes": item["additionalNotes"]
        }

        status, sr = request("POST", "/api/servicerequests", payload, token=admin_token)
        if status != 201:
            print(f"❌ Failed to create SR {idx}:", sr, file=sys.stderr)
            sys.exit(1)

        sr_id = sr["id"]
        sr_ref = sr["referenceCode"]

        # Initial assignment if designated
        if item["assignToStaffId"] is not None:
            assign_status, assign_res = request(
                "POST",
                f"/api/servicerequests/{sr_id}/assign",
                {"staffMemberId": item["assignToStaffId"]},
                token=admin_token
            )
            if assign_status != 200:
                print(f"❌ Failed to assign SR {sr_ref} to staff {item['assignToStaffId']}:", assign_res, file=sys.stderr)
                sys.exit(1)
            status_text = assign_res["status"]
            print(f"  ✓ [{sr_ref}] {item['businessName']} → Assigned to {item['assignToStaffName']} (Status: {status_text})")
        else:
            status_text = sr["status"]
            print(f"  ✓ [{sr_ref}] {item['businessName']} → UNASSIGNED (Status: {status_text})")

        created_jobs.append({
            "id": sr_id,
            "referenceCode": sr_ref,
            "businessName": item["businessName"],
            "contactPerson": item["contactPerson"],
            "equipment": f"{item['equipmentType']} ({item['equipmentModel']})",
            "assignedTo": item["assignToStaffName"],
            "status": status_text
        })

    # 4. Fetch Workload Breakdown from /api/staff
    print("\n--- STEP 4: Inspecting Staff Workload Metrics ---")
    status, staff_list = request("GET", "/api/staff", token=admin_token)
    if status != 200:
        print("❌ Failed to fetch staff list:", staff_list, file=sys.stderr)
        sys.exit(1)

    print("\nCurrent Staff Workload Summary:")
    for s in staff_list:
        print(f"  • {s['staffName']} ({s['availabilityStatus']}): Assigned = {s.get('assignedJobsCount', 0)}, Active = {s.get('activeJobsCount', 0)}, Waiting = {s.get('waitingJobsCount', 0)}, Completed = {s.get('completedJobsCount', 0)}")
        if s.get("activeJobs"):
            for aj in s["activeJobs"]:
                print(f"      └ {aj['referenceCode']}: {aj['customerOrBusinessName']} [{aj['stageName']}]")

    print("\n" + "=" * 80)
    print("✅ TEST DATASET SETUP COMPLETE — ALL 6 JOBS READY FOR MANUAL BROWSER TESTING")
    print("=" * 80)

if __name__ == "__main__":
    main()
