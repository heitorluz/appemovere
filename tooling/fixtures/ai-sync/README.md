# ai:sync fixtures

A synthetic `.ia/` source for `tooling/tests/ai-sync.test.ts` (FR-030 to FR-032).

`clean/` is a project that syncs without errors; it also holds one Spec Kit-owned skill and its
integration manifest. Each other folder holds only the files that differ from `clean/`; the test
copies `clean/` to a temporary repository and lays the case on top. Folders named `dot-<name>`
become `.<name>` in the copy.
