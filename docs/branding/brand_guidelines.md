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

## 4. Production Asset Package (`assets/logo/`)

All physical production logo files are organized centrally in the root `assets/logo/` directory:

```
assets/logo/
├── primary/
│   ├── magnavolt-primary.svg
│   ├── magnavolt-primary.png
│   └── magnavolt-primary.pdf
│
├── reverse/
│   ├── magnavolt-reverse.svg
│   ├── magnavolt-reverse.png
│   └── magnavolt-reverse.pdf
│
├── horizontal/
│   ├── magnavolt-horizontal.svg
│   ├── magnavolt-horizontal.png
│   ├── magnavolt-horizontal-reverse.svg
│   └── magnavolt-horizontal-reverse.png
│
├── icon/
│   ├── magnavolt-icon.svg
│   ├── magnavolt-icon.png
│   ├── magnavolt-icon-reverse.svg
│   └── magnavolt-icon-reverse.png
│
├── source/
│   └── magnavolt-logo-master.svg   # Single Editable Vector Master Source
│
└── README.md                         # Asset Package Guide
```

1. **Primary Logo (`primary/`)**: Standard version for light canvas (`#FFFFFE`) and legal documents.
2. **Reverse Logo (`reverse/`)**: White/accent version for dark header bars (`#1D293B` Primary Navy).
3. **Horizontal Variants (`horizontal/`)**: Low-height header navigation and mobile action headers.
4. **Icon Variants (`icon/`)**: Square brand emblem for favicons, mobile app launchers, and avatar badges.
5. **Master Vector Source (`source/`)**: Editable master source vector file (`magnavolt-logo-master.svg`).
