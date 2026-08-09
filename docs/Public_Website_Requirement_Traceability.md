# Public Website Requirement Traceability Matrix

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (Dubai, UAE)  
**Document Purpose:** Complete requirement traceability matrix mapping public website features, ERP integrations, business constraints, and implementation status.

---

## 1. Feature & Requirement Matrix

| Requirement ID | Feature Area | Requirement Description | Implementation Status | Verification Details |
| :--- | :--- | :--- | :--- | :--- |
| **REQ-PUB-001** | Public Route `/` | Corporate home page with hero background, technical capabilities, audit showcase | **Implemented** | Figma-fidelity responsive design |
| **REQ-PUB-002** | Public Route `/about` | Company mission, leadership engineering profile, commercial background | **Implemented** | Verified zero false claims |
| **REQ-PUB-003** | Public Route `/services` | Technical services, commercial laundry repair, flatwork ironers | **Implemented** | Refurbished Machines section added |
| **REQ-PUB-004** | Public Route `/request-service` | Service request intake form linked to ERP backend (`POST /api/public/inquiry`) | **Implemented** | Generates `SR-2026-XXXX` reference |
| **REQ-PUB-005** | Public Route `/contact` | Corporate address, contact numbers, email, Dubai skyline banner | **Implemented** | Real location details |
| **REQ-PUB-006** | Public Route `/parts` | Public Spare Parts Catalog browser & direct order intake form | **Implemented** | Category pills, search bar, order modal |
| **REQ-ORDER-001** | Direct Website Ordering | Customer submits spare-parts order directly via website form to ERP | **Implemented** | `POST /api/public/parts-orders` |
| **REQ-ORDER-002** | No Online Payment | No credit card, Stripe, or payment gateway in checkout | **Implemented** | Payment handled via administrative recording in ERP |
| **REQ-ORDER-[#]** | Unique Order Reference | Unique reference code generated upon public order submission | **Implemented** | Format `PO-2026-XXXX` |
| **REQ-ORDER-[#]** | Commercial Price Snapshot | Unit price snapshotted at order creation to preserve historical integrity | **Implemented** | `SparePartsOrderItem.UnitPrice` fixed |
| **REQ-ADMIN-001** | ERP Spare Parts Orders | Dedicated ERP order management section (`/admin/parts-orders`) | **Implemented** | Controlled status & payment tracking |
| **REQ-ADMIN-[#]** | Admin WhatsApp Link | Optional pre-filled WhatsApp deep-link action for admin notifications | **Implemented** | `adminWhatsAppNotificationUrl` pre-filled |
| **REQ-[#]** | Refurbished Machines | Static marketing showcase section only with `COMING SOON` status | **Implemented** | CTA to `/contact`; 0 fake listings/prices |

---

## 2. Architecture Principles Enforced

1. **ERP as Single Source of Truth**: All public orders feed directly into the backend database.
2. **Zero Fake WhatsApp APIs**: WhatsApp is strictly an admin deep-link notification action.
3. **No Fabricated Data**: Only static coming soon notices for refurbished equipment.
