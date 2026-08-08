# MAGNAVOLT Technical Services Platform — UI Wireframes Specification

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (UAE)  
**Phase:** 🎨 **Phase 3A.5 — UI Wireframes Specification**  
**Design Policy:** Clean, B2B technical service layouts in ASCII / Markdown format.  

---

## 🖼️ 1. Administrative Login Wireframe (`/login`)

```
+-----------------------------------------------------------------------+
|                                                                       |
|                     [ MAGNAVOLT LOGO & BRANDING ]                     |
|                TECHNICAL SERVICES L.L.C - S.P.C (UAE)                 |
|                                                                       |
|       +-------------------------------------------------------+       |
|       |                     Sign In                           |       |
|       |                                                       |       |
|       | Username / Email                                      |       |
|       | [ admin@magnavolt.ae                                ] |       |
|       |                                                       |       |
|       | Password                                              |       |
|       | [ ••••••••••••                                   👁 ] |       |
|       |                                                       |       |
|       | [  Sign In to Admin Portal                         ]  |       |
|       |                                                       |       |
|       | 🔒 Protected System — Authorized Staff Only          |       |
|       +-------------------------------------------------------+       |
|                                                                       |
+-----------------------------------------------------------------------+
```

---

## 📊 2. Admin Executive Dashboard Wireframe (`/admin/dashboard`)

```
+--------------------------------------------------------------------------------------------------------+
| MAGNAVOLT | Admin Dashboard                       [ Search ticket/part... ]   (🔔)  [ admin@magnavolt.ae ] |
+---------------+----------------------------------------------------------------------------------------+
| 📊 Dashboard  | Home / Admin / Executive Dashboard                                                     |
| 🛠 Requests   |                                                                                        |
| 📄 Quotations | +------------------+  +------------------+  +------------------+  +------------------+ |
| 🧾 Invoices   | | Total Requests   |  | Open Tickets     |  | Total Revenue    |  | Outstanding AED  | |
| 🔩 Spare Parts| | 3                |  | 2                |  | 756.00 AED       |  | 0.00 AED         | |
| 👷 Staff      | +------------------+  +------------------+  +------------------+  +------------------+ |
| 🏢 Companies  |                                                                                        |
| 👥 Customers  | +-----------------------------------------------+ +------------------------------------+ |
| ⚙️ Equipment  | | ⚠️ Low Stock Inventory Alerts                 | | 🕒 Recent Activity Feed            | |
| 📜 Audit Logs | | Part Number  | Part Name            | Stock   | | • Public inquiry SR-2026-0003     | |
|               | | PRT-GRB-005  | Girbau 12kW Element  | 0 (Out) | | • Email Quotation QT-2026-0001    | |
| ⚙️ Settings   | | PRT-JEN-012  | Jensen Drum Seal Ring| 0 (Out) | | • Invoice INV-2026-0001 Created   | |
| 🚪 Logout     | +-----------------------------------------------+ +------------------------------------+ |
+---------------+----------------------------------------------------------------------------------------+
```

---

## 🛠️ 3. Service Requests List & Dispatch Wireframe (`/admin/servicerequests`)

```
+--------------------------------------------------------------------------------------------------------+
| MAGNAVOLT | Service Request Tickets                                           (🔔)  [ admin@magnavolt.ae ] |
+---------------+----------------------------------------------------------------------------------------+
| 📊 Dashboard  | Home / Admin / Service Requests                                    [ + New Request ]  |
| 🛠 Requests*  |                                                                                        |
| 📄 Quotations | [ Search Ref/Customer... ]  Status: [ All Statuses ▼ ]   Priority: [ All ▼ ]             |
| 🧾 Invoices   +----------------------------------------------------------------------------------------+
| 🔩 Spare Parts| Ref Code    | Customer          | Equipment           | Priority  | Status     | Actions  |
| 👷 Staff      +-------------+-------------------+---------------------+-----------+------------+----------+
| 🏢 Companies  | SR-2026-0003| Ahmed Mansoor     | Industrial Dryer    | [Normal ] | [Pending ] | [Assign] |
| 👥 Customers  | SR-2026-0002| Rashid Al-Maktoum | Electrolux WX-628   | [Emerg  ] | [Quoted  ] | [View  ] |
| ⚙️ Equipment  | SR-2026-0001| Rashid Al-Maktoum | Electrolux WX-628   | [High   ] | [Completed]| [View  ] |
| 📜 Audit Logs +----------------------------------------------------------------------------------------+
+---------------+ Showing 1 to 3 of 3 entries                                      < Prev  [1]  Next >   |
+---------------+----------------------------------------------------------------------------------------+
```

---

## 📄 4. Commercial Quotation Engine Wireframe (`/admin/quotations/:id`)

```
+--------------------------------------------------------------------------------------------------------+
| MAGNAVOLT | Commercial Quotation Engine — QT-2026-0002                        (🔔)  [ admin@magnavolt.ae ] |
+---------------+----------------------------------------------------------------------------------------+
| 📊 Dashboard  | Home / Admin / Quotations / QT-2026-0002                 [ 📄 PDF ] [ 💬 WA ] [ 📧 Mail]|
| 🛠 Requests   |                                                                                        |
| 📄 Quotations*| +------------------------------------------+ +---------------------------------------+ |
| 🧾 Invoices   | | Customer: Grand Hyatt Dubai Laundry      | | Quotation Details                     | |
| 🔩 Spare Parts| | Contact: Rashid Al-Maktoum               | | Status: [ Approved ]                | |
| 👷 Staff      | | Service Ref: SR-2026-0002                | | Created: 2026-08-07                 | |
| 🏢 Companies  +------------------------------------------+ +---------------------------------------+ |
| 👥 Customers  | Itemized Line Items                                                                    |
| ⚙️ Equipment  +----------------------------------------------------------------------------------------+
| 📜 Audit Logs | Item Description                     | Qty | Unit Price (AED) | Line Total (AED)       |
|               | Girbau HS-6028 Water Inlet Valve     |  2  |     180.00       |     360.00             |
|               | On-Site Service & Installation Labor |  1  |     400.00       |     400.00             |
|               +----------------------------------------------------------------------------------------+
|               | Subtotal:                                                             760.00 AED       |
|               | Discount:                                                             -40.00 AED       |
|               | Grand Total:                                                          720.00 AED       |
|               +----------------------------------------------------------------------------------------+
|               | [ 🔒 Generate Immutable Invoice ]   [ 🔄 Create Revision R1 ]                          |
+---------------+----------------------------------------------------------------------------------------+
```

---

## 🌐 5. Public Corporate Website Wireframe (`/`)

```
+--------------------------------------------------------------------------------------------------------+
| MAGNAVOLT  TECHNICAL SERVICES          [ Home ] [ Parts Catalog ] [ Track Ticket ] [ Contact ]  (☎️ 04 888 9900)
+--------------------------------------------------------------------------------------------------------+
|                                                                                                        |
|      COMMERCIAL & INDUSTRIAL LAUNDRY MACHINERY TECHNICAL SERVICES IN UAE                               |
|      Expert Repair, Preventive Maintenance & Spare Parts for Electrolux, Girbau, Primus & Jensen       |
|                                                                                                        |
|      [ 🛠 Book Service Inspection ]                       [ 🔩 Browse Spare Parts ]                     |
|                                                                                                        |
+--------------------------------------------------------------------------------------------------------+
|  FEATURED SERVICES                                                                                     |
|  +---------------------------+  +---------------------------+  +---------------------------+           |
|  | 🔧 Emergency Maintenance  |  | 🔩 OEM Spare Parts        |  | 📋 Preventive Service SLAs|           |
|  | 24/7 Rapid Technician     |  | Certified UAE Stock       |  | Scheduled Maintenance     |           |
|  +---------------------------+  +---------------------------+  +---------------------------+           |
|                                                                                                        |
|  TRN: 100293847500003 | License: CN-1092834 | Dubai & Abu Dhabi, UAE                                   |
+--------------------------------------------------------------------------------------------------------+
```

---

## 🔍 6. Public Ticket Tracker Wireframe (`/track`)

```
+--------------------------------------------------------------------------------------------------------+
| MAGNAVOLT  TECHNICAL SERVICES          [ Home ] [ Parts Catalog ] [ Track Ticket* ] [ Contact ] (☎️ 04 888 9900)
+--------------------------------------------------------------------------------------------------------+
|                                                                                                        |
|                                     Track Your Service Ticket                                          |
|                Enter your reference code (e.g. SR-2026-0002) to view real-time progress                |
|                                                                                                        |
|                [ SR-2026-0002                                        ] [ 🔍 Track Status ]             |
|                                                                                                        |
|       +----------------------------------------------------------------------------------+             |
|       | Ticket Reference: SR-2026-0002                                                   |             |
|       | Equipment: Electrolux Professional WX-628                                        |             |
|       | Status: [ Quoted ]                                                               |             |
|       |                                                                                  |             |
|       | Progress Pipeline:                                                               |             |
|       | (✓) Received  ───> (✓) Inspected ───> (●) Quoted ───> ( ) In Progress ───> ( ) Complete|             |
|       |                                                                                  |             |
|       | Note: On-site inspection is complete. A commercial quotation has been issued.    |             |
|       +----------------------------------------------------------------------------------+             |
|                                                                                                        |
+--------------------------------------------------------------------------------------------------------+
```
