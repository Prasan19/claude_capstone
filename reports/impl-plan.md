# Implementation Plan

Status: APPROVED by human (Stage 4). Pending decisions PD-02 to PD-06 proceed on the plan defaults.
Project: Accommodation Search - Amenity and Property Type Filters
Stage: 4 - Implementation Planning
Note on file name: CLAUDE.md section 6 names this deliverable `reports/impl-plan.md`; that path is used.

## 1. Project Overview

Build a minimal, browser-only accommodation search page (D-01): a results list from in-project sample data, an Amenities filter (Free Wi-Fi, Breakfast Included) and a Property Type filter (Hotel, Villa) in one filter area, multi-select, live update on every change (no Apply button), a reset control, and an empty-state message. Filter rule (D-02, architecture 8.1): amenities AND, property types OR, groups AND. No backend, database, network call or external integration. No runtime dependencies.

This plan only describes the work. No source code is written in this stage.

## 2. Documents Reviewed and Approval Status

| Document | Status found | Evidence |
|---|---|---|
| CLAUDE.md | Project instructions | Read |
| reports/project-context.md | Present, stage 4 | Read |
| reports/requirements.md | APPROVED by human, rev 2 | Header and reports/workflow-status.md |
| reports/architecture.md | APPROVED by human, rev 2 | Header and reports/workflow-status.md. Note: its last line still says "has not been approved" (stale; same pattern as F-06). The header and workflow-status record approval. See PD-01. |
| reports/design-review.md | APPROVED by human (Stage 3) | Header and workflow-status. Findings F-01 and F-02 (MAJOR) were resolved by human decisions. No CRITICAL or MAJOR finding remains unresolved. Architecture rev 2 was not re-reviewed by the design-review agent (recorded risk RK-09). |
| reports/workflow-status.md | Stage 4 IN_PROGRESS | Read |

Result: planning is not blocked. A human confirmation of the stale sentence in architecture.md is requested (PD-01) but does not block planning.

## 3. Existing Repository Assessment

Greenfield for application code. Present: CLAUDE.md, README.md, `.gitignore`, `.claude/` (agents, rules, skills, hooks/settings.json), `input/user_story.md`, `reports/*`. Absent: `src/`, `tests/`, `scripts/`, `package.json`, lockfile, Playwright config. The folder is not a Git repository (environment note), so commit steps in this plan apply only if the human initializes one. Existing `README.md` and `.gitignore` must be inspected and extended, not overwritten (T-01, T-17). `.claude/hooks/settings.json` is not touched.

## 4. Approved Technology Stack

| Area | Choice (from architecture rev 2) |
|---|---|
| Language | JavaScript, ES2020+ modules, JSDoc comments; no compile step |
| UI | Plain HTML, CSS, DOM APIs; no framework |
| Backend / DB | None; sample data in a JS module |
| Dev tooling | Node.js current LTS; `node:test` and `node:assert`; zero-dependency static server `scripts/serve.js` |
| UI tests | `@playwright/test`, dev-only, version pinned by lockfile |
| Accessibility | Manual checklist; automated axe check optional, see section 5.3 |
| Runtime dependencies | None |

No new technology is introduced by this plan.

### 5.3 Dependency justification (referenced from section 5)

- `@playwright/test` (dev-only): Human decision F-02/AS-11. Justification: the UI modules need a real DOM and browser; AC-01 to AC-03, AC-06, FR-02, FR-04, keyboard, focus-after-reset, aria-live and viewport checks cannot be verified with `node:test` alone. Controls: exact version pinned in `package.json` (no `^`/`~`) and `package-lock.json` committed; `npm audit` run and the actual output recorded before adoption and again at verification; never imported from `src/`; `playwright-report/`, `test-results/` and `node_modules/` excluded by `.gitignore`; not part of any deployed artifact. Browsers: install Chromium only (`npx playwright install chromium`) to limit download size and attack surface. Desktop and mobile coverage uses two Playwright projects on Chromium (desktop viewport, and a 360x640 touch/mobile emulation). Firefox, WebKit and real mobile devices are recorded as untested limitations (R-02 in architecture).
- `@axe-core/playwright`: NOT planned. Recommendation: do not adopt. Reason: the manual checklist plus targeted Playwright assertions (labels via role queries, keyboard, aria-live, focus, viewport) cover the F-03 items; axe would add a second dev dependency and audit surface for a page with about 40 lines of markup. If the human wants automated coverage, add it as an optional task T-18 after audit passes (PD-02). The plan does not depend on it.
- Anything else (bundlers, linters, frameworks, TypeScript, test libraries): not planned.

## 5. Implementation Strategy

1. Bottom-up, pure-first: data module and filter logic first, each with `node:test` tests, because every later task depends on them and they carry the one uncertain business rule (BR-06).
2. Dev tooling next (`package.json`, dev server with its tests), since Playwright runs against it.
3. UI layer (renderers, controller, markup, CSS), then Playwright tests, then the manual accessibility checklist, README and finalization.
4. Single source of truth for selection state in `main.js`; checkboxes always derived from state (F-04). Option lists drive both rendering and validation (DD-05).
5. Security by construction: `textContent`/`createElement` only (no `innerHTML` with data), external stylesheet only, CSP header from the dev server and meta fallback.
6. Smallest viable implementation; no features beyond the approved FRs (no persistence, no search inputs, no URL state).
7. Each task is small, has a done criterion and a test; tests are written with, or immediately after, the module they cover.

## 6. Project Structure

Matches architecture section 6. Files to create (nothing is created by this stage):

```
package.json                 dev scripts + devDependencies only; "type": "module"; no runtime deps
package-lock.json            generated, committed
playwright.config.js         dev only; webServer = node scripts/serve.js; two projects (desktop, mobile)
.gitignore                   extend (existing): node_modules/, playwright-report/, test-results/
README.md                    extend (existing): setup, run, test commands, limitations
scripts/serve.js             zero-dependency static server (dev only)
src/index.html               shell: filter area, results area, status live region, meta CSP fallback
src/styles.css               layout, selected state, focus, contrast, touch targets, 320 px reflow
src/main.js                  composition root, state holder
src/data/accommodations.js   ACCOMMODATIONS, AMENITY_OPTIONS, PROPERTY_TYPE_OPTIONS, documented no-result selection
src/domain/filter.js         sanitizeSelection, filterAccommodations (pure)
src/ui/filterPanel.js        renders fieldsets from options + selection; emits toggle and reset
src/ui/resultsList.js        renders cards, empty state, count text
tests/filter.test.js
tests/data.test.js
tests/serve.test.js
tests/e2e/search.spec.js     AC/FR/NFR UI tests (may be split into a few spec files)
docs/accessibility-checklist.md   manual checklist template (results recorded at verification)
```

Dependency rule: `src/` imports only other `src/` modules. Nothing under `src/` imports Playwright, Node built-ins or `scripts/`.

## 7. Implementation Phases (in dependency order)

| Phase | Name | Tasks |
|---|---|---|
| 1 | Project setup | T-01, T-02 |
| 2 | Data layer | T-03, T-04 |
| 3 | Business logic | T-05, T-06 |
| 4 | Dev server | T-07, T-08 |
| 5 | Application interface | T-09, T-10, T-11, T-12, T-13 |
| 6 | UI and accessibility testing | T-14, T-15 |
| 7 | Finalization | T-16, T-17 |

Integrations: none (phase omitted).

## 8. Detailed Task Breakdown

Priority: HIGH, MEDIUM, LOW. "Arch" = architecture component.

### T-01 Initialize project and tooling config
- Description: Create `package.json` (private, `"type": "module"`, scripts: `start`, `test:unit` = `node --test tests/`, `test:e2e` = `playwright test`, `audit`), extend `.gitignore`, record Node LTS version in README/engines. Inspect existing `.gitignore` and `README.md` first; do not overwrite.
- Related reqs: none directly (enabler for all); NFR-05 (dependency hygiene).
- Arch: package.json, tooling. 
- Files: `package.json`, `.gitignore` (edit).
- Dependencies: none. Priority: HIGH.
- Outcome: `npm run test:unit` runs (0 tests is acceptable at this point); no runtime dependencies listed.
- Verification: `node --version` meets Playwright's minimum; `npm ls` shows no runtime deps; `.gitignore` contains the three entries; existing `.gitignore` lines preserved.

### T-02 Adopt and pin Playwright (dev-only) and audit
- Description: Install `@playwright/test` as exact-pinned devDependency, generate lockfile, install Chromium only, create `playwright.config.js` (baseURL from the dev server, `webServer` running `node scripts/serve.js`, projects: desktop Chromium and mobile-emulated Chromium 360x640 touch). Run `npm audit` and record the real output in the verification report notes (not fabricated).
- Related reqs: NFR-03, NFR-04 (enabler); AS-11.
- Arch: Playwright config.
- Files: `package.json`, `package-lock.json`, `playwright.config.js`.
- Dependencies: T-01. Priority: HIGH.
- Outcome: Playwright is runnable; audit result known.
- Verification: `npx playwright --version`; `npm audit` output recorded; `grep -r playwright src/` returns nothing. If browser download fails, record E2E as not runnable (RK-03) and raise to the human; do not claim results.

### T-03 Sample data and option definitions
- Description: Create `src/data/accommodations.js` exporting `AMENITY_OPTIONS` (`wifi` "Free Wi-Fi", `breakfast` "Breakfast Included"), `PROPERTY_TYPE_OPTIONS` (`hotel`, `villa`), `ACCOMMODATIONS` (8 to 12 synthetic records: id, name, propertyType, amenities) and an exported, documented `NO_RESULT_SELECTION` (for example villa plus wifi plus breakfast if no such record exists; chosen to be empty under the D-02 rule). Data must contain: only-wifi, only-breakfast, both, neither; at least one Hotel and one Villa; for each type at least one record lacking an amenity. Names synthetic, plain text, no markup characters.
- Related reqs: FR-11, FR-10 (data), AC-06, BR-02, BR-03, BR-08, NFR-06; F-08.
- Arch: Sample Data Provider.
- Files: `src/data/accommodations.js`.
- Dependencies: T-01. Priority: HIGH.
- Outcome: Data module meeting architecture section 8 rules.
- Verification: T-04 tests pass.

### T-04 Data integrity tests
- Description: Write `tests/data.test.js` (node:test) with DT-01 to DT-08 (section 10). Uses an independent oracle written inside the test for AND versus OR (not the production filter) plus the production filter for the no-result check.
- Related reqs: FR-11, AC-06, BR-08, NFR-06; F-08.
- Arch: Sample Data Provider.
- Files: `tests/data.test.js`.
- Dependencies: T-03 (and T-05 for DT-06). Priority: HIGH.
- Outcome: Data cannot silently satisfy either AND or OR; no-result combination proven.
- Verification: `node --test tests/data.test.js` all pass; mutation check: temporarily changing the amenity predicate from `every` to `some` in a scratch copy makes DT-07 and UT-05 fail (record the result in the implementation notes, then revert).

### T-05 Filter logic (pure)
- Description: Create `src/domain/filter.js` with `sanitizeSelection(selection, optionLists)` (whitelist; drop unknown, tolerate null/undefined/non-iterables, no throw, no echo) and `filterAccommodations(accommodations, selection)` implementing architecture 8.1 exactly: types OR (empty = no restriction), amenities `every` (empty = no restriction), groups AND, stable order, new array, no mutation. No DOM, no state, no Node-only APIs.
- Related reqs: FR-05, FR-07, BR-05, BR-06, BR-07, NFR-05, NFR-06, AC-04, AC-05.
- Arch: Filter Logic.
- Files: `src/domain/filter.js`.
- Dependencies: T-03. Priority: HIGH.
- Outcome: One place that holds the matching rule.
- Verification: T-06 tests pass.

### T-06 Filter logic unit tests
- Description: Write `tests/filter.test.js` with UT-01 to UT-15 (section 10), using small purpose-built fixtures plus the sample data. Rule-parameterized tests label which rule each case expects.
- Related reqs: FR-05, FR-07, FR-08, BR-05, BR-06, BR-07, NFR-01, NFR-05, NFR-06.
- Arch: Filter Logic.
- Files: `tests/filter.test.js`.
- Dependencies: T-05. Priority: HIGH.
- Outcome: Positive, negative, boundary and performance coverage of the rule.
- Verification: `node --test tests/filter.test.js` all pass; results recorded.

### T-07 Dev static server
- Description: Create `scripts/serve.js` using Node built-ins only. Export a `createServer`/`start` function (so tests can start it on port 0) and run it directly via `npm start`. Requirements: bind 127.0.0.1 only (never 0.0.0.0); serve files only from `src/`; GET and HEAD only (others 405 with `Allow`); decode the URL once, reject (400/403/404) `..` segments, encoded `%2e%2e`, `%2f`, `%5c`, backslashes, NUL bytes, absolute paths and anything resolving outside `src/` (check with `path.resolve` plus prefix test); correct MIME types (`text/html`, `text/css`, `text/javascript` for modules); `Content-Security-Policy: default-src 'self'` (plus `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`) and `X-Content-Type-Options: nosniff`; generic error bodies, no stack traces or path leaks; port from `PORT` env var with a safe default.
- Related reqs: NFR-05, NFR-04 (serving enabler); R-04.
- Arch: Dev static server.
- Files: `scripts/serve.js`.
- Dependencies: T-01. Priority: HIGH.
- Outcome: `npm start` serves the page at http://127.0.0.1:<port>/.
- Verification: T-08 tests pass; manual `curl -i` of `/` shows CSP header.

### T-08 Dev server tests
- Description: Write `tests/serve.test.js` with ST-01 to ST-07 (section 10), starting the server on an ephemeral port in-process and using `fetch`/`http.request` (raw paths for encoded and backslash variants, since `fetch` normalizes `..`).
- Related reqs: NFR-05; F-07.
- Arch: Dev static server.
- Files: `tests/serve.test.js`. 
- Dependencies: T-07; needs `src/index.html` present for ST-01 (use a minimal fixture dir via option or run after T-11). Priority: HIGH.
- Outcome: Traversal, method and binding controls proven.
- Verification: `node --test tests/serve.test.js` all pass.

### T-09 Results list renderer
- Description: Create `src/ui/resultsList.js`: `renderResults(container, statusEl, list)` builds cards with `createElement`/`textContent` (name, property type label, amenity labels; "No amenities listed" text for none is optional and only if needed), results region with accessible label, empty-state message with reset guidance (FR-08), and sets count text in the `aria-live="polite"` status element ("N accommodations found" or the empty message). Resolves labels via option lists. No matching logic.
- Related reqs: FR-08, FR-10, AC-04, AC-06, NFR-03, NFR-05.
- Arch: Results List.
- Files: `src/ui/resultsList.js`.
- Dependencies: T-03. Priority: HIGH.
- Outcome: Pure rendering from a list.
- Verification: E2E-01, E2E-06, E2E-10, E2E-13 (T-14); `grep -n innerHTML src/` returns nothing.

### T-10 Filter panel renderer
- Description: Create `src/ui/filterPanel.js`: `renderFilterPanel(container, options, selection, handlers)` builds two `fieldset`/`legend` groups ("Amenities", "Property Type") inside one filter area, native checkboxes with `<label>`, `checked` set from the controller selection on every render (controlled style), and a Reset `<button type="button">`. Emits `onToggle(group, id, checked)` and `onReset()`. Keeps no state. Re-render must not lose focus: either update existing nodes in place after first render or restore focus to the previously focused element (reset button must retain focus; checkbox focus must persist during keyboard use).
- Related reqs: FR-01, FR-02, FR-03, FR-04, FR-06, NFR-02, NFR-03; F-03, F-04.
- Arch: Filter Panel.
- Files: `src/ui/filterPanel.js`.
- Dependencies: T-03. Priority: HIGH.
- Outcome: Filters render and emit events only.
- Verification: E2E-02 to E2E-04, E2E-07 to E2E-09 (T-14).

### T-11 Page shell and styles
- Description: Create `src/index.html` (lang attribute, title, viewport meta, `<meta http-equiv="Content-Security-Policy" content="default-src 'self'">` fallback, one external stylesheet, one `<script type="module" src="main.js">`, `<main>`, filter area, results region with accessible label, `aria-live="polite"` status element, no inline script or style). Create `src/styles.css`: layout usable from 320 px without horizontal scroll, visible selected state that is not color-only (native checkmark retained; additional text/border treatment on selected option), focus indicator at least 2 px with 3:1 contrast and never `outline: none` without replacement, text contrast 4.5:1 (3:1 for large text and component boundaries), touch targets at least 44x44 CSS px for checkbox-plus-label rows and the reset button, no external fonts.
- Related reqs: FR-02, FR-09, NFR-02, NFR-03, NFR-04, NFR-05; F-03.
- Arch: index.html, styles.css.
- Files: `src/index.html`, `src/styles.css`.
- Dependencies: T-01. Priority: HIGH.
- Outcome: Static shell that satisfies CSP and accessibility specifics.
- Verification: E2E-11, E2E-14; manual checklist MC-01 to MC-06; no CSP violation messages in the browser console (E2E-13).

### T-12 App controller
- Description: Create `src/main.js`: import data and modules; hold the single `selection` state; initial render (empty selection, full list); `onToggle` updates selection, calls `filterAccommodations`, re-renders results and filter panel; `onReset` clears both sets, re-renders, focus stays on the reset control; validate required DOM nodes and data at startup and show the generic "Unable to display accommodations" message with console diagnostics on failure; wrap change handling in try/catch (keep previous results, generic message, console log, no stack trace in UI, no secrets logged).
- Related reqs: FR-04, FR-05, FR-06, FR-07, FR-08, FR-09, NFR-01, NFR-05, NFR-06; BR-04 to BR-07.
- Arch: App Controller.
- Files: `src/main.js`.
- Dependencies: T-05, T-09, T-10, T-11. Priority: HIGH.
- Outcome: Working page at the dev server URL.
- Verification: smoke check in browser, then T-14.

### T-13 Startup and runtime error handling check
- Description: Confirm the error paths in T-12 are reachable and tested: simulate invalid data or a missing container via Playwright `page.route` (serve a bad `accommodations.js`) and assert the generic message with no stack text in the page.
- Related reqs: NFR-05; architecture workflows 1 and 2 error steps.
- Arch: App Controller.
- Files: part of `tests/e2e/` (E2E-15).
- Dependencies: T-12, T-02. Priority: LOW.
- Outcome: Error handling demonstrated, not only coded.
- Verification: E2E-15 passes.

### T-14 Playwright UI tests
- Description: Write Playwright specs E2E-01 to E2E-14 (section 10) in `tests/e2e/`. Use role/label locators (`getByRole('checkbox', { name })`, `getByRole('group')`, `getByRole('button', { name: /reset/i })`) so accessible names are verified as a side effect. Use `NO_RESULT_SELECTION` from the data module and the three D-02 examples from AC-04. Run in the desktop and mobile projects.
- Related reqs: FR-01 to FR-11, AC-01 to AC-06, NFR-01 to NFR-06.
- Arch: all UI components, Dev server.
- Files: `tests/e2e/search.spec.js` (optionally split: `filters.spec.js`, `a11y.spec.js`).
- Dependencies: T-02, T-12 (T-07 for server). Priority: HIGH.
- Outcome: Repeatable verification of every AC through the UI.
- Verification: `npx playwright test` all pass in both projects; report records browser and viewport actually used.

### T-15 Manual accessibility checklist
- Description: Create `docs/accessibility-checklist.md` as a template with MC-01 to MC-08 (section 10), each with method, pass criteria, and empty result fields to be filled by the verification stage with real observations and tools used (for example a contrast checker, one screen reader if available). The plan does not pre-fill results.
- Related reqs: NFR-02, NFR-03, NFR-04; F-03.
- Arch: styles.css, index.html, Filter Panel, Results List.
- Files: `docs/accessibility-checklist.md`.
- Dependencies: T-11, T-12. Priority: MEDIUM.
- Outcome: Checklist ready to execute; items not executable (for example no screen reader) will be recorded as limitations.
- Verification: checklist covers every F-03 item; executed at Stage 7.

### T-16 Requirement review and clean-up
- Description: Walk the traceability matrix (section 11) against the code and tests; confirm no `innerHTML`, no inline script or style, no Playwright import in `src/`, no secrets, no extra features, no unrelated files changed; run all suites and `npm audit`; record actual results in implementation notes for code review.
- Related reqs: all.
- Arch: all.
- Files: none new (notes handed to Stage 6).
- Dependencies: T-14, T-15 (T-13). Priority: HIGH.
- Outcome: Ready for code review.
- Verification: commands in section 12 all executed with outputs recorded.

### T-17 README and run documentation
- Description: Extend (do not overwrite) `README.md`: purpose, prerequisites (Node LTS), `npm install`, `npx playwright install chromium`, `npm start`, `npm run test:unit`, `npm run test:e2e`, the filter rule (D-02), the dev server security notes, known limitations (sample data only, no persistence, browsers tested, WCAG is a guideline not a certification, dev-only Playwright).
- Related reqs: R-04 mitigation; documentation standards.
- Arch: documentation.
- Files: `README.md` (edit).
- Dependencies: T-14. Priority: MEDIUM.
- Outcome: A new developer can run and test the project from the README alone.
- Verification: follow the README steps verbatim on a clean checkout of the project folder; commands work.

### T-18 (OPTIONAL, not planned unless approved) Automated axe check
- Description: Only if the human approves PD-02. Add `@axe-core/playwright` pinned dev-only, one spec scanning the page in default, filtered and empty states; audit result recorded.
- Related reqs: NFR-03. Dependencies: T-14. Priority: LOW. Verification: spec passes; `npm audit` clean or exceptions recorded.

## 9. Dependency Sequence

```
T-01 -> T-02 -----------------------------+
T-01 -> T-03 -> T-05 -> T-06               |
T-03 -> T-04 (DT-06 needs T-05)            |
T-01 -> T-07 -> T-08 (needs T-11 or fixture)|
T-03 -> T-09 ---+                           |
T-03 -> T-10 ---+--> T-12 -> T-13 ---------+--> T-14 -> T-16
T-01 -> T-11 ---+      T-05 ->             |    T-12,T-11 -> T-15 -> T-16
                                            +--> T-17 (after T-14)
```

Recommended execution order: T-01, T-03, T-05, T-04, T-06, T-02, T-07, T-11, T-08, T-09, T-10, T-12, T-14, T-13, T-15, T-17, T-16. Tasks T-09, T-10, T-11 are independent of each other and can be done in any order after T-03/T-01. Checkpoint after T-06: unit and data tests green before any UI work. Checkpoint after T-12: manual smoke test before E2E authoring.

## 10. Testing Plan

Levels and tools: unit and data (`node:test`), dev server (`node:test` with `http`), UI (Playwright, desktop plus mobile-emulated Chromium), manual accessibility checklist. Synthetic data only. Tests avoid relying only on mocks: UI tests run against the real page via the real dev server.

### 10.1 tests/filter.test.js (T-06)
| ID | Case | Covers |
|---|---|---|
| UT-01 | Empty selection returns all records, same order | FR-07, BR-07, AC-05 |
| UT-02 | One amenity returns only records having it | FR-05, BR-05 |
| UT-03 | One property type returns only that type | FR-05, BR-05 |
| UT-04 | Hotel + Villa returns both types (OR within group) | BR-06, AC-04 |
| UT-05 | Wifi + Breakfast returns only records with both (AND) | BR-06, AC-04 |
| UT-06 | Wifi + Villa returns only Villas with Wi-Fi (groups AND) | BR-06, AC-04 |
| UT-07 | `NO_RESULT_SELECTION` returns empty array | FR-08, AC-04 |
| UT-08 | Unknown ids ignored (not turned into unmatched requirements); all-unknown selection returns full list | NFR-05 |
| UT-09 | Input list and selection not mutated (deep-frozen inputs) | NFR-06 |
| UT-10 | Result order equals source order | architecture 8.1 |
| UT-11 | Monotonicity: adding an amenity never enlarges; adding a type never shrinks | architecture 8.1 |
| UT-12 | Exhaustive oracle: for all 16 selections of {wifi, breakfast, hotel, villa}, every returned record matches and no matching record is omitted (oracle written independently in the test) | NFR-06, BR-05 |
| UT-13 | Timing: filtering the sample set (and a 5,000-record synthetic list as stress) completes well under 200 ms; threshold documented, run not flaky | NFR-01 |
| UT-14 | Malformed input (null, undefined, string, number, object instead of Set, markup strings `<img onerror>`) does not throw and returns a sane result | NFR-05 |
| UT-15 | Rule-parameterized: AND rule result for both amenities differs from the OR oracle on sample data | BR-06, F-08 |

### 10.2 tests/data.test.js (T-04)
| ID | Case | Covers |
|---|---|---|
| DT-01 | Unique non-empty ids; non-empty string names | FR-10, FR-11 |
| DT-02 | propertyType in option list; amenities subset of option list, no duplicates, array type | A-04, NFR-06 |
| DT-03 | At least one Hotel and one Villa; records with and without each amenity | FR-11, AC-06 |
| DT-04 | All four amenity combinations present (only wifi, only breakfast, both, neither) | F-08 |
| DT-05 | For each type, at least one record lacking one of the amenities | F-08 |
| DT-06 | `NO_RESULT_SELECTION` yields an empty list via production filter | FR-08, F-08 |
| DT-07 | Independent oracle: AND result for both amenities differs from OR result | F-08, BR-06 |
| DT-08 | Option ids and labels exactly include Free Wi-Fi, Breakfast Included, Hotel, Villa; names contain no `<` or `>` characters; record count within 8 to 12 | BR-02, BR-03, NFR-05 |

### 10.3 tests/serve.test.js (T-08)
| ID | Case | Covers |
|---|---|---|
| ST-01 | GET `/` returns 200, `text/html`, CSP header with `default-src 'self'`, `nosniff` | NFR-05, F-07 |
| ST-02 | Traversal variants return 400, 403 or 404 and never body content from outside `src/`: `/../package.json`, `/%2e%2e/package.json`, `/..%2fpackage.json`, `/%2e%2e%2fpackage.json`, `/..\package.json`, `/%5c..%5cpackage.json`, double-encoded `%252e%252e`, NUL `%00`, absolute path `/C:/Windows/win.ini`, `//etc/passwd` (sent as raw request paths) | NFR-05, F-07 |
| ST-03 | POST, PUT, DELETE, PATCH return 405; HEAD returns headers only; GET allowed | F-07 |
| ST-04 | Server address is loopback (`127.0.0.1`/`::1`), not `0.0.0.0`/`::`; verified via `server.address()` | F-07 |
| ST-05 | `.js` served as JavaScript MIME, `.css` as CSS (needed for ES modules) | R-04 |
| ST-06 | Unknown path returns 404 with generic body (no filesystem path, no stack) | NFR-05 |
| ST-07 | Files outside `src/` (for example `package.json`, `tests/`) are not served | F-07 |

### 10.4 Playwright tests (T-14, T-13)
| ID | Case | Covers |
|---|---|---|
| E2E-01 | Open page: results list shown with name, property type, amenities per entry; filters on same page; sample includes Hotel and Villa | AC-06, FR-09, FR-10, FR-11 |
| E2E-02 | Amenities group has Free Wi-Fi and Breakfast Included; both groups in one filter area (common container) | AC-01, FR-01, FR-02, BR-01, BR-02 |
| E2E-03 | Property Type group has Hotel and Villa | AC-02, FR-03, BR-03 |
| E2E-04 | Select one amenity and one type together, both show checked; deselect each individually | AC-03, FR-04, BR-04 |
| E2E-05 | Three D-02 examples: Wi-Fi + Breakfast only "both" records; Hotel + Villa returns both types; Wi-Fi + Villa only Villas with Wi-Fi; asserts no non-matching card present, expected names equal oracle | AC-04, FR-05, BR-05, BR-06, NFR-06 |
| E2E-06 | `NO_RESULT_SELECTION`: empty-state message visible, reset still visible and enabled | FR-08 |
| E2E-07 | Reset: no checkbox checked, full list identical to initial, focus remains on reset button | AC-05, FR-06, FR-07, BR-07, F-03 |
| E2E-08 | After each action (toggle, deselect, empty state, reset) the checked set equals the applied results (checked boxes imply the same cards as the oracle) | NFR-06, F-04 |
| E2E-09 | Keyboard only: Tab reaches each checkbox and reset in logical order; Space toggles; Enter/Space activates reset; no keyboard trap | NFR-03 |
| E2E-10 | `aria-live="polite"` region (not assertive) text shows count after change, empty message when none, full count after reset | NFR-03, F-03 |
| E2E-11 | Mobile project and 320 px width: no horizontal scroll (`scrollWidth <= clientWidth`); checkbox rows and reset button bounding box at least 44x44 px | NFR-04, F-03 |
| E2E-12 | Timing: after a toggle, results update in under 200 ms (measured in page with `performance.now` around the event, threshold documented; failures on slow machines are recorded as environment limitations) | NFR-01, AC-04, AC-05 |
| E2E-13 | No console errors or CSP violation messages on load and after interactions; no inline script or style in served HTML; data containing markup is rendered as text (via `page.route` fixture with `<img src=x onerror>` name) | NFR-05 |
| E2E-14 | Selected state is perceivable without color: the checked state is exposed (`toBeChecked`) and the selected option has a non-color cue present in the DOM or computed style (documented in the test); fieldsets have legends; results region has an accessible name | NFR-02, NFR-03, F-03 |
| E2E-15 | Bad data or missing container: generic "Unable to display accommodations" message, no stack trace text in the page, details only in console | NFR-05 |

### 10.5 Manual accessibility checklist (T-15, executed at Stage 7)
| ID | Check | Pass criteria |
|---|---|---|
| MC-01 | Text contrast measured with a contrast tool | At least 4.5:1 normal, 3:1 large text and component boundaries |
| MC-02 | Visible focus indicator on every checkbox and the reset button | At least 2 px, 3:1 against adjacent colors, never removed |
| MC-03 | Touch target size at 360 px viewport | At least 44x44 CSS px |
| MC-04 | Selected state not conveyed by color alone (view with color removed/grayscale emulation) | Selected state still identifiable |
| MC-05 | Labels and structure: fieldset/legend, label-for, results region name, heading order | Present and meaningful |
| MC-06 | Reflow at 320 px width and 200 percent zoom | No horizontal scroll, no lost content |
| MC-07 | Screen reader announcement (one available screen reader, record which) | Count and empty message announced politely; groups and checked state announced |
| MC-08 | Browsers and viewports actually used listed; untested ones recorded as limitations | Honest list |

## 11. Traceability Matrix (requirements to tasks and tests)

| Req | Tasks | Tests |
|---|---|---|
| FR-01 | T-03, T-10, T-11 | E2E-02 |
| FR-02 | T-10, T-11 | E2E-02, MC-05 |
| FR-03 | T-03, T-10 | E2E-03 |
| FR-04 | T-10, T-12 | E2E-04, E2E-09 |
| FR-05 | T-05, T-12 | UT-02 to UT-07, UT-12, E2E-05 |
| FR-06 | T-10, T-12 | E2E-07 |
| FR-07 | T-05, T-12 | UT-01, E2E-07 |
| FR-08 | T-09, T-12 | UT-07, DT-06, E2E-06, E2E-10 |
| FR-09 | T-11, T-12 | E2E-01 |
| FR-10 | T-03, T-09 | DT-01, E2E-01 |
| FR-11 | T-03, T-04 | DT-01 to DT-05, E2E-01 |
| NFR-01 | T-05, T-12 | UT-13, E2E-12 |
| NFR-02 | T-10, T-11 | E2E-14, MC-02, MC-04 |
| NFR-03 | T-10, T-11, T-15 | E2E-09, E2E-10, E2E-14, MC-01 to MC-07 |
| NFR-04 | T-02, T-11 | E2E-11 (desktop and mobile projects), MC-03, MC-06, MC-08 |
| NFR-05 | T-05, T-07, T-09, T-11, T-12, T-13 | UT-08, UT-14, ST-01 to ST-07, E2E-13, E2E-15, DT-08 |
| NFR-06 | T-03, T-05, T-12 | UT-09, UT-12, DT-02, E2E-05, E2E-08 |
| AC-01 | T-03, T-10, T-11 | E2E-02 |
| AC-02 | T-03, T-10 | E2E-03 |
| AC-03 | T-10, T-12 | E2E-04, E2E-09 |
| AC-04 | T-05, T-09, T-12 | UT-04 to UT-07, E2E-05, E2E-06, E2E-12 |
| AC-05 | T-10, T-12 | UT-01, E2E-07, E2E-12 |
| AC-06 | T-03, T-09, T-11, T-12 | DT-03, E2E-01 |
| BR-01 | T-10 | E2E-02, E2E-03 |
| BR-02 | T-03 | DT-08, E2E-02 |
| BR-03 | T-03 | DT-08, E2E-03 |
| BR-04 | T-10, T-12 | E2E-04 |
| BR-05 | T-05 | UT-02, UT-03, UT-12, E2E-05 |
| BR-06 | T-05 | UT-04 to UT-06, UT-15, DT-07, E2E-05 |
| BR-07 | T-05, T-12 | UT-01, E2E-07 |
| BR-08 | T-03, T-16 | DT-03, DT-08, scope review at T-16 |

Design review items: F-01 (T-05, UT-15, DT-07), F-02 (T-02, T-14), F-03 (T-10, T-11, T-15, E2E-07, E2E-10, E2E-11, MC-01..08), F-04 (T-10, T-12, E2E-08), F-05 (E2E-11, E2E-12, MC-08), F-07 (T-07, T-08), F-08 (T-03, T-04). Every FR, NFR, AC and BR has at least one task and one test.

## 12. Verification Commands (to be run later; none run in this stage)

Actual outputs must be recorded in the implementation notes and the verification report. Do not fabricate results.

```
node --version
npm --version
npm install
npx playwright install chromium
npm ls --omit=dev                      (expect: no runtime dependencies)
npm audit                              (record real output)
node --test tests/                     (unit, data, server tests)
npx playwright test                    (desktop and mobile projects)
npm start                              (manual smoke at http://127.0.0.1:<port>/)
curl -i http://127.0.0.1:<port>/       (CSP and nosniff headers)
```

Static checks (use the Grep tool or equivalent, expect zero matches): `innerHTML` under `src/`; `playwright` under `src/`; `outline: none` without replacement in `src/styles.css`; `style=` or inline `<script>` in `src/index.html`; any secret-like string in the repository.

## 13. Configuration and Environment Requirements

- Node.js current LTS (AS-10) and npm; Playwright minimum Node version confirmed at install time.
- Playwright Chromium browser binary downloaded once at dev setup (needs network access at that moment only).
- Environment variable: optional `PORT` for the dev server (default documented). No secrets, tokens or credentials exist or may be added.
- Server binds loopback only; `.gitignore` excludes `node_modules/`, `playwright-report/`, `test-results/`.
- Windows host (PowerShell): scripts use only cross-platform npm scripts and Node (no shell-specific syntax); paths in tests use `path` module.
- Git: folder is not a repository; no commit, push or PR action is planned without explicit human approval.

## 14. Risk Assessment and Mitigation

| ID | Risk | Impact | Likelihood | Mitigation |
|---|---|---|---|---|
| RK-01 | Amenity rule misimplemented (`some` instead of `every`) or tests weak | Wrong results (AC-04) | Low | UT-05, UT-12, UT-15, DT-07 and the mutation check in T-04 |
| RK-02 | Playwright supply-chain or vulnerability finding in `npm audit` | Dev environment exposure; may block adoption | Medium | Exact pin, lockfile, audit before adoption and at verification, dev-only, never in `src/`; report any finding to the human |
| RK-03 | Browser download blocked or Playwright unsupported in the environment | E2E cannot run; AC verification gap | Medium | Record as not run, never claim results; fall back to documented manual UI checklist as a temporary measure and ask human |
| RK-04 | Re-rendering the filter panel drops keyboard focus (fails reset focus and keyboard usability) | NFR-03 failure | Medium | T-10 specifies in-place updates or focus restoration; E2E-07 and E2E-09 |
| RK-05 | CSP blocks something (inline style, module load) | Page broken in browser | Medium | External CSS and one module script only; E2E-13 console check |
| RK-06 | Path traversal edge cases on Windows (backslashes, drive letters, encoded variants) | Dev server exposes files | Medium | Resolve and prefix-check against `src/`; ST-02, ST-07 raw-path tests |
| RK-07 | Timing assertions flaky on slow machines | False failures | Low | Generous measurement window around the event only; document environment; record failures as limitations rather than loosening silently |
| RK-08 | Accessibility claims overstated (WCAG 2.1 AA is a guideline; automated tests cover part) | Misleading verification | Medium | Manual checklist, honest limitations (MC-08); axe not claimed |
| RK-09 | Architecture rev 2 and requirements rev 2 were not re-reviewed by the design-review agent | Missed inconsistency | Low | Planning cross-checked rev 2 documents against each other (consistent on D-02, Playwright, F-03, F-04, F-07, F-08); stale approval sentence flagged (PD-01) |
| RK-10 | ES modules fail over `file://` | Developer confusion | Medium | README documents `npm start`; R-04 |
| RK-11 | Scope creep (search inputs, persistence, URL state) | Unnecessary features | Low | OQ-10, OQ-05 assumptions stay; T-16 scope review |
| RK-12 | Existing `README.md` or `.gitignore` overwritten | Loss of existing work | Low | Inspect with Read and use Edit, not Write, on existing files |
| RK-13 | Open questions OQ-02, 04, 05, 06, 08, 10 still on assumptions | Rework if the human changes them | Low | Assumptions listed in section 15; option lists data-driven so OQ-02 is cheap |

## 15. Implementation Acceptance Criteria

Implementation is complete when all of the following are true, with real recorded output:
1. All tasks T-01 to T-17 are done (T-18 only if approved); T-13 may be LOW but is expected to be done.
2. `node --test tests/` passes (UT-01..15, DT-01..08, ST-01..07).
3. `npx playwright test` passes in the desktop and mobile projects (E2E-01..15), or any non-run is explicitly recorded with reason.
4. Every FR, NFR, AC and BR in section 11 maps to implemented code and at least one passing test or an executed checklist item.
5. `npm ls --omit=dev` shows no runtime dependencies; `@playwright/test` is exact-pinned with a lockfile; `npm audit` result is recorded.
6. Static checks in section 12 return no violations.
7. Manual accessibility checklist is ready for Stage 7 execution (execution results themselves belong to verification).
8. README accurately documents setup, run, test and limitations.
9. No files outside the planned structure were modified; existing `README.md` and `.gitignore` content preserved.
10. Implementation notes list the actual commands run and results for Stage 6 review.

## 16. Pending Decisions

| ID | Decision needed | Default if not answered |
|---|---|---|
| PD-01 | Confirm the stale last line in architecture.md ("has not been approved") is to be removed by the owning agent; header and workflow-status record approval | Treated as approved per header and workflow-status; planning not blocked |
| PD-02 | Add `@axe-core/playwright` (T-18)? Plan recommends no | Not adopted |
| PD-03 | Chromium-only coverage (desktop plus mobile emulation) acceptable for NFR-04, with Firefox/WebKit recorded as untested limitations? | Chromium only |
| PD-04 | Mobile project uses emulation on Chromium (no real devices) acceptable? | Yes, recorded as limitation |
| PD-05 | Place the manual checklist template in `docs/accessibility-checklist.md` (new folder not in architecture layout)? Alternative: embed in README | `docs/` file |
| PD-06 | Unconfirmed assumptions OQ-02, OQ-04, OQ-05, OQ-06, OQ-08, OQ-10 remain as documented | Proceed on assumptions |

## 17. Final Planning Status

READY_FOR_APPROVAL

Reason: all required inputs exist and are recorded as human-approved; no CRITICAL or MAJOR design finding is unresolved; the plan is dependency-ordered, every requirement is traced to tasks and tests, dependencies are justified, and risks are listed. This status is not human approval. The planning agent does not approve its own plan and has not advanced the workflow or edited other reports. Implementation must not start until the human approves this plan.
