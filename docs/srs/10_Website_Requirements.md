# 10. Website Requirements

**Document Code:** SRS-DOC-10  
**Project Name:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C  
**Document Status:** 🟢 Approved & Frozen Baseline (Planning Phase Complete)  

---

## 1. Overview & Site Architecture

The public corporate website provides a modern, responsive web presence for Magnavolt Technical Services in the United Arab Emirates. It showcases commercial laundry and kitchen repair capabilities, a master spare parts catalogue with direct WhatsApp Web ordering, a Refurbished Machines "Coming Soon" showcase, simplified job status tracking, and online service request capture.

```
[ Global Header: Logo | Home | About | Services | Spare Parts | Refurbished | Track Status | Request Service ]
```

---

## 2. Public Page Specifications

### 2.1 `WEB-PG-001`: Home Page
* **Hero Banner**: Bold headline, value proposition, dual CTAs (*"Request Service"*, *"Browse Spare Parts"*).
* **Trust Strip**: Commercial machinery brand logos (Electrolux, Girbau, Primus, Lavamac, Lapauw, Chicago, Kannegiesser, Jensen).
* **3-Column Service Grid**: Commercial Laundry Repair, Spare Parts Supply, Equipment Maintenance Contracts.
* **Spare Parts Showcase**: Featured spare parts with direct pre-filled **"Order via WhatsApp"** buttons.
* **Sticky Mobile Action Bar**: Fixed bottom mobile bar (*"☎ Call"*, *"WhatsApp"*, *"Request Service"*).
* **Floating WhatsApp Widget**: Persistent floating WhatsApp button on bottom-right.

### 2.2 `WEB-PG-002`: About Us Page
* Company history, technical engineering expertise in UAE commercial laundries & hotels, quality commitment.

### 2.3 `WEB-PG-003`: Services Page
* Detailed repair workflows, preventive maintenance plans, emergency response SLAs, and Before/After machine restoration gallery.

### 2.4 `WEB-PG-004`: Spare Parts Catalogue Page (`FR-022`, `FR-023`)
* Master catalog grid with category filters, search input, stock tags (`In Stock`/`On Order`), and direct pre-filled WhatsApp Web order request message generator links.

### 2.5 `WEB-PG-005`: Refurbished Machines Page (Simplified "Coming Soon")
* **Static Showcase Section**: Informational "Coming Soon" showcase detailing upcoming certified refurbished commercial laundry units (barrier washers, ironers, dryers).
* **Action CTAs**: Includes short description, quality assurance notice, and a prominent *"Inquire via WhatsApp"* / *"Contact Sales"* button.
* **Phase 1 Implementation Note**: Public website content will be stored in a simple configuration source during Phase 1 rather than a CMS. The exact implementation location will be determined during development. No backend database entity or admin management workflow required in Phase 1.

### 2.6 `WEB-PG-006`: Contact Form & Service Request Page (`FR-011`)
* Online form capturing customer name, phone (`+971...`), email, company name, equipment brand/model, priority (`Low`, `Normal`, `High`, `Emergency`), preferred visit date, and problem description. Auto-generates Reference Code (`SR-YYYY-XXXX`).

### 2.7 `WEB-PG-007`: Simplified Public Status Tracking Page (`FR-024`)
* **Lookup Interface**: Simple lookup form accepting Reference Code (`SR-YYYY-XXXX`) and Phone Number.
* **Simplified Output**: Displays a single summary status card containing:
  * **Request Reference**: `SR-2026-0142`
  * **Current Status Tag**: Badge (`Pending Review`, `Inspection Required`, `Quoted`, `In Progress`, `On Hold`, `Completed`)
  * **Last Updated**: Timestamp (`2026-08-06 14:30 GST`)
  * **Direct WhatsApp Contact**: *"Contact Support via WhatsApp"* button pre-filled with Reference Code.

---

## 3. Responsive & UI Standards

* **Breakpoints**: Desktop (`≥1024px`), Tablet (`768px–1023px`), Mobile (`<768px`).
* **Mobile Action Bar**: Fixed bottom 3-button bar on mobile screens.
* **Branding Compliance**: Enforces `#1D293B` (Primary Navy), `#E09C47` (Accent Orange), `#FFFFFE` (White), `Manrope` (Headings), `Inter` (Body).
