# MAGNAVOLT Local Development & Setup Guide

**Document ID:** `MAGNAVOLT-DEV-SETUP-2026-V1.0`  
**Status:** `CURRENT / AUTHORITATIVE`  

---

## 1. Prerequisites

Before running the application locally, ensure you have installed:
- **.NET 10 SDK** (`net10.0`, version 10.0.302+)
- **Node.js** (v22.x LTS or higher) and `npm`
- **Docker Desktop** (or MySQL 8.0 local server)
- **Git**

---

## 2. Local Setup & Execution

### 2.1 Database (MySQL 8.0)
Run MySQL 8.0 locally or via Docker:
```bash
docker run -d --name magnavolt-mysql -p 3306:3306 \
  -e MYSQL_ALLOW_EMPTY_PASSWORD=yes \
  -e MYSQL_DATABASE=magnavolt_db \
  mysql:8.0 \
  --character-set-server=utf8mb4 --collation-server=utf8mb4_unicode_ci
```

### 2.2 Backend API (.NET 10)
```bash
cd backend
dotnet restore
dotnet build
dotnet run --project src/Magnavolt.Api/Magnavolt.Api.csproj
```
- API Host will listen on: `http://localhost:5042`
- Verify Health: `curl http://localhost:5042/healthz`
- Verify Readiness: `curl http://localhost:5042/readyz`

### 2.3 Frontend Client (React 19 + Vite 8)
```bash
cd frontend
npm ci
npm run dev
```
- Frontend will listen on: `http://localhost:3000`

---

## 3. Development Test Accounts

The local development seed data provisions standard testing accounts:

| Username | Password | Role | Purpose |
| :--- | :--- | :--- | :--- |
| `admin` | `admin123` | `Admin` | Full administrative, finance, and settings access |
| `tech.ahmed` | `admin123` | `Technician` | Lead field engineer (Staff ID 1) |
| `tech.saif` | `admin123` | `Technician` | Field technician (Staff ID 2) |
| `tech.faisal`| `admin123` | `Technician` | Field technician (Staff ID 3) |

---

## 4. Development Invariants

1. **Zero Hardcoded Secrets:** Never commit passwords, private keys, or tokens.
2. **Zero Fake TRNs:** MAGNAVOLT does not possess a TRN; never insert or hardcode test TRN values for the company.
3. **Sequential Numbers:** Always allocate document IDs via `IDocumentSequenceService` rather than naive row counting.
4. **Clean Quality Gate:** Before pushing code, run:
   ```bash
   dotnet build backend/Magnavolt.sln
   cd frontend && npx tsc -b && npm run build && npm run lint
   ```
