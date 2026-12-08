# Software Requirements Specification

Status: APPROVED by human (Stage 1, revision 2).
Source: input/user_story.md (unmodified)
Revision note: OQ-01 resolved by D-01 (new build with basic search page). Revision after Stage 3: OQ-03 resolved by human decision D-02 (filter combination logic); human accepted NFR targets for OQ-07 and OQ-09 as assumptions (D-03). OQ-02, OQ-04, OQ-05, OQ-06, OQ-08 and OQ-10 proceed on their stated assumptions. This revision requires renewed human approval.

## 1. Project Overview
Project: Accommodation Search - Amenity and Property Type Filters.
Build a minimal accommodation search page with a results list (using sample accommodation data), and add filters for amenities (Free Wi-Fi, Breakfast Included) and property type (Hotel, Villa), with multi-select, result updating, and clear/reset.
Repository state: no application source code exists (greenfield). Confirmed decision D-01: this is a new build that includes the basic search page and results list; the "existing search page and filters" in the story do not exist and are in scope to build minimally.

## 2. Business Domain
Travel / accommodation booking.

## 3. Problem Statement
Travelers see irrelevant accommodations and must sift through them manually to find ones matching their preferences for amenities and property type.

## 4. Project Objectives
- OBJ-01: Let travelers narrow search results by amenity and property type.
- OBJ-02: Let travelers quickly return to the unfiltered results.
- OBJ-03: Provide a minimal search page and results list so the filters can be used and demonstrated (per D-01).

## 5. User Stories
- US-01: As a traveler searching for accommodations, I want to filter search results by amenities (free Wi-Fi, breakfast included) and property type (hotel, villa), so that I can quickly find accommodations that match my preferences without sifting through irrelevant options.

Story acceptance criteria (verbatim intent), identified as AC-01 to AC-05 in section 12. AC-06 is added by decision D-01.

## 6. Stakeholders and User Roles
| Role | Description | Source |
|---|---|---|
| Traveler | Searches accommodations and applies filters | Confirmed (story) |
| Product owner / business | Defines filter values and matching rules | Assumed, not named in story |
| Accommodation providers | Their listings are filtered by attributes | Assumed, not named in story |

Only one user role is stated. Authentication and role differences are not specified (OQ-08).

## 7. Functional Requirements
| ID | Requirement | Responsible | Inputs / Outputs | Business rules | Story / AC |
|---|---|---|---|---|---|
| FR-01 | The search page shall display an Amenities filter offering at least "Free Wi-Fi" and "Breakfast Included". | Search page (UI) | Output: amenity options | BR-01, BR-02 | US-01 / AC-01 |
| FR-02 | The Amenities and Property Type filters shall be displayed together in one filter area on the search page. | Search page (UI) | Output: filter area layout | BR-01 | US-01 / AC-01 |
| FR-03 | The search page shall display a Property Type filter offering at least "Hotel" and "Villa". | Search page (UI) | Output: property type options | BR-01, BR-03 | US-01 / AC-02 |
| FR-04 | The user shall be able to select and deselect one or more amenities and one or more property types at the same time. | Traveler | Input: selection toggles | BR-04 | US-01 / AC-03 |
| FR-05 | When the selection changes, the system shall update the results to show only accommodations that match the selected filters, combined as follows (D-02): an accommodation must have ALL selected amenities (AND); it must match ANY selected property type (OR within the group); the amenity group and the property type group combine with AND. A group with no selection places no restriction. | Search function | Input: selected filters; Output: filtered result list | BR-05, BR-06 | US-01 / AC-04 |
| FR-06 | The system shall provide a control to clear/reset all selected amenity and property type filters. | Traveler / UI | Input: reset action | BR-07 | US-01 / AC-05 |
| FR-07 | After reset, the system shall show the default (unfiltered) search results and show no filter as selected. | Search function | Output: unfiltered results | BR-07 | US-01 / AC-05 |
| FR-08 | When no accommodation matches the selected filters, the system shall show a clear "no results" message and keep the reset control available. | Search page | Output: empty-state message | - | Derived; see OQ-06 |
| FR-09 | The system shall provide a basic (minimal) search page that a traveler can open to view accommodations and the filters. | Search page (UI) | Output: search page | BR-08 | US-01 / AC-06 (decision D-01) |
| FR-10 | The search page shall display a results list of accommodations. Each entry shall show enough information to verify filtering, at minimum the accommodation name, its property type and its amenities. | Search page (UI) | Input: accommodation data; Output: results list | BR-08 | US-01 / AC-06 (decision D-01) |
| FR-11 | The results list shall be populated from sample accommodation data that includes amenity and property type attributes and covers every filter option (including accommodations with and without each amenity, and at least one Hotel and one Villa). | Data provider (sample data) | Output: sample accommodation records | BR-08 | US-01 / AC-06 (decision D-01; data source detail OQ-04) |

FR-08 is derived (not stated in the story) and needs confirmation (OQ-06). FR-09 to FR-11 follow from decision D-01. Which search inputs (if any) the basic page offers beyond the filters is not defined (OQ-10).

## 8. Non-Functional Requirements
Only items needing clarification are marked. Categories not listed are not assumed to apply.
| ID | Category | Requirement | Status |
|---|---|---|---|
| NFR-01 | Performance | Results shall update within 200 ms after a filter change. | Accepted by human as assumption (D-03; resolves OQ-07) |
| NFR-02 | Usability | Filter state (selected/not selected) shall be clearly visible to the user. | Proposed, derived from AC-03 |
| NFR-03 | Accessibility | Filters shall be operable by keyboard and usable with assistive technology, using WCAG 2.1 AA as a guideline. | Accepted by human as assumption (D-03; resolves OQ-09) |
| NFR-04 | Compatibility | The page shall work in current desktop and mobile browsers. | Accepted by human as assumption (D-03; resolves OQ-09) |
| NFR-05 | Security / data integrity | Filter inputs received by the search function shall be validated; unknown filter values shall be rejected or ignored without error exposure. | Proposed, per project security rules |
| NFR-06 | Data integrity | Filtered results shall only include accommodations whose recorded attributes match the filters. | Proposed, derived from FR-05 |

Scalability, availability, reliability, privacy and retention: not stated in the story; not assumed (OQ-07).

## 9. Business Rules
| ID | Rule | Purpose | Affects | Validation |
|---|---|---|---|---|
| BR-01 | Filter options are grouped into two categories: Amenities and Property Type. | Organize the choices | FR-01, FR-02, FR-03 | Inspect page for both groups |
| BR-02 | Amenity options include Free Wi-Fi and Breakfast Included ("e.g." in story, so the list may be larger; OQ-02). | Define amenity values | FR-01 | Verify both options are present |
| BR-03 | Property Type options include Hotel and Villa ("e.g." in story; OQ-02). | Define property type values | FR-03 | Verify both options are present |
| BR-04 | Multiple amenities and property types may be selected simultaneously. | Support flexible preferences | FR-04 | Select several; all show selected |
| BR-05 | Results shall show only accommodations matching the selected filters. | Remove irrelevant options | FR-05 | Compare result set with test data |
| BR-06 | Per confirmed decision D-02 (resolves OQ-03): selected amenities combine with AND (accommodation must have ALL selected amenities); selected property types combine with OR (accommodation matches ANY selected type); the two groups combine with AND. An empty group applies no restriction. | Determine match logic | FR-05 | Test with sample data: e.g. Wi-Fi + Breakfast returns only accommodations with both; Hotel + Villa returns both types; Wi-Fi + Villa returns only Villas with Wi-Fi |
| BR-07 | Reset returns to the default unfiltered results. | Quick recovery | FR-06, FR-07 | Reset; compare to initial results |
| BR-08 | Scope is a new build limited to a minimal search page, a results list with sample accommodation data, and the amenity and property type filters (human decision D-01). | Keep scope bounded | FR-09, FR-10, FR-11 | Review delivered scope against D-01 |

## 10. Data Requirements
Entities inferred from the story and decision D-01 (no data model exists in the repository):
- Accommodation: must have a name (needed to identify results in the list), an amenity attribute (at least Free Wi-Fi, Breakfast Included) and a property type attribute (at least Hotel, Villa). Other attributes are out of scope of this story.
- Sample accommodation data: a set of accommodation records covering all filter options, used to populate the results list (D-01). Size and exact content are not specified; real data source is out of scope unless OQ-04 says otherwise.
- Filter selection: set of selected amenities and set of selected property types (session/transient; persistence not specified, OQ-05).
- Validation: only defined option values accepted (NFR-05).
- Cardinality: whether an accommodation has one property type and multiple amenities is assumed (A-04).
- Retention: none specified.

## 11. Security and Access Requirements
- No authentication or role distinction is stated; assumed anonymous traveler access (A-05, OQ-08).
- Filter inputs must be validated (NFR-05).
- No sensitive data is involved in the story. Sample data shall contain no real personal data. No external integrations identified.

## 12. Acceptance Criteria
| ID | Criterion (Given / When / Then) | Requirements | Business rules | NFR |
|---|---|---|---|---|
| AC-01 | Given the search page is displayed, When the user views the filters, Then an Amenities filter with Free Wi-Fi and Breakfast Included is shown, in the same filter area as the Property Type filter. | FR-01, FR-02 | BR-01, BR-02 | NFR-02 |
| AC-02 | Given the search page is displayed, When the user views the filters, Then a Property Type filter with Hotel and Villa is shown. | FR-03 | BR-01, BR-03 | NFR-02 |
| AC-03 | Given the filters are displayed, When the user selects two or more options across Amenities and Property Type, Then all selected options appear selected at the same time, and can be deselected individually. | FR-04 | BR-04 | NFR-02, NFR-03 |
| AC-04 | Given filters are selected, When the selection changes, Then the results list contains only accommodations matching the selected filters, and none that do not match, using D-02 logic: ALL selected amenities (AND), ANY selected property type (OR), and both groups combined with AND. Example: with Free Wi-Fi and Breakfast Included selected, only accommodations having both are shown; with Hotel and Villa selected, both types are shown; with Free Wi-Fi and Villa selected, only Villas with Free Wi-Fi are shown. The update occurs within 200 ms (NFR-01). | FR-05, FR-08 | BR-05, BR-06 | NFR-01, NFR-05, NFR-06 |
| AC-05 | Given one or more filters are selected, When the user activates clear/reset, Then no filter is selected and the default unfiltered results are displayed. | FR-06, FR-07 | BR-07 | NFR-01 |
| AC-06 | Given the application is opened, When the user goes to the search page, Then a results list of sample accommodations is displayed showing at least name, property type and amenities for each entry, the sample data includes at least one Hotel, one Villa, and accommodations with and without each amenity, and the filters are available on the same page. | FR-09, FR-10, FR-11 | BR-08 | - |

## 13. Constraints and Dependencies
- Scope (D-01): new build; no pre-existing search page, filters or application code. Only a minimal search page, results list with sample data, and the two filters are in scope.
- Technology stack is undefined (project-context.md: TBD). It must be decided in Stage 2, not here.
- Dependency: sample accommodation data containing amenity and property type attributes (to be created within the project per D-01; any real data source is OQ-04).
- No external integrations identified.

## 14. Assumptions and Decisions

### Confirmed decisions (human)
- D-01 (was A-01; resolves OQ-01): Build a basic search page. The project is a new build that includes a minimal search page, a results list with sample accommodation data, and the new amenity and property type filters. Source: human decision.

- D-02 (resolves OQ-03): Filter combination logic. Amenities combine with AND (accommodation must have ALL selected amenities). Property types combine with OR within the group. The two groups combine with AND. Affects BR-06, FR-05, AC-04. Source: human decision.
- D-03 (resolves OQ-07, OQ-09 as accepted assumptions): Human accepted these NFR targets: results update within 200 ms (NFR-01); current desktop and mobile browsers (NFR-04); WCAG 2.1 AA as guideline (NFR-03). Other OQ-07 items (data volume, users, availability) are not specified and not assumed.

### Assumptions (not confirmed)
- A-02: "e.g." means the stated values are the minimum set.
- A-03: Results update when selection changes (no separate "Apply" button). Unconfirmed (OQ-06).
- A-04: Each accommodation has exactly one property type and zero or more amenities.
- A-05: Anonymous travelers can use the filters; no login needed.
- A-06: Filter selections need not persist after leaving the page (OQ-05).

## 15. Open Questions
| ID | Status | Question | Why it matters |
|---|---|---|---|
| OQ-01 | RESOLVED | The repository has no search page or existing filters. Should this project build a basic search page and result list, or is the existing application elsewhere? Answer: "Build a basic search page" - new build including a minimal search page, a results list with sample accommodation data, and the new amenity and property type filters. Recorded as D-01. | Defined scope and AC-01 |
| OQ-02 | OPEN | Are Free Wi-Fi, Breakfast Included, Hotel, and Villa the complete lists, or will more be added ("e.g." in story)? | Data and UI scope |
| OQ-03 | RESOLVED | How do multiple selections combine? Answer: amenities AND (must have all), property types OR (any of), the two groups AND. Recorded as D-02. | Determines result correctness (BR-06) |
| OQ-04 | OPEN | D-01 implies sample data. Is sample/test data sufficient, with no real data source or backend needed? Where should it be stored (not a technology choice here)? | Dependency and testing |
| OQ-05 | OPEN | Should selected filters persist (URL, session) or be shareable? | Usability and data requirements |
| OQ-06 | OPEN | Should results update instantly on each change or after an Apply action? Is the "no results" message wanted? | FR-05, FR-08 |
| OQ-07 | RESOLVED (accepted assumption) | Measurable targets: human accepted results update within 200 ms (D-03). Data volume, user count and availability remain unspecified and not assumed. | NFR-01 |
| OQ-08 | OPEN | Is login or any role other than Traveler needed? | Security |
| OQ-09 | RESOLVED (accepted assumption) | Human accepted current desktop and mobile browsers, and WCAG 2.1 AA as a guideline (D-03). | NFR-03, NFR-04 |
| OQ-10 | OPEN | New from D-01: does the basic search page need any search inputs (for example destination or text search) besides the filters, or is it only a list of sample accommodations with filters? | FR-09, FR-10 scope |

## 16. Requirement Traceability
| User story | AC | Functional req. | Business rules | NFR |
|---|---|---|---|---|
| US-01 | AC-01 | FR-01, FR-02 | BR-01, BR-02 | NFR-02 |
| US-01 | AC-02 | FR-03 | BR-01, BR-03 | NFR-02 |
| US-01 | AC-03 | FR-04 | BR-04 | NFR-02, NFR-03 |
| US-01 | AC-04 (logic per D-02) | FR-05, FR-08 | BR-05, BR-06 | NFR-01, NFR-05, NFR-06 |
| US-01 | AC-05 | FR-06, FR-07 | BR-07 | NFR-01 |
| US-01 (scope per D-01) | AC-06 | FR-09, FR-10, FR-11 | BR-08 | - |

Every FR maps to at least one AC; every AC maps to US-01. FR-08 is derived and covered by AC-04 (OQ-06 proceeds on its assumption). D-02 traces to BR-06, FR-05, AC-04; D-03 traces to NFR-01, NFR-03, NFR-04. FR-09 to FR-11 and AC-06 stem from decision D-01 (OQ-01 resolved); they support the story but are not stated in it.

## Quality Check Summary
- Completeness: all five story acceptance criteria are covered; AC-06 covers the scope added by D-01.
- Uniqueness: IDs are unique (US, FR, NFR, BR, AC, A, D, OQ).
- Testability: ACs are in Given/When/Then; AC-04 now has explicit D-02 logic and examples; NFR-01 has a 200 ms target, NFR-03/04 have stated guidelines (accepted assumptions, D-03).
- Confirmed facts: content in input/user_story.md plus human decisions D-01, D-02 and D-03 (accepted NFR assumptions). Everything marked Proposed, Derived, or Assumed is unconfirmed.
- Open questions: OQ-01, OQ-03, OQ-07, OQ-09 resolved. OQ-02, OQ-04, OQ-05, OQ-06, OQ-08, OQ-10 proceed on their stated assumptions. Status: REVISED - AWAITING_APPROVAL; the agent does not approve its own work.
