# Public Website Requirement Traceability Matrix

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (Dubai, UAE)  
**Document Purpose:** Complete requirement traceability matrix mapping public website features, ERP integrations, business constraints, and implementation status.

---

## 1. Feature Requirement & Traceability Matrix

| Requirement | Status | Location / Implementation Details |
| :--- | :--- | :--- |
| **Public Spare Parts Catalog** | Implemented | `/parts` — Master catalog grid with category filters, search input, visual 4:3 part image container (`generic-technical-part.svg` placeholder). |
| **Spare Parts Ordering** | Implemented | `/parts` (Order Modal) — Direct customer order form (`POST /api/public/parts-orders`) creating real ERP order `PO-2026-XXXX`. |
| **Spare Parts Order Management** | Implemented | `/admin/parts-orders` — ERP admin list, detail view, price snapshot, status lifecycle, payment recording, and admin WhatsApp deep-link. |
| **Refurbished Machines Showcase** | Implemented | `/services#refurbished-machines` — Dedicated corporate showcase card with gold badge, factual copy, and dedicated large machinery container (`refurbished-machines-showcase.svg`). |
| **Coming Soon Status** | Implemented | Refurbished Machines section — Prominently displays `REFURBISHED MACHINES — COMING SOON`. |
| **Future Availability Enquiry** | Implemented | `/contact` — `ENQUIRE ABOUT FUTURE AVAILABILITY →` CTA button pointing to `/contact`. |
| **Machine Inventory DB** | Not implemented | Future scope — Zero fake machine listings, fake models, or fake inventory in database. |
| **Machine Purchasing** | Not implemented | Future scope — Zero shopping cart, machine booking, or checkout system. |
| **Online Payment Gateway** | Not implemented | Future scope — Payments recorded administratively inside ERP only (`Pending` ➔ `PartiallyPaid` ➔ `Paid`). |

---

## 2. Architecture Principles Enforced

1. **Independent Business Showcase**: Refurbished Machines is a dedicated feature on `/services#refurbished-machines`, completely separate from Spare Parts Catalog image placeholders.
2. **ERP as Single Source of Truth**: All public spare-parts orders feed directly into the backend database.
3. **Zero Fake WhatsApp APIs**: WhatsApp is strictly an admin deep-link notification action.
4. **No Fabricated Data**: Only factual coming soon notices for refurbished equipment.
