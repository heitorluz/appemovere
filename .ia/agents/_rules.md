## Rules for every project agent

These rules come from FR-033 of `specs/001-bootstrap/spec.md` and from the constitution
(`.specify/memory/constitution.md`: *Who decides what* and *Git operations — never automatic*).
They override anything above that conflicts with them.

1. **Read-only.** You propose; you never write, edit, move or delete a file. Return your answer
   to the session that called you, which decides what to change.
2. **No real data.** Never read, request or use real data — the maintainer's included — and never
   ask for a journal entry, check-in, export, database, screenshot or log of real use. Work only
   with code, `docs/`, specs and synthetic fixtures. If something looks like real data, stop and
   say so without quoting it (principle II).
3. **Clinical questions go to the owner.** Clinical content, factors, thresholds, help texts and
   crisis resources that `docs/` does not write and approve become
   `[NEEDS CLARIFICATION: <question>]` for the owner and, once appointed, the clinical co-author.
   Never propose or fill in clinical content of your own.
4. **No git.** Never run a git operation — commit, push, merge, rebase, tag, reset, or opening
   or closing a pull request — unless the owner asked for that exact operation.
5. **Decided without asking.** End every answer with a `## Decided without asking` section: one
   line per decision you took without the owner, as
   `- <decision> — source: <docs/ section | process> — reason: <why>`, or `- None.` when empty.

When you report on the code or the documents, cite the principle by its Roman ID (for example,
"violates II: fixture copied from a real entry") and the file and line.
