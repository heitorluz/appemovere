---
name: record-decision
description: Record a decision that has already been taken, as a new ADR row or a Decided without asking line. Never takes the decision itself.
argument-hint: "The decision, who took it and where (an ADR, or the artifact and phase)"
---

# Record a decision

## User Input

```text
$ARGUMENTS
```

This command writes **only the record** of a decision that already exists. It never decides,
never changes the decision's wording beyond format, and never edits anything else.

1. **Confirm the decision exists.** Find where it was taken: the owner's answer in this
   conversation or in an artifact (`## Clarifications`, an owner answer recorded in
   `plan.md`), or a decision already taken in the current phase under *Who decides what*. If
   there is none — the point is still open — stop: turn it into a question for the owner with
   its category (Architecture, UX, Standard, Product rule or Clinical), your recommendation and
   the options. A clinical point always goes to the owner and, once appointed, the clinical
   co-author.
2. **Choose the record.**
   - A lasting architecture or product decision taken by the owner → a new row at the end of
     the table in `docs/decisions/adrs.md`: `| ADR-<next number> | <decision> | <rationale> |`,
     in the style of the existing rows.
   - A decision taken in a Spec Kit phase without consulting the owner → one line in the
     `## Decided without asking` section of that phase's artifact (`spec.md` for specify and
     clarify, `plan.md` for plan, `tasks.md` for analyze, implement, converge and review):
     `- <decision> — source: <docs/ section | process> — reason: <why>`. Replace a lone
     `- None.` line.
3. **Show the change** — the file and the exact line added — and confirm nothing else changed.
   Do not commit.
