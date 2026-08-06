# Figma Design Reference

**Document Code:** UI-FIGMA-01  
**Project Name:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C  
**Status:** 🟢 Active Design Reference (Planning Phase Complete)  

---

## 1. Overview

This folder contains the official UI reference for the Magnavolt project.

Included export references:
* **Desktop UI Export**: `MAGNAVOLT_Desktop_UI_v1.0.pdf`
* **Mobile UI Export**: `MAGNAVOLT_Mobile_UI_v1.0.pdf`

---

## 2. Design Scope & Boundaries

### These files define:
* branding
* spacing
* colors (`#1D293B`, `#E09C47`, `#334155`, `#F8FAFC`, `#FFFFFE`)
* typography (`Manrope`, `Inter`)
* layout
* component appearance

### Lean Phase 1 Scope Adjustments:
* **Dashboard Widgets**: Interactive charts and calendar widgets shown in mockups are simplified to KPI stat cards and upcoming visit list views.
* **Command Palette**: Command palette is deferred to Phase 2; top header features standard search bar in Phase 1.
* **Public Status Tracking**: Multi-step interactive timeline widget is simplified to a single status summary card.
* **Refurbished Machines**: Rendered as a static "Coming Soon" showcase page.
* **Web Content CMS**: Admin CMS editor forms are deferred to Phase 2; public website content will be stored in a simple configuration source during Phase 1 rather than a CMS. The exact implementation location will be determined during development.

### These files do NOT define:
* business logic
* validation rules
* workflows
* API behavior
* database structure

---

## 3. Implementation Hierarchy

Implementation must always follow this strict priority order:

```
PROJECT_MASTER.md
       ↓
Software Requirements Specification (docs/srs/*)
       ↓
Development Architecture (docs/srs/12_Development_Architecture.md)
       ↓
Database Requirements (docs/srs/08_Database_Requirements.md)
       ↓
API Specification (docs/srs/09_API_Specification.md)
       ↓
Figma UI Reference (docs/ui/figma/*)
```
