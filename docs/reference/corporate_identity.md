# MAGNAVOLT Technical Services L.L.C - S.P.C
## Official Corporate Identity & Statutory Registration Reference

**Document ID:** `MAGNAVOLT-REF-CORP-2026-V1.0`  
**Status:** `CURRENT / AUTHORITATIVE`  
**Authoritative Source:** `company-profile/index.html` (Corporate Profile)  
**Jurisdiction:** Abu Dhabi / Dubai, United Arab Emirates  

---

## 1. Verified Corporate Coordinates

The following table documents the verified corporate information for MAGNAVOLT Technical Services L.L.C - S.P.C as verified against the authoritative company profile:

| Field | Authoritative Value | Verification Source | Status |
| :--- | :--- | :--- | :--- |
| **Legal Company Name** | `MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C` | `company-profile/index.html` (Table 831) | **VERIFIED** |
| **Corporate Structure** | Sole Proprietorship Company (`L.L.C - S.P.C`) | `company-profile/index.html` (Table 835) | **VERIFIED** |
| **Commercial License** | `CN-6650361` | `company-profile/index.html` (Table 839, 111, 618) | **VERIFIED** |
| **Tax Registration (TRN)**| **NONE / NOT REGISTERED** | Official business status (Pending FTA issuance) | **VERIFIED ABSENT** |
| **Headquarters & Workshop** | `Musaffah 32, Abu Dhabi, United Arab Emirates` | `company-profile/index.html` (Table 843) | **VERIFIED** |
| **Dispatch Coverage** | Abu Dhabi, Dubai, and UAE-wide Dispatch | `company-profile/index.html` (Table 847) | **VERIFIED** |
| **Primary Telephone** | `+971 55 962 0032` (`0559620032`) | `company-profile/index.html` (Table 851) | **VERIFIED** |
| **WhatsApp Technical Desk**| `+971 55 962 0032` (`https://wa.me/971559620032`)| `company-profile/index.html` (Table 855) | **VERIFIED** |
| **Official Email** | `admin@magnavoltuae.com` | `company-profile/index.html` (Table 859) | **VERIFIED** |
| **Official Web Portal** | `https://magnavoltuae.com` (`magnavoltuae.com`) | `company-profile/index.html` (Table 863) | **VERIFIED** |
| **Operating Hours** | Mon – Sat: 8:00 AM – 6:00 PM (24/7 Emergency) | `company-profile/index.html` (Table 867) | **VERIFIED** |
| **Bank Name** | `RAK Bank` | Client configuration (`companies` table row 1) | **CLIENT VERIFICATION REQUIRED** |
| **Bank Account Name** | `Magnavolt Technical Services LLC - S.P.C` | Client configuration (`companies` table row 1) | **CLIENT VERIFICATION REQUIRED** |
| **Bank Account Number** | `0393735724001` | Client configuration (`companies` table row 1) | **CLIENT VERIFICATION REQUIRED** |
| **IBAN** | `AE100400000039375724001` | Client configuration (`companies` table row 1) | **CLIENT VERIFICATION REQUIRED** |
| **Bank Branch** | `Mussaffah, Abu Dhabi` | Client configuration (`companies` table row 1) | **CLIENT VERIFICATION REQUIRED** |

---

## 2. Tax Registration Number (TRN) Policy

> [!IMPORTANT]
> **MAGNAVOLT DOES NOT CURRENTLY POSSESS A TAX REGISTRATION NUMBER (TRN).**  
> The company has not yet been issued a TRN by the UAE Federal Tax Authority (FTA).

### Technical Rules & Implementation Guarantees:
1. **Zero Fake TRNs:** No placeholder, test, or synthetic TRN (such as `100492837100003`, `100293847500003`, or `100492817200003`) may appear in any customer-facing document, UI header/footer, seed data, or API response.
2. **Database Field Status:** The `companies.trn_number` column is retained as a nullable column (`VARCHAR(15) NULL`) in MySQL. This non-destructive schema design ensures future compatibility once the official TRN is received, without requiring migration rollback or schema alteration. The value for MAGNAVOLT (company ID 1) is strictly `NULL`.
3. **PDF Document Generation:** In `PdfSharedComponents.cs`, document headers dynamically inspect the company's TRN. When `string.IsNullOrWhiteSpace(trnNumber)` is true, the header renders strictly:
   ```
   Commercial License: CN-6650361
   ```
   No `TRN:` label or value is output.
4. **Web UI Rendering:** In `DocumentHeader.tsx` and `AdminFooter.tsx`, when `companyTrn` is absent/null, the UI displays only the official Commercial License and physical location.
5. **Future Activation:** Once the client provides the official FTA TRN certificate, the TRN will be populated via the Admin Company Settings interface (`/admin/settings`) or verified database update.

---

## 3. Preserved External Document Reference

- **File:** `company-profile/index.html`
- **Role:** Preserved exact reference document. Contains complete business profile, service breakdown, machine repair specifications, and legal registration details.
- **Rule:** This HTML document must **NEVER** be deleted, renamed, or modified during cleanup tasks.
