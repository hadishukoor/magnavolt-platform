# MAGNAVOLT — Developer Onboarding & Local Setup Guide

**Document ID:** `MAGNAVOLT-DEV-GUIDE-2026-V1.0`
**Status:** `CURRENT / AUTHORITATIVE`
**Classification:** Development Onboarding Guide

---

## 1. Local Prerequisites

Before setting up MAGNAVOLT locally, ensure the following toolchains are installed:

- **.NET 10 SDK:** Version `10.0.302` or higher (`dotnet --version`)
- **Node.js:** Version `22.x LTS` or higher (`node -v`)
- **Package Manager:** `npm` version 10+
- **Database Engine:** MySQL Server 8.0+ running locally or in Docker
- **IDE:** Visual Studio Code or JetBrains Rider with C# Dev Kit

---

## 2. Local Environment Setup

### 2.1 Clone the Repository
```bash
git clone git@github.com:hadishukoor/magnavolt-platform.git
cd magnavolt-platform
```

### 2.2 Local Database Initialization
Ensure MySQL is running on `127.0.0.1:3306`. Create a local database:
```sql
CREATE DATABASE magnavolt_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2.3 Backend Configuration & Startup
```bash
# Navigate to backend solution and restore packages
cd backend
dotnet restore Magnavolt.sln

# Apply Entity Framework Core database migrations
dotnet ef database update --project src/Magnavolt.Infrastructure --startup-project src/Magnavolt.Api

# Launch the API server
dotnet run --project src/Magnavolt.Api/Magnavolt.Api.csproj
# API server listens on http://localhost:5042
```

### 2.4 Frontend Configuration & Startup
```bash
# In a separate terminal, navigate to frontend
cd frontend
npm ci

# Start the Vite development server
npm run dev
# Web application listens on http://localhost:3000
```

---

## 3. Seed Accounts & Verification Credentials

For local development and feature testing, use the following seeded test accounts:

| Role | Username / Email | Default Password | Specialization |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@magnavoltuae.com` | *(Managed via local seed / vault)* | Full Administrative Access |
| **Technician 1** | `tech.ahmed` | *(Managed via local seed / vault)* | Heavy Machinery & Boilers |
| **Technician 2** | `tech.saif` | *(Managed via local seed / vault)* | Marine & Commercial Laundry |
| **Technician 3** | `tech.faisal` | *(Managed via local seed / vault)* | Electronics & Control Panels |

---

## 4. Feature Change Checklist (Safe Development Protocol)

When adding or modifying any feature in MAGNAVOLT, execute this quality checklist before creating a pull request:

- [ ] **1. Architecture Layering:** Business logic lives in `Magnavolt.Application`, pure entities in `Magnavolt.Core`, controllers in `Magnavolt.Api`.
- [ ] **2. Concurrency Safety:** Document numbering uses `DocumentSequenceService` advisory locks; never use `CountAsync() + 1`.
- [ ] **3. Strict Status Integrity:** Status `InProgress (4)` is never treated as completed; completion requires invoice linkage.
- [ ] **4. Branding Protection:** Use official `<MagnavoltLogo />` component; never use plain text or generic placeholder logos.
- [ ] **5. Responsive Design:** Test layout at Desktop (1440px), Tablet (800px), and Mobile (390px).
- [ ] **6. TypeScript & Build Gates:**
  ```bash
  cd frontend
  npm run lint       # Must return 0 errors, 0 warnings
  npx tsc -b         # Must pass with 0 errors
  npm run build      # Must build in under 3 seconds
  ```
- [ ] **7. Backend Quality Gate:**
  ```bash
  dotnet build backend/Magnavolt.sln
  ```
