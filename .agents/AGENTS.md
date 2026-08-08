# MAGNAVOLT Platform — Permanent Project Development Rules

## 🎨 Browser-Based Interactive Verification Policy (Mandatory for All Frontend Phases)

From Phase 3K onward, no frontend phase may be marked complete without passing both static code inspection AND real interactive browser verification.

### Verification Checklist for Every Phase:
1. **Host Execution**: Launch live ASP.NET Core API backend (`http://localhost:5042`) and Vite dev server (`http://localhost:3000`).
2. **Interactive Browser Automation**:
   - Navigate through every implemented page.
   - Interact with forms, buttons, inputs, dropdowns, and modals.
   - Submit real data payloads to the backend API.
   - Verify success, loading, empty, and error states.
3. **Console & Network Inspection**:
   - Ensure **0 browser console errors** or uncaught runtime exceptions.
   - Verify Network tab HTTP status codes (200 OK, 201 Created, 204 No Content).
   - Inspect request and response DTO payloads.
4. **Visual & Design Governance QA**:
   - Compare rendered application pages against mapped Figma/PDF design assets in `docs/DESIGN_REFERENCE_INDEX.md`.
   - Verify official `<MagnavoltLogo />` component is used consistently everywhere.
   - Ensure zero generic placeholder logos or text-only fallback branding remain.
5. **Multi-Viewport Responsive Verification**:
   - Desktop (1440 × 900)
   - Tablet (800 × 1024)
   - Mobile (390 × 844 off-canvas drawer)
6. **Technical Build Quality Gate**:
   - `npx tsc --noEmit` (0 TypeScript errors required)
   - `npm run build` (0 build errors required)
   - `npm run lint` (0 oxlint/eslint warnings or errors required)
7. **Git Commit Policy**:
   - Commit changes only after all visual, functional, responsive, and technical quality gates pass.
