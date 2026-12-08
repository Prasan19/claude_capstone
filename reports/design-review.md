# Design Review Report

**Status: APPROVED by human (Stage 3). The original verdict was NEEDS_CHANGES; the human decided F-01, F-02 and F-05, and requirements and architecture were revised (rev 2) and approved. The revisions were not re-reviewed by the design-review agent.**

## 1. Project Information
- Project name: Accommodation Search - Amenity and Property Type Filters
- Business domain: Travel / accommodation booking
- User story reference: US-01 (input/user_story.md)
- Review date: 2026-12-08
- Reviewer: design-review agent (this review is not an approval)

Severity mapping used: Critical = CRITICAL, High = MAJOR, Medium and Low = MINOR, Suggestion = SUGGESTION.

## 2. Documents Reviewed
| Document | Approval status |
|---|---|
| CLAUDE.md | Project instructions |
| reports/project-context.md | Present (stage 3 recorded) |
| reports/requirements.md | APPROVED by human (Stage 1); OQ-02 to OQ-10 open, proceed on assumptions |
| reports/architecture.md | APPROVED by human (Stage 2) per its header and reports/workflow-status.md |
| reports/workflow-status.md | Read for approval confirmation |

All required documents exist and both upstream deliverables are approved, so the review is not blocked. See F-06: architecture.md contains a contradicting "not approved" line.

## 3. Review Summary
The design is small, proportionate and well matched to a greenfield, anonymous, read-only filtering page with sample data. The layered split (data, pure filter function, UI, controller) is clean and keeps the one uncertain business rule (OQ-03) in a single place. Security posture is appropriate. Every FR, NFR and AC has a mapped component and verification approach.

Main concerns:
1. The amenity combination rule (OR) is a provisional assumption that may contradict traveler expectation. It needs a human decision. (F-01)
2. The only dev dependency decision (Playwright vs manual checklist) is deferred, but most acceptance criteria (AC-01 to AC-03, AC-06, keyboard and accessibility) can only be verified through the UI. (F-02)
3. Accessibility is designed well at the markup level, but verification and some behaviors (focus after reset, contrast, touch targets) are not specified. (F-03, F-04)

No Critical findings. Two High findings, both resolvable by a human decision rather than redesign.

## 4. Requirements Alignment
| Requirement group | Covered? | Notes |
|---|---|---|
| FR-01 to FR-04 (filters, one area, multi-select) | Yes | Filter Panel with fieldset/legend checkboxes (DD-08) |
| FR-05 (filtered results) | Yes, conditional | Correct only if AS-01 matches business intent (F-01) |
| FR-06, FR-07 (reset) | Yes | Controller clears state, full list returned |
| FR-08 (empty state) | Yes | Results List; reset stays visible |
| FR-09 to FR-11 (page, list, sample data) | Yes | Data test enforces FR-11 coverage |
| NFR-01 | Partly | Working target 200 ms (AS-05) is an assumption, not an approved target |
| NFR-02, NFR-03, NFR-04 | Partly | Design is sound; verification depth unclear (F-03, F-07) |
| NFR-05, NFR-06 | Yes | Whitelist sanitizing, textContent rendering, CSP, unit tests |
| AC-01 to AC-06 | Yes | Traceability table in architecture section 15 |

Unexplained assumptions: AS-01 states the OR-within-group rule is "as instructed for this stage". The requirements document (BR-06) leaves the rule undefined and proposes amenities AND as an example in OQ-03. The architecture therefore chose a rule that differs from the example given in the approved requirements, justified only by an orchestration instruction rather than a business source.

## 5. Review Findings

### F-01
- Severity: High (MAJOR)
- Related: BR-06, OQ-03, AC-04, architecture section 8.1, AS-01, R-01
- Description: The amenity predicate is "has at least one selected amenity" (OR). For amenity filters, travelers usually expect "has all selected amenities" (selecting Free Wi-Fi and Breakfast Included returns only places offering both). Under OR, adding a filter makes results larger, which contradicts the story goal of removing irrelevant options.
- Evidence: architecture 8.1: "Amenities group, per assumption AS-01: matches if ... A has at least one selected amenity (OR within group)"; requirements OQ-03 example: "amenities AND (must have all), property types OR (any of)".
- Impact: Results may not match business intent; AC-04 ("none that do not match") cannot be judged correct until the rule is decided; rework of tests and sample data coverage if changed late.
- Recommendation: Human decision before implementation planning. Options: (a) amenities AND, property types OR, AND between groups (recommended by this reviewer as the more common behavior); (b) keep OR/OR/AND. Record the decision in requirements and architecture (by the owning agents). Architecture already isolates the change to one predicate; tests should be parameterized and sample data must include records that distinguish "some" from "every" (for example one with only Wi-Fi, one with only Breakfast, one with both).

### F-02
- Severity: High (MAJOR)
- Related: Section 5 (UI tests), DD-06, R-05, section 15 testing strategy
- Description: UI test approach is left open ("Playwright optional, decision deferred to planning; else manual checklist"). The UI modules touch the DOM and are not testable with `node:test` alone (no DOM is provisioned). AC-01, AC-02, AC-03, AC-06, FR-02, FR-04, NFR-02, NFR-03 and keyboard operation all depend on UI verification.
- Evidence: architecture section 5 "UI tests: Optional: Playwright ... decision deferred to planning"; section 15 traceability lists "UI test / checklist" for most FRs; tests listed are only filter.test.js, data.test.js and optional e2e.
- Impact: Without a decision, most acceptance criteria may end up verified only manually, reducing repeatability and traceability. Adding a dependency is also a human-relevant choice (CLAUDE.md: avoid unnecessary dependencies).
- Recommendation: Human decision on Playwright (dev-only, with vulnerability check) versus a documented manual checklist. If no browser tooling, at minimum make renderers return/accept DOM-independent view models so part of the UI logic is unit-testable, and define the manual checklist covering AC-01 to AC-06 and keyboard operation in the plan.

### F-03
- Severity: Medium (MINOR)
- Related: NFR-02, NFR-03, DD-08, workflow 2 and 3
- Description: Accessibility behavior beyond native controls is under-specified: where keyboard focus goes after Reset (reset button may stay focused, fine, but this is not stated), whether the aria-live region announces result count and empty state politely, minimum color contrast, visible focus indicator, and touch target size on mobile.
- Evidence: architecture mentions "aria-live region", "selected state not color-only", "native controls"; no mention of focus handling, contrast ratio, or target sizes. AS-04 assumes WCAG 2.1 AA.
- Impact: WCAG 2.1 AA claim cannot be verified; possible keyboard/screen reader friction.
- Recommendation: Add to the design or plan: focus stays on the reset control after activation; `aria-live="polite"` for count/empty message; visible focus style and 4.5:1 text contrast; adequate touch targets; label the results region and filter fieldsets; add an accessibility checklist (and an automated check such as axe only if browser tooling is approved).

### F-04
- Severity: Medium (MINOR)
- Related: Section 7, App Controller, Filter Panel
- Description: Selection state exists in the controller (sets) and implicitly in the DOM (checkbox checked state). Reset requires the Filter Panel to uncheck all boxes ("Filter Panel unchecks all") separately from the controller clearing sets, creating a possible state drift.
- Evidence: workflow 3, step 3; section 7 states "The App Controller is the only state holder".
- Impact: UI could show a checked box that the logic ignores, which breaks NFR-02/NFR-06 perceptions.
- Recommendation: Specify that the Filter Panel renders checked state from the controller's selection on every render (controlled-component style), and add a UI test for reset syncing.

### F-05
- Severity: Medium (MINOR)
- Related: NFR-01, NFR-03, NFR-04, OQ-07, OQ-09, AS-04, AS-05
- Description: Targets for performance (200 ms), browsers/devices and WCAG level are architect assumptions, not approved values. Verification of NFR-04 is limited to "at least one evergreen desktop browser and a narrow viewport" while AS-04 claims desktop and mobile support.
- Evidence: architecture sections 12, 15, 16.
- Impact: Verification results could overstate compatibility.
- Recommendation: Human to confirm or amend these baselines; state the exact browser list and viewport sizes to be tested, and record untested ones as limitations.

### F-06
- Severity: Low (MINOR)
- Related: architecture header vs section 16 last line
- Description: The header says "APPROVED by human (Stage 2)" while the last line says "This document is not approved. Human approval is required before the workflow proceeds to Design Review."
- Evidence: architecture.md line 3 and line 336.
- Impact: Traceability confusion; conflicting approval record.
- Recommendation: Owning agent/Orchestrator to remove the stale sentence on the next permitted revision. This reviewer did not modify the file.

### F-07
- Severity: Low (MINOR)
- Related: Section 9 (CSP, dev server)
- Description: CSP is delivered "via meta tag or server header". Some directives (for example frame-ancestors) are not honored in meta tags, and `default-src 'self'` will block inline styles if any are added. The dev server's path traversal and localhost binding controls have no listed tests.
- Evidence: architecture section 9; testing summary lists no dev-server tests.
- Impact: Minor hardening gaps; possible CSP breakage during implementation.
- Recommendation: Prefer the header in the dev server and meta tag as fallback; require external stylesheet only; add a small test for traversal rejection (for example `../` and encoded variants) and localhost binding.

### F-08
- Severity: Low (MINOR)
- Related: FR-11, section 8 data
- Description: Data test coverage is described, but there is no requirement that sample data includes cases that differentiate the combination rules (see F-01) and a guaranteed no-result combination under the chosen rule.
- Evidence: architecture section 8: "including at least one combination that yields no results".
- Impact: Weak tests may pass under either rule.
- Recommendation: Add these to data test requirements after F-01 is decided.

### F-09
- Severity: Suggestion
- Related: DD-07, A-06, OQ-05
- Description: Persisting the selection in the URL query string would help shareability and back/forward navigation at low cost and is already noted as a later extension.
- Recommendation: Keep out of scope unless the human confirms OQ-05; keep the controller structured so it can be added.

### F-10
- Severity: Suggestion
- Related: Section 5 (JavaScript with JSDoc)
- Description: JSDoc types without checking give limited benefit. Optionally enable `// @ts-check` through an editor setting without adding a build toolchain.
- Recommendation: Optional.

## 6. Security and Privacy Review
Appropriate for the risk profile (anonymous, read-only, synthetic data, no network input). Strengths: whitelist validation, `textContent` rendering with a data markup test, CSP `default-src 'self'`, no third-party origins, no secrets, localhost-only dev server. Residual items: F-07. No privacy concern as no personal data is used; sample data must stay synthetic. Absence of authentication is a documented decision (A-05, OQ-08, still open for human confirmation).

## 7. Performance and Scalability Review
In-memory O(n) filtering over about 8 to 12 records is adequate; no caching or async work is justified. The 200 ms target is an unapproved assumption (F-05). The architecture correctly states the revisit trigger (a real catalogue or thousands of records, DD-01).

## 8. Reliability and Recovery Review
Stateless, static, no server dependency. Startup validation failure and runtime exceptions are handled with a generic message and console logging; previous results are kept on error. No backup is needed. Acceptable.

## 9. Data and Integration Review
Data model is minimal and consistent with A-04, with integrity rules and a data test. Option lists drive both UI and validation, so they cannot drift. No integrations exist. Gaps: F-01 and F-08 for data that exercises the combination rule. Ownership and extension path (OQ-02) are clear.

## 10. Testing and Deployment Review
Unit and data testing with `node:test` is sound and dependency-free, with a good list of cases (non-mutation, order stability, unknown values). The main weakness is UI verification (F-02, F-03). Deployment (static files, any host, no CI mandated) is suitable; configuration differences do not apply. Logging and monitoring are console only, acceptable. Developers need Node LTS (AS-10); the README must document the dev server (R-04).

## 11. Maintainability and Complexity Review
Complexity is proportionate: no framework, no backend, no build step. Responsibilities are separated, and the single filter function localizes change. Trade-off is manual DOM code, which F-04 addresses. No simpler viable alternative exists.

## 12. Positive Observations
- Traceability from requirements to components and tests is complete.
- Business-rule uncertainty (OQ-03) is isolated and the risk is declared (R-01).
- Alternatives are considered and rejected with reasons.
- Native semantic controls chosen for accessibility.
- Zero runtime dependencies; honest handling of the optional Playwright dependency.
- Explicit security controls (XSS, CSP, validation) tied to NFR-05.

## 13. Required Corrections
Critical: none.

High (MAJOR):
- F-01: Human decision on amenity combination logic, then record it in the requirements and architecture.
- F-02: Human decision on UI test tooling (Playwright vs manual checklist) and define the UI verification approach.

## 14. Recommendations
Minor: F-03, F-04, F-05, F-06, F-07, F-08.
Suggestions: F-09, F-10.

## Human decisions needed
| Finding | Decision |
|---|---|
| F-01 (OQ-03) | Amenity combination: AND vs OR; confirm OR for property types and AND between groups |
| F-02 | Adopt Playwright as a dev dependency, or manual UI checklist |
| F-05 | Confirm or amend the 200 ms target, browser/device list and WCAG 2.1 AA baseline |
| Open items | Confirm assumptions for OQ-02, OQ-04 to OQ-06, OQ-08, OQ-10 (list of options, sample data only, no persistence, live update plus empty state, anonymous access, no extra search inputs) |
| F-06 | Approve removal of the stale "not approved" sentence in architecture.md |

## 15. Final Review Status
NEEDS_CHANGES

Reason: two High (MAJOR) findings exist (F-01, F-02). Neither indicates a flawed design. Both need a human decision that is then recorded in the approved documents, plus the minor corrections above. With those decisions recorded, the design is ready for implementation planning. Until then, the design is not yet ready for implementation planning.

This status is a reviewer recommendation only. Human approval has not been granted. The workflow has not been advanced and reports/workflow-status.md was not changed by this reviewer (per the task instruction); the Orchestrator should update it.
