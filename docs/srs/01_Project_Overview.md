# 01. Project Overview

**Document Code:** SRS-DOC-01  
**Project Name:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C  
**Geography:** United Arab Emirates (UAE)  
**Industry:** Commercial & Industrial Technical Services Platform  
**Document Status:** 🟢 Approved & Frozen Baseline (Planning Phase Complete)  

---

## 1. Executive Summary

Magnavolt Technical Services L.L.C - S.P.C is a commercial technical services entity based in the United Arab Emirates. The company specializes in:
1. **Commercial Laundry Equipment Repair & Maintenance** (washers, barrier washers, tumble dryers, flatwork ironers, steam boilers).
2. **Commercial Laundry & Kitchen Spare Parts Supply**.
3. **Refurbished Machine Inspection & Resale** (Phase 1: Public "Coming Soon" Showcase Page).

The purpose of this project is to implement an integrated, dual-part digital platform comprising:
1. **Public Corporate Website**: Modern corporate web presence showcasing services, a master spare parts catalogue with direct "Order via WhatsApp" capability, a refurbished machine "Coming Soon" showcase, simplified public request status tracking, and capturing customer service requests online.
2. **Internal Operations Admin Dashboard**: Core operational dashboard enabling administrative staff to manage customer profiles, multi-company linkages, registered equipment inventory, service request lifecycles, quotation generation with PDF exports, locked invoice generation, and WhatsApp Web click-to-send dispatching.

---

## 2. Business Objectives

* **Digitize Service Management**: Replace paper job sheets with a 6-state digital lifecycle engine (`Pending Review` → `Inspection Required` → `Quoted` → `In Progress` → `On Hold` → `Completed`).
* **Accelerate Sales & Billing**: Enable rapid creation of official PDF quotations and locked invoices with 5% UAE VAT calculations and AED totals.
* **Enable Direct WhatsApp E-Commerce**: Allow UAE hotel operators and commercial laundries to browse spare parts and click to generate pre-filled WhatsApp Web order requests.
* **Provide Instant Client Tracking**: Allow clients to check job status using their Reference Code (`SR-YYYY-XXXX`) and Phone Number without authenticating.
* **Establish a Lean, High-Yield Foundation**: Build a minimal, reliable Phase 1 core while deferring complex automation, custom CMS editors, and command palettes to Phase 2.

---

## 3. System Scope Boundaries

### 3.1 In-Scope (Lean Phase 1)
* **Public Website (6 Pages + Refurbished Coming Soon)**: Home, About, Services with Before/After gallery, Spare Parts Catalog with WhatsApp ordering, Refurbished Machines "Coming Soon" static showcase, Contact Form, and Simplified Status Tracking.
* **Authentication**: Single administrative credential login issuing secure session authentication tokens and password hashing.
* **Customer & Company Management**: Customer contacts linked to multiple company accounts (`1 Contact` ↔ `N Companies`), TRN 15-digit tax number storage, soft-delete archiving.
* **Equipment Inventory**: Machinery unit profiles (brand, model, serial number) and unit maintenance history timeline drawers.
* **Service Request Lifecycle Engine**: 6-state workflow, priority tags, timestamp logging (`closed_at`).
* **Quotation & Invoice Engine**: Dual line-item binding (Catalog Parts FK OR Custom Free-Text), 5% UAE VAT, revision chaining, official PDF compilation, and WhatsApp Web click-to-send dispatch links.
* **Staff Directory & Dispatch**: Admin list of staff expertise with instant call and WhatsApp dispatch action buttons.
* **Targeted Status-Transition Audit Logging**: Explicit logging of critical status changes in business event logs.

### 3.2 Out-of-Scope (Deferred to Phase 2 / Future)
* 🔵 **Admin Web Content CMS (`ADM-VW-010`)**: Public website content will be stored in a simple configuration source during Phase 1 rather than a CMS. The exact implementation location will be determined during development.
* 🔵 **Command Palette**: Standard top search bar used in Phase 1.
* 🔵 **Interactive Charts & Analytics**: Clean KPI summary cards used in Phase 1.
* 🔵 **Calendar Widgets & Real-time WebSockets**: Clean upcoming visit list view used in Phase 1.
* 🔵 **Meta WhatsApp Cloud API Gateway**: Pre-filled WhatsApp Web click-to-send links used in Phase 1.
* 🔵 **Refurbished Machine Inventory Management**: Public "Coming Soon" static page used in Phase 1.
* 🔵 **Notification Center & Push Alerts**: Static alert banners used in Phase 1.
* 🔵 **Multi-User Staff Roles & Permissions (RBAC)**: Single Admin credential login in Phase 1.
* 🔵 **Advanced Export Center & Custom Reports**: Quotation and Invoice PDF downloads kept in Phase 1.

---

## 4. Key Stakeholders & Actors

* **Public Visitor / Client**: UAE commercial laundry operators, hotel engineers, facility managers.
* **Magnavolt Administrator / Staff**: Internal operations manager, dispatcher, and billing controller.

---

## 5. Technology Stack Cross-Reference

> Technical architecture, frameworks, database DDL schemas, REST API contracts, and deployment pipelines are documented exclusively in **[12. Development Architecture](12_Development_Architecture.md)** and **[08. Database Requirements](08_Database_Requirements.md)**.
