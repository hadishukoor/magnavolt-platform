# Typography Specification

**Document Code:** BRAND-TYP-01  
**Project Name:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C  
**Status:** 🟢 Approved Typography Specification  

---

## 1. Overview

The Magnavolt typography system utilizes two Google Fonts: **Manrope** for display headings and **Inter** for body text and data elements. Font files are stored centrally in `assets/fonts/`.

---

## 2. Font Families

### 2.1 Heading Font Family: `Manrope`
* **Google Fonts Family**: `Manrope`
* **Weights**: `600` (SemiBold), `700` (Bold), `800` (ExtraBold)
* **Application**: Applied to all section titles, page headers (`<h1>` through `<h6>`), hero banners, modal titles, and dashboard metric numbers.
* **Characteristics**: Clean, geometric, authoritative sans-serif design suited for technical industrial branding.

### 2.2 Body Font Family: `Inter`
* **Google Fonts Family**: `Inter`
* **Weights**: `400` (Regular), `500` (Medium), `600` (SemiBold)
* **Application**: Applied to body copy, form labels, data table cells, button text, toast messages, and public text paragraphs.
* **Characteristics**: Highly legible, multi-weight screen font optimized for data density and mobile interfaces.

---

## 3. Typographic Hierarchy & Scale

| Style Level | Font Family | Size | Weight | Line Height | Application |
|---|---|---|---|---|---|
| **Display H1** | `Manrope` | `36px` / `2.25rem` | `800` (ExtraBold) | `1.2` | Hero headlines, main page titles |
| **Heading H2** | `Manrope` | `28px` / `1.75rem` | `700` (Bold) | `1.3` | Section headings, dashboard card titles |
| **Subheading H3**| `Manrope` | `20px` / `1.25rem` | `600` (SemiBold) | `1.4` | Subsection titles, modal headers |
| **Body Large** | `Inter` | `16px` / `1.00rem` | `400` / `500` | `1.5` | Lead paragraphs, key feature cards |
| **Body Regular**| `Inter` | `14px` / `0.875rem` | `400` (Regular) | `1.5` | Form inputs, table cells, general text |
| **Caption / Small**| `Inter` | `12px` / `0.75rem` | `500` (Medium) | `1.4` | Table column headers, badges, timestamps |

---

## 4. Web Font Import Standard (`frontend/src/app/layout.tsx`)

```typescript
import { Manrope, Inter } from 'next/font/google';

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  weight: ['600', '700', '800'],
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  weight: ['400', '500', '600'],
});
```
