---
name: review-privacy
description: Look for real-data leaks in the diff of the current branch, through the tech-lead agent and the privacy-guardian agent. Changes no file.
argument-hint: "Optional scope: paths or a commit range"
---

# Privacy review

## User Input

```text
$ARGUMENTS
```

Look for any path by which real data could leave the phone or reach the repository
(principle II). This command runs in the main session and **changes no file**. It never runs a
git operation that writes.

1. **Read the diff in this session.** Find the base with `git merge-base HEAD main`, then read
   `git diff <base>`, `git diff --cached` and `git status --short`, including untracked files.
   Run `pnpm leaks:check` and note its findings. For a file that a gate would block (database,
   export, key, `.env`) or whose content looks like real use — a journal entry, a check-in, a
   note, a screenshot — pass only the path and the reason, never the content.
2. **Triage.** Call the `tech-lead` agent in **Mode 1 — Triage** with the diff, the
   `leaks:check` result and the question "Could anything in this change carry real data out of
   the phone or into the repository?". It will name `privacy-guardian`, and any other
   specialist the change needs.
3. **Specialists.** Call `privacy-guardian`, and any other specialist named, with the diff
   passed in the prompt.
4. **Merge.** Call `tech-lead` in **Mode 2 — Merge** with every answer.
5. **Report.** Show the merged table and the verdict. A violated MUST of principle II blocks the
   merge. Never print a secret or a possible piece of real data in the report: name the file
   and line only.
