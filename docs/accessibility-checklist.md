# Manual Accessibility Checklist

Template for the Verification stage (Stage 7). Results are intentionally empty: fill them with real observations and the tools actually used. WCAG 2.1 AA is used as a guideline, not a certification. Items that cannot be executed (for example no screen reader available) must be recorded as limitations, not marked as passed.

Run the page with `npm start` and open the printed address (default http://127.0.0.1:3000/).

Tester: ____________  Date: ____________  Tools and versions: ____________

| ID | Check | Method | Pass criteria | Result (Pass / Fail / Not run) | Notes and evidence |
|---|---|---|---|---|---|
| MC-01 | Text contrast | Measure text, labels, borders and button colors with a contrast checker tool | At least 4.5:1 for normal text; at least 3:1 for large text and component boundaries | | |
| MC-02 | Visible focus indicator | Tab to every checkbox and the Reset button | Indicator at least 2 px, at least 3:1 against adjacent colors, never removed | | |
| MC-03 | Touch target size at 360 px | Set viewport to 360 px wide (browser dev tools); measure checkbox rows and Reset button | At least 44 x 44 CSS px | | |
| MC-04 | Selected state not color alone | View with color removed (grayscale emulation) | Selected options are still identifiable (border width, bold text, checkmark) | | |
| MC-05 | Labels and structure | Inspect accessibility tree: fieldset/legend groups, label per checkbox, results region name, heading order | Present and meaningful | | |
| MC-06 | Reflow | 320 px width and 200 percent zoom | No horizontal scroll, no lost content | | |
| MC-07 | Screen reader | One available screen reader (record which) | Result count and empty message announced politely; groups and checked state announced | | |
| MC-08 | Browsers and viewports used | List what was actually tested; list untested ones (Firefox, WebKit, real mobile devices) | Honest list | | |

Automated Playwright tests (desktop and mobile-emulated Chromium) cover part of MC-02, MC-03, MC-04, MC-05 and MC-06, but do not replace this checklist.
