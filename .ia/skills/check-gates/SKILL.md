---
name: check-gates
description: Run every gate script of the constitution and confirm that Spec Kit resolves its templates and commands from the emovere preset. Changes no file.
argument-hint: "Optional: the gates to run (default: all)"
---

# Check the gates

## User Input

```text
$ARGUMENTS
```

Run the gates of the constitution (Development Workflow and Quality Gates, *Gates*) locally and
summarize them. This command **changes no file**: never run a fixing or formatting command that
writes, and never run git operations that write.

1. **Run each gate** from the repository root, in this order, and keep going when one fails:
   `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm architecture:check`,
   `pnpm constitution:check`, `pnpm terms:check`, `pnpm leaks:check` and `pnpm ai:sync --check`.
   `constitution:check` needs Python 3 with PyYAML for Spec Kit's template resolver; when it
   reports `constitution/template-resolution`, say so and suggest setting
   `SPECKIT_PYTHON_EXECUTABLE` (see `docs/development/tooling.md`).
2. **Confirm the preset.** For `spec-template`, `plan-template` and `tasks-template`, run
   `specify preset resolve <name>` and check that the top layer comes from `emovere`. For
   `speckit.specify`, `speckit.clarify`, `speckit.plan`, `speckit.tasks`, `speckit.analyze`,
   `speckit.implement`, `speckit.converge`, `speckit.constitution` and `speckit.checklist`, run
   `specify artifact info <name> --json` and check that the active layer has `presetId`
   `emovere`.
3. **Report** one table — gate or artifact, result (pass or fail), and the first findings of a
   failure with file and line — and the commands run. Propose fixes only as text; apply none
   unless the owner asks.
