# MAGNAVOLT Technical Services Platform — Frontend Implementation Roadmap

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (UAE)  
**Backend API Baseline:** Frozen at `v1.0-backend-complete` (`http://localhost:5042`)  
**Frontend Foundation:** Completed at `v1.1-frontend-foundation`  
**Phase:** 🗺️ **Phase 3B Complete — Design System & Core UI Foundation**  

---

## 📋 1. Master Page Inventory & Backend API Integration Matrix

### A. Administrative Portal Pages (`/admin/*`)

| Page Route | Page Purpose | Primary User Actions | Backend APIs Consumed | Key UI Components | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `/login` | Staff Authentication | Submit login credentials, toggle password visibility | `POST /api/auth/login` | Card, Input, Button, Toast | 🟢 Baseline |
| `/admin/dashboard` | Commercial Executive Overview | View KPIs, low stock alerts, recent activity feed | `GET /api/dashboard/summary`<br/>`GET /api/dashboard/low-stock`<br/>`GET /api/dashboard/recent-activity` | StatCard, DataTable, ActivityTimeline, StatusBadge, SkeletonCard | 🟢 Baseline |
| `/admin/servicerequests` | Service Request Management | Create ticket, filter status, assign staff, update status | `GET /api/servicerequests`<br/>`POST /api/servicerequests`<br/>`PATCH /api/servicerequests/{id}/status`<br/>`PATCH /api/servicerequests/{id}/assign-staff` | DataTable, FilterPanel, SearchBar, StatusBadge, Modal, Select | 🟢 Baseline |
| `/admin/servicerequests/:id` | Service Request Detail | View complete ticket ledger, assigned staff, equipment info | `GET /api/servicerequests/{id}` | Card, StatusBadge, StaffAssignSelect, CreateQuotationButton | 🟢 Baseline |
| `/admin/quotations` | Commercial Quotation Engine | Create quotation, view revisions, download PDF, share via Email/WhatsApp | `GET /api/quotations`<br/>`POST /api/quotations`<br/>`PATCH /api/quotations/{id}/status`<br/>`POST /api/quotations/{id}/revise`<br/>`GET /api/quotations/{id}/pdf`<br/>`POST /api/quotations/{id}/send-email`<br/>`GET /api/quotations/{id}/whatsapp-url` | DataTable, PDFPreviewButton, EmailButton, WhatsAppButton, ReviseModal | 🟢 Baseline |
| `/admin/quotations/:id` | Quotation Detail View | Preview items, grand totals, status updates, invoice generation | `GET /api/quotations/{id}`<br/>`POST /api/invoices` | Card, LineItemsTable, PDFPreviewButton, GenerateInvoiceButton | 🟢 Baseline |
| `/admin/invoices` | Billing & Snapshot Invoices | View invoices, payment status, PDF download, Email/WhatsApp sharing | `GET /api/invoices`<br/>`POST /api/invoices`<br/>`PATCH /api/invoices/{id}/status`<br/>`GET /api/invoices/{id}/pdf`<br/>`POST /api/invoices/{id}/send-email`<br/>`GET /api/invoices/{id}/whatsapp-url` | DataTable, PDFPreviewButton, EmailButton, WhatsAppButton, StatusBadge | 🟢 Baseline |
| `/admin/invoices/:id` | Invoice Detail Snapshot | View 100% immutable invoice snapshot, payment terms, status update | `GET /api/invoices/{id}` | Card, LineItemsTable, StatusUpdateModal, PDFPreviewButton | 🟢 Baseline |
| `/admin/parts` | Spare Parts Inventory | View catalog, adjust stock, soft delete part, add new part | `GET /api/parts`<br/>`POST /api/parts`<br/>`PUT /api/parts/{id}`<br/>`PATCH /api/parts/{id}/stock`<br/>`DELETE /api/parts/{id}` | DataTable, SearchBar, StockAdjustmentModal, SoftDeleteDialog | 🟢 Baseline |
| `/admin/staff` | Staff Directory & Dispatch | View staff, expertise tags, remarks, create/update staff, soft delete | `GET /api/staff`<br/>`POST /api/staff`<br/>`PUT /api/staff/{id}`<br/>`DELETE /api/staff/{id}` | DataTable, SearchBar, TagInput, StaffModal, SoftDeleteDialog | 🟢 Baseline |
| `/admin/customers` | Customer Directory | View customer profiles, contact phone/email, linked company | `GET /api/servicerequests` | DataTable, SearchBar, CustomerCard | 🟢 Baseline |
| `/admin/companies` | Commercial Accounts | View commercial account accounts, TRN tax number, trade license | `GET /api/public/company` | DataTable, SearchBar, CompanyCard | 🟢 Baseline |
| `/admin/equipment` | Machinery Fleet Ledger | View commercial equipment fleet units, brand, model, serial numbers | `GET /api/servicerequests` | DataTable, SearchBar, EquipmentCard | 🟢 Baseline |
| `/admin/auditlogs` | Audit Log History | View platform audit activity feed | `GET /api/dashboard/recent-activity?limit=50` | DataTable, ActivityFeed, SearchBar | 🟢 Baseline |
| `/dev/components` | Dev Component Playground | Display all Shadcn/UI primitives and design system tokens | Internal | Button, Card, Badge, Dialog, Toast, Skeleton | 🟢 Complete |
| `/404` | Not Found Error Page | Route fallback error boundary | None | ErrorCard, BackButton | 🟢 Complete |
| `/403` | Forbidden Access | Unauthorized access boundary | None | ErrorCard, BackButton | 🟢 Complete |
| `/500` | Server Error Page | Application crash boundary | None | ErrorCard, ResetButton | 🟢 Complete |

---

### B. Public Corporate Website Pages (`/*`)

| Page Route | Page Purpose | Primary User Actions | Backend APIs Consumed | Key UI Components | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `/` | Corporate Landing Page | Learn about MAGNAVOLT services, commercial laundry expertise | `GET /api/public/company` | HeroBanner, ServiceCards, StatsOverview, ContactFooter | 🟢 Baseline |
| `/parts` | Public Spare Parts Catalog | Browse commercial parts, search by category/keyword, check stock | `GET /api/public/parts`<br/>`GET /api/public/parts/{id}` | CatalogGrid, SearchBar, CategoryFilter, StockBadge | 🟢 Baseline |
| `/track` | Public Ticket Tracker | Track real-time progress using reference code (`SR-2026-0002`) | `GET /api/public/services/track/{referenceCode}` | SearchInput, StatusStepper, TicketSummaryCard | 🟢 Baseline |
| `/book` | Public Booking / Inquiry Form | Submit service request, select visit date, describe issue | `POST /api/public/inquiry` | InquiryForm, DatePicker, ConfirmationCard | 🟢 Baseline |
| `/contact` | Corporate Contact & Branch Info | View master company TRN, Trade License, phone numbers, email | `GET /api/public/company` | ContactInfoCard, LocationMap, DirectWhatsAppLink | 🟢 Baseline |

---

## 🚀 3. Master Frontend Roadmap (Phase 3B ➔ Phase 3L)

```
Phase 3A & 3A.5: Architecture, UI/UX Planning & Wireframes [COMPLETED ✅]
   │
   ▼
Phase 3B: Design System & Core UI Foundation [COMPLETED ✅ - v1.1-frontend-foundation]
   │
   ▼
Phase 3C: Authentication UI & Protected Security Flow [PENDING ⏳]
   │
   ▼
Phase 3D: Admin Layout Architecture (Sidebar, TopNav, Error Boundaries, Toast System) [PENDING ⏳]
   │
   ▼
Phase 3E: Dashboard Analytics Module [PENDING ⏳]
   │
   ▼
Phase 3F: Service Request Management Module [PENDING ⏳]
   │
   ▼
Phase 3G: Commercial Quotation Engine Module [PENDING ⏳]
   │
   ▼
Phase 3H: Invoice Billing Engine Module [PENDING ⏳]
   │
   ▼
Phase 3I: Spare Parts Catalog & Inventory Management Module [PENDING ⏳]
   │
   ▼
Phase 3J: Staff Directory, Customer Management & Equipment Fleet Modules [PENDING ⏳]
   │
   ▼
Phase 3K: Public Corporate Website Pages [PENDING ⏳]
   │
   ▼
Phase 3L: End-to-End Integration Testing, Responsive Polish & Launch [PENDING ⏳]
```
