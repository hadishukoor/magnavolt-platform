# MAGNAVOLT Platform — Backend REST API Reference & Specifications

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (UAE)  
**Base URL:** `http://localhost:5042` / `https://api.magnavolt.ae`  
**Authentication Standard:** Bearer JWT Token (`Authorization: Bearer <token>`)  
**Response Standard:** JSON with standard status codes and `Result<T>` structure  

---

## 📊 1. Executive Dashboard Analytics (`/api/dashboard/*`)

Administrative operational intelligence, aggregated revenue reconciliation, low-stock inventory alerts, and recent audit activity feed.

### `GET /api/dashboard/summary`
Returns live, aggregated KPIs and reconciled revenue totals in AED.

* **Authentication:** Admin only (`[Authorize(Roles = "Admin")]`)
* **Query Parameters:** `?from=2026-08-01T00:00:00Z&to=2026-08-31T23:59:59Z`
* **Success Response (200 OK):**
```json
{
  "totalServiceRequests": 27,
  "openServiceRequests": 14,
  "completedServiceRequests": 13,
  "totalQuotations": 12,
  "pendingQuotations": 4,
  "approvedQuotations": 8,
  "totalInvoices": 14,
  "paidInvoices": 4,
  "outstandingInvoices": 10,
  "totalInvoicedRevenueAed": 26496.40,
  "totalRevenuePaidAed": 6846.00,
  "totalOutstandingAed": 19650.40,
  "totalSpareParts": 35,
  "lowStockSpareParts": 3,
  "activeStaff": 6
}
```

---

## 📑 2. Commercial Quotations APIs (`/api/quotations/*`)

Complete lifecycle for commercial quotations, multi-item parts and lump-sum labor management, PDF generation, and direct invoicing.

### `GET /api/quotations`
Lists all commercial quotations with summary details and status.
* **Authentication:** Admin only (`[Authorize(Roles = "Admin")]`)

### `GET /api/quotations/{id}`
Returns full quotation details, snapshots, separate spare parts, and lump-sum labor items.
* **Authentication:** Authenticated (Admin or Assigned Technician)
* **Success Response (200 OK):**
```json
{
  "id": 4,
  "quotationNumber": "QT-2026-0004",
  "revisionNumber": 0,
  "serviceRequestId": 8,
  "customerName": "Al Mansoori Marine Engineering LLC",
  "companyName": "Al Mansoori Marine Engineering LLC",
  "subtotalAed": 2190.00,
  "discountAmountAed": 100.00,
  "taxableSubtotalAed": 2090.00,
  "isVatApplied": true,
  "vatRate": 5.00,
  "vatAmountAed": 104.50,
  "totalAmountAed": 2194.50,
  "status": 6,
  "validUntil": "2026-09-17T20:28:04Z",
  "paymentTerms": "Net 30 Days",
  "warrantyDuration": 90,
  "warrantyUnit": "Days",
  "warrantyDescription": "Full commercial warranty on replacement parts and overhaul workmanship",
  "scopeSummary": "Atlas Copco compressor head overhaul, Viton gasket installation, sensor calibration, and nitrogen pressure test.",
  "items": [
    {
      "id": 1,
      "itemDescription": "Atlas Copco GA-75 Cylinder Head Gasket Kit",
      "quantity": 2,
      "unitPriceAed": 320.00,
      "lineTotalAed": 640.00,
      "partId": 1,
      "itemType": "Part",
      "chargeAmountAed": null
    },
    {
      "id": 2,
      "itemDescription": "High-Temp Viton O-Ring Flange Gasket Set (Custom)",
      "quantity": 4,
      "unitPriceAed": 100.00,
      "lineTotalAed": 400.00,
      "partId": null,
      "itemType": "Part",
      "chargeAmountAed": null
    },
    {
      "id": 3,
      "itemDescription": "Heavy Compressor Cylinder Head Overhaul & Piston Seal Fitting",
      "quantity": null,
      "unitPriceAed": null,
      "lineTotalAed": 750.00,
      "partId": null,
      "itemType": "Labor",
      "chargeAmountAed": 750.00
    }
  ]
}
```

### `POST /api/quotations`
Creates a new quotation tied to a diagnosed Service Request.
* **Authentication:** Admin only
* **Request Body:**
```json
{
  "serviceRequestId": 8,
  "discountAmountAed": 100.00,
  "validityDays": 30,
  "isVatApplied": true,
  "vatRate": 5.00,
  "paymentTerms": "Net 30 Days",
  "warrantyDuration": 90,
  "warrantyUnit": "Days",
  "warrantyDescription": "Full commercial warranty on replacement parts and overhaul workmanship",
  "scopeSummary": "Compressor overhaul and calibration scope",
  "items": [
    {
      "partId": 1,
      "itemDescription": "Atlas Copco GA-75 Cylinder Head Gasket Kit",
      "quantity": 2,
      "unitPriceAed": 320.00,
      "itemType": "Part"
    },
    {
      "itemDescription": "Heavy Compressor Cylinder Head Overhaul",
      "itemType": "Labor",
      "chargeAmountAed": 750.00
    }
  ]
}
```

### `GET /api/quotations/{id}/pdf`
Generates print-ready QuestPDF vector document stream (`application/pdf`).
* **Authentication:** Authenticated (Admin or Assigned Technician)

---

## 🧾 3. Commercial Invoices & Payments APIs (`/api/invoices/*`)

Complete lifecycle for Tax Invoices, direct conversion from quotations, partial payment recordings, and balance reconciliation.

### `GET /api/invoices`
Lists all commercial invoices with balance tracking and payment status.
* **Authentication:** Admin only (`[Authorize(Roles = "Admin")]`)

### `GET /api/invoices/{id}`
Returns complete invoice details, item breakdown, and chronological payment audit history.
* **Authentication:** Authenticated (Admin or Assigned Technician)
* **Success Response (200 OK):**
```json
{
  "id": 4,
  "invoiceNumber": "INV-2026-0004",
  "quotationId": 4,
  "quotationNumber": "QT-2026-0004",
  "serviceRequestId": 8,
  "customerName": "Al Mansoori Marine Engineering LLC",
  "subtotalAed": 2190.00,
  "discountAmountAed": 100.00,
  "taxableSubtotalAed": 2090.00,
  "isVatApplied": true,
  "vatRate": 5.00,
  "vatAmountAed": 104.50,
  "totalAmountAed": 2194.50,
  "amountPaidAed": 2194.50,
  "balanceDueAed": 0.00,
  "status": 3,
  "items": [ ... ],
  "payments": [
    {
      "id": 1,
      "amount": 1000.00,
      "paymentMethod": "BankTransfer",
      "paymentReference": "FT-DXB-9874102",
      "notes": "Advance initial payment 1,000 AED",
      "paymentDate": "2026-08-18T20:28:04Z"
    },
    {
      "id": 2,
      "amount": 500.00,
      "paymentMethod": "Cheque",
      "paymentReference": "CHQ-009182",
      "notes": "Second milestone payment",
      "paymentDate": "2026-08-18T20:28:05Z"
    },
    {
      "id": 3,
      "amount": 694.50,
      "paymentMethod": "CreditCard",
      "paymentReference": "CC-AUTH-771829",
      "notes": "Final settlement",
      "paymentDate": "2026-08-18T20:28:06Z"
    }
  ]
}
```

### `POST /api/invoices`
Generates a Tax Invoice directly from an existing Quotation without requiring prior approval.
* **Authentication:** Admin only
* **Request Body:**
```json
{
  "quotationId": 4,
  "paymentTerms": "Net 30 Days"
}
```

### `POST /api/invoices/{id}/payments`
Records a partial or full payment against an issued invoice.
* **Authentication:** Authenticated (Admin or Assigned Technician)
* **Request Body:**
```json
{
  "amount": 1000.00,
  "paymentMethod": "BankTransfer",
  "paymentReference": "FT-DXB-9874102",
  "notes": "Advance initial payment 1,000 AED"
}
```

### `GET /api/invoices/{id}/pdf`
Generates print-ready QuestPDF commercial tax invoice document stream (`application/pdf`).
* **Authentication:** Authenticated (Admin or Assigned Technician)

---

## ⚡ 4. Quick Fix Emergency Invoicing API (`/api/quickfix`)

Direct-to-invoice bypass flow for immediate on-site field repairs.

### `POST /api/quickfix`
Creates a completed Service Request and direct Commercial Tax Invoice in a single atomic transaction.
* **Authentication:** Technician only (`[Authorize(Roles = "Technician")]`)
* **Request Body:**
```json
{
  "scopeOfWork": "Emergency hydraulic hose burst and pressure relief valve replacement",
  "customerFirstName": "Emirates Steel",
  "customerLastName": "Industries",
  "companyName": "Emirates Steel Industries",
  "customerPhone": "+971 52 987 6543",
  "customerEmail": "maintenance@emiratessteel.ae",
  "assignedStaffMemberId": 1,
  "laborCharge": 850.00,
  "discountAmount": 50.00,
  "isVatApplied": true,
  "vatRate": 5.00,
  "paymentTerms": "Immediate Payment",
  "parts": [
    {
      "itemDescription": "High-Pressure Hydraulic Hose Assembly (3/4\" 4SP 350 Bar)",
      "quantity": 2,
      "unitPrice": 420.00
    }
  ]
}
```
* **Success Response (200 OK):**
```json
{
  "serviceRequest": { "id": 14, "referenceCode": "SR-2026-0014" },
  "invoice": {
    "id": 5,
    "invoiceNumber": "INV-2026-0005",
    "totalAmountAed": 1722.00,
    "amountPaidAed": 0.00,
    "balanceDueAed": 1722.00,
    "status": 1
  }
}
```
