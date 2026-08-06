# MAGNAVOLT Technical Services Platform

> **Project Status: Planning Phase Complete (LOCKED BASELINE). Development has not started. Any AI agent working on this repository must not generate application code unless explicitly instructed to begin the implementation phase.**

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (UAE)  
**Project:** Integrated Business Website & Digital Service Management Solution  
**Phase:** 🟢 Planning Phase Complete & Baseline Locked (No Application Code)  

---

## 📌 Master Governance & Source of Truth

> **CRITICAL INSTRUCTION FOR ALL DEVELOPERS & AI AGENTS**:  
> Read **[docs/PROJECT_MASTER.md](docs/PROJECT_MASTER.md)** before performing any work on this repository.

### Priority Hierarchy Rule
If any conflict exists between project components, the following order of precedence strictly applies:
$$\text{PROJECT\_MASTER.md} \longrightarrow \text{SRS (docs/srs/*)} \longrightarrow \text{Architecture} \longrightarrow \text{Database} \longrightarrow \text{API} \longrightarrow \text{Figma UI Reference} \longrightarrow \text{Code}$$

* **Rule**: If visual UI mockups conflict with SRS documentation, **THE SRS ALWAYS TAKES PRECEDENCE**.

---

## 🔒 Final Repository Freeze Policy

> All Phase 1 SRS specifications (`docs/srs/*`), brand token specifications (`#1D293B`, `#E09C47`, `#FFFFFE`), Figma UI export references, and repository structures are **LOCKED & FROZEN**. AI agents MUST NOT rewrite, redesign, or restructure documentation unless explicitly instructed.

---

## 📂 Project Directory Structure

```
MAGNAVOLT/
├── assets/                   # Single Source of Truth for Design & Media Assets
│   ├── logo/                 # Official logo production package
│   │   ├── primary/          # magnavolt-primary.svg / .png / .pdf
│   │   ├── reverse/          # magnavolt-reverse.svg / .png / .pdf
│   │   ├── horizontal/       # magnavolt-horizontal.svg / .png
│   │   ├── icon/             # magnavolt-icon.svg / .png
│   │   ├── source/           # magnavolt-logo-master.svg (Single Editable Master)
│   │   └── README.md
│   ├── images/               # Corporate & equipment brand images
│   ├── ui-icons/             # SVG UI icon sets
│   └── fonts/                # Typography font files (Manrope, Inter)
├── docs/                     # Project Documentation Baseline (LOCKED BASELINE)
│   ├── PROJECT_MASTER.md     # Single Master Governance Blueprint
│   ├── README.md             # Documentation Hub Index
│   ├── srs/                  # Software Requirements Specification (01 to 16)
│   ├── branding/             # Brand Guidelines Documentation
│   │   ├── brand_guidelines.md # Master brand guide
│   │   ├── color_palette.md   # Color token specifications (#1D293B, #E09C47, #FFFFFE)
│   │   ├── typography.md      # Typography specifications
│   │   └── logo-showcase.png  # Brand logo showcase preview
│   ├── ui/                   # Figma UI Reference Exports & Guidelines
│   │   ├── figma/            # Official Figma UI Exports & Reference Guide
│   │   │   ├── desktop/      # Desktop layout assets
│   │   │   ├── mobile/       # Mobile layout assets
│   │   │   ├── MAGNAVOLT_Desktop_UI_v1.0.pdf
│   │   │   ├── MAGNAVOLT_Mobile_UI_v1.0.pdf
│   │   │   └── README.md     # Figma Reference Guide
│   │   └── ui_guidelines.md  # UI Guidelines & Policy
│   ├── technical_architecture/# Technical Architecture Diagrams & Specs
│   └── releases/             # Release Archive
│       └── v1.0-planning/    # Planning release archive
├── frontend/                 # Clean - Pending Implementation Approval (.gitkeep)
│   └── .gitkeep
├── backend/                  # Clean - Pending Implementation Approval (.gitkeep)
│   └── .gitkeep
├── database/                 # Clean - Pending Implementation Approval (.gitkeep)
│   └── .gitkeep
├── Magnavolt_Solution_Proposal.pdf # Original Client Solution Proposal PDF
├── README.md                 # Root Overview & Documentation Guide (THIS FILE)
├── LICENSE                   # Proprietary Software License
└── .gitignore                # Git Exclusions
```

---

## 🎨 Approved Brand Tokens (Single Source of Truth)

* **Primary Navy**: `#1D293B`
* **Accent Orange**: `#E09C47`
* **White**: `#FFFFFE`
* **Headings**: `Manrope`
* **Body**: `Inter`

---

## 📄 License

Proprietary Software — Copyright © 2026 MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C. All rights reserved.
