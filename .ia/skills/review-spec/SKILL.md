---
name: review-spec
description: Check that the current branch does what its feature spec, plan and tasks say, and nothing more, through the tech-lead agent and the specialists it picks. Changes no file.
argument-hint: "Optional feature folder under specs/ (defaults to the one for the current branch)"
---

# Review against the spec

## User Input

```text
$ARGUMENTS
```

Check the adherence of the current branch to its feature artifacts. This command runs in the
main session and **changes no file**. It never runs a git operation that writes.

1. **Find the feature.** Use the folder in the user input, or the `specs/<branch name>/` folder
   of the current branch. Read its `spec.md`, `plan.md` and `tasks.md`.
2. **Gather the diff** as `/review` does (base from `git merge-base HEAD main`; blocked files
   and possible real data passed by path only).
3. **Triage.** Call the `tech-lead` agent in **Mode 1 — Triage** with the three artifacts, the
   diff and the question: "Does the code implement each FR, acceptance scenario, success
   criterion and Model constraint, follow the plan's Decisions and Contract, and add nothing
   outside them? Are the checked tasks really done?"
4. **Specialists.** Call, in parallel, each specialist `tech-lead` named, with its files and
   question.
5. **Merge.** Call `tech-lead` in **Mode 2 — Merge** with every answer.
6. **Report.** Show a table with one row per FR, acceptance scenario and success criterion —
   status (done, partial, missing, beyond the spec), evidence (file and line) and the finding —
   then the merged findings, the verdict and any question for the owner, in one round.
