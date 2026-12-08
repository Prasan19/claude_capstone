# Changelog Entry (proposed)

Status: proposed only. No `CHANGELOG.md` exists in the repository, so no existing convention was found. This follows the Keep a Changelog style. Creating `CHANGELOG.md` is a human decision.

## Change category

Added (new feature)

## Summary

Adds a browser-only accommodation search page with Amenities (Free Wi-Fi, Breakfast Included) and Property Type (Hotel, Villa) filters, built on synthetic sample data.

## 1.0.0

### Added
- Accommodation search page with a results list over 10 synthetic sample records.
- Amenities filter (Free Wi-Fi, Breakfast Included) and Property Type filter (Hotel, Villa), with multi-select and deselect.
- Filter rule: amenities AND, property types OR, the two groups combined with AND. Nothing selected shows all accommodations.
- Results update on every change, a "Reset filters" control, and an empty-state message when nothing matches.
- Dev-only static server (`scripts/serve.js`): loopback only, GET/HEAD only, path traversal rejected, CSP and `nosniff` headers.
- 30 node:test unit/data/server tests and 16 Playwright scenarios (desktop and 360x640 mobile emulation, Chromium).
- Manual accessibility checklist (`docs/accessibility-checklist.md`, not yet executed).
- README section covering setup, run, test, security notes and known limitations.

### Fixed
- None. This is a new build.

### Breaking changes
- None.

### Known limitations
- Verification verdict is PARTIAL: the manual accessibility checklist and cross-browser/real-device checks were not run.
- Minor code review findings F-01..F-04 are accepted and unfixed.
- Sample data only; no persistence; filters are not shareable by URL.
