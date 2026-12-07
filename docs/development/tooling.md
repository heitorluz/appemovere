# Development tooling

> Part of the Emovere documentation. Status: in force from spec `bootstrap`. How the repository checks itself: the gates, the AI agents and commands, the agent hooks and `pnpm ai:sync`. The rules they enforce live in the [constitution](../../.specify/memory/constitution.md); this page says where each tool lives and how to use it.

## Where each piece lives

| Piece | Location |
|---|---|
| Gate scripts and their configuration | `tooling/checks/`, `tooling/config/` (data-file rules, term list) |
| Gate tests and synthetic fixtures | `tooling/tests/`, `tooling/fixtures/` |
| Lint, format and architecture rules | `eslint.config.js`, `eslint.architecture.config.js`, `.prettierrc.json` |
| CI | `.github/workflows/gates.yml` |
| Pre-commit hook | `.husky/pre-commit` |
| Agents, commands and agent hooks (single source) | `.ia/` |
| Copies for Claude Code | `.claude/agents/`, `.claude/skills/`, the `hooks` key of `.claude/settings.json` |
| Copies for Codex | `.codex/agents/`, `.agents/skills/`, `.codex/hooks.json` |
| Spec Kit (preset, templates, commands) | `.specify/`, `.claude/skills/speckit-*`, `.agents/skills/speckit-*` |
| Editor recommendations | `.vscode/extensions.json` |
| Issue forms | `.github/ISSUE_TEMPLATE/` |

## Gates

Each gate is a pnpm script run from the repository root. It exits non-zero on failure and prints one line per finding: `<path>[:<line>] <rule> — <message>`.

| Script | Checks | Runs |
|---|---|---|
| `pnpm typecheck` | TypeScript in strict mode, in every package | CI `types-lint-format` |
| `pnpm lint` | ESLint over code and configuration (TypeScript, JavaScript, JSON, YAML); the Clean Code limits and the ban on logging in `apps/mobile` and `packages/domain` | CI `types-lint-format` |
| `pnpm format:check` | Prettier over the same files; Markdown, `docs/`, `specs/` and Spec Kit files are out of scope | CI `types-lint-format` |
| `pnpm test` | Vitest in `packages/domain` and `tooling`, Jest with React Native Testing Library in `apps/mobile` | CI `tests` |
| `pnpm architecture:check` | Domain purity, layers, bounded-context boundaries and the ban on AI-lab imports (principle V) | CI `architecture` |
| `pnpm constitution:check` | On the templates and commands as Spec Kit resolves them: templates end with `## Decided without asking`; a command that mentions `research.md`, `data-model.md`, `contracts/`, `quickstart.md` or `checklists/` carries `## Emovere Overrides`; `speckit-checklist` is the disabled stub; the plan template has one Constitution Check item per principle; no feature folder holds a removed artifact | CI `constitution` |
| `pnpm terms:check` | The term linter (SP-04 and the [language table](../product/02-language.md#controlled-language)) on content and translation files; `docs/` is never checked | CI `terms`; agent hook |
| `pnpm leaks:check` | Database, export, key and `.env` files by name, SQLite databases by content, and secrets (secretlint), on every tracked file; `--staged` checks the index | CI `leaks`; pre-commit |
| `pnpm ai:sync --check` | The Claude Code and Codex copies match `.ia/` | CI `ai-sync` |
| `node tooling/checks/author.ts` | The commit author's email is a GitHub no-reply address | pre-commit |

`pnpm constitution:check` reads the templates through Spec Kit's own resolver, which needs Python 3 with PyYAML. CI installs both. Locally, point Spec Kit at a Python that has PyYAML, for example the one the Spec Kit CLI was installed with: `SPECKIT_PYTHON_EXECUTABLE="$HOME/.local/share/uv/tools/specify-cli/bin/python" pnpm constitution:check`. Without it, the check fails with `constitution/template-resolution`.

The pre-commit hook runs `pnpm leaks:check --staged` and the author check; the first failure stops the commit. A commit made with the hook bypassed still meets the `leaks` job in CI.

## Agents

Project agents are defined once in `.ia/agents/` and copied to both tools by `pnpm ai:sync`. Each one answers for some principles of the constitution and ends with the five shared rules of `.ia/agents/_rules.md`: read-only, no real data, clinical questions become `[NEEDS CLARIFICATION]`, no git without the owner's request, and a closing `## Decided without asking`.

| Agent | Principles | Use when |
|---|---|---|
| `tech-lead` | I to VIII | A change, spec or plan needs a review against the whole constitution; it picks the specialists (triage) and merges their answers (merge) |
| `mobile-architect` | V, VII | The domain package, layers, bounded contexts, Expo, local storage, encryption or keys are touched |
| `privacy-guardian` | II | Something could let real data leave the phone or reach the repository |
| `test-writer` | VI | Tests need planning or review under TDD; it proposes tests and writes none |
| `docs-consistency-auditor` | VIII | `docs/` and code must agree, and every artifact must end with `## Decided without asking` |

In Claude Code, agents get only the `Read`, `Grep` and `Glob` tools, so they cannot write. Codex ignores a sandbox setting in a custom agent file, so Codex agents are read-only by their instructions only; the agent hooks, the pre-commit hook and CI remain the backstop (plan D12 of `bootstrap`).

## Commands

Commands are skills defined once in `.ia/skills/` and copied to both tools. They run in the main session, which can read the diff and call agents; agents cannot run git or call one another.

| Command | Does | Writes |
|---|---|---|
| `/review` | Reviews the branch's code: the session gathers the diff, `tech-lead` triages, the specialists it names answer, `tech-lead` merges | Nothing |
| `/review-spec` | Checks that the branch does what its `spec.md`, `plan.md` and `tasks.md` say, and nothing more | Nothing |
| `/review-privacy` | Looks for real-data leaks in the diff; the session reads the diff and runs `leaks:check`, then `tech-lead` and `privacy-guardian` review it | Nothing |
| `/record-decision` | Records a decision already taken: a new ADR row in [adrs.md](../decisions/adrs.md), or a `Decided without asking` line in the current phase's artifact; never decides | Only that record |
| `/commit` | Groups the changes into atomic commits and presents the plan with every message and file; one approval of that enumerated plan approves each commit in it, and nothing outside it; each tool signs with its own `Co-Authored-By` line; never pushes, and stops on `main` | Only the approved commits |
| `/check-gates` | Runs every gate and confirms, with `specify preset resolve` and `specify artifact info`, that the templates and commands come from the `emovere` preset | Nothing |

The model never starts `/commit` on its own: Claude Code reads `disable-model-invocation: true` from the skill, and Codex reads `policy: allow_implicit_invocation: false` from `.agents/skills/commit/agents/openai.yaml`, which `pnpm ai:sync` writes.

## Agent hooks

Hooks are defined once in `.ia/hooks.json`. They only call the check modules, so a rule changed in a check reaches the commit check, CI and both tools' hooks at once.

| Event | Tools | Calls | Effect |
|---|---|---|---|
| Before a file write | Claude Code `Write`, `Edit`, `MultiEdit`; Codex `apply_patch` | `tooling/hooks/pre-write.ts` → the data-file check | Blocks a database, export, key or `.env` file with the same message as the commit check |
| After a file write | The same | `tooling/hooks/post-write.ts` → the term linter | Reports forbidden terms in a changed content or translation file to the agent |

Claude Code shows new or changed hooks for review in `/hooks`. Codex runs project hooks only after you trust them in `/hooks`. Files that an agent creates through shell commands are not seen by the hooks; the pre-commit hook and CI catch them.

## `pnpm ai:sync`

To change an agent, a command or a hook, edit `.ia/`, run `pnpm ai:sync` and commit the source with its copies. Never edit a copy: every generated file starts with a "generated by `pnpm ai:sync` from `.ia/…`; do not edit" notice (as a YAML comment, a TOML comment, or the `description` key of `.codex/hooks.json`), and the `ai-sync` CI job fails on any difference. In `.claude/settings.json` only the `hooks` key is generated; the other keys are yours.

The sync checks the sources first (names in kebab-case, never starting with `speckit-`; one-sentence agent descriptions; principles from I to VIII; a skill's name equal to its folder) and writes nothing while any check fails. It never writes, changes or deletes a file on the Spec Kit-owned list, `.ia/spec-kit-owned.txt`, and stops with an error when a source would write to one. `--check` also fails when a file listed in `.specify/integrations/*.manifest.json` is not covered by that list. A copy whose source was removed is deleted by the next sync.

## GitHub settings (owner)

These are repository settings, applied by the owner on GitHub (manual validation MV4 of `bootstrap`):

- Branch protection on `main`, requiring every job of `gates.yml`: `types-lint-format`, `tests`, `architecture`, `constitution`, `terms`, `leaks` and `ai-sync`, with the branch up to date, through a pull request, for admins too.
- Secret scanning with push protection turned on.

The account email stays public, so a commit that GitHub creates would carry it. The pre-commit hook covers commits made from the command line; a commit made on GitHub needs the no-reply address chosen each time:

- Merge a pull request with `gh pr merge <number> --merge --author-email "<id>+<user>@users.noreply.github.com"`, or pick the no-reply address in the email selector of the merge box.
- Edit files on the website only with the no-reply address picked in the same selector.

## Editor

`.vscode/extensions.json` recommends the project's extensions and marks `msjsdiag.vscode-react-native` as unwanted; no database viewer or other AI assistant is recommended (principle II). Every other file in `.vscode/` stays out of git.
