import urllib.request
import urllib.error
import json
import sys

API_BASE = "http://localhost:5042/api"

def api_request(endpoint, method="GET", data=None, token=None):
    url = f"{API_BASE}{endpoint}"
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    
    body = json.dumps(data).encode("utf-8") if data else None
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    
    try:
        with urllib.request.urlopen(req) as resp:
            content_type = resp.headers.get("Content-Type", "")
            if "application/json" in content_type:
                return json.loads(resp.read().decode("utf-8")), resp.status
            return resp.read(), resp.status
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8")
        print(f"HTTP Error {e.code} on {method} {endpoint}: {err_body}")
        raise e

def main():
    print("==================================================================")
    print("SEEDING STANDALONE COMMERCIAL QUOTATION FOR: AL SARAB LAUNDRY")
    print("==================================================================")

    # 1. Login as Admin
    login_resp, _ = api_request("/auth/login", method="POST", data={"username": "admin", "password": "admin123"})
    token = login_resp["token"]
    print("✓ 1. Admin Authentication Successful")

    # 2. Check if AL SARAB LAUNDRY quotation already exists
    quotes, _ = api_request("/quotations?pageSize=100", token=token)
    for q in quotes:
        if "AL SARAB" in (q.get("customerName") or "").upper() and q.get("quotationNumber", "").startswith("CQ-"):
            print(f"✓ Found existing Commercial Quotation for AL SARAB LAUNDRY: {q['quotationNumber']} (ID: {q['id']})")
            print(f"URL: http://localhost:3000/admin/quotations/{q['id']}")
            return

    # 3. Create the Real Commercial Quotation
    quotation_payload = {
        "customerId": None,
        "customerName": "AL SARAB LAUNDRY",
        "companyName": "AL SARAB LAUNDRY",
        "customerPhone": "+971501234567",
        "projectName": "COMMERCIAL LAUNDRY EQUIPMENT SUPPLY",
        "validityDays": 30,
        "discountAmountAed": 0.0,
        "additionalChargesAed": 0.0,
        "isVatApplied": True,
        "vatRate": 5.0,
        "paymentTerms": "Net 30 Days",
        "deliveryTerms": None,
        "deliveryTimeline": None,
        "warrantyDuration": 0,
        "warrantyUnit": "Days",
        "warrantyDescription": None,
        "installationScope": None,
        "exclusions": None,
        "generalTerms": None,
        "notes": None,
        "items": [
            {
                "itemName": "Fibramatic Dry Clean Machine",
                "itemDescription": "As is condition",
                "quantity": 1,
                "unitPriceAed": 6000.0,
                "discountAmountAed": 0.0,
                "unit": "PCS",
                "itemType": "Equipment",
                "sortOrder": 0
            },
            {
                "itemName": "Ghidini Steam Press",
                "itemDescription": "As is condition",
                "quantity": 1,
                "unitPriceAed": 3000.0,
                "discountAmountAed": 0.0,
                "unit": "PCS",
                "itemType": "Equipment",
                "sortOrder": 1
            },
            {
                "itemName": "Ghidini Spotting Machine",
                "itemDescription": "As is condition",
                "quantity": 1,
                "unitPriceAed": 1000.0,
                "discountAmountAed": 0.0,
                "unit": "PCS",
                "itemType": "Equipment",
                "sortOrder": 2
            }
        ]
    }

    quote_resp, status = api_request("/quotations/commercial", method="POST", data=quotation_payload, token=token)
    quote_id = quote_resp["id"]
    quote_number = quote_resp["quotationNumber"]
    subtotal = quote_resp["subtotalAed"]
    total = quote_resp["totalAmountAed"]
    items = quote_resp.get("items", [])

    print(f"\n✓ 2. Commercial Quotation Created Successfully:")
    print(f"     - ID: {quote_id}")
    print(f"     - Quotation Number: {quote_number}")
    print(f"     - Customer / Company: {quote_resp['customerName']}")
    print(f"     - Proposal Title: {quote_resp['projectName']}")
    print(f"     - Items Count: {len(items)}")
    for idx, itm in enumerate(items, 1):
        print(f"       Item {idx:02d}: {itm['itemName']} | Qty: {itm['quantity']} | Unit Price: AED {itm['unitPriceAed']:,.2f} | Line Total: AED {itm['lineTotalAed']:,.2f} | Note: {itm['itemDescription']}")
    print(f"     - Subtotal: AED {subtotal:,.2f} (Expected AED 10,000.00)")
    print(f"     - VAT (5%): AED {quote_resp['vatAmountAed']:,.2f}")
    print(f"     - Grand Total: AED {total:,.2f}")

    # Assertions
    assert quote_number.startswith("CQ-"), f"Expected CQ- prefix, got {quote_number}"
    assert subtotal == 10000.0, f"Expected Subtotal 10000, got {subtotal}"
    assert total == 10500.0, f"Expected Total 10500, got {total}"
    assert len(items) == 3, f"Expected 3 items, got {len(items)}"
    assert quote_resp.get("serviceRequestId") is None, "Commercial quotation must NOT have a serviceRequestId"

    # 3. Verify PDF Generation
    pdf_bytes, pdf_status = api_request(f"/quotations/{quote_id}/pdf", token=token)
    print(f"✓ 3. Official QuestPDF Generated Successfully ({len(pdf_bytes):,} bytes)")

    print("\n==================================================================")
    print(f"SUCCESS: Standalone Commercial Quotation {quote_number} is LIVE!")
    print(f"URL: http://localhost:3000/admin/quotations/{quote_id}")
    print("==================================================================")

if __name__ == "__main__":
    main()
