// pnpm ai:sync (FR-030 to FR-032; plan Contract). Writes the Claude Code and Codex copies from
// .ia/, never touching a file on the Spec Kit-owned list. `--check` writes nothing and fails on
// drift: a copy that is missing, differs from its source or has no source left.
import { existsSync, globSync, mkdirSync, readdirSync, readFileSync, rmdirSync } from 'node:fs';
import { rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { exitCodeFor, type Finding, formatFindings } from '../lib/findings.ts';
import { repositoryRoot } from '../lib/git.ts';
import { agentTargets, generatedMarker, hookTargets, skillTargets, type Target } from './render.ts';
import { readSources } from './sources.ts';

export interface SyncResult {
  readonly findings: readonly Finding[];
  readonly written: readonly string[];
  readonly removed: readonly string[];
}

const generatedGlobs = [
  '.claude/agents/*.md',
  '.codex/agents/*.toml',
  '.claude/skills/*/SKILL.md',
  '.agents/skills/*/SKILL.md',
  '.agents/skills/*/agents/openai.yaml',
  '.codex/hooks.json',
];
const fix = 'edit .ia/ and run pnpm ai:sync';

// `**` spans folders, `*` and `?` stay inside one; dot files match too (.specify/.gitignore).
function globToRegExp(glob: string): RegExp {
  const pattern = glob
    .split('**')
    .map((part) =>
      part
        .replace(/[.+^${}()|[\]\\]/g, '\\$&')
        .replace(/\*/g, '[^/]*')
        .replace(/\?/g, '[^/]'),
    )
    .join('.*');
  return new RegExp(`^${pattern}$`);
}

function isOwned(path: string, owned: readonly string[]): boolean {
  return owned.some((glob) => globToRegExp(glob).test(path));
}

function ownedTargets(targets: readonly Target[], owned: readonly string[]): Finding[] {
  return targets
    .filter(({ path }) => isOwned(path, owned))
    .map(({ path, source }) => ({
      path,
      rule: 'ai-sync/spec-kit-owned',
      message: `${source} would write here, but Spec Kit owns this file (.ia/spec-kit-owned.txt)`,
    }));
}

function uncoveredManifestFiles(root: string, owned: readonly string[]): Finding[] {
  return globSync('.specify/integrations/*.manifest.json', { cwd: root })
    .sort()
    .flatMap((manifest) => {
      const { files = {} } = JSON.parse(readFileSync(join(root, manifest), 'utf8')) as {
        files?: Record<string, string>;
      };
      return Object.keys(files)
        .filter((path) => !isOwned(path, owned))
        .map((path) => ({
          path,
          rule: 'ai-sync/uncovered-manifest-file',
          message: `listed in ${manifest} but not covered by .ia/spec-kit-owned.txt`,
        }));
    });
}

function staleCopies(root: string, targets: readonly Target[]): string[] {
  const expected = new Set(targets.map(({ path }) => path));
  return globSync(generatedGlobs, { cwd: root })
    .filter((path) => !expected.has(path))
    .filter((path) => readFileSync(join(root, path), 'utf8').includes(generatedMarker))
    .sort();
}

function readIfPresent(root: string, path: string): string | undefined {
  return existsSync(join(root, path)) ? readFileSync(join(root, path), 'utf8') : undefined;
}

function isCurrent(root: string, target: Target): boolean {
  const current = readIfPresent(root, target.path);
  if (current === undefined) return false;
  return target.isCurrent?.(current) ?? current === target.content;
}

function drift(root: string, targets: readonly Target[], stale: readonly string[]): Finding[] {
  const changed = targets.flatMap((target) => {
    if (isCurrent(root, target)) return [];
    const { path, source } = target;
    const current = readIfPresent(root, path);
    const state = current === undefined ? 'is missing' : `differs from what ${source} produces`;
    return [{ path, rule: 'ai-sync/drift', message: `${state}; ${fix}` }];
  });
  const orphans = stale.map((path) => ({
    path,
    rule: 'ai-sync/drift',
    message: `has no source in .ia/ any more; ${fix}`,
  }));
  return [...changed, ...orphans];
}

// Removes the folders a stale copy leaves empty, up to the tool's own folder.
function removeEmptyFolders(root: string, path: string): void {
  let folder = dirname(path);
  while (folder.split('/').length > 2 && readdirSync(join(root, folder)).length === 0) {
    rmdirSync(join(root, folder));
    folder = dirname(folder);
  }
}

function apply(root: string, targets: readonly Target[], stale: readonly string[]): SyncResult {
  const written = targets.filter((target) => !isCurrent(root, target));
  for (const { path, content } of written) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  for (const path of stale) {
    rmSync(join(root, path));
    removeEmptyFolders(root, path);
  }
  return { findings: [], written: written.map(({ path }) => path), removed: [...stale] };
}

export function runSync(root: string, mode: 'write' | 'check'): SyncResult {
  const sources = readSources(root);
  if (sources.problems.length > 0) return { findings: sources.problems, written: [], removed: [] };
  const targets = [
    ...sources.agents.flatMap((agent) => agentTargets(agent, sources.rules)),
    ...sources.skills.flatMap(skillTargets),
    ...hookTargets(sources.hooks, readIfPresent(root, '.claude/settings.json')),
  ];
  const blocking = [
    ...ownedTargets(targets, sources.owned),
    ...uncoveredManifestFiles(root, sources.owned),
  ];
  if (blocking.length > 0) return { findings: blocking, written: [], removed: [] };
  const stale = staleCopies(root, targets);
  if (mode === 'write') return apply(root, targets, stale);
  return { findings: drift(root, targets, stale), written: [], removed: [] };
}

if (import.meta.main) {
  const result = runSync(repositoryRoot(), process.argv.includes('--check') ? 'check' : 'write');
  for (const path of result.written) console.log(`wrote ${path}`);
  for (const path of result.removed) console.log(`removed ${path}`);
  if (result.findings.length > 0) console.log(formatFindings(result.findings));
  process.exitCode = exitCodeFor(result.findings);
}
