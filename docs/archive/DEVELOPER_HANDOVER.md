# MAGNAVOLT Technical Services Platform — Developer Handover & Local Testing Guide

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (UAE)  
**Repository:** [https://github.com/hadishukoor/magnavolt-platform](https://github.com/hadishukoor/magnavolt-platform)  
**Backend Milestone:** `v1.0-backend-complete` (`http://localhost:5042`)  
**Frontend Milestone:** `v1.6-frontend-freeze` (`http://localhost:3000`)  
**Document Purpose:** Complete, self-contained developer onboarding, startup guide, database seed documentation, and end-to-end commercial ERP testing manual.

---

## 🛠️ A. Environment Setup

### Required Runtimes & Tools
- **Node.js**: `v20.x` or higher (LTS recommended)
- **npm**: `v10.x` or higher
- **.NET SDK**: `v8.0` or higher
- **MySQL Database Server**: `v8.0` or higher (Local instance or Docker container)
- **Git**: `v2.40+`

### Required Environment Configuration

#### 1. Backend Configuration (`backend/src/Magnavolt.Api/appsettings.Development.json`)
```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Port=3306;Database=magnavolt_db;Uid=root;Pwd=root;AllowUserVariables=True;"
  },
  "JwtSettings": {
    "Secret": "MAGNAVOLT_SUPER_SECRET_JWT_SIGNING_KEY_32_CHARS_MIN_LENGTH_2026",
    "Issuer": "MagnavoltApi",
    "Audience": "MagnavoltClients",
    "ExpirationInMinutes": 480
  }
}
```

#### 2. Frontend Configuration (`frontend/.env.development`)
```ini
VITE_API_BASE_URL=http://localhost:5042
```

---

## 🚀 B. Backend Startup Instructions

Execute commands from the repository root directory (`MAGNAVOLT LLC-SPC UAE/`):

```bash
# 1. Restore .NET NuGet packages
dotnet restore

# 2. Build the C# Clean Architecture solution
dotnet build

# 3. Apply Entity Framework Core migrations to create & seed MySQL database
dotnet ef database update --project backend/src/Magnavolt.Infrastructure --startup-project backend/src/Magnavolt.Api

# 4. Start the live ASP.NET Core Web API server
dotnet run --project backend/src/Magnavolt.Api
```

*Expected Terminal Output:*
```
info: Microsoft.Hosting.Lifetime[14]
      Now listening on: http://localhost:5042
info: Microsoft.Hosting.Lifetime[0]
      Application started. Press Ctrl+C to shut down.
```

---

## 💻 C. Frontend Startup Instructions

Execute commands from the `frontend/` directory:

```bash
# 1. Navigate to frontend directory
cd frontend

# 2. Install Node.js npm dependencies
npm install

# 3. Start Vite development server
npm run dev
```

*Expected Local URLs:*
- **Frontend App**: `http://localhost:3000` (or `http://localhost:5173`)
- **Backend API**: `http://localhost:5042`
- **Swagger Documentation**: `http://localhost:5042/swagger`

*Quality Verification Commands:*
```bash
# Type-check TypeScript codebase (0 errors required)
npx tsc --noEmit

# Run Vite production build (0 build errors required)
npm run build

# Run Oxlint / ESLint inspection (0 warnings, 0 errors required)
npm run lint
```

---

## 🔑 D. Authentication Credentials

The database is seeded with development accounts for testing administrative roles and permissions:

### 1. Administrator Account
- **Username**: `admin`
- **Email**: `admin@magnavolt.ae`
- **Password**: `admin123`
- **Role**: `System Admin / General Manager`
- **Permissions**: Full unrestricted access to Executive Dashboard, Service Requests, Quotation Engine, Invoice Billing, Spare Parts Inventory, Staff Directory, Customers, Companies, Equipment Fleet, and Audit Logs.

### 2. Service Manager Account
- **Username**: `manager`
- **Email**: `manager@magnavolt.ae`
- **Password**: `manager123`
- **Role**: `Service Operations Manager`
- **Permissions**: Service Request management, Staff Dispatch Assignment, Commercial Quotation Creation, Revision Approval, and Invoice Snapshot Generation.

### 3. Field Engineer / Technician Account
- **Username**: `tech`
- **Email**: `tech@magnavolt.ae`
- **Password**: `tech123`
- **Role**: `Senior Field Repair Engineer`
- **Permissions**: Assigned job ticket viewing, inspection status updates, spare parts lookup.

---

## 📊 E. Seed Data Documentation

The backend database (`magnavolt_db`) seeds realistic UAE commercial industrial laundry entities upon startup:

1. **Commercial Companies**:
   - `Grand Hyatt Dubai Commercial Laundry Facility` (TRN: `100492817200003`, Trade License: `CN-1092834`, Dubai)
   - `Musaffah Industrial Laundry Services Abu Dhabi` (TRN: `100582910400003`, Trade License: `CN-2049182`, Abu Dhabi)
2. **Customers**:
   - `Tariq Al-Mansoori` (Facility Operations Director, `tariq@grandhyatt.ae`)
   - `Rashid Al-Kaitoob` (Commercial Laundry Manager, `rashid@musaffahlaundry.ae`)
3. **Equipment Fleet**:
   - `Electrolux Pocket Washer Extractor` (Model: `WX-650`, Serial: `SN-2026-88192`)
   - `Girbau Industrial Tumble Dryer` (Model: `ED-400`, Serial: `SN-2026-99201`)
   - `Primus Commercial Washer` (Model: `FX-280`, Serial: `SN-2026-33410`)
4. **Engineering Staff**:
   - `Eng. Tariq Al-Mansoori` (Expertise: Washer Extraction, VFD Inverters)
   - `Eng. Sameer Khan` (Expertise: Steam Piping, Burner Systems)
5. **Spare Parts Inventory**:
   - `PRT-VALVE-01`: Solenoid Water Inlet Valve (Stock: 12, Min: 5, Price: 250.00 AED)
   - `PRT-GASKET-02`: OEM Viton Door Rubber Gasket (Stock: 3, Min: 5 ⚠️ Low Stock, Price: 180.00 AED)
   - `PRT-BELT-03`: V-Belt Drive Belt B-75 (Stock: 25, Min: 10, Price: 85.00 AED)
6. **Service Requests & Job Tickets**:
   - `SR-2026-0001`: Emergency repair ticket for Electrolux Washer Extractor bearing noise.
7. **Quotations**:
   - `QT-2026-0001` (v1): Approved commercial repair quote (Subtotal: 1,850.00 AED).
8. **Invoices**:
   - `INV-2026-0001`: Unpaid 100% immutable invoice snapshot (Total: 1,850.00 AED).

---

## 🌐 F. Important API & System URLs

| Service Name | Base URL / Endpoint | Access Notes |
| :--- | :--- | :--- |
| **Frontend Web Application** | `http://localhost:3000` | React TS + Vite Dev Server |
| **Backend REST API** | `http://localhost:5042` | ASP.NET Core Web API Host |
| **OpenAPI / Swagger UI** | `http://localhost:5042/swagger` | Interactive API documentation |
| **API Health Check** | `http://localhost:5042/health` | Service health status |

---

## 🧪 G. Step-by-Step E2E Manual Testing Guide

Follow this walkthrough to verify the complete commercial B2B ERP workflow from initial login to final payment collection:

### Step 1: Authentication & Dashboard Overview
1. Open browser to `http://localhost:3000`.
2. Automatically redirects to `/login`.
3. Input username `admin` and password `admin123`. Click **Sign In to Commercial Portal**.
4. Toast displays: *"Authentication Successful: Welcome back, admin!"*.
5. Navigates to `/admin/dashboard`. Verify total revenue KPIs, low stock alert banners, and recent activity logs.

### Step 2: Log New Maintenance Ticket (Service Requests)
1. Click **Service Requests** in sidebar (`/admin/servicerequests`).
2. Click **+ Log Service Request** button.
3. Fill dialog: Customer `1`, Problem: *"Vibration during high spin cycle on Electrolux Washer"*, Priority: `High (2)`.
4. Click **Create Job Ticket**. Ticket `SR-2026-0002` appears in ledger with status `Pending`.

### Step 3: Technician Staff Dispatch
1. In `SR-2026-0002` row, click **Assign Staff** button.
2. Select `Eng. Tariq Al-Mansoori`. Click **Assign Technician**.
3. Status updates automatically to `InspectionAssigned`.

### Step 4: Commercial Quotation & Line Item Builder
1. Navigate to `/admin/quotations`.
2. Click **+ Create Commercial Quotation**.
3. Select Linked Service Request `SR-2026-0001`.
4. Add Line Item 1: *"Electrolux OEM Bearing Replacement"*, Qty: `2`, Price: `450.00 AED`.
5. Add Line Item 2: *"On-Site Technician Labor (4 Hours)"*, Qty: `1`, Price: `600.00 AED`.
6. Set Discount: `100.00 AED`. Grand Total calculates automatically to `1,400.00 AED`.
7. Click **Issue Commercial Quotation**.

### Step 5: QuestPDF Download, Email & WhatsApp Sharing
1. Click **View Detail** on quotation `QT-2026-0001`.
2. Click **Download PDF** ➔ Binary `.pdf` downloads to local machine (`Quotation-QT-2026-0001.pdf`).
3. Click **Email** ➔ Enter recipient email ➔ Click **Dispatch Email** (Dispatches via SMTP).
4. Click **WhatsApp** ➔ Generates formatted `https://wa.me/?text=...` link in new tab.

### Step 6: Generate Immutable Invoice Snapshot
1. On approved quotation detail page, click **Generate Invoice** button.
2. Set Payment Terms: `30 Days`. Click **Generate Immutable Invoice Snapshot**.
3. System creates invoice `INV-2026-0001` and redirects to `/admin/invoices/1`.
4. Verify invoice displays **100% Immutable Snapshot** badge with exact subtotal and grand total.

### Step 7: Update Payment Status & Verify Dashboard KPI
1. Click **Update Payment Status** button.
2. Select status `Paid`. Click **Update Payment Status**.
3. Badge updates to green `Paid`.
4. Return to `/admin/dashboard`. Verify **Total Revenue (AED)** KPI increases and **Outstanding Invoices (AED)** decreases automatically.

---

## ⚠️ H. Known Limitations & Roadmap Boundaries

1. **Public Corporate Website (`/` routes)**: Currently renders structured placeholder layout components. Full public site implementation deferred to **Phase 3K**.
2. **Global UI Micro-Animations & Responsive Polish**: Desktop/tablet/mobile layouts are responsive, but full micro-animations, glassmorphism enhancements, and visual polish are scheduled for **Phase 3L**.
3. **HttpOnly Cookie Auth**: JWT bearer token is stored securely in `localStorage` for SPA development. Production HttpOnly cookie handling is deferred to Phase 2 cloud deployment.

---

## 📌 I. Final Project Milestone State

- **Current Completed Backend Phase**: `Stage 2 Complete (2A through 2K)` ➔ Baseline Tag **`v1.0-backend-complete`**
- **Current Completed Frontend Phase**: `Phase 3A through Phase 3J Complete` ➔ Baseline Tag **`v1.6-frontend-freeze`**
- **Git Repository Status**: 🟢 `On branch main. Your branch is up to date with 'origin/main'. Nothing to commit, working tree clean.`
- **Phase 3K Readiness**: 🟢 **100% READY TO BEGIN PHASE 3K (Public Corporate Website)**.
