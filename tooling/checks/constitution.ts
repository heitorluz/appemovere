// Constitution check (FR-013; plan Contract). Verifies, on the templates and commands as Spec
// Kit resolves them, that *One artifact per phase* and *Who decides what* still hold:
// (a) the spec, plan and tasks templates end with "## Decided without asking";
// (b) a command that mentions a removed artifact carries "## Emovere Overrides", and
//     speckit-checklist is the disabled stub;
// (c) the plan template's Constitution Check has one item per principle, I to VIII;
// (d) no feature folder under specs/ holds a removed artifact.
import { spawnSync } from 'node:child_process';
import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { exitCodeFor, type Finding, formatFindings } from '../lib/findings.ts';
import { repositoryRoot } from '../lib/git.ts';

const templates = ['spec-template', 'plan-template', 'tasks-template'];
const principles = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const lastSection = '## Decided without asking';
const overrides = /^## Emovere Overrides\s*$/m;
const removedMention = /research\.md|data-model\.md|contracts\/|quickstart\.md|checklists\//;
const commandGlobs = ['.claude/skills/speckit-*/SKILL.md', '.agents/skills/speckit-*/SKILL.md'];
const removedArtifactGlob =
  'specs/*/**/{research.md,data-model.md,quickstart.md,contracts,checklists}';

// This repository's own Spec Kit resolver, pointed at the project being checked.
const resolver = fileURLToPath(
  new URL('../../.specify/scripts/bash/resolve-template.sh', import.meta.url),
);

type Resolution = { readonly content: string } | { readonly error: string };

function resolveTemplate(project: string, name: string): Resolution {
  const result = spawnSync('bash', [resolver, name, '--json'], {
    cwd: project,
    env: { ...process.env, SPECIFY_INIT_DIR: project },
    encoding: 'utf8',
  });
  if (result.status !== 0) {
    return { error: result.stderr.trim().split('\n').join('; ') || `exit ${result.status}` };
  }
  return { content: (JSON.parse(result.stdout) as { TEMPLATE_CONTENT: string }).TEMPLATE_CONTENT };
}

function sectionHeadings(content: string): string[] {
  return content
    .split('\n')
    .filter((line) => line.startsWith('## '))
    .map((line) => line.trimEnd());
}

function principleItems(content: string): Set<string> {
  const lines = content.split('\n');
  const start = lines.findIndex((line) => line.trimEnd() === '## Constitution Check');
  if (start === -1) return new Set();
  const end = lines.findIndex((line, index) => index > start && line.startsWith('## '));
  const section = lines.slice(start + 1, end === -1 ? undefined : end);
  return new Set(section.flatMap((line) => /^\|\s*([IVX]+)\s*\|/.exec(line)?.[1] ?? []));
}

export function findTemplateProblems(name: string, content: string): Finding[] {
  const findings: Finding[] = [];
  const last = sectionHeadings(content).at(-1) ?? 'none';
  if (last !== lastSection) {
    findings.push({
      path: name,
      rule: 'constitution/decided-without-asking',
      message: `the template must end with "${lastSection}" (last section: "${last}")`,
    });
  }
  if (name === 'plan-template') {
    const items = principleItems(content);
    const missing = principles.filter((principle) => !items.has(principle));
    if (missing.length > 0) {
      findings.push({
        path: name,
        rule: 'constitution/principle-items',
        message: `the Constitution Check has no item for principle ${missing.join(', ')}`,
      });
    }
  }
  return findings;
}

function isDisabledStub(content: string): boolean {
  return (
    content.includes('# Checklist (disabled)') &&
    content.includes('Do not create, modify or delete any file.')
  );
}

export function findCommandProblems(path: string, content: string): Finding[] {
  if (path.includes('/speckit-checklist/')) {
    if (isDisabledStub(content)) return [];
    return [
      {
        path,
        rule: 'constitution/checklist-stub',
        message: 'speckit-checklist must be the disabled stub of the emovere preset',
      },
    ];
  }
  if (overrides.test(content)) return [];
  const lines = content.split('\n');
  const index = lines.findIndex((line) => removedMention.test(line));
  if (index === -1) return [];
  return [
    {
      path,
      line: index + 1,
      rule: 'constitution/command-override',
      message: `mentions ${removedMention.exec(lines[index] ?? '')?.[0]} without an "## Emovere Overrides" section that forbids it`,
    },
  ];
}

export function findRemovedArtifacts(project: string): Finding[] {
  return globSync(removedArtifactGlob, { cwd: project })
    .sort()
    .map((path) => ({
      path,
      rule: 'constitution/removed-artifact',
      message: 'a feature produces only spec.md, plan.md and tasks.md (One artifact per phase)',
    }));
}

function checkTemplate(project: string, name: string): Finding[] {
  const resolution = resolveTemplate(project, name);
  if ('error' in resolution) {
    return [
      {
        path: name,
        rule: 'constitution/template-resolution',
        message: `Spec Kit could not resolve the template: ${resolution.error}`,
      },
    ];
  }
  return findTemplateProblems(name, resolution.content);
}

export function checkConstitution(project: string): Finding[] {
  const commands = globSync(commandGlobs, { cwd: project }).sort();
  return [
    ...templates.flatMap((name) => checkTemplate(project, name)),
    ...commands.flatMap((path) =>
      findCommandProblems(path, readFileSync(join(project, path), 'utf8')),
    ),
    ...findRemovedArtifacts(project),
  ];
}

if (import.meta.main) {
  const findings = checkConstitution(repositoryRoot());
  if (findings.length > 0) console.log(formatFindings(findings));
  process.exitCode = exitCodeFor(findings);
}
