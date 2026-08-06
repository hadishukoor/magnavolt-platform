# UI Reference Guidelines & Policy

**Document Code:** UI-DOC-01  
**Project Name:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C  
**Status:** 🟢 Active UI Policy (Planning Phase Complete)  

---

## 1. Design Source

The approved UI reference is maintained in **Figma**.

Desktop and Mobile layouts are exported from Figma into `docs/ui/figma/` (`MAGNAVOLT_Desktop_UI_v1.0.pdf` and `MAGNAVOLT_Mobile_UI_v1.0.pdf`).

The UI is a visual reference only.

Business logic is defined exclusively by the **Software Requirements Specification (SRS)** (`docs/srs/*`).

If any difference exists between the UI and the SRS, **the SRS always takes precedence**.

---

## 2. UI Policy & Scope Alignment

The Figma designs are visual references.

Developers may improve spacing, responsiveness, accessibility, component consistency, and usability without changing the approved business workflow.

### Lean Phase 1 Scope Adjustments:
* **Admin Overview Dashboard**: Simplified to clean KPI summary cards, pending requests table, upcoming visits list, and recent activity feed. Interactive charts, multi-axis analytics, calendar widgets, and command palettes shown in visual mockups are deferred to Phase 2.
* **Public Status Tracking**: Simplified to a single status summary card displaying Request ID, Current Status, Last Updated timestamp, and a direct WhatsApp contact link. Interactive multi-stage timeline visualizations are deferred to Phase 2.
* **Refurbished Machines Page**: Rendered as a clean static "Coming Soon" showcase page with short description and *"Inquire via WhatsApp"* button. Admin inventory management drawers are deferred to Phase 2.
* **Web Content CMS**: Admin CMS editor forms are deferred to Phase 2. Public website content will be stored in a simple configuration source during Phase 1 rather than a CMS. The exact implementation location will be determined during development.

If a conflict exists between Figma and the SRS, **the SRS always wins**.

---

## 3. Visual Guidelines & Approved Palette

* **Primary Navy**: `#1D293B`
* **Accent Orange**: `#E09C47`
* **Steel Slate**: `#334155`
* **Background Light**: `#F8FAFC`
* **White**: `#FFFFFE`
* **Headings**: `Manrope`
* **Body Text**: `Inter`

> **Golden Rule**:  
> **The UI is inspiration. The SRS is specification.**
