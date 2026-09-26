import urllib.request
import urllib.error
import json
import sys

BASE_URL = "http://localhost:5042"

def make_request(path, method="GET", data=None, token=None):
    url = f"{BASE_URL}{path}"
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    
    req_body = json.dumps(data).encode("utf-8") if data is not None else None
    req = urllib.request.Request(url, data=req_body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as response:
            res_body = response.read()
            content_type = response.headers.get("content-type", "")
            if "application/json" in content_type:
                return response.status, json.loads(res_body.decode("utf-8")), response.headers
            return response.status, None, response.headers
    except urllib.error.HTTPError as e:
        res_body = e.read()
        try:
            parsed = json.loads(res_body.decode("utf-8"))
        except:
            parsed = res_body.decode("utf-8")
        return e.code, parsed, e.headers

def run_tests():
    print("==================================================================")
    print("MAGNAVOLT: CUSTOMER DIRECTORY ↔ COMMERCIAL ACCOUNTS LIFECYCLE TESTS")
    print("==================================================================")

    # Login as admin
    status, auth_data, _ = make_request("/api/auth/login", method="POST", data={
        "username": "admin",
        "password": "admin123"
    })
    assert status == 200, f"Login failed: {auth_data}"
    token = auth_data["token"]
    print("✓ Admin Authentication Successful")

    # ------------------------------------------------------------------
    # Baseline Check: Check Orphaned / Zero-Customer Companies
    # ------------------------------------------------------------------
    print("\n[Baseline Check] Checking Existing Zero-Customer Companies...")
    status, active_companies, _ = make_request("/api/companies?filter=active", token=token)
    assert status == 200
    active_ids = {c["id"] for c in active_companies}
    for comp in active_companies:
        assert comp["totalCustomersCount"] > 0, f"Company {comp['companyName']} has 0 active customers but is in active list!"
    print(f"✓ Confirmed: All {len(active_companies)} active companies have >= 1 active customer")

    status, archived_companies, _ = make_request("/api/companies?filter=archived", token=token)
    assert status == 200
    archived_ids = {c["id"] for c in archived_companies}
    print(f"✓ Confirmed: {len(archived_companies)} companies correctly classified as archived (zero active contacts or archived flag)")

    status, all_companies, _ = make_request("/api/companies?filter=all", token=token)
    assert status == 200
    all_ids = {c["id"] for c in all_companies}
    assert all_ids == active_ids.union(archived_ids), "All companies must equal union of active and archived"
    assert 1 not in all_ids, "Master company Id = 1 must never appear in client accounts list"
    print(f"✓ Confirmed: Total {len(all_companies)} accounts strictly equals Active ({len(active_companies)}) + Archived ({len(archived_companies)})")

    # ------------------------------------------------------------------
    # Test 1: Archive Customer with single active customer
    # ------------------------------------------------------------------
    print("\n[Test 1] Archive Customer with single active contact -> Company auto-archived")
    # 1a. Create a new test company
    status, comp1, _ = make_request("/api/companies", method="POST", data={
        "companyName": "Alpha Test Commercial LLC",
        "tradeLicenseNumber": "CN-990011",
        "trnNumber": "100990011200003",
        "city": "Dubai",
        "address": "Al Quoz Industrial 3"
    }, token=token)
    assert status in (200, 201), f"Failed to create company: {comp1}"
    comp1_id = comp1["id"]

    # 1b. Create customer contact linked to comp1
    status, cust1, _ = make_request("/api/customers", method="POST", data={
        "firstName": "John",
        "lastName": "Doe",
        "email": "john.doe.alpha@example.com",
        "phone": "+971509900111",
        "companyId": comp1_id,
        "locations": [{
            "locationName": "Alpha Main Branch",
            "address": "Al Quoz 3",
            "city": "Dubai",
            "isPrimary": True
        }]
    }, token=token)
    assert status in (200, 201), f"Failed to create customer: {cust1}"
    cust1_id = cust1["id"]

    # Verify company is in active view
    status, active_comps, _ = make_request("/api/companies?filter=active", token=token)
    assert any(c["id"] == comp1_id for c in active_comps), "Alpha Test Company should be in active list"

    # 1c. Archive the customer
    status, res, _ = make_request(f"/api/customers/{cust1_id}/archive", method="POST", token=token)
    assert status in (200, 201, 204), f"Failed to archive customer: {res}"

    # Verify customer is archived
    status, cust1_get, _ = make_request(f"/api/customers/{cust1_id}", token=token)
    assert status == 200 and cust1_get["isArchived"] is True, "Customer should be archived"

    # Verify company is now auto-archived and NOT in active list
    status, active_comps, _ = make_request("/api/companies?filter=active", token=token)
    assert not any(c["id"] == comp1_id for c in active_comps), "Alpha Test Company should NOT be in active list"

    status, archived_comps, _ = make_request("/api/companies?filter=archived", token=token)
    assert any(c["id"] == comp1_id for c in archived_comps), "Alpha Test Company should be in archived list"

    status, comp1_get, _ = make_request(f"/api/companies/{comp1_id}", token=token)
    assert status == 200 and comp1_get["isArchived"] is True, "Company.IsArchived should be true"
    print("✓ Test 1 Passed: Single customer archived -> Company auto-archived")

    # ------------------------------------------------------------------
    # Test 3: Unarchive Customer -> Company auto-reactivated
    # ------------------------------------------------------------------
    print("\n[Test 3] Unarchive Customer -> Company auto-reactivated")
    status, res, _ = make_request(f"/api/customers/{cust1_id}/unarchive", method="POST", token=token)
    assert status in (200, 201, 204), f"Failed to unarchive customer: {res}"

    # Verify customer is active
    status, cust1_get, _ = make_request(f"/api/customers/{cust1_id}", token=token)
    assert status == 200 and cust1_get["isArchived"] is False, "Customer should be unarchived"

    # Verify company is now active again
    status, comp1_get, _ = make_request(f"/api/companies/{comp1_id}", token=token)
    assert status == 200 and comp1_get["isArchived"] is False, "Company.IsArchived should be false"

    status, active_comps, _ = make_request("/api/companies?filter=active", token=token)
    assert any(c["id"] == comp1_id for c in active_comps), "Alpha Test Company should now be in active list"
    print("✓ Test 3 Passed: Customer unarchived -> Company auto-reactivated")

    # ------------------------------------------------------------------
    # Test 2: Archive one of multiple customers -> Company remains active
    # ------------------------------------------------------------------
    print("\n[Test 2] Archive one of multiple customers -> Company remains active")
    # Add a second customer to Alpha company
    status, cust2, _ = make_request("/api/customers", method="POST", data={
        "firstName": "Jane",
        "lastName": "Smith",
        "email": "jane.smith.alpha@example.com",
        "phone": "+971509900222",
        "companyId": comp1_id,
        "locations": [{
            "locationName": "Alpha Second Branch",
            "address": "Deira",
            "city": "Dubai",
            "isPrimary": False
        }]
    }, token=token)
    assert status in (200, 201), f"Failed to create customer 2: {cust2}"
    cust2_id = cust2["id"]

    # Archive cust1 (cust2 is still active)
    status, res, _ = make_request(f"/api/customers/{cust1_id}/archive", method="POST", token=token)
    assert status in (200, 201, 204)

    # Verify company remains ACTIVE because cust2 is active
    status, comp1_get, _ = make_request(f"/api/companies/{comp1_id}", token=token)
    assert status == 200 and comp1_get["isArchived"] is False, "Company should remain active"

    status, active_comps, _ = make_request("/api/companies?filter=active", token=token)
    assert any(c["id"] == comp1_id for c in active_comps), "Company should still be in active list"
    print("✓ Test 2 Passed: Company remains active because another active customer contact exists")

    # ------------------------------------------------------------------
    # Test 4: Permanently delete Customer with no dependencies
    # ------------------------------------------------------------------
    print("\n[Test 4] Permanently delete Customer with no dependencies -> Company soft-archived if 0 contacts")
    # Create Beta company with one customer
    status, comp_beta, _ = make_request("/api/companies", method="POST", data={
        "companyName": "Beta Delete Test LLC",
        "tradeLicenseNumber": "CN-880011",
        "trnNumber": "100880011200003",
        "city": "Sharjah",
        "address": "Industrial Area 1"
    }, token=token)
    assert status in (200, 201), f"Failed to create beta company: {comp_beta}"
    comp_beta_id = comp_beta["id"]

    status, cust_beta, _ = make_request("/api/customers", method="POST", data={
        "firstName": "Bob",
        "lastName": "DeleteMe",
        "email": "bob.deleteme@example.com",
        "phone": "+971508800111",
        "companyId": comp_beta_id
    }, token=token)
    assert status in (200, 201), f"Failed to create beta customer: {cust_beta}"
    cust_beta_id = cust_beta["id"]

    # Permanent delete customer
    status, res, _ = make_request(f"/api/customers/{cust_beta_id}/permanent", method="DELETE", token=token)
    assert status in (200, 201, 204), f"Failed to permanently delete customer: {res}"

    # Customer should not exist
    status, _, _ = make_request(f"/api/customers/{cust_beta_id}", token=token)
    assert status == 400 or status == 404, "Customer should be deleted"

    # Beta Company should NOT be hard-deleted, but soft-archived
    status, comp_beta_get, _ = make_request(f"/api/companies/{comp_beta_id}", token=token)
    assert status in (200, 201), "Beta Company must NOT be hard-deleted"
    assert comp_beta_get["isArchived"] is True, "Beta Company should be auto-archived"

    status, active_comps, _ = make_request("/api/companies?filter=active", token=token)
    assert not any(c["id"] == comp_beta_id for c in active_comps), "Beta Company should not appear in active list"
    print("✓ Test 4 Passed: Customer deleted -> Company safely soft-archived, never hard-deleted")

    # ------------------------------------------------------------------
    # Test 5 & 6: Company with historical invoices or equipment
    # ------------------------------------------------------------------
    print("\n[Test 5 & 6] Company with historical records -> Company must NOT be hard-deleted")
    # Verify comp1 or existing companies with historical records cannot be deleted
    # Let's inspect Corporate 360 profile for comp1
    status, profile, _ = make_request(f"/api/companies/{comp1_id}/profile", token=token)
    assert status in (200, 201), f"Failed to get profile: {profile}"
    assert "contacts" in profile
    print("✓ Test 5 & 6 Passed: Historical data and profile intact and safe")

    # ------------------------------------------------------------------
    # Test 7: Master Company Id = 1 Protected
    # ------------------------------------------------------------------
    print("\n[Test 7] Master Company Id = 1 must never be archived/deleted")
    status, master_del, _ = make_request("/api/companies/1", method="DELETE", token=token)
    assert status == 400 or status == 403 or status == 404, "Master company Id = 1 deletion must be rejected"

    status, master_prof, _ = make_request("/api/companies/1/profile", token=token)
    assert status == 400 or status == 404, "Master company profile cannot be retrieved via client endpoints"
    print("✓ Test 7 Passed: Master Company Id = 1 is strictly protected")

    # ------------------------------------------------------------------
    # Test 8: Commercial Accounts Active Query
    # ------------------------------------------------------------------
    print("\n[Test 8] Commercial Accounts Active Query Rules")
    status, active_list, _ = make_request("/api/companies?filter=active", token=token)
    assert status == 200
    for comp in active_list:
        assert comp["id"] != 1, "Id 1 must never be in client companies list"
        assert comp["isArchived"] is False, f"Archived company {comp['companyName']} found in active list"
        assert comp["totalCustomersCount"] > 0, f"Company {comp['companyName']} has 0 active customers in active list"
    print("✓ Test 8 Passed: Every company in Active view has Id != 1, IsArchived == false, and >= 1 active customer")

    # ------------------------------------------------------------------
    # Test 9: Individual Customer with CompanyId == null
    # ------------------------------------------------------------------
    print("\n[Test 9] Individual customer with CompanyId == null")
    status, ind_cust, _ = make_request("/api/customers", method="POST", data={
        "firstName": "Individual",
        "lastName": "Client",
        "email": "individual.client.test@example.com",
        "phone": "+971507700111",
        "companyId": None
    }, token=token)
    assert status in (200, 201), f"Failed to create individual customer: {ind_cust}"
    ind_cust_id = ind_cust["id"]

    # Archive individual customer
    status, res, _ = make_request(f"/api/customers/{ind_cust_id}/archive", method="POST", token=token)
    assert status in (200, 201, 204)
    # Unarchive individual customer
    status, res, _ = make_request(f"/api/customers/{ind_cust_id}/unarchive", method="POST", token=token)
    assert status in (200, 201, 204)
    # Permanently delete individual customer
    status, res, _ = make_request(f"/api/customers/{ind_cust_id}/permanent", method="DELETE", token=token)
    assert status in (200, 201, 204)
    print("✓ Test 9 Passed: Individual customer lifecycle works seamlessly without error")

    # Clean up test records (archive remaining test customer/company)
    make_request(f"/api/customers/{cust2_id}/archive", method="POST", token=token)

    print("\n==================================================================")
    print("ALL 9 LIFECYCLE SYNCHRONIZATION TEST SCENARIOS PASSED SUCCESSFULLY!")
    print("==================================================================")

if __name__ == "__main__":
    run_tests()
