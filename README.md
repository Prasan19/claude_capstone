
# Automated Documentation Sync
## Agentic SDLC Framework using Claude Code

## Overview

This project demonstrates a complete Agentic SDLC workflow
using Claude Code.

A central Orchestrator coordinates eight specialist agents
to manage the software development lifecycle.

## SDLC Stages

1. Requirements
2. Architecture
3. Design Review
4. Implementation Planning
5. Implementation
6. Code Review
7. Verification
8. PR Preparation

## Claude Code Capabilities

- Custom Agents
- Agent Delegation
- Skills
- CLAUDE.md
- Rules
- Hooks
- Slash Commands
- Tool Permissions
- MCP Integrations

## Project Structure

- .claude/agents: Specialist agents
- .claude/skills: Reusable workflows
- .claude/rules: Project rules
- .claude/hooks: Automated checks
- .claude/commands: Workflow commands
- input: User stories
- reports: SDLC deliverables
- src: Application source code
- tests: Automated tests

## Getting Started

1. Install Claude Code.
2. Open this project in your terminal.
3. Run claude.
4. Check available agents using /agents.
5. Start the SDLC workflow using /sdlc.
6. Provide the user story.
7. Respond to clarification questions.
8. Review and approve deliverables at every stage.

## Approval Policy

Human approval is mandatory at defined workflow gates.

The Orchestrator controls all stage progression.

## Security

Never commit API keys, passwords, access tokens
or other sensitive configuration.

## Final Objective

Build a reusable Agentic SDLC framework that can
process different user stories and coordinate
the entire software delivery lifecycle.

---

# Accommodation Search - Amenity and Property Type Filters

A small browser-only search page. It lists sample accommodations and lets a traveler filter them by Amenities (Free Wi-Fi, Breakfast Included) and Property Type (Hotel, Villa). Plain HTML, CSS and JavaScript ES modules. There are no runtime dependencies, no backend and no network calls. All data is synthetic sample data in `src/data/accommodations.js`.

## Filter rule

- Amenities: AND. An accommodation must have all selected amenities.
- Property types: OR. An accommodation matches if it is any selected type.
- The two groups combine with AND.
- Nothing selected returns every accommodation. Results update on every change (no Apply button). "Reset filters" clears everything. If nothing matches, an empty-state message is shown.

The rule lives only in `src/domain/filter.js`.

## Prerequisites

- Node.js 20 or later (current LTS recommended) and npm.

## Setup

```
npm install
npx playwright install chromium
```

Playwright (`@playwright/test`, exact version pinned, dev-only) is used only for UI tests and is never imported from `src/`. Only Chromium is installed.

## Run

```
npm start
```

Open the printed address (default http://127.0.0.1:3000/). Set the `PORT` environment variable to use another port. ES modules do not load from `file://`, so use this server rather than opening `index.html` directly.

## Test

```
npm run test:unit    # node:test: filter logic, sample data, dev server (tests/*.test.js)
npm run test:e2e     # Playwright, desktop Chromium and mobile-emulated Chromium (360x640)
npm run audit        # npm audit
```

A manual accessibility checklist is in `docs/accessibility-checklist.md` (executed at the verification stage).

## Dev server security notes

`scripts/serve.js` is for local development and tests only. It binds to 127.0.0.1, serves only files under `src/`, allows only GET and HEAD, rejects path traversal (including encoded and backslash variants), and sends a Content-Security-Policy and `X-Content-Type-Options: nosniff`. For static hosting, set the same headers on the host (the HTML contains a CSP meta fallback, which cannot express `frame-ancestors`).

## Project layout (application)

- `src/index.html`, `src/styles.css`, `src/main.js`: page shell, styles, controller (the only state holder)
- `src/data/accommodations.js`: sample data and option lists
- `src/domain/filter.js`: pure filter logic
- `src/ui/filterPanel.js`, `src/ui/resultsList.js`: renderers
- `scripts/serve.js`: dev static server
- `tests/`: unit, data and server tests; `tests/e2e/`: Playwright tests

## Known limitations

- Sample data only; no real catalogue and no persistence. Filters reset on reload and are not shareable by URL.
- Tested browsers: Chromium (desktop and mobile emulation) only. Firefox, WebKit and real mobile devices are untested.
- WCAG 2.1 AA is used as a guideline, not a certification. Automated tests cover only part of it.
