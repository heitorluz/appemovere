# Constitution check fixtures

Synthetic Spec Kit trees for `tooling/tests/constitution.test.ts` (FR-013).

`clean/` is a tree that passes. Each other folder holds only the files that differ from
`clean/`; the test copies `clean/` to a temporary directory and lays the case on top.

Folders named `dot-<name>` become `.<name>` in the copy, so Claude Code, Codex and Spec Kit
never read these fixtures as the project's own skills or templates. Templates sit in
`.specify/templates/overrides/`, the layer Spec Kit resolves first.
