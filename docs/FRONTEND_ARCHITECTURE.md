# MAGNAVOLT Technical Services Platform — Frontend Architecture Specification

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (UAE)  
**Backend API Baseline:** Frozen at `v1.0-backend-complete` (`http://localhost:5042`)  
**Phase:** 🎨 **Phase 3A — Frontend Architecture & UI/UX Planning**  

---

## 🏗️ 1. Technology Stack & Technical Rationale

The MAGNAVOLT Frontend Application is engineered as a high-performance Single Page Application (SPA) designed for commercial industrial laundry machinery technical service management.

| Technology | Selected Version | Category | Engineering Rationale |
| :--- | :--- | :--- | :--- |
| **Vite** | `^5.x` | Build Tool & Dev Server | Lightning-fast HMR, instant server start, optimal production bundling. |
| **React** | `^18.x` | UI Framework | Component-driven architecture, robust ecosystem, declarative UI rendering. |
| **TypeScript** | `^5.x` | Type Safety | End-to-end type safety matching backend C# DTOs, catching runtime errors early. |
| **Tailwind CSS** | `^3.4` | Styling Engine | Utility-first styling with zero-runtime overhead, enabling consistent B2B branding. |
| **React Router** | `^6.x` | Client Routing | Declarative nested routing, layout isolation, protected route guards. |
| **TanStack Query** | `^5.x` | Server State Management | Automated caching, background refetching, mutation management, optimistic updates. |
| **Axios** | `^1.6` | HTTP Client | Centralized request/response interceptors, automatic JWT bearer injection, 401 handling. |
| **React Hook Form** | `^7.x` | Form Management | Uncontrolled form handling for high performance, zero unnecessary re-renders. |
| **Zod** | `^3.x` | Schema Validation | Type-safe form validation matching backend DTO constraints. |
| **Zustand** | `^4.x` | Global Client State | Lightweight state management for Auth tokens, user profiles, and sidebar toggles. |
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
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── StatusBadge.tsx
│   │   │   ├── StatCard.tsx
│   │   │   ├── DataTable.tsx
│   │   │   ├── SearchBar.tsx
│   │   │   ├── FilterPanel.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── PDFPreviewButton.tsx
│   │   │   ├── WhatsAppButton.tsx
│   │   │   ├── EmailButton.tsx
│   │   │   └── Pagination.tsx
│   │   └── feedback/
│   │       └── Toast.tsx
│   ├── features/                 # Modular feature domains matching backend modules
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── serviceRequests/
│   │   ├── quotations/
│   │   ├── invoices/
│   │   ├── parts/
│   │   ├── staff/
│   │   └── publicWebsite/
│   ├── hooks/                    # Reusable custom React hooks
│   ├── layouts/                  # Primary layout wrappers
│   │   ├── AdminLayout.tsx       # Sidebar, TopNav, Content area, Footer
│   │   ├── PublicLayout.tsx      # Corporate Header, Navigation, Content, Footer
│   │   └── AuthLayout.tsx        # Centered auth card container
│   ├── services/                 # API service abstractions using Axios
│   │   ├── apiClient.ts          # Base Axios instance with Bearer token injection
│   │   ├── authService.ts
│   │   ├── serviceRequestService.ts
│   │   ├── quotationService.ts
│   │   ├── invoiceService.ts
│   │   ├── partService.ts
│   │   ├── staffService.ts
│   │   ├── publicService.ts
│   │   └── dashboardService.ts
│   ├── store/                    # Zustand global client state stores
│   │   ├── useAuthStore.ts
│   │   └── useUiStore.ts
│   ├── styles/                   # Tailwind directives and custom CSS variables
│   │   └── index.css
│   └── types/                    # TypeScript interfaces mirroring C# Backend DTOs
│       ├── auth.types.ts
│       ├── serviceRequest.types.ts
│       ├── quotation.types.ts
│       ├── invoice.types.ts
│       ├── part.types.ts
│       ├── staff.types.ts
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
- **Left Sidebar**: Permanent vertical navigation drawer featuring MAGNAVOLT branding logo, navigation items (Dashboard, Service Requests, Quotations, Invoices, Spare Parts, Staff Directory, Activity Logs), and quick status badges. Responsive mobile drawer toggle.
- **Top Navigation Header**: Breadcrumbs trail, search bar, active user profile pill (`admin@magnavolt.ae`), and Logout button.
- **Main Content Area**: Dynamic route container (`<Outlet />`) with breadcrumb header, action bar, statistics grid, and responsive data tables.
- **Footer**: Legal copyright (`© 2026 MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C`), API version baseline indicator (`v1.0-backend-complete`).

### B. Public Corporate Website Layout (`PublicLayout.tsx`)
Designed for commercial customers, hotel laundry managers, and commercial inquiries:
- **Header**: Corporate logo, emergency service phone pill (`+971 4 888 9900`), navigation links (Home, Commercial Catalog, Service Ticket Tracker, Book Inspection, Contact Us).
- **Hero / Page Container**: Full-width dynamic section container.
- **Footer**: Master TRN tax details (`TRN: 100293847500003`), Trade License (`CN-1092834`), branch locations (Dubai / Abu Dhabi), quick WhatsApp contact button.

---

## 🔐 4. Authentication & Security Flow Architecture

```
                 +-----------------------+
                 |  Admin Login Page     |
                 +-----------+-----------+
                             |
                             v
                 +-----------------------+
                 | POST /api/auth/login  |
                 +-----------+-----------+
                             |
                   Success (JWT Token)
                             |
                             v
                 +-----------------------+
                 | Save JWT & User Info  |
                 | to Zustand & Storage  |
                 +-----------+-----------+
                             |
            +----------------+----------------+
            |                                 |
            v                                 v
+-----------------------+         +-----------------------+
| Interceptor Injects   |         | Protected Route Guard |
| Bearer <token>        |         | Redirects if No Token |
+-----------------------+         +-----------------------+
            |
            v
  On 401 Unauthorized Response
            |
            v
+-----------------------+
| Clear Session &       |
| Redirect to /login    |
+-----------------------+
```

1. **JWT Storage**: JWT token stored in `localStorage` for session persistence and mirrored in Zustand `useAuthStore` for fast access.
2. **Axios Interceptor**: Outgoing requests automatically append `Authorization: Bearer <token>`.
3. **Protected Route Component (`ProtectedRoute.tsx`)**: Wraps admin routes. Checks `isAuthenticated` status; redirects unauthorized users to `/login` with return URL memory.
4. **401 Interceptor**: Response interceptor catches `401 Unauthorized` responses (expired token) and automatically purges state and redirects to `/login`.

---

## 🎨 5. Design System & B2B Commercial Palette

Tailored specifically for industrial engineering and UAE commercial technical services:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          MAGNAVOLT COLOR PALETTE                        │
├──────────────────────┬─────────────────────────┬────────────────────────┤
│ Primary Navy         │ Accent Orange           │ Slate Dark             │
│ #1D293B (Tailwind 900)│ #E09C47 (Tailwind 500)  │ #334155 (Tailwind 700) │
├──────────────────────┼─────────────────────────┼────────────────────────┤
│ Surface Background   │ Border Gray             │ Success Green          │
│ #F8FAFC (Tailwind 50)│ #E2E8F0 (Tailwind 200)  │ #10B981 (Emerald 500)  │
└──────────────────────┴─────────────────────────┴────────────────────────┘
```

### Component Design Tokens
- **Primary Buttons**: Background `#1D293B`, Text `#FFFFFF`, Hover `#334155`, Rounded `6px`, Transition `200ms`.
- **Accent Buttons**: Background `#E09C47`, Text `#FFFFFF`, Hover `#C28335`.
- **Status Badges**:
  - `PendingReview` / `Draft`: Soft Gray (`bg-slate-100 text-slate-700`)
  - `InspectionRequired` / `Sent`: Soft Blue (`bg-blue-100 text-blue-800`)
  - `Approved` / `Paid` / `InStock`: Soft Emerald (`bg-emerald-100 text-emerald-800`)
  - `Emergency` / `Overdue` / `OutOfStock`: Soft Red (`bg-red-100 text-red-800`)
- **Typography**: Inter / Roboto font family. Headers `font-bold text-slate-900`, Body `text-slate-700`.

---

## 📱 6. Responsive Layout Strategy

- **Desktop (`1280px+`)**: Permanent 250px left sidebar, 12-column grid layout, multi-column data tables with action dropdowns.
- **Tablet (`768px - 1024px`)**: Collapsible sidebar, 2-column KPI grid, horizontally scrollable data tables.
- **Mobile (`<768px`)**: Off-canvas hamburger menu drawer, single-column stacked cards, full-screen form modals.
