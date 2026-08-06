# Color Palette Specification

**Document Code:** BRAND-CLR-01  
**Project Name:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C  
**Status:** 🟢 Approved Brand Token Specification  

---

## 1. Overview

The Magnavolt visual design system utilizes a curated color palette tailored for industrial reliability, technical precision, and modern readability across desktop and mobile viewports.

---

## 2. Approved Brand Color Tokens (Single Source of Truth)

| Token Name | Hex Code | RGB | HSL | Usage Standard & UI Application |
|---|---|---|---|---|
| **Primary Navy** | `#1D293B` | `rgb(29, 41, 59)` | `hsl(216, 34%, 17%)` | Dominant brand color. Used for sidebar navigation drawers, top header bars, primary buttons, hero sections, and high-emphasis text headers. |
| **Accent Orange** | `#E09C47` | `rgb(224, 156, 71)` | `hsl(33, 72%, 58%)` | Call-to-action (CTA) highlight color. Used for key action buttons ("Request Service", "Order via WhatsApp"), active selection indicators, status badges, and icon highlights. |
| **Steel Slate** | `#334155` | `rgb(51, 65, 85)` | `hsl(215, 25%, 27%)` | Secondary neutral color. Used for subheadings, body text, table column headers, form field borders, and subtle divider lines. |
| **Background Light**| `#F8FAFC` | `rgb(248, 250, 252)`| `hsl(210, 40%, 98%)` | Main canvas background color for admin dashboard pages and website body section fills. |
| **White** | `#FFFFFE` | `rgb(255, 255, 254)`| `hsl(60, 20%, 100%)` | Container background for data cards, modal dialogs, data tables, dropdown menus, and form input fields. |

---

## 3. Tailwind CSS Color Token Integration (`tailwind.config.js`)

```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        magnavolt: {
          navy: '#1D293B',
          orange: '#E09C47',
          slate: '#334155',
          bg: '#F8FAFC',
          white: '#FFFFFE',
        },
      },
    },
  },
};
```

---

## 4. Design Standards & Contrast Compliance

* **Contrast Standards**: All text rendered on `#1D293B` (Primary Navy) MUST use `#FFFFFE` (White) or `#E09C47` (Accent Orange) to meet WCAG AA contrast standards.
* **No Hardcoded Colors**: Developers must use named Tailwind classes (`bg-magnavolt-navy`, `text-magnavolt-orange`) instead of arbitrary hex codes.
