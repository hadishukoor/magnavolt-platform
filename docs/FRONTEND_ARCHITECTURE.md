# MAGNAVOLT Technical Services Platform — Frontend Architecture Specification (Refined)

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (UAE)  
**Backend API Baseline:** Frozen at `v1.0-backend-complete` (`http://localhost:5042`)  
**Frontend Baseline Tag:** `v1.6-internal-management-complete`  
**Phase:** 🎨 **Phase 3A through 3J Complete — Baseline Frozen Before Phase 3K**  

---

## 🏗️ 1. Technology Stack & Technical Rationale

The MAGNAVOLT Frontend Application is engineered as a high-performance Single Page Application (SPA) designed for commercial industrial laundry machinery technical service management.

| Technology | Selected Version | Category | Engineering Rationale |
| :--- | :--- | :--- | :--- |
| **Vite** | `^5.x` | Build Tool & Dev Server | Lightning-fast HMR, instant server start, optimal production bundling. |
| **React** | `^18.x` | UI Framework | Component-driven architecture, robust ecosystem, declarative UI rendering. |
| **TypeScript** | `^5.x` | Type Safety | End-to-end type safety matching backend C# DTOs, catching runtime errors early. |
| **Tailwind CSS** | `^3.4` | Styling Engine | Utility-first styling with zero-runtime overhead, enabling consistent B2B branding. |
| **Shadcn/UI** | Latest Primitives | Base UI Component Engine | Accessible, unstyled Radix primitives (Dialog, DropdownMenu, Tabs, Select, Form) styled via Tailwind. |
| **React Router** | `^6.x` | Client Routing | Declarative nested routing, layout isolation, protected route guards, 404/403/500 error boundaries. |
| **TanStack Query** | `^5.x` | Server State Management | Automated caching, background refetching, mutation management, optimistic updates. |
| **Axios** | `^1.6` | HTTP Client | Centralized request/response interceptors, automatic JWT bearer injection, 401 handling. |
| **React Hook Form** | `^7.x` | Form Management | Uncontrolled form handling for high performance, zero unnecessary re-renders. |
| **Zod** | `^3.x` | Schema Validation | Type-safe form validation matching backend DTO constraints. |
| **Zustand** | `^4.x` | Global Client State | Lightweight state management for Auth tokens, Toast notifications, UI drawer toggles. |
| **Lucide React** | `^0.x` | Iconography System | Modern, crisp SVG icons tailored for technical services and administrative dashboards. |

---

## 📂 2. Directory & Component Architecture (`frontend/src/`)

```
frontend/
├── public/
│   ├── favicon.ico
│   └── assets/
│       └── logo.svg
├── src/
│   ├── app/                      # Application root setup, routing & providers
│   │   ├── App.tsx
│   │   ├── router.tsx
│   │   └── providers.tsx
│   ├── assets/                   # Static branding images, icons & fonts
│   ├── components/               # Atomic reusable UI design system components
│   │   ├── ui/                   # Shadcn/UI accessible primitives + MAGNAVOLT tokens
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Dialog.tsx
│   │   │   ├── DropdownMenu.tsx
│   │   │   ├── Select.tsx
│   │   │   ├── StatusBadge.tsx
│   │   │   ├── StatCard.tsx
│   │   │   ├── DataTable.tsx
│   │   │   ├── SearchBar.tsx
│   │   │   ├── FilterPanel.tsx
│   │   │   ├── SkeletonCard.tsx
│   │   │   ├── SkeletonTable.tsx
│   │   │   ├── SkeletonForm.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── PDFPreviewButton.tsx
│   │   │   ├── WhatsAppButton.tsx
│   │   │   ├── EmailButton.tsx
│   │   │   └── Pagination.tsx
│   │   └── feedback/
│   │       └── ToastContainer.tsx
│   ├── features/                 # Modular feature domains matching backend modules
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── serviceRequests/
│   │   ├── quotations/
│   │   ├── invoices/
│   │   ├── parts/
│   │   ├── staff/
│   │   ├── customers/
│   │   ├── companies/
│   │   ├── equipment/
│   │   └── publicWebsite/
│   ├── hooks/                    # Custom React hooks (useToast, useUnsavedChanges, useAuth)
│   ├── layouts/                  # Primary layout wrappers
│   │   ├── AdminLayout.tsx       # Sidebar, TopNav, Content area, Footer
│   │   ├── PublicLayout.tsx      # Corporate Header, Navigation, Content, Footer
│   │   └── AuthLayout.tsx        # Centered auth card container
│   ├── pages/                    # Route page components
│   │   ├── admin/
│   │   ├── public/
│   │   └── errors/               # Error Boundary Pages (NotFound404, Forbidden403, ServerError500)
│   ├── services/                 # API service abstractions using Axios
│   │   ├── apiClient.ts          # Base Axios instance with Bearer token injection
│   │   ├── authService.ts
│   │   ├── serviceRequestService.ts
│   │   ├── quotationService.ts
│   │   ├── invoiceService.ts
│   │   ├── partService.ts
│   │   ├── staffService.ts
│   │   ├── customerService.ts
│   │   ├── companyService.ts
│   │   ├── equipmentService.ts
│   │   ├── publicService.ts
│   │   └── dashboardService.ts
│   ├── store/                    # Zustand global client state stores
│   │   ├── useAuthStore.ts
│   │   ├── useToastStore.ts
│   │   └── useUiStore.ts
│   ├── styles/                   # Tailwind directives and CSS variables (Light/Dark Tokens)
│   │   └── index.css
│   └── types/                    # TypeScript interfaces mirroring C# Backend DTOs
│       ├── auth.types.ts
│       ├── serviceRequest.types.ts
│       ├── quotation.types.ts
│       ├── invoice.types.ts
│       ├── part.types.ts
│       ├── staff.types.ts
│       ├── customer.types.ts
│       ├── company.types.ts
│       ├── equipment.types.ts
│       ├── public.types.ts
│       └── dashboard.types.ts
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## 🖼️ 3. Application Layout Architecture

### A. Admin Portal Layout (`AdminLayout.tsx`)
Designed for MAGNAVOLT operational staff and commercial administrators:
- **Left Sidebar**: Permanent vertical navigation drawer featuring MAGNAVOLT branding logo, navigation items (Dashboard, Service Requests, Quotations, Invoices, Spare Parts, Staff Directory, Customers, Companies, Equipment Fleet, Activity Logs), and quick status badges. Responsive mobile drawer toggle.
- **Top Navigation Header**: Breadcrumb trail, search bar, active user profile pill (`admin@magnavolt.ae`), global notification bell, and Logout button.
- **Main Content Area**: Dynamic route container (`<Outlet />`) wrapped in Error Boundaries, toast notification container, and skeleton loading fallbacks.
- **Footer**: Legal copyright (`© 2026 MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C`), API version baseline indicator (`v1.0-backend-complete`).

### B. Public Corporate Website Layout (`PublicLayout.tsx`)
Designed for commercial customers, hotel laundry managers, and commercial inquiries:
- **Header**: Corporate logo, emergency service phone pill (`+971 4 888 9900`), navigation links (Home, Commercial Catalog, Service Ticket Tracker, Book Inspection, Contact Us).
- **Hero / Page Container**: Full-width dynamic section container.
- **Footer**: Master TRN tax details (`TRN: 100293847500003`), Trade License (`CN-1092834`), branch locations (Dubai / Abu Dhabi), quick WhatsApp contact button.

---

## 🔐 4. Authentication, Security & Error Handling

1. **JWT Storage Architecture**:
   - **Per-Tab Session Isolation**: JWT token and user profile stored in browser `sessionStorage` + Zustand `useAuthStore` for role-isolated multi-tab support on the same origin (Admin in Tab 1, Technician Ahmed in Tab 2, Technician Saif in Tab 3).
   - **Production Security**: Stateless JWT bearer tokens injected via Axios request interceptor with server-authoritative role and IDOR enforcement.
2. **Axios Interceptors**: Outgoing requests automatically append `Authorization: Bearer <token>`. Response interceptors catch `401 Unauthorized` (triggers auto-logout) and `500 Server Error` (triggers global error toast).
3. **Protected Route Component (`ProtectedRoute.tsx`)**: Wraps admin routes. Checks `isAuthenticated` status; redirects unauthorized users to `/login` with return URL memory.
4. **Dedicated Error Route Pages**:
   - `/404` (`NotFound.tsx`): Friendly page for non-existent routes.
   - `/403` (`Forbidden.tsx`): Access denied page for unauthorized role actions.
   - `/500` (`ServerError.tsx`): Catch-all error boundary page for runtime crashes.
5. **Unsaved Changes Navigation Guard (`useUnsavedChanges`)**:
   - Protects active form modals, quotation line-item edits, and ticket status forms. Prompts user before discarding uncommitted changes.

---

## 🎨 5. Design System, Theme Tokens & Shadcn/UI Integration

Adopt **Shadcn/UI** accessible primitives as base building blocks, styled using MAGNAVOLT CSS custom properties for seamless light and future dark mode support:

```css
:root {
  --background: 210 40% 98%;      /* Light Surface #F8FAFC */
  --foreground: 215 25% 12%;      /* Primary Navy #1D293B */
  --primary: 215 25% 12%;         /* Primary Navy #1D293B */
  --primary-accent: 33 72% 57%;   /* Accent Orange #E09C47 */
  --card: 0 0% 100%;              /* White #FFFFFF */
  --border: 214 32% 91%;          /* Border Gray #E2E8F0 */
}
```

### Component Design Tokens
- **Primary Buttons**: Background `#1D293B`, Text `#FFFFFF`, Hover `#334155`, Rounded `6px`, Transition `200ms`.
- **Accent Buttons**: Background `#E09C47`, Text `#FFFFFF`, Hover `#C28335`.
- **Status Badges**:
  - `PendingReview` / `Draft`: Soft Gray (`bg-slate-100 text-slate-700`)
  - `InspectionRequired` / `Sent`: Soft Blue (`bg-blue-100 text-blue-800`)
  - `Approved` / `Paid` / `InStock`: Soft Emerald (`bg-emerald-100 text-emerald-800`)
  - `Emergency` / `Overdue` / `OutOfStock`: Soft Red (`bg-red-100 text-red-800`)

---

## 📱 6. Responsive Layout Strategy

- **Desktop (`1280px+`)**: Permanent 250px left sidebar, 12-column grid layout, multi-column data tables with action dropdowns.
- **Tablet (`768px - 1024px`)**: Collapsible sidebar, 2-column KPI grid, horizontally scrollable data tables.
- **Mobile (`<768px`)**: Off-canvas hamburger menu drawer, single-column stacked cards, full-screen form modals.
