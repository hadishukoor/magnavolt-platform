# MAGNAVOLT — Pre-Deployment Client Demonstration Dataset Guide

## 1. Overview & Demonstration Purpose

This document provides the definitive guide for presenting the **MAGNAVOLT Technical Services Platform** during client demonstrations. 

The demonstration dataset has been intentionally structured and seeded to cover the end-to-end operational and commercial lifecycle of commercial and industrial machinery maintenance services across the United Arab Emirates.

All transactional data is mathematically reconciled, compliant with FTA VAT regulations (5%), localized to UAE time (`Asia/Dubai`, UTC+04:00), and maintains 100% database entity integrity.

---

## 2. Master Demonstration Scenario Matrix

| Scenario # | Service Ticket | Client & Location | Machinery | Operational State | Commercial Document | Payment State | Demonstration Objective |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **01** | `SR-2026-0001` | **Gulf Precision Fabrication LLC**<br>Dubai Industrial City (DIC) | Industrial Fiber Laser Chiller<br>*(IPG Chiller-5000)* | **NEW / UNASSIGNED** | None | — | Demonstrates inbound customer ticket triage and dispatcher assignment in Admin Portal. |
| **02** | `SR-2026-0002` | **Deira Golden Roast Coffee**<br>Deira, Al Khabisi | Commercial Drum Coffee Roaster<br>*(Probat Probatone-15)* | **ASSIGNED / WAITING** | None | — | Demonstrates technician scheduling, assignment feed, and upcoming site visit queue. |
| **03** | `SR-2026-0003` | **Downtown Crystal Fabric Care**<br>Downtown Dubai | Industrial Tumble Dryer 35kg<br>*(Alliance IPS-075)* | **IN PROGRESS** | None | — | Demonstrates active on-site technician diagnostic field work. |
| **04** | `SR-2026-0004` | **Jumeirah Elite Dry Cleaners**<br>Jumeirah 3 | Steam Finishing Boiler<br>*(Pony Silver-SV)* | **DIAGNOSIS COMPLETED** | None | — | Demonstrates transition from technician field diagnosis to commercial proposal preparation. |
| **05** | `SR-2026-0005` | **Al Barsha Artisanal Bakery**<br>Al Barsha 1 | Heavy Duty Spiral Mixer 120L<br>*(Polin Spiral-120)* | **QUOTED** | `QT-2026-0001`<br>(1,134.00 AED) | — | Demonstrates Quotation with spare parts + multiple lump-sum labor charges + 5% VAT. |
| **06** | `SR-2026-0006` | **Al Quoz Central Laundry**<br>Al Quoz Industrial 4 | Flatwork Cylinder Ironer 3.2m<br>*(Jensen Calender-3200)* | **INVOICED (UNPAID)** | `QT-2026-0002`<br>$\rightarrow$ `INV-2026-0001`<br>(1,107.75 AED) | **0.00 AED Paid**<br>(1,107.75 AED Balance) | Demonstrates Custom/External spare part workflow, quotation-to-invoice conversion, and unpaid AR. |
| **07** | `SR-2026-0007` | **Emirates Modern Catering**<br>Dubai Investment Park (DIP 1) | Commercial Tunnel Dishwasher<br>*(Hobart FTN-ECO)* | **INVOICED (PARTIALLY PAID)** | `QT-2026-0003`<br>$\rightarrow$ `INV-2026-0002`<br>(1,890.00 AED) | **945.00 AED Paid**<br>(945.00 AED Balance) | Demonstrates partial settlement (50% advance deposit via CBD Bank Transfer) and balance tracking. |
| **08** | `SR-2026-0008` | **Marina Breeze Laundromat**<br>Dubai Marina | Commercial Washer Extractor<br>*(Primus RX-280)* | **COMPLETED & SETTLED** | `QT-2026-0004`<br>$\rightarrow$ `INV-2026-0003`<br>(561.75 AED) | **561.75 AED Paid**<br>(0.00 AED Balance) | Demonstrates 100% full settlement via Credit Card terminal, closed service ticket, and zero balance. |
| **09** | `SR-2026-0009` | **Emirates Rapid Laundry LLC**<br>Al Quoz Industrial 3 | High-Temp Dryer Steam Valve | **QUICK FIX (PAID)** | `INV-2026-0004`<br>(315.00 AED)<br>*NO QUOTATION* | **315.00 AED Paid**<br>(0.00 AED Balance) | Demonstrates Rapid Quick Fix workflow bypassing quotation, direct invoice generation, and on-site cash payment. |

---

## 3. Financial Dashboard Reconciliation & Integrity

Every financial metric displayed on the Executive Dashboard derives strictly from underlying database records without estimation or arbitrary constants:

### Revenue & Collection Parity

$$\text{Total Invoiced (AED)} = \text{Collected Revenue (AED)} + \text{Outstanding Receivables (AED)}$$

$$3,874.50\text{ AED} = 1,821.75\text{ AED} + 2,052.75\text{ AED}$$

### Breakdown by Invoice

| Invoice Reference | Workflow Type | Subtotal (AED) | Discount (AED) | VAT 5% (AED) | Grand Total (AED) | Amount Paid (AED) | Balance Due (AED) | Financial Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `INV-2026-0001` | Quotation $\rightarrow$ Invoice | 1,055.00 | 0.00 | 52.75 | **1,107.75** | 0.00 | 1,107.75 | **Issued (Unpaid)** |
| `INV-2026-0002` | Quotation $\rightarrow$ Invoice | 1,840.00 | 40.00 | 90.00 | **1,890.00** | 945.00 | 945.00 | **Partially Paid** |
| `INV-2026-0003` | Quotation $\rightarrow$ Invoice | 535.00 | 0.00 | 26.75 | **561.75** | 561.75 | 0.00 | **Paid** |
| `INV-2026-0004` | Quick Fix $\rightarrow$ Direct Invoice | 300.00 | 0.00 | 15.00 | **315.00** | 315.00 | 0.00 | **Paid** |
| **TOTALS** | | **3,730.00** | **40.00** | **184.50** | **3,874.50** | **1,821.75** | **2,052.75** | |

> [!NOTE]
> Quotations (`QT-2026-0001`: 1,134.00 AED) represent pre-bill price proposals and are strictly excluded from financial revenue or receivable aggregates until converted into an issued Tax Invoice.

---

## 4. Commercial Rules Adherence

1. **Lump-Sum Labor Model**:
   - Labor items are specified as **Description + Lump-Sum Charge Amount (AED)**.
   - Zero hours, hourly rates, or artificial labor quantities are present in quotations or invoices.
2. **Spare Parts Classification**:
   - **Master Catalog Parts**: `SP-MC-001` (Washing Machine Motor Coupling, 185.00 AED), `SP-PB-002` (Industrial Pump Bearing, 240.00 AED), `SP-HE-003` (Heating Element 9kW, 350.00 AED).
   - **Custom / External Parts**: Demonstrated in `SR-2026-0006` / `QT-2026-0002` (`Pneumatic Cylinder Seal Kit 63mm (Festo)`, 160.00 AED × 2). Custom parts belong to the transaction and do not pollute the master catalog.
3. **Quotation $\rightarrow$ Invoice 100% Fidelity**:
   - Invoices generated from quotations preserve all line items, descriptions, unit prices, discounts, and VAT totals identically.
4. **Quick Fix Distinction**:
   - Rapid service tickets bypass the formal quotation step, generating a direct tax invoice and recording immediate on-site payment.

---

## 5. Demonstration Credentials

| Role | Username | Safe Demo Password | Email | Assigned Scope |
| :--- | :--- | :--- | :--- | :--- |
| **System Administrator** | `admin` | `admin123` | `admin@magnavolt.ae` | Full Executive Dashboard, Dispatcher, Quotation Engine, Invoicing, Staff & Settings |
| **Lead Field Technician** | `tech.ahmed` | `admin123` | `ahmed.rahman@magnavolt.ae` | Assigned Jobs Feed, Diagnostics, On-Site Labor, Quick Fix Rapid Service |

> [!TIP]
> The login form opens strictly empty. Simply type the username and password above during your live client meeting.
