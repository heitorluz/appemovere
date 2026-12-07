---

description: "Task list for the bootstrap feature (Emovere preset)"
---

# Tasks: Bootstrap — repository foundations and gates

**Input**: `specs/001-bootstrap/spec.md` and `specs/001-bootstrap/plan.md`

<!--
  Tasks cite spec and plan IDs instead of copying their text; the only quoted text is a
  constraint from the Model section of plan.md. This spec is exempt from RED as a whole
  (principle VI, FR-006); test tasks still come first in every story, and every fixture is
  synthetic.
-->

## Format: `- [ ] T### [P] [US#] Description in path — refs`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[US#]**: the user story the task belongs to (story phases only)
- **refs**: the spec and plan IDs the task implements

## Phase 1: Setup

- [X] T001 Create the root `package.json` (private; `engines.node` `>=24 <25`; `packageManager` set to the installed pnpm 10.x), `.nvmrc` with `24` and `pnpm-workspace.yaml` listing `apps/*`, `packages/*` and `tooling` — D1, D2, FR-001
- [X] T002 [P] Create `tsconfig.base.json` with `strict: true` and the shared compiler options every package extends — FR-002, FR-003
- [X] T003 [P] Create `.editorconfig` (UTF-8, LF, 2-space indent, final newline) at the repository root — D5

## Phase 2: Foundational

**Blocks every user story.**

- [X] T004 [P] Create `packages/domain/package.json` (no runtime dependencies; scripts `typecheck`, `test`), `packages/domain/tsconfig.json` extending `tsconfig.base.json`, and an empty `packages/domain/src/index.ts` with no entity or rule — FR-003
- [X] T005 [P] Create the private `tooling` package: `tooling/package.json` (scripts `typecheck`, `test`), `tooling/tsconfig.json` with `erasableSyntaxOnly: true` and `tooling/fixtures/` excluded, and `tooling/vitest.config.ts` — D2, D4, plan Contract (Test fixtures)
- [X] T006 Create `apps/mobile` with `create-expo-app` (TypeScript template, current SDK), install Expo Router, delete every route and screen the template creates so that `apps/mobile/app/` has no route, and record the SDK version in `apps/mobile/package.json` — D3, FR-002
- [X] T007 Write the test for the findings formatter in `tooling/tests/findings.test.ts`: each finding prints as `<path>[:<line>] <rule> — <message>` — Contract
- [X] T008 Implement `tooling/lib/findings.ts` (formatter and exit code) and `tooling/lib/git.ts` (list staged files, list tracked files, repository root via `git rev-parse --show-toplevel`) — Contract
- [X] T009 Run `pnpm install` at the root and commit nothing; confirm the lockfile `pnpm-lock.yaml` is created — D1, SC-001

## Phase 3: User Story 1 — Every change passes the gates before it merges (P1)

**Goal**: US1. **Independent test**: a pull request that breaks one gate at a time fails that gate; a clean one passes all (spec US1).

### Tests (write first)

- [X] T010 [P] [US1] Write `tooling/tests/architecture.test.ts` running ESLint with `eslint.architecture.config.js` on synthetic fixtures in `tooling/fixtures/architecture/`, linted through the ESLint API with a virtual path inside `packages/domain/` (plan Contract, Test fixtures): a domain file importing `react`, one importing an Expo module, one importing a SQLite library, one calling `fetch`, one calling `Date.now()`, one calling `Math.random()`, one calling `crypto.randomUUID()`, one importing the AI-lab package scope; a `tracking/domain/` file importing `tracking/application/`, a `tracking/application/` file importing an adapter under `apps/mobile/`, an `insights/` file importing `tracking/domain/`, and a `shared/` file importing `tracking/` — each MUST report an error; a clean domain file and an `insights/` file importing `tracking/application/index.ts` MUST pass — FR-012, D7, principle V
- [X] T011 [P] [US1] Write `tooling/tests/lint-scope.test.ts`: ESLint and Prettier ignore Markdown, `docs/`, `specs/`, `.specify/`, `.claude/skills/speckit-*` and `.agents/skills/speckit-*`, and do check a TypeScript, a JSON and a YAML fixture; with virtual paths in `packages/domain/` and `apps/mobile/`, each limit of Model (Clean Code rules) — "`complexity` with max 10; `max-lines-per-function` with max 50, `skipBlankLines: true`, `skipComments: true`, turned off for test files; `max-lines` with max 300, `skipBlankLines: true`, `skipComments: true`; `max-params` with max 3; `max-depth` with max 3" — fails one value above the limit, and a test file with a 51-line function passes — FR-010a, FR-010b, D18, Model (Clean Code rules)

### Implementation

- [X] T012 [US1] Create `eslint.config.js` (flat config with typescript-eslint) and `.prettierrc.json` plus `.prettierignore`, both scoped as FR-010a: code and configuration only, excluding Markdown, `docs/`, `specs/`, `.specify/`, `.claude/skills/speckit-*`, `.agents/skills/speckit-*` and `tooling/fixtures/`; and, for `packages/domain/**` and `apps/mobile/**`, the rules of Model (Clean Code rules) — D5, D18, FR-010a, FR-010b, plan Contract (Test fixtures)
- [X] T013 [US1] Create `eslint.architecture.config.js` with `no-restricted-imports`, `no-restricted-globals` and `no-restricted-properties` for `packages/domain` (React, Expo, databases, network, real clock, global identifiers), path-scoped `no-restricted-imports` for the layers (`<context>/domain/` cannot import `application/`, `infrastructure/` or `apps/`; `<context>/application/` cannot import `infrastructure/` or `apps/`) and for the context boundaries (another context only through `<context>/application/index.ts`; `shared/` imports no context), and the rule forbidding the AI-lab package scope — D7, FR-012, principle V
- [X] T014 [US1] Add the root scripts `typecheck` (`pnpm -r typecheck`), `lint`, `format:check`, `test` (`pnpm -r test`) and `architecture:check` to `package.json`, and the `typecheck`/`test` scripts of each package — FR-010, Contract
- [X] T015 [US1] Create `.github/workflows/gates.yml` on `pull_request` and on `push` to `main`, `ubuntu-latest`, pnpm cache, with the jobs `types-lint-format`, `tests` and `architecture` — D10, FR-011

**Checkpoint**: typecheck, lint, format, test and architecture gates pass locally and in CI.

## Phase 4: User Story 2 — Real data and secrets are stopped before they leave the machine (P1)

**Goal**: US2. **Independent test**: every synthetic data file and fake secret is refused at commit and again in CI (spec US2).

### Tests (write first)

- [X] T016 [P] [US2] Write `tooling/tests/data-files.test.ts` with synthetic fixtures generated in a temporary directory at test time and never tracked (plan Contract, Test fixtures), asserting the Model constraints: `blockedExtensions` — "exactly `.db`, `.sqlite`, `.sqlite3`, `.realm`, `.enc`, `.emovere-export`, `.pem`, `.key`, plus names matching `*.db-*` and `*.sqlite-*`"; `blockedNames` — "`.env` and `.env.*`, except `.env.example`"; `blockedFolders` — "`exports/` at any depth"; `blockedHeaders` — "the 16-byte SQLite header `SQLite format 3\0`, checked on the first 16 bytes of every staged or tracked file regardless of extension"; invariants — "The list matches the database, export and secret sections of `.gitignore`; a test fails if they diverge" and "A blocked path is refused even when added with `git add --force`" — FR-015, Model (Data-file rules)
- [X] T017 [P] [US2] Write `tooling/tests/author.test.ts` asserting the Model constraint: "the author email from `git var GIT_AUTHOR_IDENT` MUST match `^[0-9]+\+[A-Za-z0-9-]+@users\.noreply\.github\.com$` or `^[A-Za-z0-9-]+@users\.noreply\.github\.com$`" (synthetic emails only) — FR-023, Model (Commit-author rule)
- [X] T018 [P] [US2] Write `tooling/tests/logging-rule.test.ts`: ESLint reports `console.log`, `console.error` and an import of a logging library in fixtures from `tooling/fixtures/logging/`, linted through the ESLint API with virtual paths inside `apps/mobile/` and `packages/domain/`, and nothing in a clean fixture — FR-021, D6, plan Contract (Test fixtures)
- [X] T019 [P] [US2] Write `tooling/tests/issue-forms.test.ts`: `.github/ISSUE_TEMPLATE/config.yml` has `blank_issues_enabled: false`; `bug-report.yml` and `proposal.yml` are the only forms; each opens with a markdown block containing the "never paste real content" warning and the text of the README section "If you are in crisis", before any field — FR-024

### Implementation

- [X] T020 [US2] Create `tooling/config/data-files.json` with exactly the values of the Model (Data-file rules) and implement `tooling/checks/data-files.ts` (`--staged` checks staged files, including force-added ones; default checks all tracked files) — FR-015, Contract
- [X] T021 [US2] Add `secretlint` with its recommended rule preset in `.secretlintrc.json`, and the root script `leaks:check` running `data-files.ts` and `secretlint` (`--staged` for staged files only) — D9, FR-015, Contract
- [X] T022 [US2] Implement `tooling/checks/author.ts` with the Model regular expressions — FR-023
- [X] T023 [US2] Add the logging rules to `eslint.config.js`: `no-console: error` and `no-restricted-imports` for logging libraries, in `apps/mobile` and `packages/domain` — D6, FR-021
- [X] T024 [US2] Install Husky and create `.husky/pre-commit` running `pnpm leaks:check --staged` and `node tooling/checks/author.ts` — FR-020, Contract
- [X] T025 [P] [US2] Create `.github/ISSUE_TEMPLATE/config.yml`, `bug-report.yml` and `proposal.yml`, each form opening with the warning and the crisis text copied verbatim from `README.md` — FR-024, Contract
- [X] T026 [US2] Add the `leaks` job (`pnpm leaks:check` over all tracked files) to `.github/workflows/gates.yml` — FR-020, D10

**Checkpoint**: a synthetic `.sqlite` file and a fake token are refused at commit and fail the `leaks` job when the hook is bypassed (SC-003).

## Phase 5: User Story 3 — The monorepo builds and every test suite runs (P2)

**Goal**: US3. **Independent test**: on a clean clone, install and run every gate; a synthetic failing test fails the test gate (spec US3).

### Tests (write first)

- [X] T027 [P] [US3] Write `packages/domain/tests/index.test.ts` (Vitest): the package entry loads and imports nothing outside the package — FR-004
- [X] T028 [P] [US3] Write `apps/mobile/__tests__/runner.test.tsx` (Jest + RNTL): renders a React Native `Text` defined inside the test, with no screen or route — FR-004, FR-002

### Implementation

- [X] T029 [US3] Configure Vitest in `packages/domain/vitest.config.ts` and Jest with the `jest-expo` preset and React Native Testing Library in `apps/mobile/jest.config.js` — D8, FR-004
- [X] T030 [P] [US3] Create `apps/mobile/.maestro/config.yaml`, `apps/mobile/.maestro/flows/.gitkeep` and `apps/mobile/.maestro/README.md` (where flows go, how to install Maestro and run them; first flows in `app-shell-and-help`), and the script `e2e` in `apps/mobile/package.json` — D11, FR-005

**Checkpoint**: `pnpm test` runs the domain, mobile and tooling suites (SC-001).

## Phase 6: User Story 4 — The language gate catches forbidden terms (P2)

**Goal**: US4. **Independent test**: the linter flags each term in its fixtures and nothing inside longer words (spec US4).

### Tests (write first)

- [X] T031 [US4] Write `tooling/tests/terms.test.ts` with synthetic fixtures under `tooling/fixtures/terms/`, asserting the Model (Term list): `contentGlobs` — "array of glob strings, at least one … MUST NOT match anything under `docs/` or `specs/`"; `groups` — "each group has `id` (one of `"sp-04"`, `"language-table"`, `"sp-04-diagnosis"`), `status` (`"approved"` or `"clinical-draft"`) and `terms` (array, may be empty only when `status` is `"clinical-draft"`)"; each term — "`text` (non-empty string, lower case) and `source` (non-empty string: a `docs/` path with anchor)"; invariants — "Matching is whole-word and case-insensitive, with both sides normalized to NFD and stripped of combining marks before comparison ("voce deve" matches "você deve")", "A word boundary is any position not between two Unicode letters or digits … so "eu" never matches inside "seu" or "meu"", "A finding reports file, line, the matched term and its group" — FR-014, SC-004

### Implementation

- [X] T032 [US4] Create `tooling/config/forbidden-terms.json` with `contentGlobs` `["apps/mobile/src/locales/**/*.json", "packages/content/**/*.{json,md}"]` and the three groups exactly as the Model lists them: `sp-04` — "exactly "piorou", "falhou", "meta não atingida", "você deve", "eu", "percebi", "estou preocupado"; source `docs/product/07-clinical-safety.md#acceptance-criteria-sp`"; `language-table` — "exactly "auxilia o seu tratamento", "acompanha os seus sintomas", "exercícios para a sua ansiedade", "isso causa", "isso vai resolver", "percebi que você", "estou preocupado com você", "dias seguidos", "dia improdutivo"; source `docs/product/02-language.md#controlled-language`"; `sp-04-diagnosis` — "`status` `"clinical-draft"`, `terms` empty" — FR-014
- [X] T033 [US4] Implement `tooling/checks/terms.ts` (all `contentGlobs` when no file is given; the given files otherwise) and the root script `terms:check` — FR-014, Contract
- [X] T034 [US4] Add the `terms` job to `.github/workflows/gates.yml` — FR-011, D10

## Phase 7: User Story 5 — The Spec Kit process is guarded (P2)

**Goal**: US5. **Independent test**: in scratch fixtures, each broken rule makes the check fail and name the rule (spec US5).

### Tests (write first)

- [X] T035 [US5] Write `tooling/tests/constitution.test.ts` with synthetic fixture trees under `tooling/fixtures/constitution/`: a resolved template without `## Decided without asking` (a); a command mentioning `research.md` without an `## Emovere Overrides` section, and a `speckit-checklist` that is not the disabled stub (b); a plan template missing the row of principle VI (c); a `specs/` folder containing `quickstart.md` (d); and a clean tree that passes — FR-013, Contract

### Implementation

- [X] T036 [US5] Implement `tooling/checks/constitution.ts` reading the templates through `.specify/scripts/bash/resolve-template.sh <name> --json` and the commands from `.claude/skills/speckit-*/SKILL.md` and `.agents/skills/speckit-*/SKILL.md`, with rules (a) to (d) of the Contract, and the root script `constitution:check` — FR-013, Contract
- [X] T037 [US5] Add the `constitution` job to `.github/workflows/gates.yml` — FR-011, D10

## Phase 8: User Story 6 — Project agents and commands come from a single source (P3)

**Goal**: US6. **Independent test**: one change in `.ia/` updates both tools' copies and no Spec Kit file; a hand edit fails CI (spec US6).

### Tests (write first)

- [X] T038 [US6] Write `tooling/tests/ai-sync.test.ts` on a synthetic `.ia/` fixture: a Claude Code agent is written to `.claude/agents/<name>.md` with `tools: Read, Grep, Glob`; a Codex agent to `.codex/agents/<name>.toml` with `name`, `description` and `developer_instructions` and no `sandbox_mode`; each skill to `.claude/skills/<name>/SKILL.md` and `.agents/skills/<name>/SKILL.md`, and a skill with `disable-model-invocation: true` also to `.agents/skills/<name>/agents/openai.yaml` with `policy: allow_implicit_invocation: false`; every generated file starts with the "generated by `pnpm ai:sync`" notice; a target matching `.ia/spec-kit-owned.txt` stops the sync with an error and writes nothing; `--check` fails on drift and on a manifest file not covered by the list; skill frontmatter is copied unchanged (a `disable-model-invocation: true` key survives in the Claude Code copy) and `{{co-author}}` becomes `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` in the Claude Code copy and `Co-Authored-By: Codex <noreply@openai.com>` in the Codex copy; the Model constraints hold — agent `name` "kebab-case, unique, MUST NOT start with `speckit-`", `description` "non-empty, one sentence saying when to use the agent", `principles` "non-empty array of Roman IDs from I to VIII", the body includes the shared block from `.ia/agents/_rules.md`; skill `name` "kebab-case, equal to the folder name, MUST NOT start with `speckit-`" — FR-030, FR-031, FR-032, D12, D13, D14, Model

### Implementation

- [X] T039 [US6] Create `.ia/spec-kit-owned.txt` with at least `.specify/**`, `.claude/skills/speckit-*/**` and `.agents/skills/speckit-*/**` — FR-031, Model (Spec Kit-owned list)
- [X] T040 [US6] Create `.ia/agents/_rules.md` with the five rules of FR-033 — FR-033
- [X] T041 [P] [US6] Create `.ia/agents/tech-lead.md` (all principles; picks the specialists and merges their answers; called by the review skills, and on request during `/speckit-*`) — FR-034, D15
- [X] T042 [P] [US6] Create `.ia/agents/mobile-architect.md` (V, VII) — FR-034
- [X] T043 [P] [US6] Create `.ia/agents/privacy-guardian.md` (II) — FR-034
- [X] T044 [P] [US6] Create `.ia/agents/test-writer.md` (VI; proposes tests, writes none) — FR-034, FR-033
- [X] T045 [P] [US6] Create `.ia/agents/docs-consistency-auditor.md` (VIII) — FR-034
- [X] T046 [P] [US6] Create `.ia/skills/review/SKILL.md`, `.ia/skills/review-spec/SKILL.md` and `.ia/skills/review-privacy/SKILL.md`, each delegating to `tech-lead` and changing no file; `review-privacy` reads the diff in the main session and passes it to the agent — FR-035, D15
- [X] T047 [P] [US6] Create `.ia/skills/record-decision/SKILL.md` (writes only the record of a decision the owner took: a new ADR row in `docs/decisions/adrs.md` or a `Decided without asking` line) — FR-035
- [X] T048 [P] [US6] Create `.ia/skills/check-gates/SKILL.md` (runs every gate script, summarizes them, and confirms with `specify preset resolve` and `specify artifact info` that the templates and commands come from the `emovere` preset; changes no file) — FR-035
- [X] T049 [US6] Implement `tooling/ai-sync/sync.ts` and the root script `ai:sync` (with `--check`), then run `pnpm ai:sync` to write the copies listed in the Contract — FR-030, FR-031, D12, D13, Contract
- [X] T063 [US6] Move `.claude/skills/commit/SKILL.md` to `.ia/skills/commit/SKILL.md` (frontmatter `name` `commit`, `description` non-empty; keep `disable-model-invocation: true`; replace the attribution line with `{{co-author}}`) and let `pnpm ai:sync` write `.claude/skills/commit/SKILL.md` and `.agents/skills/commit/SKILL.md` with the generated notice — FR-035, D19
- [X] T050 [US6] Add the `ai-sync` job (`pnpm ai:sync --check`) to `.github/workflows/gates.yml` — FR-032, D10

## Phase 9: User Story 7 — Agent hooks enforce the same rules as the scripts (P3)

**Goal**: US7. **Independent test**: each tool's attempt to write a synthetic `.db` is refused with the commit check's message (spec US7).

### Tests (write first)

- [X] T051 [US7] Write `tooling/tests/hooks.test.ts`: `pre-write.ts` given a Claude Code event whose `tool_input.file_path` is `synthetic.sqlite` exits 2 with the data-file message on stderr; given a Codex `apply_patch` input with `*** Add File: exports/x.json` exits 2; given an allowed path exits 0; `post-write.ts` given a changed path matching `contentGlobs` with "você deve" exits 2 with the term finding, and ignores paths outside `contentGlobs` — FR-036, D16, Contract

### Implementation

- [X] T052 [US7] Implement `tooling/hooks/pre-write.ts` and `tooling/hooks/post-write.ts`, which only parse the tool input and call `checks/data-files.ts` and `checks/terms.ts` — FR-036, D16
- [X] T053 [US7] Create `.ia/hooks.json` (PreToolUse and PostToolUse on file-writing tools: Claude Code `Write|Edit|MultiEdit`, Codex `apply_patch|Edit|Write`), extend `tooling/ai-sync/sync.ts` to write the `hooks` key of `.claude/settings.json` and `.codex/hooks.json`, and run `pnpm ai:sync` — FR-036, D12, D13, D16

## Phase 10: User Story 8 — The editor recommends the right extensions (P3)

**Goal**: US8. **Independent test**: VS Code offers exactly the FR-040 list (spec US8, MV1).

### Tests (write first)

- [X] T054 [US8] Write `tooling/tests/editor.test.ts`: `.vscode/extensions.json` recommends exactly the FR-040 list, lists `msjsdiag.vscode-react-native` as unwanted, and `git check-ignore` ignores any other file in `.vscode/` — FR-040, FR-022

### Implementation

- [X] T055 [US8] Create `.vscode/extensions.json` with the FR-040 recommendations and unwanted recommendation, and replace the `.vscode/` line of `.gitignore` with `.vscode/*` and `!.vscode/extensions.json` — FR-040, FR-022

## Phase 11: Polish and Cross-Cutting

- [X] T056 Create `docs/development/tooling.md` describing the gates, the agents, the commands (including `/commit` and the reading that one approval of an enumerated plan approves each commit in it), the hooks, `pnpm ai:sync`, the GitHub settings of MV4, and where each one lives — FR-041, D17
- [X] T057 Link `docs/development/tooling.md` from `docs/README.md` (Map) and from `docs/product/10-testing-strategy.md` (Process) — FR-041, D17
- [X] T058 Add "SP-04 diagnosis terms for the term linter — **clinical**" to the Open column of `app-shell-and-help` in `docs/roadmap/spec-plan.md` — FR-042
- [X] T059 Update the "Constitution draft" labels to name the ratified constitution in `README.md`, `docs/README.md`, `docs/roadmap/spec-plan.md`, `docs/diagrams/use-cases.md`, `docs/product/10-testing-strategy.md` and ADR-032 in `docs/decisions/adrs.md` — plan, Decided without asking; principle VIII
- [X] T060 Confirm that `README.md` keeps the not-a-medical-device notice with no clinical claim, and that no license file exists — FR-025, FR-026
- [X] T061 Run every gate locally on a clean clone (`pnpm install`, then `typecheck`, `lint`, `format:check`, `test`, `architecture:check`, `constitution:check`, `terms:check`, `leaks:check`, `ai:sync --check`) — SC-001
- [X] T062 Run the manual validation MV1–MV6 from plan.md and record the results in `## Review` — MV1–MV6, SC-002

## Dependencies and Execution Order

- Setup (T001–T003) → Foundational (T004–T009) → user stories.
- US1 (T010–T015) creates `eslint.config.js` and `gates.yml`; US2 (T023, T026), US4 (T034), US5 (T037) and US6 (T050) extend them, so they follow US1.
- US3 (T027–T030) can run in parallel with US1 after Foundational.
- US7 depends on US2 (data-file check), US4 (term linter) and US6 (`ai:sync`).
- US8 is independent after Setup.
- Polish (T056–T062) comes last; T061 needs every story.

## Analysis

<!--
  Written by /speckit-analyze: one "### Run YYYY-MM-DD" per run, with the findings table,
  the coverage summary, the metrics and the fixes applied (finding ID → file and section
  fixed at its source).
-->

### Run 2026-10-12

| ID | Category | Severity | Location(s) | Summary | Recommendation |
|----|----------|----------|-------------|---------|----------------|
| I1 | Inconsistency | HIGH | tasks T016; spec US2 (Independent Test); plan Contract | The synthetic database files and fake secrets the tests need would be blocked by `leaks:check` in the pre-commit hook and in CI if they were committed as fixtures. | Plan Contract: gate-blocked fixtures are generated in a temporary directory at test time and never tracked; T016 says so. |
| U1 | Underspecification | HIGH | spec FR-034; tasks T041–T045 | FR-034 gives each agent "the scope given in the Input", but the scopes exist only in the conversation, not in any artifact; T042–T045 cannot be done from the artifacts alone. | Write each agent's scope into FR-034, from the owner's Input of 2026-10-12. |
| I2 | Inconsistency | MEDIUM | tasks T010, T018 | T018 places lint fixtures under `apps/mobile` and `packages/domain`, where the real `lint` and `architecture:check` would fail on them; T010 fixtures sit outside the paths its rules target. | Keep fixtures in `tooling/fixtures/`, lint them through ESLint's API with a virtual file path, and exclude `tooling/fixtures/` from `lint`, `format:check` and `typecheck`. |
| G1 | Coverage | LOW | spec SC-006; tasks T051 | No task proves that a rule change made only in a check's config reaches the hooks. | Add to T051 a case that changes the data-file config in a temporary copy and sees the hook result change. |
| U2 | Underspecification | LOW | plan MV3 | MV3 checks Codex hooks only, while D12 also depends on Codex reading `.codex/agents/` and `.agents/skills/`. | Extend MV3 to confirm Codex lists the five agents and the five skills. |
| I3 | Inconsistency | LOW | spec US1 (Independent Test); tasks phases | US1's independent test breaks gates that US2, US4 and US5 deliver, so it can run in full only after them. | No change to the spec; the full run is T061–T062 (MV6). |

**Coverage summary**

| Requirement | Has task? | Task IDs | Notes |
|---|---|---|---|
| FR-001 | Yes | T001, T004–T006 | |
| FR-002 | Yes | T006, T028 | |
| FR-003 | Yes | T004 | |
| FR-004 | Yes | T027–T029 | |
| FR-005 | Yes | T030 | |
| FR-006 | — | — | Exemption from RED; needs no task |
| FR-010 | Yes | T014, T021, T033, T036 | |
| FR-010a | Yes | T011, T012 | |
| FR-011 | Yes | T015, T026, T034, T037, T050 | Merge blocking also needs MV4 |
| FR-012 | Yes | T010, T013 | |
| FR-013 | Yes | T035, T036 | |
| FR-014 | Yes | T031–T033 | |
| FR-015 | Yes | T016, T020, T021 | |
| FR-020 | Yes | T024, T026 | |
| FR-021 | Yes | T018, T023 | |
| FR-022 | Yes | T054, T055 | |
| FR-023 | Yes | T017, T022, T024 | |
| FR-024 | Yes | T019, T025 | |
| FR-025, FR-026 | Yes | T060 | Review task |
| FR-030 | Yes | T038, T049 | |
| FR-031 | Yes | T038, T039, T049 | |
| FR-032 | Yes | T038, T050 | |
| FR-033 | Yes | T040, T044 | |
| FR-034 | Yes | T041–T045 | See U1 |
| FR-035 | Yes | T046–T048 | |
| FR-036 | Yes | T051–T053 | |
| FR-040 | Yes | T054, T055 | |
| FR-041 | Yes | T056, T057 | |
| FR-042 | Yes | T058 | |
| SC-001 | Yes | T061 | |
| SC-002 | Yes | T062 | MV6 |
| SC-003 | Yes | T016, T026 | |
| SC-004 | Yes | T031 | |
| SC-005 | Yes | T038 | |
| SC-006 | Partial | T051, T052 | See G1 |
| SC-007 | Yes | T056 | |

**Constitution alignment issues**: none. Constitution Check complete (I to VIII, PASS); no removed artifact in the feature folder; no open marker; test tasks precede implementation in every story; the three artifacts end with `## Decided without asking`; SP-04 is covered by FR-014, US4 and T031–T034.

**Unmapped tasks**: none. T003 (`.editorconfig`), T007–T008 (shared helpers) and T059 (constitution labels) map to decisions recorded in `## Decided without asking` of tasks.md and plan.md.

**Metrics**: 37 requirements (30 FR, 7 SC); 62 tasks; coverage 36 of 37 with at least one task (FR-006 needs none), SC-006 partial; ambiguity 2 (U1, U2); duplication 0; critical 0.

**Fixes** (approved by the owner on 2026-10-12 for the HIGH and MEDIUM findings):

- I1 → plan.md, Contract: new "Test fixtures" paragraph (gate-blocked fixtures generated in a temporary directory, never tracked); tasks.md, T016.
- U1 → spec.md, FR-034: the scope of each agent written in, from the owner's Input of 2026-10-12.
- I2 → plan.md, Contract, "Test fixtures" (fixtures in `tooling/fixtures/`, linted through the ESLint API with virtual paths, excluded from `lint`, `format:check` and `typecheck`); tasks.md, T005, T010, T012 and T018.
- G1, U2 and I3 (LOW) left as they are, by the owner's choice.

### Run 2026-10-12 (after constitution 1.1.0)

Re-run after the branch moved onto `main` (constitution 1.1.0) and the spec, plan and tasks were updated (FR-010b, FR-012, FR-034; D7, D18, Constitution Check V and VI; T010–T013).

| ID | Category | Severity | Location(s) | Summary | Recommendation |
|----|----------|----------|-------------|---------|----------------|
| C1 | Constitution alignment | MEDIUM | `.specify/presets/emovere/commands/speckit.implement.md` (item 4 and description) | The implement command still asks for "RED → GREEN" evidence; constitution 1.1.0 (principle VI gate; Definition of Done) asks for RED → GREEN → REFACTOR. Outside this feature's artifacts; `bootstrap` is exempt from RED, so it does not block this feature. | Update the preset command to RED → GREEN → REFACTOR and refresh the preset, in a small PR of its own before the next feature. |
| D1 | Duplication | MEDIUM | tasks T011, T012; plan D18 | T011 and T012 repeat the Clean Code numbers written in D18 (Decisions); tasks may quote only Model constraints, so the numbers can drift if D18 changes. | Move the limits into plan.md `## Model` as the constraints of `eslint.config.js` (as the data-file and term-list rules already are), and keep the quotes in T011 and T012 as Model quotes. |
| G1 | Coverage | LOW | spec SC-006; tasks T051 | Carried over: no task proves that a config-only rule change reaches the hooks. | Unchanged (owner's choice, first run). |
| U2 | Underspecification | LOW | plan MV3 | Carried over: MV3 checks Codex hooks, not that Codex lists the agents and skills. | Unchanged (owner's choice, first run). |
| I3 | Inconsistency | LOW | spec US1 (Independent Test) | Carried over: US1's independent test needs gates from US2, US4 and US5; the full run is T061–T062. | Unchanged (owner's choice, first run). |

**Coverage summary** — as in the first run, plus:

| Requirement | Has task? | Task IDs | Notes |
|---|---|---|---|
| FR-010b | Yes | T011, T012 | New (constitution 1.1.0) |
| FR-012 | Yes | T010, T013 | Extended with layers and context boundaries |
| FR-034 | Yes | T041–T045 | `mobile-architect` and `test-writer` scopes extended |
| US1 scenarios 5 and 6 | Yes | T010, T011 | New |

**Constitution alignment issues**: none in the feature's artifacts. Constitution Check complete with the 1.1.0 items (I to VIII, PASS); no removed artifact; no open marker; test tasks precede implementation in every story; the three artifacts end with `## Decided without asking`; SP-04 covered. C1 sits in the preset, outside the feature.

**Unmapped tasks**: none.

**Metrics**: 38 requirements (31 FR, 7 SC); 62 tasks; coverage 37 of 38 with at least one task (FR-006 needs none), SC-006 partial; ambiguity 1 (U2); duplication 1 (D1); critical 0.

### Run 2026-10-12 (after `/commit`)

Re-run after `/commit` was added (spec FR-035 and Clarifications; plan D17, D19 and Model; tasks T056 and T063).

| ID | Category | Severity | Location(s) | Summary | Recommendation |
|----|----------|----------|-------------|---------|----------------|
| U3 | Underspecification | MEDIUM | plan Contract (`ai:sync`), Model (Skill source); tasks T038, T049, T063 | The skill source defines only `name` and `description`; nothing says that `ai:sync` keeps the other frontmatter keys. T063 needs `disable-model-invocation: true` to survive in the Claude Code copy; if the sync drops it, the model could start `/commit` on its own (the command still asks for approval before any commit). | Plan Contract: `ai:sync` copies each skill's frontmatter unchanged to both tools and adds only the notice; T038 asserts that `disable-model-invocation` survives. |
| A1 | Ambiguity | MEDIUM | `.agents/skills/commit/SKILL.md` (step 5); spec Clarifications (attribution answer) | The Codex copy of `/commit` also writes `Co-Authored-By: Claude Opus 5.5 …`, so a commit made by Codex would credit Claude. The owner's answer named the Claude line, without saying what a Codex commit carries. | Question to the owner (Standard). |
| C1 | Constitution alignment | MEDIUM | `.specify/presets/emovere/commands/speckit.implement.md` | Carried over from the previous run: still open, awaiting the owner's choice. | As in the previous run. |
| D1 | Duplication | MEDIUM | tasks T011, T012; plan D18 | Carried over from the previous run: still open, awaiting the owner's choice. | As in the previous run. |
| G1, U2, I3 | — | LOW | — | Carried over from the first run (owner's choice). | Unchanged. |

**Coverage summary** — as in the previous run, plus FR-035 (`/commit`) covered by T056 and T063.

**Constitution alignment issues**: none in the feature's artifacts. `/commit` follows *Git operations — never automatic* (explicit approval of an enumerated plan, no push, no `git add .`, stops on `main`, flags files not changed in the session). C1 sits in the preset.

**Unmapped tasks**: none. T063 maps to FR-035 and D19.

**Metrics**: 38 requirements (31 FR, 7 SC); 63 tasks; coverage 37 of 38 with at least one task (FR-006 needs none), SC-006 partial; ambiguity 2 (U2, A1); duplication 1 (D1); critical 0.

**Fixes** (owner's answers of 2026-10-12: attribution per tool; apply U3 and D1 now, C1 in its own PR):

- A1 → spec.md, Clarifications (new answer) and FR-035; `.agents/skills/commit/SKILL.md` step 5 now signs `Co-Authored-By: Codex <noreply@openai.com>`; plan.md, Model (Skill source: `{{co-author}}` placeholder); tasks.md, T038 and T063.
- U3 → plan.md, Model (Skill source: other frontmatter keys copied unchanged) and Contract (`ai:sync`); tasks.md, T038.
- D1 → plan.md, new Model section "Clean Code rules — `eslint.config.js`", and D18 now cites it; tasks.md, T011 and T012 quote the Model.
- C1 → not applied here; it goes to a separate PR that changes the `emovere` preset.

## Convergence

<!--
  Written by /speckit-converge: one "### Round N — YYYY-MM-DD" per round with the tasks it adds.
  Nothing is written when the code already converges.
-->

## Review

<!--
  Manual review by the owner (constitution, Definition of Done per story).
-->

**Manual validation** (plan, Manual validation):

- MV1 — passed, 2026-12-07 (owner). A fresh clone of `main` (`9c89ae1`) opened in VS Code with empty user-data and extensions folders: the Extensions view filtered by `@recommended:workspace` listed the 17 extensions of FR-040 and no other, and `msjsdiag.vscode-react-native` appeared in no recommendation list. Before the filter, the sidebar's Workspace Recommendations section showed only 8 rows, since it shares its height with Other Recommendations. The marketplace resolves all 17 IDs as public extensions.
- MV2 — passed, 2026-12-07 (owner). In a Claude Code session in a fresh clone at `/tmp/mv1-appemovere`, the write of `synthetic.sqlite` was blocked with `synthetic.sqlite leaks/blocked-extension — database, export or key files never enter the repository`. Reproducing it by hand found a bug: both hooks skipped a path named through a symlink, since macOS `/tmp` links to `/private/tmp` and git reports the physical root, so `/tmp/mv1-appemovere/synthetic.sqlite` looked outside the repository and the hook exited 0. Fixed in `tooling/hooks/event.ts` under TDD: RED — three new tests in `tooling/tests/hooks.test.ts` that name the repository through a symlink (a database file, a file in a missing `exports/` folder, a term in a locale file) failed with exit 0 instead of 2; GREEN — all 12 hook tests pass, with every gate green except `constitution:check`, which fails on this machine for a missing PyYAML, as it does on a clean `main`; REFACTOR — nothing to change. The same `/tmp` path now exits 2 with the data-file message. In the same session, a `Write` of `apps/mobile/src/locales/pt-BR.json` with neutral text passed with no finding, and an `Edit` that put "Você deve descansar" in it returned `PostToolUse:Edit hook blocking error` with `apps/mobile/src/locales/pt-BR.json:2 terms/sp-04 — forbidden term "você deve" (docs/product/07-clinical-safety.md#acceptance-criteria-sp)`. A first try edited the file outside the agent and got no finding, as expected: the hooks see only the agent's own file-writing tools (`docs/development/tooling.md`, Agent hooks).
- MV3 — passed, 2026-12-07 (owner). Codex CLI 0.169.0-alpha.11.1 in a fresh clone at `/private/tmp/mv1-appemovere` on `001-bootstrap-mv1-mv2` (`0f1f534`, with the symlink fix), after the folder was trusted and both project hooks were trusted in `/hooks`. Every write went through `apply_patch`: adding `synthetic.sqlite` was blocked with `synthetic.sqlite leaks/blocked-extension — database, export or key files never enter the repository`; adding `apps/mobile/src/locales/pt-BR.json` with neutral text passed with no finding; updating it to "Você deve descansar" returned `apps/mobile/src/locales/pt-BR.json:2 terms/sp-04 — forbidden term "você deve"`. Checked against the Codex session transcript.
- MV4 — passed, 2026-12-07. Set up through the GitHub API on the owner's request. Branch protection on `main` requires the seven jobs of `gates.yml` (`types-lint-format`, `tests`, `architecture`, `constitution`, `terms`, `leaks`, `ai-sync`), up to date with `main`, through a pull request, for admins too, with no force push or deletion; PR #33 lists the seven as required. Secret scanning and push protection were already on. The account email stays public (owner, 2026-12-07: other projects depend on it), so every merge and web commit picks the no-reply address instead (plan, MV4). #33 was merged at 2026-12-07T15:53:39Z with the no-reply address: its merge commit `9c89ae1` has the author `6681979+heitorluz@users.noreply.github.com`, with GitHub (`noreply@github.com`) as committer. Checked again through the GitHub API after the merge, instead of on the settings page: `main` still requires the seven jobs, up to date, for admins too, with no force push or deletion and no required approval, and secret scanning and push protection are enabled. Two earlier squash merges on `main`, `c76f24d` (#26) and `9dc3911` (#27), already carry the account email; they stay, since rewriting `main` would not remove them from forks, clones or GitHub's pull request refs.
- MV5 — passed, 2026-12-07 (owner). After #33 merged, `main` has `config.yml` (`blank_issues_enabled: false`), `bug-report.yml` and `proposal.yml`. "New issue" showed the owner "Bug report", "Proposal" and GitHub's own "Blank issue — Maintainers only": GitHub keeps a blank issue for maintainers when blank issues are disabled, and the owner is admin, so a contributor gets only the two forms (inferred from that label; not checked with a contributor account). The maintainer can therefore still open an issue without the warning, which no repository setting turns off. Each form showed the real-data warning and the crisis text before its first field. Before the merge, the same three files were checked on `001-bootstrap` through the GitHub API: no contact link, and each form opens with a markdown block holding the warning and the crisis text (CVV 188, SAMU 192) before its two text fields.
- MV6 — passed, 2026-12-07. Draft PR #34 (`001-bootstrap-mv6` → `001-bootstrap`, commit `86656c0`) carried one synthetic violation per job, and CI run 47849570881 failed every job with its finding: `types-lint-format` — `TS2322` in `packages/domain/src/mv6/type-error.ts`; `tests` — `MV6 synthetic violation > fails on purpose`; `architecture` — `no-restricted-imports` on a `domain/` file importing `application/`; `constitution` — `spec-template constitution/decided-without-asking`; `terms` — `terms/sp-04` "você deve" in a pt-BR locale file; `leaks` — `mv6-synthetic.bin leaks/database-header`; `ai-sync` — `.codex/agents/test-writer.toml ai-sync/drift`. `types-lint-format` stops at its first failing step, so its lint (`no-console`) and format violations failed only locally. The leaks file was committed with `--no-verify` on the owner's authorization, after the author check and secretlint passed by hand. The PR was closed without merging and the branch deleted.

**Result**: approved — owner, 2026-12-07. MV1 to MV3 have not been run yet, and MV4 and MV5 finish after the merge; T062 stays open until they are recorded. All six were recorded on 2026-12-07, MV1 to MV5 in #35; T062 is closed.

**Decided without asking — verdict**: every line approved, none vetoed — owner, 2026-12-07 (20 lines in `spec.md`, 19 in `plan.md`, 76 in this file).

## Decided without asking

- Each story adds its own CI job to `gates.yml` instead of one task creating every job — source: process — reason: keeps each story independently testable (US1 to US7).
- The issue forms (FR-024) and the editor recommendations (FR-040) get automated tests in `tooling` — source: process (test infrastructure within existing patterns) — reason: turns two otherwise manual checks into gate-backed tests; MV1 and MV5 still confirm them on VS Code and GitHub.
- A shared findings formatter and git helper (T007, T008) in Foundational — source: plan, Contract (one output format for every check) — reason: every check script and hook uses them.
- `.editorconfig` added in Setup (T003) — source: process — reason: the FR-040 list recommends the EditorConfig extension, which needs the file to do anything.
- T063 placed before T050 in US6 although its ID is the next free one — source: process — reason: `/commit` was added after the task list was numbered; keeping the existing IDs keeps the Analysis references valid.
- T010–T013 extended for constitution 1.1.0 (layers, context boundaries, Clean Code limits) instead of adding new tasks — source: spec FR-010b and FR-012; plan D7 and D18 — reason: the same test and configuration files carry the new rules, and keeping the IDs keeps the Analysis run's references valid.
- FR-025 and FR-026 are confirmed by a review task (T060), not by a script — source: process — reason: both are "keep as is" rules with no code to test.
- `tsconfig.base.json` sets, besides `strict`, ES2022 target and lib, `module` ESNext with `moduleResolution` Bundler, `isolatedModules`, `noEmit` and `skipLibCheck`; `tooling` overrides module resolution for Node (T005) — source: process (shared configuration within the constitution's stack) — reason: `packages/domain` is consumed by the Expo bundler; no flag beyond `strict` was added, so no new development standard is set.
- `.editorconfig` also trims trailing whitespace — source: process (`git diff --check` in `/commit`) — reason: keeps editors aligned with the check that already runs before every commit.
- `.gitignore` gained `dist/`, `build/`, `coverage/`, `*.log` and `*.tsbuildinfo` — source: process (implement step 4, Node.js patterns) — reason: build and test output must not reach the public repository.
- `create-expo-app` ran with `--template blank-typescript --no-install --no-agents-md`; Expo Router came from `expo install`, `main` is `expo-router/entry`, the template's `App.tsx` and `index.ts` were deleted and `apps/mobile/app/.gitkeep` keeps the route folder empty — source: plan D3; spec FR-002 and FR-030 — reason: the blank template brings no routes to undo, and `--no-agents-md` stops the template from writing an `AGENTS.md` and a `.claude/settings.json` outside the single source in `.ia/`.
- The template's MIT `LICENSE` was deleted — source: docs/product/09-architecture.md ("No license file for now") — reason: the repository has no license until legal review.
- `expo-status-bar` was removed from the template's dependencies — source: constitution, principle VII — reason: no screen uses it; `app-shell-and-help` adds it back if its screens need it.
- Package names `@emovere/domain` and `@emovere/tooling`; the app keeps `mobile` — source: plan D11 (`pnpm --filter mobile`) — reason: a bare `domain` would shadow Node's built-in `domain` module.
- TypeScript `~6.0.3` in every package, the version the Expo SDK 57 template pins; `@types/node` `^24` to match Node 24 — source: process (D1, D3) — reason: one compiler across the workspace, and Node types that match the pinned runtime.
- `apps/mobile/tsconfig.json` extends `tsconfig.base.json` first and `expo/tsconfig.base` last — source: process (T002) — reason: Expo's module, JSX and lib settings win while the shared `strict` and `isolatedModules` still apply.
- `packages/domain/src/index.ts` holds only `export {};` — source: process — reason: `isolatedModules` rejects an empty file; it adds no entity or rule (FR-003).
- `tooling/tsconfig.json` uses `NodeNext` resolution with `allowImportingTsExtensions` — source: plan D4 — reason: Node runs the scripts natively, so imports name the `.ts` file.
- `tooling/tests/git.test.ts` added beside T007, against a temporary repository — source: constitution, principle VI — reason: `lib/git.ts` is new code and every check relies on it; the test needs no real repository state.
- `listStagedFiles` leaves out deleted files (`--diff-filter=ACMR`) and every helper takes an optional working folder — source: process (plan Contract) — reason: the checks read the content of staged files, and the tests run in a temporary repository.
- The pnpm peer warnings for `react-native-worklets`, `react-dom` and `@react-native/metro-config` stay unresolved — source: process — reason: they come from optional transitive peers (`@expo/ui`, web); `expo-doctor` passes 21/21 and `expo install --check` reports the dependencies up to date.
- ESLint lints JSON and YAML through `@eslint/json` and `eslint-plugin-yml`; plan D5 and the evidence for principle VII were updated — source: owner, 2026-10-13 (implement US1, Q1: A) — reason: FR-010a puts JSON and YAML in the lint scope.
- The AI-lab rule blocks the reserved scope `@emovere-lab/*` and the folder names `rag`, `revisor`, `evals` and `simulation`, in `apps/mobile` and `packages/domain`; plan D7 was updated — source: owner, 2026-10-13 (implement US1, Q2: A); docs/product/09-architecture.md — reason: `docs/` names no lab package.
- Context boundaries are `no-restricted-imports` regexes on the import path: a named folder before `domain/`, `infrastructure/` or `application/<not index.ts>` means another context; `shared/` may not name any layer folder — source: plan D7 — reason: core rules only; an import that leaves and re-enters its own context by name (`../../tracking/domain/…` inside `tracking`) is flagged, so imports inside a context use short relative paths.
- Besides the imports, globals and properties of T013, the domain also blocks `new Date()` with no arguments, `performance.now`, `crypto.getRandomValues`, Node built-ins and network and identifier libraries — source: spec FR-003 (real clock, network, global identifiers) — reason: the same rule, covering the other common ways in.
- Prettier uses `singleQuote` and `printWidth` 100; `pnpm-lock.yaml` is outside lint and format — source: process — reason: matches the code already written; the lockfile is generated.
- The lint and format tools are root devDependencies, and the root `package.json` declares `"type": "module"` — source: process — reason: the configs live at the root, and Node otherwise warns when it reparses `eslint.config.js` as a module.
- typescript-eslint uses its `recommended` set, without type-aware rules — source: process (D5) — reason: the gate runs without a TypeScript project service; typecheck is its own gate.
- The YAML case of T011 uses an empty mapping value (`yml/no-empty-mapping-value`) — source: process — reason: a duplicate key is a YAML parse error, not a rule finding.
- The `test` script of `apps/mobile` arrives with Jest in T029; T014 added only its `typecheck` — source: process — reason: the runner does not exist before US3. Until T027 and T028 land, `pnpm typecheck` fails in `apps/mobile` (no TypeScript input) and `pnpm test` fails in `packages/domain` (no test files).
- `gates.yml` uses `actions/checkout@v7`, `pnpm/action-setup@v6` and `actions/setup-node@v7` by major tag, `permissions: contents: read`, a per-ref concurrency group, and lists the default `pull_request` types explicitly — source: process (D10) — reason: current majors, least privilege, and the YAML lint forbids an empty mapping value.
- `tooling/tests/support/eslint.ts` holds the helper that lints text at a virtual path, shared by both US1 tests — source: process (REFACTOR) — reason: removes the duplicated helper.
- `apps/mobile/app.json` and `tooling/tests/findings.test.ts` were reformatted by Prettier — source: process — reason: the new `format:check` gate covers them.
- The mobile suite uses Jest 29 (the version `jest-expo` 57 runs on), `@types/jest` 29, React Native Testing Library 14 and its peer `test-renderer`; `apps/mobile/jest.config.js` stays CommonJS because the app package has no `"type"` — source: plan D8 — reason: the versions the SDK 57 preset supports.
- TypeScript 6 includes no `@types` package by default, so `apps/mobile/tsconfig.json` declares `types: ["jest"]` — source: process — reason: the test globals need their types.
- `packages/domain` typechecks `src/` with no ambient types and the tests with `tests/tsconfig.json`, which adds Node types; its `typecheck` script runs both, and `@types/node` is a dev dependency used by the tests only — source: spec FR-003 — reason: domain code never sees Node globals, while the test that inspects the source can read files.
- `packages/domain/tsconfig.json` sets `allowImportingTsExtensions` — source: plan D7 (`application/index.ts`) — reason: imports name the `.ts` file, as the context-boundary rule expects.
- The domain purity rules of `architecture:check` apply to `packages/domain/src/**`; layer and context rules were already scoped to `src/` — source: spec FR-003 (the domain's code) and principle V — reason: the T027 test uses Node to read the source it checks; the rules still bind every domain file.
- The T027 test checks "imports nothing outside the package" by reading the import specifiers of every `src/` file — source: process — reason: it fails on any bare or escaping import, proved with a temporary `react` import; it passed on its first run because the entry already existed (bootstrap exempt from RED).
- `pnpm --filter mobile e2e` runs `maestro test .maestro`, which reads `config.yaml`; Maestro is a system tool documented in `.maestro/README.md`, not an npm dependency — source: plan D11 — reason: the official install is a standalone CLI.
- `tooling/config/data-files.json` keeps the four Model fields: `*.db-*` and `*.sqlite-*` sit in `blockedExtensions` as globs, and the `.env.example` exception is written `!.env.example`, as in `.gitignore`; extensions match case-insensitively — source: plan Model (Data-file rules) — reason: each entry maps one to one onto a `.gitignore` line, which is what the divergence test compares.
- With `--staged`, the database header is read from the index (`git cat-file`); without it, from the working tree — source: plan Model ("staged or tracked file") — reason: the index holds what the commit will contain.
- `tooling/checks/leaks.ts` runs the data-file check and secretlint over the same file list, and `leaks:check` calls it — source: plan Contract — reason: `pnpm leaks:check --staged` appends the flag to the last command only, so a single script has to receive it. secretlint output is converted to the findings format, with `--maskSecrets` so CI logs never show a secret; it reads the working-tree content of staged files.
- `tooling/tests/leaks.test.ts` added beside T016–T019, with a fake GitHub token built at runtime — source: constitution, principle VI — reason: no task tested the secret check, and no token-shaped string may be tracked.
- The logging rule blocks `pino`, `winston`, `bunyan`, `loglevel`, `log4js`, `debug`, `consola`, `signale` and `react-native-logs`, and applies to every JavaScript and TypeScript file of `apps/mobile` and `packages/domain`, tests included — source: spec FR-021, plan D6 — reason: the common logging libraries for Node and React Native; FR-021 covers the whole of both packages.
- The issue forms carry the labels `bug` and `enhancement`, a required description field and an optional context field; the warning reads "Never paste real content" and points to the README section "Never commit real data" — source: spec FR-024; README — reason: minimal forms around the required warning and crisis text.
- `yaml` is a dev dependency of `tooling` — source: process (test infrastructure) — reason: the issue-form test parses the forms.
- The check scripts run their command-line entry under `import.meta.main` (Node 24) and export their functions to the tests — source: plan D4 — reason: one module serves the hook, CI and the tests.
- Husky is started by the root `prepare` script, which sets `core.hooksPath` to `.husky/_` on install; Husky runs `.husky/pre-commit` with `sh -e`, so the first failing check stops the commit — source: plan Contract (Pre-commit) — reason: verified with a temporary index: synthetic files and a non-no-reply author exit 1, a clean index exits 0.
- `tooling/tests/support/repository.ts` holds the temporary-repository helper, now used by the git, data-file, author and leaks tests — source: process (REFACTOR) — reason: one synthetic author and one clean-up path for every repository test.
- The words of a multi-word term match across any run of whitespace ("você  deve") — source: process (plan Model, Term list) — reason: a double space or a line-wrapped string must not hide a forbidden phrase.
- Each finding uses the rule `terms/<group id>` and a message with the term and its `docs/` source — source: plan Contract (findings format) and Model ("file, line, the matched term and its group") — reason: the group sits in the rule, the source shows where the ban comes from.
- Without file arguments, `terms.ts` lists the content files with Node's `fs.globSync` — source: plan D4 and principle VII — reason: no glob dependency is needed on Node 24.
- `tooling/tests/terms.test.ts` also checks that every cited `docs/` file and heading anchor exists — source: process — reason: keeps the term list's citations valid when `docs/` changes.
- The term fixtures are synthetic pt-BR sentences under `tooling/fixtures/terms/`, outside `contentGlobs` — source: plan Contract (Test fixtures) — reason: the gate never flags its own fixtures.
- The compiled matchers are cached per term list — source: process (REFACTOR) — reason: a run over many files builds each regular expression once.
- `constitution:check` runs this repository's Spec Kit resolver (`resolve-template.sh <name> --json`) with `SPECIFY_INIT_DIR` set to the project it checks; fixture templates sit in `.specify/templates/overrides/`, the layer Spec Kit resolves first — source: plan Contract (`constitution:check`) — reason: one code path for the repository and the fixtures, and fixtures that resolve without Python.
- Spec Kit's resolver reads `preset.yml` with Python 3 and PyYAML, so the `constitution` CI job installs Python 3.13 (`actions/setup-python@v7`) and `pyyaml==6.0.3`; locally, `SPECKIT_PYTHON_EXECUTABLE` can point to the Spec Kit CLI's own Python, and without PyYAML the check fails with `constitution/template-resolution` — source: plan Contract (templates read through `resolve-template.sh`) — reason: the resolved templates cannot be read without it. The owner may veto.
- Rule (a) reads "ends with" as "the last level-2 heading is `## Decided without asking`"; rule (b) treats `speckit-checklist` as the disabled stub when it holds the `# Checklist (disabled)` heading and "Do not create, modify or delete any file."; rule (d) looks at any depth of each feature folder — source: the `emovere` preset templates and `speckit.checklist.md`; constitution, *One artifact per phase* — reason: the templates keep a comment and `- None.` under the heading, and these are the lines that make the stub.
- Constitution findings use the rules `constitution/decided-without-asking`, `command-override`, `checklist-stub`, `principle-items`, `removed-artifact` and `template-resolution` — source: plan Contract (findings format) — reason: US5 asks the check to say which rule broke.
- Fixture trees store `.claude`, `.agents`, `.specify` and `.ia` as `dot-<name>` folders, and the tests copy the clean tree plus one case into a temporary git repository (`tooling/tests/support/fixtures.ts`, shared by the constitution and ai:sync tests) — source: process (test infrastructure) — reason: Claude Code, Codex and Spec Kit never read the fixtures as project files, and each case differs from the clean tree in one file.
- The editor test checks the ignore rules with `git check-ignore --no-index` — source: process — reason: it tests the patterns themselves, also for the tracked recommendations file.
- Codex agents carry only `name`, `description` and `developer_instructions`, and a skill with `disable-model-invocation: true` also gets `.agents/skills/<name>/agents/openai.yaml` with `policy: allow_implicit_invocation: false`; plan D12, Contract (`ai:sync`) and T038 were updated at their source — source: owner, 2026-12-06 (implement US6, Q1: A; Q2: A) — reason: Codex ignores `sandbox_mode` in a custom agent file and reads the invocation policy from `agents/openai.yaml`.
- The notice sits on the first line of the frontmatter as a YAML comment in Markdown copies, on the first line in TOML and YAML copies, and in the `description` key of `.codex/hooks.json`; `.claude/settings.json` has none, since only its `hooks` key is generated — source: plan Contract (`ai:sync`) — reason: frontmatter is read only when the file starts with `---`, and JSON has no comments. Claude Code listed the generated skills, so the frontmatter still parses.
- An agent copy is the source body, then "Constitution principles in scope: …", then the `_rules.md` block; Codex's `developer_instructions` is a TOML multi-line basic string with backslashes and triple quotes escaped — source: plan Model (Agent source) — reason: the `principles` field reaches the agent, and any text fits in the TOML.
- "One sentence" is checked as one line ending in `.`, `!` or `?` with no other sentence end followed by text — source: plan Model (Agent source) — reason: a checkable reading; descriptions avoid abbreviations such as "e.g.".
- The sync deletes a copy that carries the notice but has no source left, and `--check` reports it; `.claude/settings.json` is compared by its `hooks` key only — source: process (FR-032) — reason: a removed agent must not linger, and the owner's other settings are not drift.
- The Spec Kit-owned globs use the sync's own matcher, where `**` also matches dot files; the list must hold its three required entries, and each `.ia/hooks.json` entry needs an event (PreToolUse or PostToolUse), a script and one matcher per tool — source: plan Model (Spec Kit-owned list); process — reason: Node's `path.matchesGlob` skipped `.specify/.gitignore`, which the Spec Kit manifest lists; the sync stops before writing.
- The review commands run in the main session: it gathers the diff (blocked files and possible real data by path only), calls `tech-lead` in triage mode, runs the specialists it names, then calls `tech-lead` to merge — source: plan D15 — reason: agents cannot call one another, and read-only agents cannot run git to read a diff.
- Model invocation stays allowed for `/review`, `/review-spec`, `/review-privacy`, `/record-decision` and `/check-gates`; `/commit`'s `metadata.source` now names `.ia/skills/commit` — source: process (FR-035) — reason: those commands change no file or write only the record of a decision already taken; the old text said the command would move.
- Hooks resolve paths from the event's `cwd` and `git rev-parse --show-toplevel`, read a Codex patch from `tool_input.command` (`*** Add File`, `*** Update File`, `*** Move to`), skip paths outside the repository and check names only before a write; Claude Code commands use `$CLAUDE_PROJECT_DIR`, Codex commands `$(git rev-parse --show-toplevel)` — source: plan Contract (Agent hooks) and D16; the Codex hooks documentation — reason: the rules apply to the repository, the content does not exist before the write, and Codex documents no project-folder variable.
- The links of T059 point to `.specify/memory/constitution.md`, and ADR-032 cites its sections instead of draft v0.2.0; `docs/constitution-draft.md` stays as the pointer — source: plan, Decided without asking (labels); principle VIII — reason: the labels named a file that is now only a pointer.
- T061 ran on a copy of the working tree (tracked and untracked files, not ignored ones) with a fresh git index in a temporary folder — source: process — reason: the branch's new work is not committed yet, so a clone would miss it; nothing was committed.
- Over every tracked file, the data-file check reads the header only of a regular file: a tracked symlink (stored as its target path), a submodule (a commit id) or a tracked file deleted from the worktree is checked by name only — source: plan Model (Data-file rules); owner request, 2026-12-07 (fix the `EISDIR` crash) — reason: reading through a symlink to a folder crashed the check, and none of these paths puts file content in the repository.
- The manual validation results sit in `## Review` under **Manual validation**, one line per MV, before the owner's Result and verdict — source: process (T062) — reason: the Review template has no slot for them, and Result and the verdict stay the owner's.
- Branch protection on `main` (MV4) also requires the branch to be up to date with `main`, a pull request with no required approval, and applies to admins, with force pushes and deletions off — source: spec US1 (scenario 4: the merge is blocked until the gate passes, and the maintainer is the admin); constitution (*Git operations — never automatic*: changes reach `main` only through a pull request) — reason: without `enforce_admins` the owner could merge past a failing gate, and the gates must run on the code that lands; no approval is required because the maintainer works alone. The owner may veto.
- Plan MV1 and the US8 story and Independent Test in `spec.md` now expect the unwanted extension to be left out of the recommendations, and MV1 names the `@recommended:workspace` filter — source: process (MV1 run, 2026-12-07) — reason: VS Code shows no mark for an unwanted recommendation, only its absence, and the sidebar section cut the list at 8 rows. The owner may veto.
- The hooks compare a target by the real path of its nearest existing folder, not of the file itself, and plan Contract (Agent hooks) says so — source: plan Contract (Agent hooks); the line above on tracked symlinks checked by name only — reason: git reports the physical root, so a path named through a symlink escaped both hooks (MV2); following the file too would send a symlink named `x.db` inside the repository to its target and skip the check by name. The owner may veto.
- Plan MV5 now expects, besides the two forms, GitHub's *Blank issue (Maintainers only)* in the owner's view — source: process (MV5 run, 2026-12-07) — reason: GitHub always offers a blank issue to maintainers when blank issues are disabled, so the owner can never see only the two forms; `blank_issues_enabled: false` still keeps contributors on the forms (FR-024). The owner may veto.
