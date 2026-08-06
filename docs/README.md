# Magnavolt Technical Services — Project Documentation Hub

Welcome to the central documentation repository for **MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C** (UAE).

This documentation hub provides complete architectural specifications, business requirements, UI reference policies, brand guidelines, and development guides for the **Business Website & Digital Service Management Solution**.

---

## 📌 Master Governance & Source of Truth

> **CRITICAL BLUEPRINT**:  
> All developers and AI coding agents MUST read **[PROJECT_MASTER.md](PROJECT_MASTER.md)** first before writing application code.

### Priority Hierarchy Rule
If any conflict exists between documentation components, the following order of precedence strictly applies:
$$\text{PROJECT\_MASTER.md} \longrightarrow \text{SRS (docs/srs/*)} \longrightarrow \text{Architecture} \longrightarrow \text{Database} \longrightarrow \text{API} \longrightarrow \text{Figma UI Reference} \longrightarrow \text{Code}$$

* **Rule**: If visual UI mockups conflict with SRS documentation, **THE SRS ALWAYS TAKES PRECEDENCE**.

---

## 🔒 Final Repository Freeze Policy & Locked Baseline

> **PLANNING PHASE IS COMPLETE**: All Phase 1 SRS specifications (`docs/srs/*`), brand token specifications (`#1D293B`, `#E09C47`, `#FFFFFE`), Figma UI export references, and repository structures are **LOCKED & FROZEN**. AI agents MUST NOT rewrite, redesign, or restructure documentation unless explicitly instructed.

---

## 📁 Repository Documentation Structure

```
docs/
├── PROJECT_MASTER.md                 # 🌟 Single Master Project Blueprint & Governance Rule
├── README.md                         # 📚 This Documentation Hub Index
├── srs/                              # 📄 Software Requirements Specification (01 to 16)
│   ├── 01_Project_Overview.md        # Project summary, goals, scope boundaries, workflow
│   ├── 02_Business_Requirements.md   # Core business requirements (BR-001 to BR-015)
│   ├── 03_System_Domain_Model.md     # Domain entity specs (DM-001 to DM-011) & cardinalities
│   ├── 04_Use_Case_Model.md          # Detailed use cases (UC-001 to UC-015)
│   ├── 05_Functional_Requirements.md # System functional requirements (FR-001 to FR-025)
│   ├── 06_System_State_Machine.md    # State machine diagrams & transition rules
│   ├── 07_Data_Dictionary.md         # Field attributes & entity schemas (13 Entities + 2 Views)
│   ├── 08_Database_Requirements.md   # Physical SQL DDL tables (13 Tables + 2 SQL Views) & ERD
│   ├── 09_API_Specification.md       # RESTful endpoint contracts, schemas, sequence diagrams
│   ├── 10_Website_Requirements.md    # Public website requirements (6 pages + Refurbished + Tracking)
│   ├── 11_Admin_Dashboard_Requirements.md # Admin dashboard specs (10 views + KPI cards)
│   ├── 12_Development_Architecture.md # Tech stack, monorepo structure, 15-step engineering plan
│   ├── 15_Requirements_Traceability_Matrix.md # Bi-directional master traceability matrix (Closed)
│   └── 16_Project_Roadmap.md         # Phased implementation schedule (Phase 1 vs Phase 2)
├── branding/                         # 🏷️ Brand Guidelines Specification
│   ├── brand_guidelines.md           # Master brand guidelines document
│   ├── color_palette.md              # Color token specifications (#1D293B, #E09C47, #FFFFFE)
│   ├── typography.md                 # Typography specifications
│   └── logo-showcase.png             # Logo showcase preview
├── ui/                               # 🎨 Visual UI Reference & Figma Exports
│   ├── figma/                        # Official Figma UI Exports & Reference Guide
│   │   ├── desktop/                  # Desktop layout assets
│   │   ├── mobile/                   # Mobile layout assets
│   │   ├── MAGNAVOLT_Desktop_UI_v1.0.pdf # Desktop UI Export
│   │   ├── MAGNAVOLT_Mobile_UI_v1.0.pdf  # Mobile UI Export
│   │   └── README.md                 # Figma Reference Guide
│   └── ui_guidelines.md              # UI Guidelines & Policy
├── technical_architecture/           # 🏗️ Technical Architecture Diagrams & Specs
└── releases/                         # Release Archive Directory
    └── v1.0-planning/                # Archived Planning Documents
```

---

## 📚 Quick Links to Core Documentation

* 🌟 **Master Blueprint**: [PROJECT_MASTER.md](PROJECT_MASTER.md)
* 📋 **Project Overview**: [srs/01_Project_Overview.md](srs/01_Project_Overview.md)
* 💼 **Business Requirements**: [srs/02_Business_Requirements.md](srs/02_Business_Requirements.md)
* 🗄️ **Database Requirements**: [srs/08_Database_Requirements.md](srs/08_Database_Requirements.md)
* 🌐 **API Specification**: [srs/09_API_Specification.md](srs/09_API_Specification.md)
* 💻 **Website Requirements**: [srs/10_Website_Requirements.md](srs/10_Website_Requirements.md)
* 📊 **Admin Dashboard Specs**: [srs/11_Admin_Dashboard_Requirements.md](srs/11_Admin_Dashboard_Requirements.md)
* 🏗️ **Development Architecture**: [srs/12_Development_Architecture.md](srs/12_Development_Architecture.md)
* 🔗 **Traceability Matrix**: [srs/15_Requirements_Traceability_Matrix.md](srs/15_Requirements_Traceability_Matrix.md)
* 🗺️ **Project Roadmap**: [srs/16_Project_Roadmap.md](srs/16_Project_Roadmap.md)
* 🎨 **UI Guidelines**: [ui/ui_guidelines.md](ui/ui_guidelines.md) | [ui/figma/README.md](ui/figma/README.md)
* 🏷️ **Brand Guidelines**: [branding/brand_guidelines.md](branding/brand_guidelines.md) | [branding/color_palette.md](branding/color_palette.md)
