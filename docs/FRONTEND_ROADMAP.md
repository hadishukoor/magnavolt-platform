# MAGNAVOLT Technical Services Platform — Frontend Implementation Roadmap (Refined)

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (UAE)  
**Backend API Baseline:** Frozen at `v1.0-backend-complete` (`http://localhost:5042`)  
**Phase:** 🗺️ **Phase 3A — Frontend Roadmap & Page Inventory**  

---

## 📋 1. Master Page Inventory & Backend API Integration Matrix

### A. Administrative Portal Pages (`/admin/*`)

| Page Route | Page Purpose | Primary User Actions | Backend APIs Consumed | Key UI Components |
| :--- | :--- | :--- | :--- | :--- |
| `/login` | Staff Authentication | Submit login credentials, toggle password visibility | `POST /api/auth/login` | Card, Input, Button, Toast |
| `/admin/dashboard` | Commercial Executive Overview | View KPIs, low stock alerts, recent activity feed | `GET /api/dashboard/summary`<br/>`GET /api/dashboard/low-stock`<br/>`GET /api/dashboard/recent-activity` | StatCard, DataTable, ActivityTimeline, StatusBadge, SkeletonCard |
| `/admin/servicerequests` | Service Request Management | Create ticket, filter status, assign staff, update status | `GET /api/servicerequests`<br/>`POST /api/servicerequests`<br/>`PATCH /api/servicerequests/{id}/status`<br/>`PATCH /api/servicerequests/{id}/assign-staff` | DataTable, FilterPanel, SearchBar, StatusBadge, Modal, Select |
| `/admin/servicerequests/:id` | Service Request Detail | View complete ticket ledger, assigned staff, equipment info | `GET /api/servicerequests/{id}` | Card, StatusBadge, StaffAssignSelect, CreateQuotationButton |
| `/admin/quotations` | Commercial Quotation Engine | Create quotation, view revisions, download PDF, share via Email/WhatsApp | `GET /api/quotations`<br/>`POST /api/quotations`<br/>`PATCH /api/quotations/{id}/status`<br/>`POST /api/quotations/{id}/revise`<br/>`GET /api/quotations/{id}/pdf`<br/>`POST /api/quotations/{id}/send-email`<br/>`GET /api/quotations/{id}/whatsapp-url` | DataTable, PDFPreviewButton, EmailButton, WhatsAppButton, ReviseModal |
| `/admin/quotations/:id` | Quotation Detail View | Preview items, grand totals, status updates, invoice generation | `GET /api/quotations/{id}`<br/>`POST /api/invoices` | Card, LineItemsTable, PDFPreviewButton, GenerateInvoiceButton |
| `/admin/invoices` | Billing & Snapshot Invoices | View invoices, payment status, PDF download, Email/WhatsApp sharing | `GET /api/invoices`<br/>`POST /api/invoices`<br/>`PATCH /api/invoices/{id}/status`<br/>`GET /api/invoices/{id}/pdf`<br/>`POST /api/invoices/{id}/send-email`<br/>`GET /api/invoices/{id}/whatsapp-url` | DataTable, PDFPreviewButton, EmailButton, WhatsAppButton, StatusBadge |
| `/admin/invoices/:id` | Invoice Detail Snapshot | View 100% immutable invoice snapshot, payment terms, status update | `GET /api/invoices/{id}` | Card, LineItemsTable, StatusUpdateModal, PDFPreviewButton |
| `/admin/parts` | Spare Parts Inventory | View catalog, adjust stock, soft delete part, add new part | `GET /api/parts`<br/>`POST /api/parts`<br/>`PUT /api/parts/{id}`<br/>`PATCH /api/parts/{id}/stock`<br/>`DELETE /api/parts/{id}` | DataTable, SearchBar, StockAdjustmentModal, SoftDeleteDialog |
| `/admin/staff` | Staff Directory & Dispatch | View staff, expertise tags, remarks, create/update staff, soft delete | `GET /api/staff`<br/>`POST /api/staff`<br/>`PUT /api/staff/{id}`<br/>`DELETE /api/staff/{id}` | DataTable, SearchBar, TagInput, StaffModal, SoftDeleteDialog |
| `/admin/customers` | Customer Directory | View customer profiles, contact phone/email, linked company | `GET /api/servicerequests` (Derived) | DataTable, SearchBar, CustomerCard |
| `/admin/companies` | Commercial Accounts | View commercial account accounts, TRN tax number, trade license | `GET /api/public/company` | DataTable, SearchBar, CompanyCard |
| `/admin/equipment` | Machinery Fleet Ledger | View commercial equipment fleet units, brand, model, serial numbers | `GET /api/servicerequests` (Derived) | DataTable, SearchBar, EquipmentCard |
| `/admin/auditlogs` | Audit Log History | View platform audit activity feed | `GET /api/dashboard/recent-activity?limit=50` | DataTable, ActivityFeed, SearchBar |
| `/404` | Not Found Error Page | Route fallback error boundary | None | ErrorCard, BackButton |
| `/403` | Forbidden Access | Unauthorized access boundary | None | ErrorCard, BackButton |
| `/500` | Server Error Page | Application crash boundary | None | ErrorCard, ResetButton |

---

### B. Public Corporate Website Pages (`/*`)

| Page Route | Page Purpose | Primary User Actions | Backend APIs Consumed | Key UI Components |
| :--- | :--- | :--- | :--- | :--- |
| `/` | Corporate Landing Page | Learn about MAGNAVOLT services, commercial laundry expertise | `GET /api/public/company` | HeroBanner, ServiceCards, StatsOverview, ContactFooter |
| `/parts` | Public Spare Parts Catalog | Browse commercial parts, search by category/keyword, check stock | `GET /api/public/parts`<br/>`GET /api/public/parts/{id}` | CatalogGrid, SearchBar, CategoryFilter, StockBadge |
| `/track` | Public Ticket Tracker | Track real-time progress using reference code (`SR-2026-0002`) | `GET /api/public/services/track/{referenceCode}` | SearchInput, StatusStepper, TicketSummaryCard |
| `/book` | Public Booking / Inquiry Form | Submit service request, select visit date, describe issue | `POST /api/public/inquiry` | InquiryForm, DatePicker, ConfirmationCard |
| `/contact` | Corporate Contact & Branch Info | View master company TRN, Trade License, phone numbers, email | `GET /api/public/company` | ContactInfoCard, LocationMap, DirectWhatsAppLink |

---

## 🧱 2. Reusable UI Component Registry (Shadcn/UI Base)

1. **`DataTable`**: Generic sortable, paginated table component with column definitions and action menus.
2. **`SearchBar`**: Debounced search input component.
3. **`FilterPanel`**: Multi-select dropdown and badge filter panel.
4. **`StatusBadge`**: Color-coded pill badge displaying entity status (`PendingReview`, `Approved`, `Paid`, `InStock`, `OutOfStock`).
5. **`StatCard`**: KPI summary card with icon, title, value, and trend indicators.
6. **`ConfirmationDialog`**: Accessible modal dialog for destructive actions (e.g. soft-delete part/staff).
7. **`PageHeader`**: Standard page title with breadcrumb trail and primary action buttons.
8. **`PDFPreviewButton`**: Button triggering QuestPDF download in new tab or binary blob download.
9. **`WhatsAppButton`**: Button calling `GET whatsapp-url` and launching `https://wa.me/...`.
10. **`EmailButton`**: Modal button prompting optional override email/notes and calling `POST send-email`.
11. **`ToastContainer`**: Global notification toast provider supporting `Success`, `Warning`, `Error`, `Info`.
12. **`SkeletonCard` / `SkeletonTable`**: Smooth skeleton screen shimmer loaders replacing raw spinners.
13. **`UnsavedChangesGuard`**: Navigation prompt dialog warning users before discarding unsaved form edits.
14. **`Pagination`**: Page selection and page size dropdown navigation.
15. **`Breadcrumb`**: Responsive navigation location path hierarchy.

---

## 🚀 3. Master Frontend Roadmap (Phase 3A.5 ➔ Phase 3L)

```
Phase 3A.5: UI Wireframes Specification (Grayscale Layout Drawings)
   │
   ▼
Phase 3B: Design System & Core UI Library Setup (Tailwind, Shadcn/UI primitives, Design Tokens)
   │
   ▼
Phase 3C: Authentication UI & Protected Route Guard
   │
   ▼
Phase 3D: Admin Layout Architecture (Sidebar, TopNav, Error Boundaries, Toast System)
   │
   ▼
Phase 3E: Dashboard Analytics Module
   │
   ▼
Phase 3F: Service Request Management Module
   │
   ▼
Phase 3G: Commercial Quotation Engine Module (Revisions, Price Overrides)
   │
   ▼
Phase 3H: Invoice Billing Engine Module (Immutable Snapshots, PDF/Email/WhatsApp)
   │
   ▼
Phase 3I: Spare Parts Catalog & Inventory Management Module
   │
   ▼
Phase 3J: Staff Directory, Customer Management & Equipment Fleet Modules
   │
   ▼
Phase 3K: Public Corporate Website Pages (Catalog, Tracker, Booking Form, Contact)
   │
   ▼
Phase 3L: End-to-End Integration Testing, Responsive Polish & Final Launch
```
