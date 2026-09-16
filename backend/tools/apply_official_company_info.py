import urllib.request
import json

API_BASE = "http://localhost:5042/api"

def api_request(endpoint, method="GET", data=None, token=None):
    url = f"{API_BASE}{endpoint}"
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    body = json.dumps(data).encode("utf-8") if data else None
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    with urllib.request.urlopen(req) as resp:
        return json.loads(resp.read().decode("utf-8")), resp.status

def main():
    print("Authenticating Admin...")
    login_res, _ = api_request("/auth/login", method="POST", data={"username": "admin", "password": "admin123"})
    token = login_res["token"]
    print("✓ Authenticated")

    print("\nUpdating Company Master Settings in Database...")
    payload = {
        "companyName": "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
        "tradeLicenseNumber": "CN-6650361",
        "trnNumber": "",
        "address": "Musaffah 32, Abu Dhabi, United Arab Emirates",
        "city": "Abu Dhabi",
        "contactPhone": "+971 55 962 0032",
        "contactEmail": "admin@magnavoltuae.com",
        "website": "magnavoltuae.com",
        "logoUrl": "assets/branding/logos/horizontal/magnavolt-logo-horizontal-dark.png",
        "bankName": "RAK Bank",
        "bankAccountName": "Magnavolt Technical Services LLC - S.P.C",
        "bankAccountNumber": "0393735724001",
        "iban": "AE100400000039375724001",
        "bankBranch": "Mussaffah, Abu Dhabi",
        "swiftCode": "",
        "defaultPaymentTerms": "Net 30 Days",
        "defaultWarrantyDuration": 90,
        "defaultWarrantyUnit": "Days",
        "defaultWarrantyDescription": "Commercial warranty on OEM spare parts & workmanship",
        "defaultCurrency": "AED",
        "defaultFooterText": "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Musaffah 32, Abu Dhabi, UAE  |  +971 55 962 0032  |  admin@magnavoltuae.com",
        "quotationFooterText": "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Musaffah 32, Abu Dhabi, UAE  |  +971 55 962 0032  |  admin@magnavoltuae.com",
        "invoiceFooterText": "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Musaffah 32, Abu Dhabi, UAE  |  +971 55 962 0032  |  admin@magnavoltuae.com",
        "ownerName": "",
        "ownerDesignation": "Managing Director / Owner",
        "managerName": "",
        "managerDesignation": "Operations Director / General Manager",
        "documentSignatory": "Owner"
    }

    settings, status = api_request("/company/settings", method="PUT", data=payload, token=token)
    print(f"✓ Company settings updated successfully: HTTP {status}")
    print(f"  - Legal Name: {settings['companyName']}")
    print(f"  - License: {settings['tradeLicenseNumber']}")
    print(f"  - TRN: '{settings.get('trnNumber', '')}'")
    print(f"  - Phone: {settings['contactPhone']}")
    print(f"  - Email: {settings['contactEmail']}")
    print(f"  - Website: {settings['website']}")
    print(f"  - Address: {settings['address']}")

    # Verify Public Info endpoint
    print("\nVerifying Public Website Company Info Endpoint...")
    pub_info, _ = api_request("/public/company")
    print(f"✓ Public Info:")
    print(f"  - Name: {pub_info['companyName']}")
    print(f"  - Address: {pub_info['address']}")
    print(f"  - Phone: {pub_info['contactPhone']}")
    print(f"  - Email: {pub_info['contactEmail']}")
    print(f"  - Website: {pub_info['website']}")

if __name__ == "__main__":
    main()
