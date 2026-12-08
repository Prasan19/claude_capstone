# Software Architecture Document

Status: APPROVED by human (Stage 2, revision 2).
Inputs: CLAUDE.md, reports/project-context.md, reports/requirements.md (approved by human; OQ-02 to OQ-10 proceed on documented assumptions), reports/design-review.md (Stage 3, NEEDS_CHANGES, with human decisions).

## Revision History

| Rev | Date | Status | Changes |
|---|---|---|---|
| 1 | Stage 2 | APPROVED by human (Stage 2) | Initial architecture. |
| 2 | 2026-12-08 | REVISED - AWAITING_APPROVAL | Applies human decisions from the Stage 3 design review: F-01/OQ-03 amenities combine with AND (property types OR, AND between groups); F-02 Playwright adopted as dev-only dependency; F-05 targets accepted as assumed baselines (human-accepted); F-03 accessibility specifics; F-04 single source of truth for selection state; F-06 header status fixed and contradictory sentence removed; F-07 dev server tests; F-08 sample data must distinguish AND from OR and include a guaranteed no-result combination. Updated sections 3, 5, 6, 7, 8, 8.1, 9, 10, 12, 13, 14, 15, 16. |

## 1. Architecture Overview

A minimal, self-contained, browser-only web page. It shows a list of sample accommodations and two filter groups (Amenities, Property Type). Filtering runs in the browser, in a pure function, over an in-project sample data module. There is no backend, no database, no network call and no external integration.

Selected style: single-page client-side application with a layered separation inside one small codebase (data, filter logic, UI). It is one deployable unit of static files.

## 2. Project Context

- Project: Accommodation Search - Amenity and Property Type Filters (travel / accommodation booking).
- Objective: let travelers narrow results by amenity and property type and quickly reset (OBJ-01 to OBJ-03).
- Scope (D-01): new build; minimal search page, results list from sample data, two filters, multi-select, live update, clear/reset.
- Repository: greenfield, no existing code. No external integrations.
- Users: anonymous Traveler (A-05).

## 3. Architecture Requirements

Drivers taken from requirements.md and the human decisions recorded at the Stage 3 design review:

| Driver | Source | Architectural consequence |
|---|---|---|
| Two filter groups shown together, multi-select | FR-01..04, BR-01, BR-04 | One filter panel component, checkbox-style toggles |
| Results update on selection change, no Apply button | FR-05, A-03 | Event-driven re-render on every change |
| Reset and empty state | FR-06..08 | Reset control always visible; empty-state message |
| Sample data covers all options and distinguishes the combination rule | FR-11, AC-06, F-08 | Static in-project data module plus a data validity test (section 8) |
| Results list shows name, type, amenities | FR-10 | Result card template |
| Combination logic (OQ-03) | BR-06; human decision at design review (F-01) | Amenities AND, property types OR, AND between groups (AS-01, human-decided); isolated in one pure function |
| Input validation, no error exposure | NFR-05 | Whitelist validation of filter values; safe rendering |
| Data integrity of results | NFR-06 | Single source of truth for selection state, pure filter function, tests |
| Keyboard / assistive tech, browsers | NFR-03, NFR-04, F-03, F-05 | Native form controls, semantic HTML, specified accessibility behavior; human-accepted baseline in section 16 |
| Performance, scale, availability | NFR-01, OQ-07, F-05 | Human-accepted target: results update within 200 ms; in-memory filtering; no extra infrastructure |
| UI verification | F-02 | Playwright adopted as dev-only dependency for UI tests |

## 4. Architecture Style

Selected: client-side single-page application, layered internally (Data / Domain logic / Presentation). Static hosting only.

Why: the requirements describe a small, read-only, in-memory filtering UI with sample data and no integrations, no authentication, and no persistence. A client-only app satisfies every FR/NFR with the least moving parts.

Alternatives not selected:
- Client-server with REST API and database: no real data source is required (D-01, OQ-04 assumed sample data); adds servers, deployment, API validation and failure modes with no requirement benefit.
- Server-rendered pages: would need a runtime and a round trip per filter change; live update is simpler client-side.
- Microservices, event-driven, serverless, SOA: unjustified for one page and one data set.
- Modular monolith: effectively what we have, but there is only one deployable and no backend; a separate name adds nothing.

Advantages: minimal runtime dependencies, trivial deployment, instant updates, easy testing, small attack surface.
Limitations: data is bundled with the app (not live); no shareable or persistent filter state (A-06); if a real catalogue or large data volume is introduced later, the data provider and possibly filtering must move to a backend (see section 14, DD-01).

## 5. Technology Selection

| Category | Choice | Justification |
|---|---|---|
| Language | JavaScript (ES2020+ modules) with JSDoc type comments | Runs natively in every browser; no compile step; no dependency. TypeScript was considered but adds a toolchain for a very small codebase. Optional `// @ts-check` via editor setting only (F-10), no build step. |
| Frontend framework | None (plain HTML, CSS, DOM APIs) | One page, two filter groups, one list. A framework is an unnecessary dependency. |
| Backend | None | No server-side requirement. |
| Database | None; sample data in a JavaScript module (JSON-like array) | OQ-04 assumption; read-only, tiny data set. |
| Runtime tooling | Node.js (current LTS) for test runner and a tiny zero-dependency static server script | ES modules do not load over file://, so the page is served over http locally. Node is only a development tool; it is not used at runtime in a browser. |
| Unit / integration tests | Node built-in test runner (`node:test`) and `node:assert` | Zero dependencies. Filter logic and data are pure modules, testable without a browser. |
| UI tests | Playwright (`@playwright/test`), adopted as a dev-only dependency (human decision, F-02) | Verifies AC-01 to AC-06, FR-02, FR-04, keyboard operation, reset/state sync, focus behavior and viewport checks repeatably. Runs against the local dev server. Never loaded by the page and never shipped. |
| Accessibility checks | Manual checklist (section 15) covering F-03 items; an automated axe check (for example `@axe-core/playwright`) is permitted as a second dev-only dependency only if the plan justifies it and its vulnerability check passes | Automated checks cover only part of WCAG; the checklist covers the rest. |
| Performance testing | A simple timing assertion in a unit test and one Playwright check against the 200 ms target | Proportionate. |
| Infrastructure | Local static serving; deployable to any static host. No containers, no CI mandated | Not required by the requirements. A CI step running `node --test` and Playwright may be added later. |
| Monitoring | None beyond browser console in development | No availability requirement. |

Dependencies (revised): runtime dependencies none. Dev-only dependencies: `@playwright/test` (and its downloaded browser binaries). Before adoption and before any release, the Implementation and Verification stages must pin the version via a lockfile, run `npm audit` (or equivalent), record the actual result, and keep Playwright and browser downloads out of any deployed artifact. Playwright must not be imported by anything under `src/`. A `package.json` is added for dev scripts and dev dependencies only.

Compatibility: ES modules, `Array.prototype` methods, `Set`, and `<template>` or `createElement` are supported in all current evergreen browsers (AS-04). Node LTS provides `node:test` and meets Playwright's Node requirement (to be confirmed at install time).

## 6. System Components

Source layout (planned, no code written in this stage):

```
src/
  index.html          page shell, filter area, results area, status region
  styles.css          layout, visible selected state, focus indicator, contrast, touch targets
  main.js             composition root: wires state, filter and rendering
  data/accommodations.js   sample data + option definitions
  domain/filter.js    validation and filter functions (pure)
  ui/filterPanel.js   renders filter groups from controller state, emits selection changes, reset
  ui/resultsList.js   renders result cards and empty state
tests/
  filter.test.js, data.test.js, serve.test.js (dev server)
  e2e/                Playwright UI tests (dev only)
scripts/serve.js      zero-dependency static server (dev only)
package.json          dev scripts and dev dependencies only
playwright.config.js  Playwright configuration (dev only)
```

Components:

| Component | Purpose | Responsibilities | Inputs | Outputs | Dependencies | Interactions |
|---|---|---|---|---|---|---|
| Sample Data Provider (`data/accommodations.js`) | Single source of accommodation records and filter option lists | Export `ACCOMMODATIONS`, `AMENITY_OPTIONS`, `PROPERTY_TYPE_OPTIONS`; synthetic data only; satisfy the data rules in section 8 | None | Arrays of records and options | None | Read by Filter Logic, UI, tests |
| Filter Logic (`domain/filter.js`) | Decide which accommodations match | Validate selection against option whitelist; apply the normative rule in 8.1 (amenities AND, property types OR, AND between groups); never mutate input | Accommodation list; selection `{amenities, propertyTypes}` | Filtered list (new array), sanitized selection | Option lists | Called by App Controller; unit-tested |
| Filter Panel (`ui/filterPanel.js`) | Show and control filters | Render both groups in one area (FR-02); on every render set each checkbox `checked` state from the controller's selection (controlled style, F-04); emit toggle and reset events; never keep its own selection state; keep focus on the reset control after reset | Option lists; current selection from controller | Selection-change and reset events; DOM | DOM | Reports to App Controller |
| Results List (`ui/resultsList.js`) | Show results | Render name, property type, amenities per entry (FR-10); render empty-state message (FR-08); update a result-count status text in a polite live region | Filtered list | DOM | DOM | Driven by App Controller |
| App Controller (`main.js`) | Compose and hold state | Hold the one selection state; on change update selection, call Filter Logic, re-render both Results List and Filter Panel; on reset clear selection and re-render; initial render | Events from Filter Panel | Calls to Results List and Filter Panel | All above | Only component that holds state |
| Dev static server (`scripts/serve.js`) | Local serving | Serve `src/` over http on localhost only; reject traversal; send CSP header | HTTP requests | Static files | Node built-ins | Dev only; used by Playwright |

## 7. Component Responsibilities

Rules that keep responsibilities separated:
- Filter Logic has no DOM access and no state; it is the only place matching rules exist (supports NFR-06, single point to change for BR-06).
- UI components have no matching logic; they render and emit events.
- The App Controller is the only state holder (selection) and the single source of truth. The DOM checkbox state is derived from it on every render and is never read back as state (F-04). The Filter Panel does not uncheck boxes itself on reset; it re-renders from the cleared selection. State is transient (A-06).
- Data Provider holds data and options only; option lists drive both UI rendering and validation so they cannot diverge.

## 8. Data Architecture

Storage strategy: in-memory, read-only data module bundled with the app. No database. Selection state is in memory only.

Entities (only those supported by requirements):

Accommodation
| Attribute | Type | Rule |
|---|---|---|
| id | string, unique | Stable key for rendering |
| name | non-empty string | Shown in list (FR-10) |
| propertyType | one of PROPERTY_TYPE_OPTIONS | Exactly one (A-04) |
| amenities | array of values from AMENITY_OPTIONS | Zero or more, no duplicates (A-04) |

Option definitions
- AMENITY_OPTIONS: `wifi` ("Free Wi-Fi"), `breakfast` ("Breakfast Included"). Each has a stable id and a display label.
- PROPERTY_TYPE_OPTIONS: `hotel` ("Hotel"), `villa` ("Villa").
- Adding an option (OQ-02) means adding an entry to these lists; no logic change.

FilterSelection (transient): `{ amenities: Set<amenityId>, propertyTypes: Set<propertyTypeId> }`. Empty set means that group is not constraining.

Relationships: Accommodation has one property type and many amenities; both reference option ids (many-to-many for amenities through the id list).

Data ownership: the Sample Data Provider owns accommodation and option data; the App Controller owns selection.

Integrity and validation: a data test asserts unique ids, non-empty names, valid enumerated values, no duplicate amenities, and FR-11 coverage (at least one Hotel, one Villa, accommodations with and without each amenity). Sample data must be synthetic with no real personal data.

Required sample data properties (F-01, F-08). Recommended size about 8 to 12 records. The data test must assert that the sample set contains:
1. At least one accommodation with only Free Wi-Fi (no Breakfast), one with only Breakfast Included (no Free Wi-Fi), one with both, and one with neither. These make AND and OR give different results: selecting both amenities returns only the "both" records under AND, but would also return the single-amenity records under OR.
2. A property type spread so that, for the both-amenities selection, the per-type effect is visible (at least one Hotel and one Villa among the records, and for each type at least one record that lacks one of the amenities).
3. A guaranteed no-result combination under the chosen rule, identified in the data module (for example a documented selection such as a given property type plus both amenities for which no record exists). The data test computes it with the Filter Logic and asserts an empty result, and the UI test uses it for FR-08.
4. A test asserting that result sets for the combination "both amenities" under AND differ from what an OR rule would return (computed independently in the test), so the data cannot silently pass under either rule.

Access patterns: read all records; filter by property type and amenity membership. Storage requirement: a few kilobytes.

## 8.1 Filter Logic (normative)

Decision source: human decision at the Stage 3 design review (F-01 / OQ-03): amenities combine with AND, property types with OR, groups combine with AND.

Given selection S and accommodation A:
- Property Type group matches if S.propertyTypes is empty OR A.propertyType is in S.propertyTypes (OR within group).
- Amenities group matches if S.amenities is empty OR A has every amenity in S.amenities, that is, all selected amenities are present in A.amenities (AND within group, "must have all").
- A is included if Property Type group matches AND Amenities group matches (AND between groups).
- No selection: all accommodations returned (default state, FR-07).
- Selecting more amenities can only keep or reduce the result set; selecting more property types can only keep or enlarge it.
- Unknown option ids are removed by sanitizing before matching (they do not become unmatched requirements that would empty the list).
- Result order: same order as the source data (stable).

Example with the selection `{amenities: {wifi, breakfast}, propertyTypes: {hotel, villa}}`: an accommodation of either type is included only if it offers both Free Wi-Fi and Breakfast Included.

The rule remains isolated in `domain/filter.js`; a later change affects only the amenity predicate (`every` versus `some`). Tests are parameterized by rule so the intent is visible. Residual risk R-01 is closed as a decision but kept as a watch item.

## 9. Security Architecture

Risk profile is low: anonymous, read-only, no sensitive data, no network input. Controls are proportionate.

| Concern | Control |
|---|---|
| Authentication / authorization / identity | None required (A-05, OQ-08). Documented decision, not an omission. |
| Input validation (NFR-05) | Filter Logic sanitizes selections against the option whitelist; unknown values are ignored without throwing and without echoing them to the user. Selection values come from UI controls built from the same whitelist. |
| Output safety (XSS) | Render all text with `textContent` / `createElement`; never `innerHTML` with data values. |
| Page hardening | Content-Security-Policy `default-src 'self'` delivered as a response header by the dev server and as a `<meta>` fallback for static hosts (meta does not support directives such as `frame-ancestors`; hosts should set the header where possible). External stylesheet only, no inline script or inline style, no third-party origins, fonts or CDNs. |
| Data protection | Synthetic sample data only; no personal data; nothing stored or transmitted. |
| Secrets | None exist. None may be added to source (security rules). |
| Audit logging | Not applicable. |
| Dev server | Binds to localhost (127.0.0.1 / ::1) only; serves only files under `src/`; rejects path traversal including `../`, encoded variants (`%2e%2e`, `%2f`), backslashes and absolute paths; allows only GET and HEAD; read-only. Covered by `tests/serve.test.js` (F-07), see section 15. |
| Dependencies | No runtime dependencies. Dev-only `@playwright/test` (human-approved, F-02): pin version via lockfile, run a vulnerability audit before adoption and record the real result, never import it from `src/`, never deploy it. |

## 10. Application Data Flow

Workflow 1: Open page (AC-06)
1. Start: user opens the page.
2. Input: none.
3. Processing: App Controller loads Data Provider, builds Filter Panel from option lists, creates an empty selection, calls Filter Logic, renders both components.
4. Storage / external: in-memory data only.
5. Output: full results list, all filters unselected, count text in the polite live region.
6. Errors: if rendering target elements are missing or data fails validation at start, show a generic "Unable to display accommodations" message and log details to the console; no stack trace in the UI.

Workflow 2: Change filter selection (AC-03, AC-04)
1. Start: user toggles an amenity or property type (mouse, touch or keyboard).
2. Input: option id and checked state.
3. Processing: Filter Panel emits change; App Controller updates its selection (the single source of truth); Filter Logic sanitizes and filters using amenities AND, property types OR, AND between groups (8.1); the controller re-renders Results List and Filter Panel, and the checkboxes are set from the controller selection.
4. Storage: selection in memory.
5. Output: results list re-rendered; selected state visible; count/status text updated in an `aria-live="polite"` region; if empty, the empty-state message appears (also announced politely) with reset still available (FR-08).
6. Errors: unknown option ids are ignored; an unexpected exception is caught at the controller, previous results kept, generic message shown, details logged.

Workflow 3: Clear/reset (AC-05)
1. Start: user activates the reset control.
2. Input: none.
3. Processing: App Controller clears both sets; it re-renders Filter Panel from the cleared selection (all boxes unchecked as a consequence of state, not a separate step); Filter Logic returns all records.
4. Output: unfiltered list, no selected filter; keyboard focus remains on the reset control; the live region announces the full count.
5. Errors: as workflow 2.

## 11. External Integrations

None. No external APIs, services, fonts, analytics or CDNs are required or introduced. This is a deliberate decision to keep the dependency and security surface minimal. Playwright downloads browser binaries at dev setup time only; this is a development tool action, not an application integration.

## 12. Scalability and Reliability

- Workload: single-user, in-browser, a handful of records. Filtering is O(n) over a tiny list; no measurable delay is expected. Human-accepted target (F-05, NFR-01): results visibly updated within 200 ms. This value is an assumption the human accepted, not a value from the original requirements. It is verified by a timing unit test and a Playwright check on a typical desktop; slower environments are recorded as limitations.
- Scalability: scales with static hosting by nature; no server capacity concern. If data volume grows beyond a few thousand records, revisit (DD-01).
- Availability / fault tolerance: no server dependency at runtime; any static host suffices. Not specified, so no redundancy added.
- Recovery: stateless; reload restores the default state.
- Monitoring: none required; console diagnostics only.

## 13. Architecture Diagrams

System context

```mermaid
flowchart LR
  T[Traveler] -->|opens page, toggles filters, resets| P[Search Page - static web app in browser]
  H[Static file host / local dev server] -->|serves HTML, CSS, JS| P
  PW[Playwright UI tests - dev only] -.->|drive page via dev server| P
```

Component diagram

```mermaid
flowchart TD
  subgraph Browser
    MAIN[App Controller main.js - single source of selection state]
    FP[Filter Panel ui/filterPanel.js - checkboxes derived from state]
    RL[Results List ui/resultsList.js]
    FL[Filter Logic domain/filter.js - pure, amenities AND, types OR, groups AND]
    DATA[Sample Data Provider data/accommodations.js]
  end
  FP -->|toggle / reset events| MAIN
  MAIN -->|selection, accommodations| FL
  FL -->|filtered list| MAIN
  MAIN -->|render results| RL
  MAIN -->|render from selection| FP
  DATA --> MAIN
  DATA --> FP
  DATA --> FL
```

Sequence: filter change

```mermaid
sequenceDiagram
  actor U as Traveler
  participant FP as Filter Panel
  participant C as App Controller
  participant FL as Filter Logic
  participant RL as Results List
  U->>FP: toggle option
  FP->>C: toggle(optionId, checked)
  C->>C: update selection (single source of truth)
  C->>FL: filter(accommodations, selection)
  Note over FL: types OR, amenities AND (must have all), groups AND
  FL-->>C: sanitized, filtered list
  C->>RL: render(list)
  C->>FP: render(selection) - checked state derived
  RL-->>U: updated results or empty-state message (aria-live polite)
```

Sequence: reset

```mermaid
sequenceDiagram
  actor U as Traveler
  participant FP as Filter Panel
  participant C as App Controller
  participant FL as Filter Logic
  participant RL as Results List
  U->>FP: activate Reset
  FP->>C: reset()
  C->>C: clear both sets
  C->>FL: filter(accommodations, empty selection)
  FL-->>C: all records
  C->>RL: render(all)
  C->>FP: render(empty selection) - boxes unchecked, focus stays on Reset
```

Entity relationship

```mermaid
erDiagram
  PROPERTY_TYPE_OPTION ||--o{ ACCOMMODATION : "classifies (exactly one)"
  AMENITY_OPTION }o--o{ ACCOMMODATION : "offered by (zero or more)"
  ACCOMMODATION {
    string id
    string name
    string propertyType
    string[] amenities
  }
  AMENITY_OPTION {
    string id
    string label
  }
  PROPERTY_TYPE_OPTION {
    string id
    string label
  }
```

Deployment: static files served by any static host or the local dev server; no other nodes. Playwright and Node run on developer machines only.

## 14. Design Decisions and Trade-offs

| ID | Decision | Alternatives | Trade-off |
|---|---|---|---|
| DD-01 | Client-only app with bundled sample data | Backend + DB | Simplest and meets D-01; cannot serve live data. Replace the Data Provider with an API client if a real source is added; Filter Logic stays reusable. |
| DD-02 | Vanilla JS, no framework | React/Vue/etc. | Zero dependencies, nothing to patch; more manual DOM code, acceptable at this size. |
| DD-03 | Pure filter function separate from UI | Filter inside UI handlers | Easy testing and one place for BR-06 changes. |
| DD-04 | Live update on every change, no Apply button | Apply button | Matches A-03 and "results update"; trivial cost at this data size. |
| DD-05 | Option lists as single source for UI and validation | Hard-coded in markup | Prevents drift; supports OQ-02 growth. |
| DD-06 | `node:test` for unit/data/dev-server tests; Playwright (dev-only) for UI tests (human decision F-02) | Jest, Cypress, manual checklist only | One justified dev dependency with browser downloads and a vulnerability surface; gives repeatable verification of UI acceptance criteria. Manual accessibility checklist still needed for items automation cannot judge. |
| DD-07 | No persistence of filters (A-06) | URL query state | Simpler; filters are lost on reload. URL state can be added later in the Controller (F-09 suggestion, out of scope). |
| DD-08 | Native checkboxes in `fieldset`/`legend` groups | Custom toggle widgets | Built-in keyboard and screen reader support (NFR-03). |
| DD-09 | Amenities AND, property types OR, AND between groups (human decision F-01/OQ-03) | Amenities OR | Matches the usual traveler expectation that filters narrow results; more selections can yield empty results, so the empty state and reset are essential. |
| DD-10 | Controller state is the single source of truth; checkboxes derived on each render (F-04) | Read state from DOM | Prevents drift between displayed and applied filters; re-render cost is trivial. |
| DD-11 | Accessibility specifics defined in design (F-03), see list below | Rely on native controls only | Makes the WCAG 2.1 AA guideline checkable. |

Accessibility specifics (F-03), to be implemented and verified:
- After Reset is activated, focus stays on the reset control (it is not removed or re-created in a way that loses focus).
- A visually hidden-safe `aria-live="polite"` status region announces the result count and the empty-state message after each change; it is not `assertive`.
- Filter groups are `fieldset` with `legend`; the results region has an accessible label.
- Text and meaningful UI contrast at least 4.5:1 for normal text and 3:1 for large text and UI component boundaries; the selected state is not conveyed by color alone.
- A visible focus indicator (at least 2 px outline, 3:1 contrast against adjacent colors) on all interactive controls; never `outline: none` without a replacement.
- Touch targets (checkbox plus label hit area, reset button) at least 44 by 44 CSS pixels on mobile viewports; layout works at 320 px width without horizontal scroll.

## 15. Risks and Limitations

| ID | Risk / limitation | Impact | Mitigation |
|---|---|---|---|
| R-01 | Amenity combination logic (OQ-03). Decided by the human: amenities AND. Residual risk is that business intent changes again or that data/tests do not exercise the rule | Wrong results if the rule or tests are weak | Logic isolated in one function; tests parameterized; sample data distinguishes AND from OR with a guaranteed no-result combination (section 8, F-08) |
| R-02 | Targets in NFR-01/03/04 are assumed baselines, human-accepted (F-05): 200 ms, current desktop and mobile browsers, WCAG 2.1 AA as a guideline | Verification may overstate compatibility if untested environments are claimed | Verification states the exact browsers and viewports tested and records untested ones as limitations; WCAG is a guideline, not a certification |
| R-03 | Sample data not a real catalogue | Not production-ready as a search | Documented limitation (D-01) |
| R-04 | ES modules need http serving, not file:// | Developer friction | Provided zero-dependency dev server; documented in README |
| R-05 | Playwright (dev-only, adopted) adds browser downloads, setup weight and a vulnerability surface | Larger dev setup; supply-chain exposure | Pin via lockfile; vulnerability audit with recorded real results; keep out of `src/` and out of deployment; document setup; if browsers cannot be installed in an environment, record the UI tests as not run rather than claim results |
| R-06 | Filters not persisted or shareable | Lost on reload | Accepted per A-06 |
| R-07 | Story mentions "existing" page that does not exist | Scope confusion | Resolved by D-01 |
| R-08 | AND semantics can lead to empty results more often | User friction | Empty-state message with visible reset (FR-08) |

Traceability from requirements to architecture:

| Requirement | Component(s) | Verification approach |
|---|---|---|
| FR-01, AC-01 | Filter Panel, Data Provider (AMENITY_OPTIONS) | Playwright UI test |
| FR-02 | Filter Panel (one fieldset area) | Playwright UI test |
| FR-03, AC-02 | Filter Panel, Data Provider (PROPERTY_TYPE_OPTIONS) | Playwright UI test |
| FR-04, AC-03 | Filter Panel, App Controller | Playwright (multi-select, individual deselect) |
| FR-05, AC-04, BR-06 | Filter Logic (8.1), App Controller, Results List | Unit tests on all combinations under AND-amenities / OR-types / AND-groups; Playwright test using data that distinguishes AND from OR |
| FR-06, FR-07, AC-05 | Filter Panel, App Controller, Filter Logic | Unit test (empty selection); Playwright reset test including checkbox/state sync and focus on reset |
| FR-08 | Results List | Unit test and Playwright test with the guaranteed no-result combination |
| FR-09, AC-06 | index.html, App Controller | Playwright test |
| FR-10, AC-06 | Results List | Playwright test (name, type, amenities shown) |
| FR-11, AC-06 | Data Provider | Data test for coverage, validity and rule-distinguishing records (F-08) |
| NFR-01 | Filter Logic, App Controller | Timing unit test and Playwright check against the human-accepted 200 ms target |
| NFR-02 | Filter Panel, styles.css | Playwright and visual check; selected state not color-only; focus indicator, contrast, touch target checklist |
| NFR-03 | Native controls, semantic HTML, aria-live status | Playwright keyboard test, accessibility checklist (F-03), optional automated axe check |
| NFR-04 | Standard web APIs only | Playwright in the browsers configured (at least one desktop engine and one mobile viewport); others recorded as untested limitations |
| NFR-05 | Filter Logic (sanitize), UI rendering via textContent, CSP, dev server | Unit tests with unknown/malformed values; markup-in-data test; dev server tests (F-07) |
| NFR-06 | Filter Logic, Data Provider, App Controller state | Unit tests asserting every returned record matches and none omitted; UI test that checked boxes equal applied selection |
| BR-01..BR-08 | As above; BR-06 in Filter Logic | See above |

Testing strategy summary:
- Unit tests (`node:test`) for Filter Logic: no selection; single filter per group; multiple property types = OR; multiple amenities = AND (only records with all selected amenities); across groups = AND; no match; unknown values; non-mutation; order stability; a monotonicity check (adding an amenity never enlarges results).
- Data tests: integrity, FR-11 coverage, records that distinguish AND from OR, and a guaranteed no-result combination (F-08).
- UI tests (Playwright, dev-only): AC-01 to AC-06, multi-select, deselect, reset, empty state, checkbox state matches controller state after every action including reset, keyboard operation (Tab, Space), focus remains on the reset control after reset, `aria-live` region content, narrow viewport layout.
- Accessibility checklist (manual): contrast ratios, visible focus indicator, touch target size, labels, screen reader announcement.
- Dev server tests (`tests/serve.test.js`, F-07): requests with `../`, `%2e%2e/`, `%2f` encoded, backslash and absolute-path variants return 400/403/404 and never file content outside `src/`; non-GET/HEAD methods rejected; the server listens only on a loopback address (not 0.0.0.0); CSP header present.
- Negative tests for invalid input. Test data is the synthetic sample set plus small purpose-built fixtures.

Error handling summary: expected errors (unknown values, no matches) are handled gracefully without exceptions; unexpected errors are caught in the controller, shown as a generic message, and logged to the console without stack traces in the UI; no secrets are ever logged.

## 16. Assumptions

Items marked "human-accepted" were confirmed by the human at the Stage 3 design review.

- AS-01 (human-decided, resolves OQ-03, F-01): Amenities combine with AND (an accommodation must have all selected amenities); property types combine with OR (any selected type); the two groups combine with AND. Supersedes the earlier provisional OR/OR/AND assumption. Requirements document updates, if any, are the responsibility of the requirements agent via the Orchestrator.
- AS-02: Option lists are exactly Free Wi-Fi, Breakfast Included, Hotel, Villa, and extendable (OQ-02, A-02).
- AS-03: Sample data in the project is sufficient; no real data source or backend (OQ-04).
- AS-04 (human-accepted, F-05): Baseline support is current desktop and mobile browsers; accessibility baseline is WCAG 2.1 AA as a guideline, with native controls, keyboard operation and the specifics in section 14 (OQ-09). The exact browsers and viewports tested are listed at verification; untested ones are recorded as limitations.
- AS-05 (human-accepted, F-05): Performance target is results visibly updated within 200 ms (OQ-07).
- AS-06: Live update, no Apply button; the empty-state message is included (A-03, OQ-06).
- AS-07: No persistence or URL sharing of filters (A-06, OQ-05).
- AS-08: Anonymous access, no authentication or roles (A-05, OQ-08).
- AS-09: The basic page has no search inputs other than the filters (OQ-10).
- AS-10: Node.js LTS is available to developers for tests and the dev server.
- AS-11 (human decision, F-02): Playwright is adopted as a dev-only dependency for UI tests; developers can install its browsers.
- Requirement A-04 (one property type, zero or more amenities) also applies.

Approval: revision 2 was approved by the human (Stage 2, revision 2).
