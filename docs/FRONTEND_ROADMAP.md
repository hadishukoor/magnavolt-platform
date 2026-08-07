# MAGNAVOLT Technical Services Platform — Frontend Implementation Roadmap

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (UAE)  
**Backend API Baseline:** Frozen at `v1.0-backend-complete` (`http://localhost:5042`)  
**Phase:** 🗺️ **Phase 3A — Frontend Roadmap & Page Inventory**  

---

## 📋 1. Master Page Inventory & Backend API Integration Matrix

### A. Administrative Portal Pages (`/admin/*`)

| Page Route | Page Purpose | Primary User Actions | Backend APIs Consumed | Key UI Components |
| :--- | :--- | :--- | :--- | :--- |
| `/login` | Staff Authentication | Submit login credentials, toggle password visibility | `POST /api/auth/login` | Card, Input, Button, Toast |
| `/admin/dashboard` | Commercial Executive Overview | View KPIs, low stock alerts, recent activity feed | `GET /api/dashboard/summary`<br/>`GET /api/dashboard/low-stock`<br/>`GET /api/dashboard/recent-activity` | StatCard, DataTable, ActivityTimeline, StatusBadge |
| `/admin/servicerequests` | Service Request Management | Create ticket, filter status, assign staff, update status | `GET /api/servicerequests`<br/>`POST /api/servicerequests`<br/>`PATCH /api/servicerequests/{id}/status`<br/>`PATCH /api/servicerequests/{id}/assign-staff` | DataTable, FilterPanel, SearchBar, StatusBadge, Modal, Select |
| `/admin/servicerequests/:id` | Service Request Detail | View complete ticket ledger, assigned staff, equipment info | `GET /api/servicerequests/{id}` | Card, StatusBadge, StaffAssignSelect, CreateQuotationButton |
| `/admin/quotations` | Commercial Quotation Engine | Create quotation, view revisions, download PDF, share via Email/WhatsApp | `GET /api/quotations`<br/>`POST /api/quotations`<br/>`PATCH /api/quotations/{id}/status`<br/>`POST /api/quotations/{id}/revise`<br/>`GET /api/quotations/{id}/pdf`<br/>`POST /api/quotations/{id}/send-email`<br/>`GET /api/quotations/{id}/whatsapp-url` | DataTable, PDFPreviewButton, EmailButton, WhatsAppButton, ReviseModal |
| `/admin/quotations/:id` | Quotation Detail View | Preview items, grand totals, status updates, invoice generation | `GET /api/quotations/{id}`<br/>`POST /api/invoices` | Card, LineItemsTable, PDFPreviewButton, GenerateInvoiceButton |
| `/admin/invoices` | Billing & Snapshot Invoices | View invoices, payment status, PDF download, Email/WhatsApp sharing | `GET /api/invoices`<br/>`POST /api/invoices`<br/>`PATCH /api/invoices/{id}/status`<br/>`GET /api/invoices/{id}/pdf`<br/>`POST /api/invoices/{id}/send-email`<br/>`GET /api/invoices/{id}/whatsapp-url` | DataTable, PDFPreviewButton, EmailButton, WhatsAppButton, StatusBadge |
| `/admin/invoices/:id` | Invoice Detail Snapshot | View 100% immutable invoice snapshot, payment terms, status update | `GET /api/invoices/{id}` | Card, LineItemsTable, StatusUpdateModal, PDFPreviewButton |
| `/admin/parts` | Spare Parts Inventory | View catalog, adjust stock, soft delete part, add new part | `GET /api/parts`<br/>`POST /api/parts`<br/>`PUT /api/parts/{id}`<br/>`PATCH /api/parts/{id}/stock`<br/>`DELETE /api/parts/{id}` | DataTable, SearchBar, StockAdjustmentModal, SoftDeleteDialog |
| `/admin/staff` | Staff Directory & Dispatch | View staff, expertise tags, remarks, create/update staff, soft delete | `GET /api/staff`<br/>`POST /api/staff`<br/>`PUT /api/staff/{id}`<br/>`DELETE /api/staff/{id}` | DataTable, SearchBar, TagInput, StaffModal, SoftDeleteDialog |
| `/admin/auditlogs` | Audit Log History | View platform audit activity feed | `GET /api/dashboard/recent-activity?limit=50` | DataTable, ActivityFeed, SearchBar |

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

## 🧱 2. Reusable UI Component Registry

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
11. **`EmptyState`**: Friendly placeholder graphic for empty lists or search results.
12. **`LoadingSpinner`**: Standardized loading spinner and skeleton screen loaders.
13. **`Pagination`**: Page selection and page size dropdown navigation.

---

## 🚀 3. Frontend Implementation Roadmap (Stages 3B ➔ 3L)

```
Phase 3B: Design System & Core UI Library
   │
   ▼
Phase 3C: Authentication UI & Protected Route Guard
   │
   ▼
Phase 3D: Admin Layout Architecture (Sidebar, TopNav, Breadcrumbs)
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
Phase 3J: Staff Directory & Technician Quick Dispatch Module
   │
   ▼
Phase 3K: Public Corporate Website Pages (Catalog, Tracker, Inquiry Form)
   │
   ▼
Phase 3L: End-to-End Integration Testing, Responsive Polish & Final Launch
```

### Stage Breakdown Description
- **Phase 3B (Design System)**: Setup Tailwind config, color variables, base typography, and atomic UI components (`Button`, `Input`, `Card`, `StatusBadge`, `Modal`).
- **Phase 3C (Authentication UI)**: Implement `/login` page, Zustand `useAuthStore`, Axios interceptors, and `ProtectedRoute` guard.
- **Phase 3D (Admin Layout)**: Build responsive `AdminLayout` (Sidebar, TopNav Header, Mobile Drawer, Breadcrumbs).
- **Phase 3E (Dashboard)**: Build `/admin/dashboard` connecting `GET /api/dashboard/summary`, `low-stock`, and `recent-activity`.
- **Phase 3F (Service Requests)**: Build `/admin/servicerequests` ticket list, detail view, staff assignment modal, and status transition pipeline.
- **Phase 3G (Quotations)**: Build `/admin/quotations` engine, line item calculator, revision workflow (`R1`), PDF download, and Email/WhatsApp sharing.
- **Phase 3H (Invoices)**: Build `/admin/invoices` billing module, snapshot generator from approved quotations, payment status updater, and PDF/Email/WhatsApp sharing.
- **Phase 3I (Spare Parts)**: Build `/admin/parts` inventory management, search filters, stock adjustment modal, and soft-delete confirmation.
- **Phase 3J (Staff Directory)**: Build `/admin/staff` directory, expertise tags management, and technician assignment.
- **Phase 3K (Public Website)**: Build public corporate pages (`/`, `/parts`, `/track`, `/book`, `/contact`) consuming `/api/public/*` endpoints.
- **Phase 3L (Polish & Launch)**: Comprehensive cross-browser testing, mobile responsiveness verification, loading state optimization, and final deployment release.
