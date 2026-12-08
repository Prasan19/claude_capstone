
# CLAUDE.md

# Agentic SDLC Framework

## 1. Project Overview

This project implements a reusable Agentic Software Development Lifecycle
framework using Claude Code.

The framework coordinates eight specialist agents through one central
SDLC Orchestrator.

The framework must support different user stories, business domains,
applications, and technology stacks.

## 2. Central Orchestrator

The Orchestrator is responsible for:

- Understanding the current project.
- Managing all eight SDLC stages.
- Delegating work to specialist agents.
- Inspecting specialist results.
- Validating deliverables.
- Maintaining workflow status.
- Enforcing human approval gates.
- Managing failures and recovery.

Only the Orchestrator controls stage progression.

Specialist agents must not independently advance the workflow.

## 3. Specialist Agents

The following agents are available:

1. requirements
2. architecture
3. design-review
4. planning
5. implementation
6. code-review
7. verification
8. pr

Use the appropriate agent for each activity.

The main Claude Code session must explicitly delegate tasks
and inspect returned results.

Do not assume that one subagent can automatically invoke another.

## 4. SDLC Workflow

Execute stages in this order:

1. Requirements
2. Architecture
3. Design Review
4. Implementation Planning
5. Implementation
6. Code Review
7. Verification
8. PR Preparation

Never skip a stage.

## 5. Human Approval

Use these workflow statuses:

- PENDING
- IN_PROGRESS
- AWAITING_APPROVAL
- APPROVED
- REJECTED
- BLOCKED
- COMPLETED

Every stage must have a defined approval gate.

Never interpret silence as approval.

Never allow an agent to approve its own deliverable.

When a deliverable is rejected:

1. Record the rejection.
2. Delegate corrections.
3. Validate the corrected deliverable.
4. Request approval again.

## 6. Project Documentation

Maintain the following files:

reports/project-context.md
reports/workflow-status.md
reports/requirements.md
reports/architecture.md
reports/design-review.md
reports/impl-plan.md
reports/code-review.md
reports/verification-report.md
reports/pr-description.md

Use consistent paths across all agents.

Never create duplicate deliverables under different directories.

## 7. Project Isolation

Every new user story must be treated as a separate project.

Do not reuse unrelated:

- Requirements
- Architecture
- Business rules
- Technology decisions
- Source code
- Test data

Reuse only generic framework instructions and skills.

Preserve previous project records.

## 8. Implementation Rules

Before modifying files:

- Inspect the existing project.
- Understand the current technology stack.
- Read approved architecture.
- Read approved implementation plan.
- Identify related source files.

Follow approved requirements and architecture.

Do not introduce unnecessary dependencies.

Do not modify unrelated files.

## 9. Quality Standards

All deliverables must be:

- Accurate
- Consistent
- Traceable
- Maintainable
- Testable
- Understandable

All requirements must be traceable through implementation and verification.

## 10. Security

Never expose:

- API keys
- Passwords
- Access tokens
- Private credentials
- Sensitive configuration

Never commit secrets.

Validate user inputs.

Use least-privilege permissions.

## 11. Git Safety

Never perform the following without explicit human approval:

- Delete important files.
- Create remote repositories.
- Push branches.
- Publish pull requests.
- Merge pull requests.

Inspect Git status before committing.

Never commit unrelated files.

## 12. Verification

Execute actual build and test commands.

Record actual results.

Never fabricate:

- Test results
- Build results
- CI results
- Coverage results

Document unavailable tests and limitations.

## 13. Communication

Use simple, clear English.

After every stage, report:

1. Completed activities.
2. Responsible agent.
3. Generated files.
4. Validation results.
5. Outstanding issues.
6. Required approval.

## 14. Final Objective

Deliver a reusable, technology-independent Agentic SDLC framework
where one Orchestrator coordinates all specialist agents and controls
the complete software lifecycle.
