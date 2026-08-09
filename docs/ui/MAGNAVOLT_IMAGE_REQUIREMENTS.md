# MAGNAVOLT — Public Website Image Requirement & Placement Specification

**Company:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (Dubai & Abu Dhabi, UAE)  
**Document Code:** SPEC-IMG-2026-01  
**Target Scope:** Public Website (5 Approved Routes: `/`, `/about`, `/services`, `/request-service`, `/contact`)  
**Design Reference Index:** [`docs/DESIGN_REFERENCE_INDEX.md`](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/DESIGN_REFERENCE_INDEX.md)  
**Status:** 🟢 Final Specification & Placement Plan (Ready for Supplied Assets Insertion)

---

## 1. Executive Summary & Total Image Count

This document defines the complete asset inventory, resolution specifications, composition requirements, file naming convention, and placement mapping for all public website images.

### 📊 Summary Totals
- **Total Required Image Slots:** 13
- **Total Unique Asset Files:** 11
- **Total Reusable Asset Files:** 2
- **Dubai / UAE Cityscape Images:** 2
- **Technical Equipment / Machinery Images:** 6
- **Male Technician / Engineer Images:** 3 (Strictly ZERO women)
- **Destination Directory:** `frontend/public/images/website/`

---

## 2. Page-by-Page Image Breakdown

| Page Route | Page Name | Required Image Slots | Primary Image Subject Focus |
| :--- | :--- | :---: | :--- |
| `/` | Corporate Home | **5** | Industrial laundry facility, washer-extractors, kitchen machinery, spare parts, male technician |
| `/about` | About Us | **3** | Plant floor, male electrician on control cabinet, male engineer supervisor |
| `/services` | Specialist Services | **3** | Commercial laundry equipment line, flatwork ironer drive gears, diagnostic inspection |
| `/request-service` | Request Service | **1** | Location / technical inspection backdrop |
| `/contact` | Contact Us | **1** | UAE (Dubai & Abu Dhabi) commercial skyline panoramic banner |

---

## 3. Complete Image Asset Inventory Table

| Image ID | Page | Section | Position / Container | Required Subject | Image Category | Orientation | Aspect Ratio | Min Resolution | Preferred Resolution | Reuse Policy | Target Filename |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **H01** | `/` | Hero Banner | Background Overlay | Commercial industrial laundry facility / machinery floor | Industrial Facility | Landscape | `21:9` | `1920 × 820` | `2560 × 1080` | **MUST BE UNIQUE** | `magnavolt-home-hero.jpg` |
| **H02** | `/` | Capabilities | Card 01 (Laundry Repair) | Commercial washer-extractor / laundry machinery | Equipment Photo | Landscape | `16:9` | `800 × 450` | `1200 × 675` | **MUST BE UNIQUE** | `magnavolt-home-laundry.jpg` |
| **H03** | `/` | Capabilities | Card 02 (Kitchen Services) | Stainless-steel commercial kitchen machinery / equipment | Equipment Photo | Landscape | `16:9` | `800 × 450` | `1200 × 675` | **MUST BE UNIQUE** | `magnavolt-home-kitchen.jpg` |
| **H04** | `/` | Capabilities | Card 03 (Spare Parts) | OEM spare parts (valves, heating bars, VFD board, Nomex felt) | Component Photo | Landscape | `16:9` | `800 × 450` | `1200 × 675` | **MUST BE UNIQUE** | `magnavolt-home-parts.jpg` |
| **H05** | `/` | Showcase Grid | Left Feature Container | Male technician inspecting industrial machinery with tablet | Male Technician | Landscape | `16:10` | `1200 × 750` | `1600 × 1000` | **MUST BE UNIQUE** | `magnavolt-home-audit.jpg` |
| **A01** | `/about` | Hero Banner | Full-width Container | Large-scale commercial engineering plant & machinery floor | Plant Floor | Landscape | `21:9` | `1920 × 820` | `2560 × 1080` | **MUST BE UNIQUE** | `magnavolt-about-hero.jpg` |
| **A02** | `/about` | Our Mission | Right Framed Box | Male electrician inspecting electrical control box wiring | Male Technician | Landscape | `4:3` | `1000 × 750` | `1200 × 900` | **MUST BE UNIQUE** | `magnavolt-about-mission.jpg` |
| **A03** | `/about` | Leadership Grid | Middle Photo Box | Male technical field engineer supervisor in safety hardhat | Male Engineer | Portrait/Square | `4:3` / `1:1` | `800 × 600` | `1000 × 750` | **MUST BE UNIQUE** | `magnavolt-about-engineer.jpg` |
| **S01** | `/services` | Featured 01 | Right Column Box | Commercial washer-extractor equipment line in operation | Equipment Photo | Landscape | `16:9` | `1200 × 675` | `1600 × 900` | **MUST BE UNIQUE** | `magnavolt-services-laundry.jpg` |
| **S02** | `/services` | Service 02 | Card 02 Top Box | Flatwork ironer mechanical rolls, Nomex felt, or drive belts | Equipment Photo | Landscape | `16:9` | `800 × 450` | `1200 × 675` | **MUST BE UNIQUE** | `magnavolt-services-ironer.jpg` |
| **S03** | `/services` | Service 03 | Card 03 Top Box | Male technician performing preventive diagnostic audit | Male Technician | Landscape | `16:9` | `800 × 450` | `1200 × 675` | **MUST BE UNIQUE** | `magnavolt-services-sla.jpg` |
| **R01** | `/request-service` | Sidebar | Map/Location Overlay | Subtle UAE commercial engineering location backdrop | Location Backdrop | Landscape | `16:9` | `600 × 338` | `800 × 450` | **CAN REUSE C01** | `magnavolt-request-location.jpg` |
| **C01** | `/contact` | Location Banner | Full-width Bottom Box | Dubai Sheikh Zayed Road & Abu Dhabi commercial skyline | UAE Cityscape | Panoramic | `21:9` | `1600 × 680` | `2560 × 1080` | **MUST BE UNIQUE** | `magnavolt-contact-skyline.jpg` |

---

## 4. Specific Content, Composition & Crop Directives

### 📸 A. Technical Equipment & Machinery Images (6 Assets)
- **H01 (Home Hero Background)**: Wide horizontal composition of an industrial commercial machinery floor. Main equipment positioned on the right side to leave negative space on the left for the dark overlay and white text headline.
- **H02 (Home Laundry Capability)**: Sharp focus on commercial washer-extractor machines.
- **H03 (Home Kitchen Capability)**: Stainless-steel industrial kitchen equipment or refrigeration unit.
- **H04 (Home Parts Supply)**: Industrial spare components (valves, heating bars, VFD boards) arranged cleanly.
- **S01 (Services Featured Laundry)**: Clear view of heavy industrial washing machinery in a commercial laundry setting.
- **S02 (Services Flatwork Ironer)**: Focus on industrial flatwork ironer mechanical rollers, felt padding, or drive belt assembly.

### 👷 B. People / Technician Images (3 Assets — Strictly NO Women)
- **H05 (Home Showcase Audit)**: Professional male technician in safety gear inspecting machinery with a tablet or multimeter.
- **A02 (About Mission Control)**: Professional male electrician wearing safety glasses/gloves working on an electrical control box panel.
- **A03 (About Leadership Engineer)**: Professional male technical field supervisor wearing a hardhat and safety vest in an industrial setting.

### 🌇 C. UAE Geographic Identity Images (2 Assets)
- **C01 (Contact Location Banner)**: Wide panoramic view of modern Dubai or Abu Dhabi commercial skyline (Sheikh Zayed Road, Al Reem Island, or Downtown Dubai architecture). Must feel corporate, established, and geographic—not touristy.
- **R01 (Request Service Sidebar)**: Subtle aerial or architectural backdrop supporting Dubai/Abu Dhabi headquarters location.

---

## 5. Directory Structure for Supplied Assets

Place all supplied image files in the following public directory structure inside the project workspace:

```
frontend/public/images/website/
├── home/
│   ├── magnavolt-home-hero.jpg
│   ├── magnavolt-home-laundry.jpg
│   ├── magnavolt-home-kitchen.jpg
│   ├── magnavolt-home-parts.jpg
│   └── magnavolt-home-audit.jpg
├── about/
│   ├── magnavolt-about-hero.jpg
│   ├── magnavolt-about-mission.jpg
│   └── magnavolt-about-engineer.jpg
├── services/
│   ├── magnavolt-services-laundry.jpg
│   ├── magnavolt-services-ironer.jpg
│   └── magnavolt-services-sla.jpg
├── request-service/
│   └── magnavolt-request-location.jpg
└── contact/
    └── magnavolt-contact-skyline.jpg
```

---

## 6. Image Mapping & Insertion Plan

When you provide the files in `frontend/public/images/website/`, the frontend code will map them directly as follows:

| Filename | Component Target | JSX Location / Container |
| :--- | :--- | :--- |
| `magnavolt-home-hero.jpg` | `PublicHome.tsx` | Hero Banner Background Overlay (`backgroundImage`) |
| `magnavolt-home-laundry.jpg` | `PublicHome.tsx` | Core Capability Card 01 Top Image |
| `magnavolt-home-kitchen.jpg` | `PublicHome.tsx` | Core Capability Card 02 Top Image |
| `magnavolt-home-parts.jpg` | `PublicHome.tsx` | Core Capability Card 03 Top Image |
| `magnavolt-home-audit.jpg` | `PublicHome.tsx` | Showcase Grid Left Feature Container (`<img src="..." />`) |
| `magnavolt-about-hero.jpg` | `PublicAbout.tsx` | Hero Full-width Container (`<img src="..." />`) |
| `magnavolt-about-mission.jpg` | `PublicAbout.tsx` | Mission Right Framed Box (`<img src="..." />`) |
| `magnavolt-about-engineer.jpg` | `PublicAbout.tsx` | Leadership Grid Middle Photo Container (`<img src="..." />`) |
| `magnavolt-services-laundry.jpg` | `PublicServices.tsx` | Featured Service 01 Right Column (`<img src="..." />`) |
| `magnavolt-services-ironer.jpg` | `PublicServices.tsx` | Service Card 02 Top Image (`<img src="..." />`) |
| `magnavolt-services-sla.jpg` | `PublicServices.tsx` | Service Card 03 Top Image (`<img src="..." />`) |
| `magnavolt-request-location.jpg` | `PublicRequestService.tsx` | Sidebar Location Overlay (`<img src="..." />`) |
| `magnavolt-contact-skyline.jpg` | `PublicContact.tsx` | Location Aerial Banner (`<img src="..." />`) |

---

## 🔒 Execution Safeguards
- **Zero Layout Changes**: The component containers, aspect ratios, grid columns, and typography remain 100% untouched.
- **Zero API / Workflow Changes**: `POST /api/public/inquiry` and `GET /api/public/company` integrations remain fully functional.
