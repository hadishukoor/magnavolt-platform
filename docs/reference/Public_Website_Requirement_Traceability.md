# Public Website Requirement Traceability Matrix

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (Dubai, UAE)  
**Document Purpose:** Complete requirement traceability matrix mapping public website features, dedicated routes, ERP integrations, business constraints, and implementation status.

---

## 1. Feature Requirement & Traceability Matrix

| Requirement | Location | Status | Implementation Details |
| :--- | :--- | :--- | :--- |
| **Public Service Request Intake** | `/request-service` | Implemented | Direct customer intake form (`POST /api/public/inquiry`) creating real ERP `ServiceRequest` (`SR-2026-XXXX`) with mapped `ServicePriority` (`Routine`, `High`, `Emergency`). |
| **Secure Optional Attachments** | `/request-service` | Implemented | Upload pipeline accepting max 3 files (10MB limit, JPG/PNG/PDF) with magic byte validation, GUID filename generation, storage outside webroot (`App_Data/Uploads`), and authorized admin retrieval. |
| **Public Spare Parts Catalog** | `/parts` | Implemented | Master catalog grid with category filters, search input, visual 4:3 part image container driven by ERP database `Part.ImageUrl` with fallback placeholder. |
| **Spare Parts Product Image Admin** | `/admin/parts` | Implemented | Admin catalog management screen with dedicated Product Image section (upload, URL input, live preview, clear image, and save to ERP `Part` entity). |
| **Spare Parts Ordering** | `/parts` (Order Modal) | Implemented | Direct customer order form (`POST /api/public/parts-orders`) creating real ERP order `SO-2026-XXXX` with historical price/item snapshot. |
| **Spare Parts Order Management** | `/admin/parts-orders` | Implemented | ERP admin list, detail view, price snapshot, status lifecycle, payment recording, and admin WhatsApp deep-link. |
| **Refurbished Machines Capability on Home** | `/` | Implemented | 4th Core Capability card (`REFURBISHED MACHINES — COMING SOON`) alongside Technical Services and Spare Parts, with image and CTA linking to `/refurbished-machines`. |
| **Refurbished Machines Teaser** | `/services` | Implemented | Concise promotional teaser card with CTA `VISIT REFURBISHED PROGRAM →` linking to `/refurbished-machines`. |
| **Dedicated Refurbished Machines Page** | `/refurbished-machines` | Implemented | Standalone first-class public route featuring corporate hero, real machinery imagery (`magnavolt-services-laundry.png`, `magnavolt-services-ironer.png`), program scope, and enquiry CTA. |
| **Coming Soon Status** | Dedicated page | Implemented | Prominently displays `REFURBISHED MACHINES — COMING SOON`. |
| **Enquiry CTA** | Dedicated page | Implemented | `ENQUIRE ABOUT FUTURE AVAILABILITY →` pointing directly to `/contact`. |
| **Machine Inventory DB** | Not required currently | Future scope | Zero fake machine listings, fake models, or fake inventory in database. |
| **Online Purchasing / Shopping Cart** | Not required | Future scope | Zero shopping cart, machine booking, or checkout system. |
| **Online Payment Gateway** | Not required | Future scope | Payments recorded administratively inside ERP only (`Pending` ➔ `PartiallyPaid` ➔ `Paid`). |

---

## 2. Architecture & Business Principles Enforced

1. **First-Class Public Route**: `/refurbished-machines` is a standalone corporate showcase page.
2. **Multi-Touchpoint Discovery**: Discoverable via Homepage capability card (`/`), Services page teaser (`/services`), and public footer links.
3. **Reused Authentic Machinery Assets**: Incorporates real project imagery (`magnavolt-services-laundry.png`, `magnavolt-services-ironer.png`).
4. **Factual Corporate Language**: Strictly factual copy. Zero unverified claims regarding engineering certification, warranty, or immediate availability.
5. **ERP Single Source of Truth**: All spare parts ordering feeds directly into ERP database entities.
