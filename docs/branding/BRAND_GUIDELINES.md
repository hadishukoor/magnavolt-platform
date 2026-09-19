# MAGNAVOLT — Official Brand Guidelines & Corporate Identity

**Document ID:** `MAGNAVOLT-BRAND-GUIDE-2026-V1.0`
**Status:** `CURRENT / AUTHORITATIVE`
**Classification:** Canonical Branding Standards
**Jurisdiction:** Abu Dhabi / Dubai, United Arab Emirates

---

## 1. Corporate Identity & Legal Specifications

All outward-facing communications, software interfaces, official letterheads, quotations, invoices, and vehicle signage must strictly conform to these corporate coordinates:

- **Full Legal Entity Name:** `MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C`
- **Short Name / Brand:** `MAGNAVOLT` / `MAGNAVOLT Technical Services`
- **Trade License Number:** `CN-6650361` (Commercial License, Abu Dhabi Department of Economic Development)
- **Tax Registration Number (TRN):** `NULL` (Confirmed non-VAT registered; do not display or populate false TRN)
- **Headquarters Address:** `Musaffah 32, Abu Dhabi, United Arab Emirates`
- **Official Contact Phone:** `+971 55 962 0032`
- **Official Contact Email:** `admin@magnavoltuae.com`
- **Official Domains:**
  - Public Website: `https://magnavoltuae.com` / `https://www.magnavoltuae.com`
  - Operations Portal: `https://app.magnavoltuae.com`

---

## 2. Official Logo Assets

The official brand marks are located in `assets/branding/logos/`:

```
assets/branding/logos/
├── horizontal/
│   ├── magnavolt-logo-horizontal-dark.png   # Dark variant for light backgrounds
│   └── magnavolt-logo-horizontal-light.png  # Light variant for dark headers
├── stacked/
│   ├── magnavolt-logo-stacked-dark.png      # Stacked badge for formal documents
│   └── magnavolt-logo-stacked-light.png     # Stacked badge for dark backdrops
└── icons/
    ├── magnavolt-icon-dark.svg              # Scalable vector bolt icon (dark)
    └── magnavolt-icon-light.svg             # Scalable vector bolt icon (light / favicon)
```

> [!IMPORTANT]
> **Strict Branding Governance:** Always use the official `<MagnavoltLogo />` component in the frontend. Never replace the logo with generic text, unstyled placeholders, or third-party electric bolt icons.

---

## 3. Official Color Palette

MAGNAVOLT utilizes an industrial, high-trust color palette reflecting electro-mechanical precision:

| Color Role | Color Name | Hex Code | Tailwind Token | Visual Usage |
| :--- | :--- | :---: | :--- | :--- |
| **Primary Brand** | Magnavolt Cyan | `#06B6D4` | `cyan-500` | Primary accents, interactive buttons, active tabs |
| **Primary Hover** | Deep Cyan | `#0891B2` | `cyan-600` | Button hover states, active borders |
| **Secondary Accent**| Industrial Amber | `#F59E0B` | `amber-500` | InProgress badges, warnings, urgent highlights |
| **Success Status** | Emerald Green | `#10B981` | `emerald-500` | Completed tickets, paid invoices, approved quotes |
| **Danger Status** | Vivid Rose | `#F43F5E` | `rose-500` | Overdue balances, cancellations, error states |
| **Dark Backdrop** | Deep Slate | `#0F172A` | `slate-900` | Admin sidebar, topbars, dark mode cards |
| **Surface Neutral**| Pure White / Light | `#FFFFFF` / `#F8FAFC` | `white` / `slate-50` | Primary page canvas, card backgrounds |

---

## 4. Typography Standards

- **Primary Western Font:** `Inter`, `system-ui`, `-apple-system`, `sans-serif`
- **Arabic Script Font:** `Noto Sans Arabic`, `Cairo`, `sans-serif`
- **Monospace Code/Ref:** `JetBrains Mono`, `ui-monospace`, `monospace` (for reference codes: `SR-2026-0001`, `INV-2026-0001`)
