# Magnavolt Master Brand Guidelines

**Document Code:** BRAND-DOC-01  
**Entity Name:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C  
**Status:** 🟢 Approved Master Brand Specification (FROZEN)  

---

## 1. Brand Identity Overview

Magnavolt Technical Services represents reliability, technical precision, and industrial expertise in commercial laundry and kitchen machinery repair throughout the United Arab Emirates. The visual design system reflects strength, cleanliness, and professionalism.

---

## 2. Approved Brand Colors (Single Source of Truth)

The approved brand colors must be used consistently across Website, Admin Dashboard, Mobile UI, Marketing Assets, Documentation, and Future Design Work:

* **Primary Navy**: `#1D293B` — Used for primary headers, navigation backgrounds, dark cards.
* **Accent Orange**: `#E09C47` — Used for call-to-action buttons, key highlights, active tags.
* **White**: `#FFFFFE` — Used for card fills, light backgrounds, and high-contrast text.

---

## 3. Brand Documentation Modules

This master brand guidelines document is supported by detailed brand specifications:

* 🎨 **[Color Palette Specification](color_palette.md)**: Color tokens (`#1D293B`, `#E09C47`, `#334155`, `#F8FAFC`, `#FFFFFE`), RGB/HSL values, contrast standards, and Tailwind CSS configuration rules.
* ✍️ **[Typography Specification](typography.md)**: Font families (`Manrope` for headings, `Inter` for body copy), font weights, line height scales, and Next.js font setup.
* 🖼️ **Logo Showcase Preview**: `docs/branding/logo-showcase.png`

---

## 4. Production Asset Package (`assets/branding/logos/`)

All physical production logo files are organized centrally in the root `assets/branding/logos/` (and mirrored in `frontend/public/assets/branding/logos/`):

```
assets/branding/logos/
├── horizontal/
│   ├── magnavolt-logo-horizontal-dark.svg    # Dark navy logo for light canvas
│   ├── magnavolt-logo-horizontal-dark.png    # High-resolution PNG for light canvas
│   ├── magnavolt-logo-horizontal-light.svg   # White/reverse logo for dark headers
│   └── magnavolt-logo-horizontal-light.png   # High-resolution PNG for dark headers
│
├── stacked/
│   ├── magnavolt-logo-stacked-dark.svg       # Dark navy stacked logo for light canvas
│   ├── magnavolt-logo-stacked-dark.png       # High-resolution stacked PNG
│   ├── magnavolt-logo-stacked-light.svg      # White/reverse stacked logo for dark canvas
│   └── magnavolt-logo-stacked-light.png      # High-resolution stacked PNG
│
└── icons/
    ├── magnavolt-icon-dark.svg               # Dark navy brand emblem
    ├── magnavolt-icon-dark.png               # High-resolution dark emblem PNG
    ├── magnavolt-icon-light.svg              # White/reverse brand emblem with gold accent
    └── magnavolt-icon-light.png              # High-resolution light emblem PNG
```

1. **Horizontal Variants (`horizontal/`)**: Primary logo for website headers, navigation, legal documents, and portals.
2. **Stacked Variants (`stacked/`)**: Centered vertical layouts, splash covers, document covers, and official letterhead stationery.
3. **Icon Variants (`icons/`)**: Standalone lightning M emblem for collapsed sidebars, document badges, favicons, and app launchers.
