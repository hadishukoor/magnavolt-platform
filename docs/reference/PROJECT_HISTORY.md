# MAGNAVOLT — Platform Project History & Remediation Chronology

**Document ID:** `MAGNAVOLT-REF-HIST-2026-V1.0`
**Status:** `HISTORICAL RECORD`
**Classification:** Canonical Project History

---

## 1. Project Background & Architectural Origins

The MAGNAVOLT platform originated as an operational initiative for **MAGNAVOLT Technical Services L.L.C - S.P.C** (Trade License `CN-6650361`, Abu Dhabi, UAE). The goal was to replace fragmented paper job cards and manual accounting spreadsheets with a cohesive, enterprise-grade B2B web application.

Initial development established a Clean Architecture backend (.NET 10 Web API + MySQL) and a React 19 Single Page Application. As the application evolved through testing cycles, pre-production forensic audits identified several critical architectural and operational vulnerabilities that required systematic remediation prior to production go-live.

---

## 2. Pre-Production Remediation Milestones (Phase 0 – Phase 10)

Between March and September 2026, an exhaustive remediation roadmap was executed across several focused phases:

### Milestone 1: Critical Security & Configuration Remediation
- **Committed Secrets Elimination:** Hardcoded development JWT secrets and placeholder VAPID keys were purged from `appsettings.json` and git tracking (Commit `a6f3ac3`).
- **Fail-Fast Secret Validation:** Enforced a startup check requiring at least 64 characters (256 bits entropy) for `JwtSettings:Secret` in non-development environments.
- **Production CORS Hardening:** Corrected CORS whitelisting from development localhost ports to the official production HTTPS domains (`magnavoltuae.com`, `app.magnavoltuae.com`) (Commit `8d21482`).

### Milestone 2: Concurrency-Safe Sequence Engine
- **Vulnerability Remediated:** Early code used `CountAsync() + 1` to generate reference numbers, causing collisions during concurrent ticket creation.
- **Remediation:** Built `DocumentSequenceService` utilizing MySQL advisory locks (`GET_LOCK` / `RELEASE_LOCK`) with a 30-second timeout, backed by the `document_sequences` table.

### Milestone 3: Cross-Platform PDF & Font Engineering
- **Vulnerability Remediated:** Linux Docker containers failed to render QuestPDF documents due to missing font libraries and Unicode fallback failures on Arabic text.
- **Remediation:** Installed `fontconfig`, `libfreetype6`, and `libicu-dev` into the backend runtime container, embedding Google Noto Sans and Noto Sans Arabic fonts.

### Milestone 4: Dual-Domain Architecture & Client Routing
- **Architecture Need:** Separate public corporate presentation from internal administrative ERP.
- **Remediation:** Implemented `DomainGuard.tsx` (Commit `acfe2a2`) to enforce client-side domain boundaries between `magnavoltuae.com` and `app.magnavoltuae.com`.

### Milestone 5: Database Pre-Production Baseline Cleanup
- **Operation:** On September 18, 2026, executed a controlled database cleanup purging all 440+ operational test records, test customers, and mock tickets while strictly preserving master corporate coordinates (License `CN-6650361`, `TRN: NULL`, Musaffah 32 Abu Dhabi) and pristine catalog parts.
- **Integrity Verified:** Created pre-cleanup and post-cleanup gzip backups with SHA-256 checksum verification. Initialized 2026 document sequences at 0, resulting in the clean generation of `SR-2026-0001`.

---

## 3. Key Architectural Decision Records (ADRs)

| Decision Reference | Summary of Architectural Decision | Rationale & Outcome |
| :--- | :--- | :--- |
| **ADR-01: In-Place Quick Fix** | Convert tickets in-place rather than creating duplicate records. | Preserves single `SR-YYYY-XXXX` identity across audit logs and linked invoices. |
| **ADR-02: Stateless JWT + Sessions** | Embed `sessionId` in JWT claims while tracking active sessions in `refresh_tokens`. | Combines stateless API performance with instant remote session revocation. |
| **ADR-03: In-Memory PDF Streaming** | Stream QuestPDF byte arrays directly over HTTP; zero disk persistence. | Eliminates server disk exhaustion and prevents unauthorized direct-file URL scraping. |
| **ADR-04: Manual WhatsApp Dispatch** | Generate `wa.me` links with pre-filled text rather than automated bot webhooks. | Ensures human operator oversight on all client communications at zero external API cost. |
| **ADR-05: TRN Absent Status** | Explicitly maintain `TRN = NULL` across all database and letterhead assets. | Complies strictly with UAE Federal Tax Authority rules; company is non-VAT-registered. |
