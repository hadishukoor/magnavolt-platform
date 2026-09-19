# MAGNAVOLT — UI Design System & Component Guidelines

**Document ID:** `MAGNAVOLT-UI-SYSTEM-2026-V1.0`
**Status:** `CURRENT / AUTHORITATIVE`
**Classification:** Canonical User Interface Standards

---

## 1. Design System Philosophy & Component Tokens

The MAGNAVOLT interface is an enterprise B2B dashboard crafted for high-density information display, visual clarity, and rapid technician interaction in field environments.

### Core Component Principles
1. **Interactive Feedback:** Every button, tab, and card features subtle transition animations (`transition-colors duration-150`, `hover:shadow-md`).
2. **Accessible Contrast:** Text pairings adhere to WCAG 2.1 AA standards (minimum contrast ratio 4.5:1 for body copy).
3. **Consistent Data Display:** Status badges use color-coded pill tags:
   - `PendingReview` / `Draft` $\rightarrow$ Slate / Zinc
   - `InProgress` / `InspectionRequired` $\rightarrow$ Amber
   - `Completed` / `Paid` $\rightarrow$ Emerald
   - `Cancelled` / `Overdue` $\rightarrow$ Rose

---

## 2. Multi-Viewport Responsive Layout Architecture

The user interface is optimized for three canonical responsive breakpoints:

```
[ Desktop Layout: >= 1024px ]
┌──────────────┬────────────────────────────────────────────────────────┐
│ Fixed Sidebar│ Header Topbar (Global Search, Notifications, Profile) │
│ (240px wide) ├────────────────────────────────────────────────────────┤
│              │ Main Content Viewport (Responsive Grid: 12-col)        │
└──────────────┴────────────────────────────────────────────────────────┘

[ Tablet Layout: 768px - 1023px ]
┌───────────────────────────────────────────────────────────────────────┐
│ Header Topbar (Collapsible Sidebar Toggle, Breadcrumbs, Notifications)│
├───────────────────────────────────────────────────────────────────────┤
│ Main Content Viewport (Adaptive 2-column or single column stacking)   │
└───────────────────────────────────────────────────────────────────────┘

[ Mobile Layout: < 768px ]
┌───────────────────────────────────────────────────────────────────────┐
│ Mobile Topbar (Hamburger Toggle, MAGNAVOLT Logo, Profile Avatar)      │
├───────────────────────────────────────────────────────────────────────┤
│ Off-Canvas Sliding Drawer Menu (Touch-friendly tap targets >= 48px)   │
├───────────────────────────────────────────────────────────────────────┤
│ Mobile-First Stream (Single column card stack, swipeable tables)      │
└───────────────────────────────────────────────────────────────────────┘
```

---

## 3. Official Letterhead Preview Architecture

When previewing formal quotations or invoices on screen:
- **Locked Print Width:** The letterhead canvas is locked to standard A4 proportions (`794px` width at 96 DPI).
- **Zoom-to-Fit Viewport (`DocumentPreviewViewport`):** On screens narrower than 794px, an automated `ResizeObserver` calculates `scale = Math.min(1, containerWidth / 794)` and scales the preview smoothly using CSS transforms without horizontal scrolling.

---

## 4. Design Asset Mapping

Figma exports and master screen layouts are cataloged in [`docs/reference/DESIGN_REFERENCE_INDEX.md`](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/reference/DESIGN_REFERENCE_INDEX.md) and archived under `docs/ui/figma/`.
