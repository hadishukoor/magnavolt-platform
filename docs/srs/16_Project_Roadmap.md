# 16. Project Roadmap

**Document Code:** SRS-DOC-16  
**Project Name:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C  
**Document Status:** 🟢 Approved & Frozen Baseline (Planning Phase Complete)  

---

## 1. Executive Summary

This document outlines the phased release strategy for the Magnavolt Technical Services Platform. Phase 1 is optimized as a lean, low-risk, high-impact release establishing core operational service tracking, PDF quotation/invoice generation, WhatsApp Web dispatch, and public client acquisition. Complex automated gateways, custom CMS editors, and command palettes are deferred to Phase 2.

---

## 2. Phase 1: Lean Operational Release (Current Baseline)

* 🟢 **Public Corporate Website**: 6 responsive pages (Home, About, Services with Before/After gallery, Spare Parts Catalog, Contact Form, Simplified Status Tracking) + Refurbished Machines "Coming Soon" static showcase page.
* 🟢 **Authentication**: Single administrative credential login issuing secure session authentication tokens and password hashing.
* 🟢 **Customer & Company Management**: Customer directory, multi-company account linkage (`1 Contact` ↔ `N Companies`), 15-digit TRN tax number records, soft-delete archiving.
* 🟢 **Equipment Fleet Inventory**: Machinery unit profiles and maintenance history timeline drawer (`vw_equipment_history`).
* 🟢 **Service Request Lifecycle Engine**: 6-state workflow (`Pending Review` → `Inspection Required` → `Quoted` → `In Progress` → `On Hold` → `Completed`), priority tags, timestamp logging (`closed_at`).
* 🟢 **Quotation Generator Engine**: Dual line-item binding (Catalog Parts FK OR Custom Free-Text), commercial pricing calculations, revision chaining, and PDF downloads.
* 🟢 **Invoice Generator & WhatsApp Web Dispatch**: Automated locked PDF invoice compilation with payment terms (`Net 30 Days`) and pre-filled WhatsApp Web click-to-send message links.
* 🟢 **Staff Directory & Dispatch Triggers**: Staff table view with instant call and WhatsApp Web dispatch action triggers.
* 🟢 **Master Spare Parts Catalogue & WhatsApp E-Commerce**: Public catalogue browsing with pre-filled WhatsApp Web order request links.
* 🟢 **Simplified Public Tracking Portal**: Public lookup returning a single summary status card displaying Request ID, Current Status, Last Updated timestamp, and direct WhatsApp contact link.
* 🟢 **Targeted Status-Transition Audit Logging**: Explicit service-level logging of critical status changes in `audit_logs`.

---

## 3. Phase 2: Advanced Automation & Expansion (Deferred Scope)

* 🔵 **Admin Web Content CMS (`ADM-VW-010` / `FR-020`)**: Custom web CMS forms for hero text and service updates.
* 🔵 **Command Palette**: Keyboard shortcut command palette in Admin header.
* 🔵 **Interactive Analytics & Dashboard Charts**: Multi-axis charting dashboards.
* 🔵 **Calendar Widgets & Real-time WebSockets**: Site visit calendar widgets and real-time push alerts.
* 🔵 **Automated Meta WhatsApp Cloud API Gateway**: Paid automated gateway API messaging.
* 🔵 **Refurbished Machine Inventory Management**: Dedicated database entity, admin CRUD, and stock management.
* 🔵 **Notification Center & Push Alerts**: Notification drawer and push alert triggers.
* 🔵 **Multi-User Staff Roles & Permissions (RBAC)**: Multi-user role management and permission matrix.
* 🔵 **Advanced Export Center & Custom Reports**: Export center beyond Quotation and Invoice PDF downloads.
