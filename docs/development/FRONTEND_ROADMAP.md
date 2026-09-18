# MAGNAVOLT Technical Services Platform — Frontend Implementation Roadmap

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (UAE)  
**Backend API Baseline:** Frozen at `v1.0-backend-complete` (`http://localhost:5042`)  
**Frontend Baseline Tag:** `v1.6-internal-management-complete`  
**Phase:** 🗺️ **Phase 3I + Phase 3J Complete — Internal Management Modules**  

---

## 📋 1. Master Page Inventory & Backend API Integration Matrix

### A. Administrative Portal Pages (`/admin/*`)

| Page Route | Page Purpose | Primary User Actions | Backend APIs Consumed | Key UI Components | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `/login` | Staff Authentication | Submit login credentials, toggle password visibility | `POST /api/auth/login` | Card, Input, Button, Toast | 🟢 Complete |
| `/admin/dashboard` | Commercial Executive Overview | View KPIs, low stock alerts, recent activity feed | `GET /api/dashboard/summary`<br/>`GET /api/dashboard/low-stock`<br/>`GET /api/dashboard/recent-activity` | StatCard, DataTable, ActivityTimeline, StatusBadge, SkeletonCard | 🟢 Complete |
| `/admin/servicerequests` | Service Request Management | Create ticket, filter status, assign staff, update status | `GET /api/servicerequests`<br/>`POST /api/servicerequests`<br/>`PATCH /api/servicerequests/{id}/status`<br/>`PATCH /api/servicerequests/{id}/assign-staff` | DataTable, FilterPanel, SearchBar, StatusBadge, Modal, Select | 🟢 Complete |
| `/admin/servicerequests/:id` | Service Request Detail | View complete ticket ledger, assigned staff, equipment info | `GET /api/servicerequests/{id}` | Card, StatusBadge, StaffAssignSelect, CreateQuotationButton | 🟢 Complete |
| `/admin/quotations` | Commercial Quotation Engine | Create quotation, view revisions, download PDF, share via Email/WhatsApp | `GET /api/quotations`<br/>`POST /api/quotations`<br/>`PATCH /api/quotations/{id}/status`<br/>`POST /api/quotations/{id}/revise`<br/>`GET /api/quotations/{id}/pdf`<br/>`POST /api/quotations/{id}/send-email`<br/>`GET /api/quotations/{id}/whatsapp-url` | DataTable, PDFPreviewButton, EmailButton, WhatsAppButton, ReviseModal | 🟢 Complete |
| `/admin/quotations/:id` | Quotation Detail View | Preview items, grand totals, status updates, invoice generation | `GET /api/quotations/{id}`<br/>`POST /api/invoices` | Card, LineItemsTable, PDFPreviewButton, GenerateInvoiceButton | 🟢 Complete |
| `/admin/invoices` | Billing & Snapshot Invoices | View invoices, payment status, PDF download, Email/WhatsApp sharing | `GET /api/invoices`<br/>`POST /api/invoices`<br/>`PATCH /api/invoices/{id}/status`<br/>`GET /api/invoices/{id}/pdf`<br/>`POST /api/invoices/{id}/send-email`<br/>`GET /api/invoices/{id}/whatsapp-url` | DataTable, PDFPreviewButton, EmailButton, WhatsAppButton, StatusBadge | 🟢 Complete |
| `/admin/invoices/:id` | Invoice Detail Snapshot | View 100% immutable invoice snapshot, payment terms, status update | `GET /api/invoices/{id}` | Card, LineItemsTable, StatusUpdateModal, PDFPreviewButton | 🟢 Complete |
| `/admin/parts` | Spare Parts Inventory | View catalog, adjust stock, soft delete part, add new part | `GET /api/parts`<br/>`POST /api/parts`<br/>`PUT /api/parts/{id}`<br/>`PATCH /api/parts/{id}/stock`<br/>`DELETE /api/parts/{id}` | DataTable, SearchBar, StockAdjustmentModal, SoftDeleteDialog | 🟢 Complete |
| `/admin/staff` | Staff Directory & Dispatch | View staff, expertise tags, remarks, create/update staff, soft delete | `GET /api/staff`<br/>`POST /api/staff`<br/>`PUT /api/staff/{id}`<br/>`DELETE /api/staff/{id}` | DataTable, SearchBar, TagInput, StaffModal, SoftDeleteDialog | 🟢 Complete |
| `/admin/customers` | Customer Directory | View customer profiles, contact phone/email, linked company | `GET /api/servicerequests` | DataTable, SearchBar, CustomerCard | 🟢 Complete |
| `/admin/companies` | Commercial Accounts | View commercial account accounts, TRN tax number, trade license | `GET /api/servicerequests` | DataTable, SearchBar, CompanyCard | 🟢 Complete |
| `/admin/equipment` | Machinery Fleet Ledger | View commercial equipment fleet units, brand, model, serial numbers | `GET /api/servicerequests` | DataTable, SearchBar, EquipmentCard | 🟢 Complete |
| `/admin/auditlogs` | Audit Log History | View platform audit activity feed | `GET /api/dashboard/recent-activity?limit=50` | DataTable, ActivityFeed, SearchBar | 🟢 Complete |
| `/dev/components` | Dev Component Playground | Display all Shadcn/UI primitives and design system tokens | Internal | Button, Card, Badge, Dialog, Toast, Skeleton | 🟢 Complete |

---

## 🚀 3. Master Frontend Roadmap (Phase 3A ➔ Phase 3L)

```
Phase 3A & 3A.5: Architecture, UI/UX Planning & Wireframes [COMPLETED ✅]
   │
   ▼
Phase 3B: Design System & Core UI Foundation [COMPLETED ✅ - v1.1-frontend-foundation]
   │
   ▼
Phase 3C: Authentication UI & Security Flow [COMPLETED ✅ - v1.2-authentication]
   │
   ▼
Phase 3D: Admin Layout Framework Shell [COMPLETED ✅ - v1.3-admin-layout]
   │
   ▼
Phase 3E: Dashboard Analytics Module [COMPLETED ✅ - v1.4-dashboard-analytics]
   │
   ▼
Phase 3F: Service Request Management Module [COMPLETED ✅]
   │
   ▼
Phase 3G: Commercial Quotation Engine Module [COMPLETED ✅]
   │
   ▼
Phase 3H: Invoice Billing Module [COMPLETED ✅ - v1.5-commercial-erp-complete]
   │
   ▼
Branding Audit & Stabilization [COMPLETED ✅ - v1.5-branding-audit-complete]
   │
   ▼
Phase 3I: Spare Parts Catalog & Inventory Management Module [COMPLETED ✅]
   │
   ▼
Phase 3J: Staff Directory, Customer Management & Equipment Fleet Modules [COMPLETED ✅ - v1.6-internal-management-complete]
   │
   ▼
Final Checkpoint: Phase 3K + Phase 3L (Public Corporate Website + Global UI Polish + Release Candidate) [PENDING ⏳]
```
