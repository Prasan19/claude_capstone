# Code Review Report

## 1. Project Information
- Project: Accommodation Search - Amenity and Property Type Filters
- Stage: 6 Code Review (agent: code-review). Date: 2026-12-08
- Stack (from repository): plain HTML/CSS/ES modules (no runtime deps), Node >= 20 dev server, node:test, Playwright 1.65.2 (dev only).

## 2. Documents Reviewed
CLAUDE.md, .claude/rules/coding-standards.md, .claude/rules/security.md, reports/project-context.md, requirements.md, architecture.md, design-review.md, impl-plan.md, workflow-status.md. Note: the agent brief names `implementation-plan.md` and `implementation-report.md`; the project uses `reports/impl-plan.md` (CLAUDE.md section 6) and no implementation report exists. Stages 1-5 are shown as APPROVED in workflow-status.md. Approvals are recorded in that file; I could not independently verify them.

## 3. Repository Inspection Summary
Inspected: src/ (index.html, main.js, styles.css, data/, domain/, ui/), scripts/serve.js, tests/ (3 unit files, 1 e2e spec), playwright.config.js, package.json, package-lock.json, README.md, docs/accessibility-checklist.md, .gitignore. The directory is not a git repository, so git status/secret-history checks were not possible.
Checks run (read-only): `npm run test:unit` -> 30/30 pass. `npx playwright test` -> 32/32 pass (desktop + mobile Chromium). `npm audit` -> 0 vulnerabilities. Secret scan by inspection: no credentials, tokens or env secrets in code or config.

## 4. Implementation Overview
- `src/data/accommodations.js`: frozen option lists and 10 synthetic records.
- `src/domain/filter.js`: pure filter with whitelist sanitizing.
- `src/ui/filterPanel.js`, `src/ui/resultsList.js`: DOM rendering via createElement/textContent.
- `src/main.js`: composition root and the only selection state.
- `scripts/serve.js`: loopback-only static dev server with traversal defenses.

## 5. Requirements Compliance
| Req | Result | Evidence |
|---|---|---|
| FR-01/02/03 (options, one filter area) | Met | accommodations.js:8-17; filterPanel.js:44-52 |
| FR-04 (multi-select, deselect) | Met | main.js:54-58; E2E-04 |
| FR-05 / D-02 (amenities AND, types OR, groups AND, empty group = no restriction) | Met, correct | filter.js:55-57; UT-05/06/12 (exhaustive oracle) |
| FR-06/07 (reset) | Met | main.js:59-63; E2E-07 |
| FR-08 (empty state, reset stays available) | Met | resultsList.js:41-45; E2E-06 |
| FR-09/10/11 (page, list, sample data) | Met | resultsList.js:13-33; DT-01..08 |
| NFR-01 (200 ms) | Met on sample data | UT-13, E2E-12 |
| NFR-03 (keyboard/AT, WCAG guideline) | Largely met; manual checklist is a Stage 7 item | fieldset/legend, labels, aria-live, 44px targets, focus outline |
| NFR-05 (input validation) | Met | filter.js:18-41 drops unknown ids silently |
| NFR-06 (data integrity) | Met | UT-12 |

## 6. Architecture Compliance
Layering (data / pure domain / UI / composition root) is respected: filter.js has no DOM, UI modules hold no matching logic, selection state lives only in main.js. No runtime dependencies were added; Playwright is dev-only as decided. No unauthorized architecture changes found. Small coupling note: see F-05.

## 7. Code Quality Findings
Code is small, readable, consistently named and documented. See F-03, F-05, F-06.

## 8. Security Findings
- XSS: none. All dynamic content uses textContent; no innerHTML/eval/inline handlers (verified by grep of src and by E2E-13).
- CSP: meta `default-src 'self'` in index.html:6 plus stronger header from serve.js:24-26. Good. See F-04.
- Path traversal: serve.js:45-67 rejects encoded separators/dots, double encoding, backslash, colon, NUL, `.`/`..` segments and verifies the resolved prefix; ST-02/ST-07 cover it. Bound to 127.0.0.1, GET/HEAD only. See F-02 (symlinks, minor).
- Secrets: none. Dependencies: one dev dependency pinned exactly; npm audit clean.

## 9. Error Handling Findings
Generic user-facing messages, diagnostics to console only (main.js:13-16, 71-75), data and missing-element guards (main.js:25-48), tested by E2E-15/15b. See F-01.

## 10. Data Handling Findings
Data frozen, validated at startup by dataIsValid (main.js:29-35), which checks shape only (no check that propertyType/amenity ids are known; labelFor falls back to the raw id, resultsList.js:8-11). Acceptable for synthetic data. See F-06.

## 11. Performance Findings
No issues. Full re-filter and list rebuild per toggle is fine for 10 records; UT-13 shows 5000 records well under 200 ms. `sanitizeGroup` rebuilds the allowed Set on each call (filter.js:19), negligible.

## 12. Testing Review
Strong: 30 unit and 32 e2e (16 scenarios x 2 viewports); independent oracle, exhaustive 16-selection check, negative/malformed input, keyboard, live region, reflow, traversal. Gaps: see F-07 (timing assertions can be flaky on slow machines), F-08 (no test of the onToggle guard). Chromium only; Firefox/WebKit untested (documented limitation, to be recorded in Stage 7).

## 13. Detailed Findings
No CRITICAL or MAJOR findings.

**F-01 | MINOR | src/main.js:55 | NFR-05**
Description: `if (!(group in selection)) return;` uses the `in` operator, which is true for inherited keys such as `toString` or `constructor`. Evidence: `'constructor' in {amenities:new Set(),propertyTypes:new Set()}` is true, so `selection[group].add` would throw TypeError. Impact: not reachable today because group keys come only from filterPanel.js constants, but the guard does not do what it claims. Recommendation: use `Object.hasOwn(selection, group)` or a fixed whitelist of the two keys.

**F-02 | MINOR | scripts/serve.js:63-65 | NFR-05 (dev tooling)**
Description: The containment check is lexical; symlinks inside src/ pointing outside would be followed. Evidence: no fs.realpath step. Impact: dev-only, loopback-only, no symlinks exist. Recommendation: optionally compare `fs.realpath(file)` with the real root.

**F-03 | MINOR | src/ui/resultsList.js:39-49 and src/index.html:22-24 | FR-08, NFR-03**
Description: In the empty case the same message is written to both the visible `#empty-state` paragraph and the aria-live `#status` (also visible). Impact: the message appears twice on screen for sighted users. Recommendation: make the live region visually hidden for the empty case, or show the message in only one element and keep it inside the live region.

**F-04 | MINOR | src/index.html:6 | NFR-05**
Description: The meta CSP cannot carry frame-ancestors/base-uri; those exist only in the dev server header. Impact: none under `npm start`; if the static files are hosted elsewhere, clickjacking and base-tag protections are lost. Recommendation: add `base-uri 'self'; form-action 'self'` to the meta tag and document that production hosting must set the full header.

**F-05 | SUGGESTION | src/ui/resultsList.js:3 | architecture 8 (coupling)**
Description: resultsList.js imports option constants directly, while main.js already passes OPTIONS to the filter panel. Recommendation: pass the option lists as a parameter for consistency and easier testing.

**F-06 | SUGGESTION | src/main.js:29-35**
Description: dataIsValid does not verify that propertyType and amenity ids exist in the option lists. Recommendation: reuse sanitize logic or add a check; DT-02 already covers this for the shipped data.

**F-07 | SUGGESTION | tests/filter.test.js:111 (UT-13), tests/e2e/search.spec.js:204 (E2E-12)**
Description: Wall-clock assertions against 200 ms may be flaky on loaded CI machines. Recommendation: keep generous margins or measure with a repeated-run median.

**F-08 | SUGGESTION | tests/**
Description: No test exercises the onToggle group guard in main.js (relevant to F-01). Recommendation: add a small test once F-01 is fixed.

**F-09 | MINOR | README.md (whole file)**
Description: README describes only the SDLC framework; it has no instructions for this application (`npm install`, `npm start`, `npm run test:unit`, `npm run test:e2e`, filter rule, dev-only server). docs/accessibility-checklist.md references `npm start` but README does not document it. Impact: coding-standards section 5 (keep README accurate) not met for this project. Recommendation: add a short "Accommodation Search app" section. Do this without removing the framework content.

## 14. Positive Observations
- Filter rule correct and verified by an independent exhaustive oracle.
- XSS-safe rendering, strict CSP, hardened dev server with tests.
- Focus is preserved because DOM nodes are updated in place; Reset keeps focus.
- Accessibility basics present: fieldset/legend, labels, polite live region, 44 px targets, 3 px focus outline, non-color selected state, sensible contrast values.
- Zero runtime dependencies; exact-pinned dev dependency; audit clean; .gitignore excludes node_modules and test outputs.

## 15. Required Corrections
None (no CRITICAL or MAJOR findings).

## 16. Improvement Recommendations
MINOR: F-01, F-02, F-03, F-04, F-09. SUGGESTION: F-05, F-06, F-07, F-08. Other housekeeping: no implementation report exists and the folder is not a git repository (affects Stage 8 and secret-history checks).

## 17. Final Review Status
APPROVED_FOR_HUMAN_REVIEW (verdict: APPROVE; only MINOR findings and SUGGESTIONS). This is not human approval of the code. The Orchestrator must obtain explicit human approval before Stage 7 (Verification). Human approval status: pending.
