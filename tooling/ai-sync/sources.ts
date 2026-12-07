// Reads and validates the single source in .ia/ (FR-030; plan D14 and Model): agents, the
// shared agent rules, skills, agent hooks and the Spec Kit-owned list. Every broken constraint becomes a
// finding, and ai:sync writes nothing while any is open.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { parse } from 'yaml';

import type { Finding } from '../lib/findings.ts';

export interface Agent {
  readonly source: string;
  readonly name: string;
  readonly description: string;
  readonly principles: readonly string[];
  readonly body: string;
}

export interface Skill {
  readonly source: string;
  readonly name: string;
  readonly content: string;
  readonly disablesModelInvocation: boolean;
}

export interface Hook {
  readonly event: 'PreToolUse' | 'PostToolUse';
  readonly script: string;
  readonly matcher: { readonly claude: string; readonly codex: string };
}

export interface Sources {
  readonly agents: readonly Agent[];
  readonly skills: readonly Skill[];
  readonly hooks: readonly Hook[];
  readonly rules: string;
  readonly owned: readonly string[];
  readonly problems: readonly Finding[];
}

type Frontmatter = Record<string, unknown>;

const rulesFile = '.ia/agents/_rules.md';
const ownedFile = '.ia/spec-kit-owned.txt';
const hooksFile = '.ia/hooks.json';
const hookEvents = new Set(['PreToolUse', 'PostToolUse']);
const requiredOwned = ['.specify/**', '.claude/skills/speckit-*/**', '.agents/skills/speckit-*/**'];
const romanIds = new Set(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']);
const kebabCase = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function problem(path: string, message: string): Finding {
  return { path, rule: 'ai-sync/invalid-source', message };
}

function splitDocument(content: string): { frontmatter: Frontmatter; body: string } | undefined {
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(content);
  const frontmatter: unknown = match === null ? undefined : parse(match[1] ?? '');
  if (typeof frontmatter !== 'object' || frontmatter === null) return undefined;
  return { frontmatter: frontmatter as Frontmatter, body: (match?.[2] ?? '').trim() };
}

function nameProblems(name: unknown): string[] {
  if (typeof name !== 'string' || !kebabCase.test(name)) return ['name must be kebab-case'];
  return name.startsWith('speckit-') ? ['name must not start with "speckit-"'] : [];
}

// One line, ending in a full stop, with no other sentence inside.
function isOneSentence(text: unknown): boolean {
  if (typeof text !== 'string') return false;
  return /^[^\n]+[.!?]$/.test(text) && !/[.!?]\s+\S/.test(text);
}

function principleProblems(principles: unknown): string[] {
  const valid =
    Array.isArray(principles) &&
    principles.length > 0 &&
    principles.every((id) => typeof id === 'string' && romanIds.has(id));
  return valid ? [] : ['principles must be a non-empty list of Roman IDs from I to VIII'];
}

function agentProblems(frontmatter: Frontmatter): string[] {
  const description = isOneSentence(frontmatter.description)
    ? []
    : ['description must be one sentence saying when to use the agent'];
  return [
    ...nameProblems(frontmatter.name),
    ...description,
    ...principleProblems(frontmatter.principles),
  ];
}

function readAgent(root: string, file: string): Agent | Finding[] {
  const source = `.ia/agents/${file}`;
  const document = splitDocument(readFileSync(join(root, source), 'utf8'));
  if (document === undefined) return [problem(source, 'missing YAML frontmatter')];
  const problems = agentProblems(document.frontmatter);
  if (problems.length > 0) return problems.map((message) => problem(source, message));
  const { name, description, principles } = document.frontmatter as {
    name: string;
    description: string;
    principles: string[];
  };
  return { source, name, description, principles, body: document.body };
}

function readSkill(root: string, folder: string): Skill | Finding[] {
  const source = `.ia/skills/${folder}/SKILL.md`;
  const content = readFileSync(join(root, source), 'utf8');
  const frontmatter = splitDocument(content)?.frontmatter;
  if (frontmatter === undefined) return [problem(source, 'missing YAML frontmatter')];
  const problems = nameProblems(frontmatter.name);
  if (frontmatter.name !== folder) problems.push('name must equal the folder name');
  if (typeof frontmatter.description !== 'string' || frontmatter.description.trim() === '') {
    problems.push('description must not be empty');
  }
  if (problems.length > 0) return problems.map((message) => problem(source, message));
  const disablesModelInvocation = frontmatter['disable-model-invocation'] === true;
  return { source, name: folder, content, disablesModelInvocation };
}

function listEntries(root: string, folder: string): string[] {
  const path = join(root, folder);
  return existsSync(path) ? readdirSync(path).sort() : [];
}

function partition<T>(results: readonly (T | Finding[])[]): { items: T[]; problems: Finding[] } {
  const items = results.filter((result): result is T => !Array.isArray(result));
  const problems = results.filter((result) => Array.isArray(result)).flat();
  return { items, problems };
}

function duplicateNames(agents: readonly Agent[]): Finding[] {
  return agents
    .filter((agent, index) => agents.findIndex(({ name }) => name === agent.name) < index)
    .map((agent) => problem(agent.source, `another agent is already named "${agent.name}"`));
}

function readRules(root: string, hasAgents: boolean): { rules: string; problems: Finding[] } {
  if (existsSync(join(root, rulesFile))) {
    return { rules: readFileSync(join(root, rulesFile), 'utf8').trim(), problems: [] };
  }
  const problems = hasAgents ? [problem(rulesFile, 'the shared agent rules are missing')] : [];
  return { rules: '', problems };
}

function readOwned(root: string): { owned: string[]; problems: Finding[] } {
  const content = existsSync(join(root, ownedFile))
    ? readFileSync(join(root, ownedFile), 'utf8')
    : '';
  const owned = content
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '' && !line.startsWith('#'));
  const missing = requiredOwned.filter((entry) => !owned.includes(entry));
  const problems = missing.map((entry) => problem(ownedFile, `the list must include ${entry}`));
  return { owned, problems };
}

function isHook(entry: unknown): entry is Hook {
  const hook = entry as Partial<Hook> | null;
  const isText = (value: unknown) => typeof value === 'string' && value !== '';
  return (
    hookEvents.has(String(hook?.event)) &&
    isText(hook?.script) &&
    isText(hook?.matcher?.claude) &&
    isText(hook?.matcher?.codex)
  );
}

function readHooks(root: string): { hooks: Hook[]; problems: Finding[] } {
  if (!existsSync(join(root, hooksFile))) return { hooks: [], problems: [] };
  const { hooks = [] } = JSON.parse(readFileSync(join(root, hooksFile), 'utf8')) as {
    hooks?: unknown[];
  };
  if (hooks.every(isHook)) return { hooks, problems: [] };
  const message =
    'each hook needs event (PreToolUse or PostToolUse), script and matcher.claude and matcher.codex';
  return { hooks: [], problems: [problem(hooksFile, message)] };
}

export function readSources(root: string): Sources {
  const agentFiles = listEntries(root, '.ia/agents').filter(
    (file) => file.endsWith('.md') && !file.startsWith('_'),
  );
  const agents = partition(agentFiles.map((file) => readAgent(root, file)));
  const skillFolders = listEntries(root, '.ia/skills');
  const skills = partition(skillFolders.map((folder) => readSkill(root, folder)));
  const rules = readRules(root, agentFiles.length > 0);
  const owned = readOwned(root);
  const hooks = readHooks(root);
  return {
    agents: agents.items,
    skills: skills.items,
    hooks: hooks.hooks,
    rules: rules.rules,
    owned: owned.owned,
    problems: [
      ...agents.problems,
      ...duplicateNames(agents.items),
      ...skills.problems,
      ...rules.problems,
      ...owned.problems,
      ...hooks.problems,
    ],
  };
}
