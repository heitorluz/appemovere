---
name: review
description: Review the code of the current branch against the constitution, through the tech-lead agent and the specialists it picks. Changes no file.
argument-hint: "Optional scope: paths, a commit range, or what to focus on"
---

# Review

## User Input

```text
$ARGUMENTS
```

Review the code changes of the current branch against the constitution
(`.specify/memory/constitution.md`). This command runs in the main session and **changes no
file**: it reads, delegates to the project agents and reports. It never runs a git operation
that writes (commit, push, merge, rebase, reset, tag).

The project agents are read-only and cannot run git or call one another, so this session
gathers the material and runs each step.

1. **Gather the diff.** Find the base with `git merge-base HEAD main`, then read
   `git diff <base>` and `git status --short`; include untracked files the owner's scope covers.
   Narrow to the scope in the user input, if any. For a file that a gate would block (database,
   export, key, `.env`) or that looks like real data, pass only its path, never its content, and
   flag it (principle II).
2. **Triage.** Call the `tech-lead` agent in **Mode 1 — Triage** with the diff, the list of
   changed files and the question "Does this change follow the constitution?".
3. **Specialists.** Call, in parallel, each specialist `tech-lead` named, with the files and the
   question it gave. Pass the relevant part of the diff in the prompt.
4. **Merge.** Call `tech-lead` in **Mode 2 — Merge** with every specialist's answer and its own
   triage findings.
5. **Report.** Show the merged table and the verdict (blocks or does not block). Add the agents'
   `## Decided without asking` lines and any question for the owner, grouped in one round with
   category, recommendation and options. Do not fix anything unless the owner asks afterwards.
