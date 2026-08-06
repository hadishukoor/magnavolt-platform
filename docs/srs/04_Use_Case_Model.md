# 04. Use Case Model

**Document Code:** SRS-DOC-04  
**Project Name:** Business Website & Digital Service Management Solution  
**Client:** MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C  
**Proposal Date:** 28 July 2026  
**Status:** 🟢 Approved & Frozen Baseline (Planning Phase Complete)  

---

## 1. Purpose

This document defines the formal **Use Case Model** for the Magnavolt Technical Services platform. It identifies system actors, use case boundaries, preconditions, main flow of events, alternative flows, postconditions, priorities, frequencies, failure postconditions, and traceability mappings to business requirements.

---

## 2. System Actors

### 2.1 Primary Actor: `Customer` (External User)
* **Description**: Prospective or existing client facility manager, hotel operator, or commercial laundry owner in the UAE.
* **Access Rights**: Unauthenticated public website access.

### 2.2 Secondary Actor: `Admin / Staff` (Internal User)
* **Description**: Authorized Magnavolt technical support staff operating under administrative credentials.
* **Access Rights**: Authenticated dashboard access.

---

## 3. Master Use Case Index

| Use Case ID | Use Case Title | Primary Actor | Priority | Frequency | Target Module |
|---|---|---|---|---|---|
| `UC-001` | Browse Corporate Website & Services | Customer | Medium | Continuous | Website |
| `UC-002` | Submit Online Service Request | Customer | High | Many / Day | Request Capture |
| `UC-003` | Authenticate into Admin Dashboard | Admin / Staff | High | Daily | Security |
| `UC-004` | Manage Company Accounts | Admin / Staff | High | Daily | Company |
| `UC-005` | Manage Customer Directory | Admin / Staff | High | Daily | Customer |
| `UC-006` | Register Equipment & View History Ledger | Admin / Staff | High | Daily | Fleet History |
| `UC-007` | Process & Update Service Request Status | Admin / Staff | High | Daily | Service Ops |
| `UC-008` | Create Digital Quotation | Admin / Staff | High | Daily | Quotations |
| `UC-009` | Approve Quotation & Unlock Invoicing | Admin / Staff | High | Daily | Quotations |
| `UC-010` | Generate PDF Invoice | Admin / Staff | High | Daily | Billing |
| `UC-011` | Dispatch PDF Invoice via WhatsApp | Admin / Staff | High | Daily | Invoicing |
| `UC-012` | View Targeted Status-Transition Audit Logs| Admin / Staff | Medium | Daily | Audit Logging |
| `UC-013` | Track Service Request Status Online | Customer | High | Daily | Public Tracking |
| `UC-014` | Browse Spare Parts & Order via WhatsApp | Customer | High | Daily | E-Commerce |
| `UC-015` | Manage Staff Directory & Execute Dispatch | Admin / Staff | High | Daily | Dispatch |

---

## 4. Detailed Use Case Specifications

### 4.1 `UC-013`: Track Service Request Status Online
* **Primary Actor**: `Customer`
* **Priority**: High | **Frequency**: Daily
* **Preconditions**: Customer possesses a valid Reference Code (`SR-YYYY-XXXX`) and submitted Phone Number.
* **Main Success Scenario**:
  1. Customer navigates to Public Status Tracking Page (`WEB-PG-007`).
  2. Customer inputs Reference Code and Phone Number.
  3. Customer clicks "Track Status".
  4. System validates credentials against database.
  5. System renders single status summary card displaying Request Reference, Current Status tag, Last Updated timestamp, and direct *"Contact Support via WhatsApp"* button.
* **Failure Postcondition**: Invalid credentials display error message: *"No matching service ticket found for entered reference code and phone number."*

---

### 4.2 `UC-014`: Browse Spare Parts & Order via WhatsApp
* **Primary Actor**: `Customer`
* **Priority**: High | **Frequency**: Daily
* **Preconditions**: Public catalogue contains active spare parts.
* **Main Success Scenario**:
  1. Customer navigates to Spare Parts Catalogue (`WEB-PG-004`).
  2. Customer filters parts by category/brand or searches by keyword.
  3. Customer selects desired part and quantity.
  4. Customer clicks **"Order via WhatsApp"**.
  5. System constructs pre-filled message (Part Name, Part Number, Quantity, Order Code).
  6. System launches WhatsApp Web/App with pre-filled order message directed to Magnavolt's official business number.
* **Postconditions**: WhatsApp conversation initiated with complete order details.

---

### 4.3 `UC-015`: Manage Staff Directory & Execute Dispatch
* **Primary Actor**: `Admin / Staff`
* **Priority**: High | **Frequency**: Daily
* **Preconditions**: Admin is logged into Dashboard.
* **Main Success Scenario**:
  1. Admin opens Staff Directory View (`ADM-VW-009`).
  2. System lists staff members with Name, Phone Number, and Technical Expertise.
  3. Admin clicks **"Send WhatsApp"** next to a staff member.
  4. System pre-fills dispatch message: *"Hey [Staff Name], new service request [Ref Code] assigned at [Location]. Please review."*
  5. System launches WhatsApp Web click-to-send interface.
* **Postconditions**: Instant dispatch message sent to technician.

---

## 5. Phase 2 Deferred Use Cases

* 🔵 **`UC-CMS-P2` (Manage Web Content CMS)**: Admin forms to edit website copy (Phase 1 public website content will be stored in a simple configuration source rather than a CMS. The exact implementation location will be determined during development).
* 🔵 **`UC-CMD-P2` (Execute Quick Command Palette)**: Keyboard command palette (Phase 1 uses top header search bar).
