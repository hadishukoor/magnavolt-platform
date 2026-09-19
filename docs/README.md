# MAGNAVOLT Platform Documentation Index

**System:** MAGNAVOLT Technical Services L.L.C - S.P.C
**Document ID:** `MAGNAVOLT-DOC-INDEX-2026-V2.0`
**Status:** `CURRENT / AUTHORITATIVE`
**Jurisdiction:** Abu Dhabi / Dubai, United Arab Emirates
**Commercial License:** `CN-6650361`

---

## 1. Start Here

Welcome to the canonical engineering documentation for the MAGNAVOLT platform. The documentation is organized into clear domain categories:

- **[Business Requirements](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/requirements/BUSINESS_REQUIREMENTS.md):** Commercial context, problems solved, user roles, corporate coordinates.
- **[System Architecture](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/architecture/ARCHITECTURE.md):** Clean Architecture, high-level topology, component communications.
- **[Developer Onboarding](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/development/DEVELOPMENT_GUIDE.md):** Local environment setup, test accounts, safe development checklist.
- **[Production Deployment](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/deployment/PRODUCTION_DEPLOYMENT.md):** Authoritative 32-section infrastructure specification and host topology.
- **[Operations Guide](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/operations/OPERATIONS_GUIDE.md):** Day-to-day operations, service monitoring, log inspection, and health probes.
- **[Security Model](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/security/SECURITY.md):** Authentication, RBAC policies, CORS, defensive headers, 12 security prohibitions.
- **[Testing Strategy](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/development/TESTING_GUIDE.md):** Quality gates, 20-scenario reconciliation suite, browser QA.
- **[Post-Production Operations](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/operations/POST_PRODUCTION_OPERATIONS.md):** Post-launch operational maintenance, server health, SEO, and business monitoring.

---

## 2. Canonical Documentation Map (20 Master Documents)

```
docs/
├── README.md                                  # Master Documentation Index (THIS FILE)
│
├── architecture/
│   ├── ARCHITECTURE.md                        # Clean Architecture, .NET 10 & React 19 topology
│   ├── APPLICATION_STRUCTURE.md               # Repository map, layers, directory roles
│   └── DATA_FLOW.md                           # Business workflows, state machine, financial lifecycle
│
├── requirements/
│   ├── BUSINESS_REQUIREMENTS.md               # Commercial requirements, user roles, corporate identity
│   └── SYSTEM_REQUIREMENTS.md                 # Functional modules, entities, constraints
│
├── development/
│   ├── DEVELOPMENT_GUIDE.md                   # Local setup, test accounts, feature checklist
│   └── TESTING_GUIDE.md                       # Verification strategy, 20-scenario suite, browser QA
│
├── deployment/
│   ├── PRODUCTION_DEPLOYMENT.md               # Canonical 32-section production infrastructure guide
│   └── DEPLOYMENT_OPERATIONS.md               # Actionable deployment runbook, restarts, rollbacks
│
├── operations/
│   ├── OPERATIONS_GUIDE.md                    # Service monitoring, log inspection, health probes
│   ├── BACKUP_AND_RECOVERY.md                 # Automated backup script, checksums, disaster recovery
│   ├── TROUBLESHOOTING.md                     # Production troubleshooting matrix (symptoms & recovery)
│   └── POST_PRODUCTION_OPERATIONS.md          # Operations runbook, business KPIs, monitoring roadmap
│
├── security/
│   └── SECURITY.md                            # JWT entropy, RBAC, CORS, defensive headers, 12 DO NOT rules
│
├── database/
│   └── DATABASE_GUIDE.md                      # Schema, entities, advisory locks, sequence numbering
│
├── branding/
│   └── BRAND_GUIDELINES.md                    # Corporate identity, license CN-6650361, colors, typography
│
├── ui/
│   └── UI_DESIGN_SYSTEM.md                    # Component design system, tokens, responsive layout rules
│
└── reference/
    ├── API_REFERENCE.md                       # REST endpoints, payload specs, WebSocket hubs
    ├── DESIGN_REFERENCE_INDEX.md              # Figma design assets mapping
    └── PROJECT_HISTORY.md                     # Consolidated historical milestones, remediation chronology
```

---

## 3. Reading Guides by Role

### For New Developers
1. Read **[Business Requirements](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/requirements/BUSINESS_REQUIREMENTS.md)** to understand the problem domain.
2. Read **[Application Structure](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/architecture/APPLICATION_STRUCTURE.md)** to navigate the codebase.
3. Follow **[Development Guide](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/development/DEVELOPMENT_GUIDE.md)** to launch the app locally.
4. Read **[Testing Guide](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/development/TESTING_GUIDE.md)** to run verification checks.

### For Backend Engineers
1. Study **[Architecture](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/architecture/ARCHITECTURE.md)** and **[Data Flow](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/architecture/DATA_FLOW.md)**.
2. Study **[Database Guide](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/database/DATABASE_GUIDE.md)** for advisory locks and sequence allocations.
3. Reference **[API Reference](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/reference/API_REFERENCE.md)** for endpoint contracts.
4. Adhere strictly to **[Security Model](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/security/SECURITY.md)**.

### For Frontend Engineers
1. Review **[UI Design System](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/ui/UI_DESIGN_SYSTEM.md)** and **[Brand Guidelines](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/branding/BRAND_GUIDELINES.md)**.
2. Reference Figma mockups via **[Design Reference Index](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/reference/DESIGN_REFERENCE_INDEX.md)**.
3. Ensure DomainGuard and role-based views follow **[Application Structure](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/architecture/APPLICATION_STRUCTURE.md)**.

### For DevOps & Deployment Engineers
1. Study **[Production Deployment](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/deployment/PRODUCTION_DEPLOYMENT.md)** for complete host specifications.
2. Use **[Deployment Operations](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/deployment/DEPLOYMENT_OPERATIONS.md)** for routine releases and rollbacks.
3. Verify network security and firewall rules via **[Security Model](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/security/SECURITY.md)**.

### For Systems Operations & SREs
1. Consult **[Operations Guide](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/operations/OPERATIONS_GUIDE.md)** for health checks and log inspection.
2. Execute backups and disaster recovery using **[Backup and Recovery](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/operations/BACKUP_AND_RECOVERY.md)**.
3. Resolve incidents using the **[Troubleshooting Matrix](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/operations/TROUBLESHOOTING.md)**.
4. Follow **[Post-Production Operations](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/operations/POST_PRODUCTION_OPERATIONS.md)** for routine server maintenance, security patching, and monitoring priorities.

### For Business Owners & Management
1. Read **[Post-Production Operations & Business Monitoring](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/operations/POST_PRODUCTION_OPERATIONS.md)** for monthly performance review scorecards, Google Business Profile standards, review workflows, and access responsibilities.
2. Reference **[Business Requirements](file:///Users/hadishukoor/Developer/client-projects/MAGNAVOLT%20LLC-SPC%20UAE/docs/requirements/BUSINESS_REQUIREMENTS.md)** for commercial scope and corporate licensing.
