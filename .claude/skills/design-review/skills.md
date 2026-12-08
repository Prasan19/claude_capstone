
---
name: design-review
description: Perform structured architecture reviews and identify design risks before implementation.
---

# Design Review Skill

## Objective

Independently evaluate architecture quality before development begins.

## Review Procedure

1. Read approved requirements.
2. Read architecture documentation.
3. Review component responsibilities.
4. Check requirement traceability.
5. Evaluate data flow.
6. Review security.
7. Review error handling.
8. Review scalability.
9. Review maintainability.
10. Identify missing design decisions.

## Finding Classification

- CRITICAL
- HIGH
- MEDIUM
- LOW
- INFORMATIONAL

## Finding Format

Each finding must contain:

- Finding ID.
- Category.
- Description.
- Affected component.
- Impact.
- Recommendation.
- Resolution status.

## Review Outcome

Use:

- APPROVED
- APPROVED_WITH_CONDITIONS
- REJECTED

These are review recommendations, not human approvals.

## Output

Generate reports/design-review.md.

Return findings and recommendations to the Orchestrator.
