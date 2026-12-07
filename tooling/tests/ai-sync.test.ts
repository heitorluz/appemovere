import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { parse, stringify } from 'yaml';

import { root } from './support/eslint.ts';
import { layTree } from './support/fixtures.ts';
import { createRepository, removeRepository, runScript } from './support/repository.ts';

const fixtures = join(root, 'tooling/fixtures/ai-sync');
const script = join(root, 'tooling/ai-sync/sync.ts');
const rules = readFileSync(join(fixtures, 'clean/dot-ia/agents/_rules.md'), 'utf8').trim();

const claudeCoAuthor = 'Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>';
const codexCoAuthor = 'Co-Authored-By: Codex <noreply@openai.com>';

// Every file ai:sync writes, with the .ia/ source it comes from.
const generated: Record<string, string> = {
  '.claude/agents/sample-reviewer.md': '.ia/agents/sample-reviewer.md',
  '.codex/agents/sample-reviewer.toml': '.ia/agents/sample-reviewer.md',
  '.claude/skills/sample-review/SKILL.md': '.ia/skills/sample-review/SKILL.md',
  '.agents/skills/sample-review/SKILL.md': '.ia/skills/sample-review/SKILL.md',
  '.claude/skills/sample-commit/SKILL.md': '.ia/skills/sample-commit/SKILL.md',
  '.agents/skills/sample-commit/SKILL.md': '.ia/skills/sample-commit/SKILL.md',
  '.agents/skills/sample-commit/agents/openai.yaml': '.ia/skills/sample-commit/SKILL.md',
  '.codex/hooks.json': '.ia/hooks.json',
};

interface HookConfig {
  readonly description?: string;
  readonly hooks: Record<string, { matcher: string; hooks: { type: string; command: string }[] }[]>;
}

function frontmatterOf(content: string): unknown {
  const [, frontmatter = ''] = content.split(/^---$/m);
  return parse(frontmatter);
}

function agentSource(fields: Record<string, unknown>): string {
  const frontmatter = {
    name: 'sample-reviewer',
    description: 'Use when a synthetic change needs a review.',
    principles: ['II'],
    ...fields,
  };
  return `---\n${stringify(frontmatter)}---\n\nSynthetic instructions.\n`;
}

function skillSource(fields: Record<string, unknown>): string {
  const frontmatter = {
    name: 'sample-review',
    description: 'Review a synthetic change.',
    ...fields,
  };
  return `---\n${stringify(frontmatter)}---\n\nSynthetic instructions.\n`;
}

describe('ai:sync (FR-030 to FR-032; plan D12 to D14, Contract)', () => {
  let project: string;

  beforeEach(() => {
    project = createRepository();
    layTree(join(fixtures, 'clean'), project);
  });

  afterEach(() => {
    removeRepository(project);
  });

  const sync = (...args: string[]) => runScript(script, args, { cwd: project });
  const read = (path: string) => readFileSync(join(project, path), 'utf8');
  const write = (path: string, content: string) => {
    mkdirSync(dirname(join(project, path)), { recursive: true });
    writeFileSync(join(project, path), content);
  };

  describe('agents', () => {
    it('writes the Claude Code copy with read-only tools and the shared rules', () => {
      expect(sync().status).toBe(0);

      const copy = read('.claude/agents/sample-reviewer.md');
      expect(frontmatterOf(copy)).toEqual({
        name: 'sample-reviewer',
        description: 'Use when a synthetic change needs a review against principles II and VIII.',
        tools: 'Read, Grep, Glob',
      });
      expect(copy).toContain('Review the synthetic change');
      expect(copy).toContain('II, VIII');
      expect(copy).toContain(rules);
    });

    it('writes the Codex copy with name, description and instructions only', () => {
      expect(sync().status).toBe(0);

      const copy = read('.codex/agents/sample-reviewer.toml');
      expect(copy).toMatch(/^name = "sample-reviewer"$/m);
      expect(copy).toMatch(/^description = "Use when a synthetic change needs a review.*"$/m);
      expect(copy).toMatch(/^developer_instructions = """$/m);
      expect(copy).toContain('Review the synthetic change');
      expect(copy).toContain(rules);
      expect(copy).not.toContain('sandbox_mode');
    });
  });

  describe('skills', () => {
    it('writes each skill for both tools with its frontmatter unchanged', () => {
      expect(sync().status).toBe(0);

      for (const skill of ['sample-review', 'sample-commit']) {
        const source = frontmatterOf(read(`.ia/skills/${skill}/SKILL.md`));
        expect(frontmatterOf(read(`.claude/skills/${skill}/SKILL.md`))).toEqual(source);
        expect(frontmatterOf(read(`.agents/skills/${skill}/SKILL.md`))).toEqual(source);
      }
      expect(frontmatterOf(read('.claude/skills/sample-commit/SKILL.md'))).toMatchObject({
        'disable-model-invocation': true,
      });
    });

    it("fills {{co-author}} with each tool's attribution line", () => {
      expect(sync().status).toBe(0);

      const claude = read('.claude/skills/sample-commit/SKILL.md');
      const codex = read('.agents/skills/sample-commit/SKILL.md');
      expect(claude).toContain(`\`${claudeCoAuthor}\``);
      expect(codex).toContain(`\`${codexCoAuthor}\``);
      expect(claude + codex).not.toContain('{{co-author}}');
    });

    it('stops Codex from invoking a skill on its own when the source disables model invocation', () => {
      expect(sync().status).toBe(0);

      expect(parse(read('.agents/skills/sample-commit/agents/openai.yaml'))).toEqual({
        policy: { allow_implicit_invocation: false },
      });
      expect(existsSync(join(project, '.agents/skills/sample-review/agents'))).toBe(false);
    });
  });

  it('starts every generated file with the notice', () => {
    expect(sync().status).toBe(0);

    for (const [path, source] of Object.entries(generated)) {
      const lines = read(path).split('\n');
      const notice = `# generated by \`pnpm ai:sync\` from ${source}; do not edit`;
      if (path.endsWith('.md')) expect(lines.slice(0, 2)).toEqual(['---', notice]);
      else if (path.endsWith('.json')) {
        // JSON has no comments: the notice is the first key, `description`, which Codex documents.
        const config = JSON.parse(read(path)) as HookConfig;
        expect(Object.keys(config)[0]).toBe('description');
        expect(config.description).toBe(notice.slice(2));
      } else expect(lines[0]).toBe(notice);
    }
  });

  describe('hooks (FR-036; plan D16)', () => {
    const settings = '.claude/settings.json';

    it('writes the hooks key of .claude/settings.json for Claude Code', () => {
      expect(sync().status).toBe(0);

      const { hooks } = JSON.parse(read(settings)) as HookConfig;
      expect(hooks).toEqual({
        PreToolUse: [
          {
            matcher: 'Write|Edit|MultiEdit',
            hooks: [
              {
                type: 'command',
                command: 'node "$CLAUDE_PROJECT_DIR/tooling/hooks/sample-pre.ts"',
              },
            ],
          },
        ],
        PostToolUse: [
          {
            matcher: 'Write|Edit|MultiEdit',
            hooks: [
              {
                type: 'command',
                command: 'node "$CLAUDE_PROJECT_DIR/tooling/hooks/sample-post.ts"',
              },
            ],
          },
        ],
      });
    });

    it('keeps the other keys of .claude/settings.json', () => {
      write(settings, '{ "permissions": { "allow": ["Bash(ls:*)"] } }\n');

      expect(sync().status).toBe(0);

      expect(JSON.parse(read(settings))).toMatchObject({
        permissions: { allow: ['Bash(ls:*)'] },
        hooks: { PreToolUse: [{ matcher: 'Write|Edit|MultiEdit' }] },
      });
    });

    it('writes .codex/hooks.json for Codex, resolving scripts from the repository root', () => {
      expect(sync().status).toBe(0);

      const { hooks } = JSON.parse(read('.codex/hooks.json')) as HookConfig;
      expect(hooks.PreToolUse).toEqual([
        {
          matcher: 'apply_patch|Edit|Write',
          hooks: [
            {
              type: 'command',
              command: 'node "$(git rev-parse --show-toplevel)/tooling/hooks/sample-pre.ts"',
            },
          ],
        },
      ]);
      expect(hooks.PostToolUse?.[0]?.matcher).toBe('apply_patch|Edit|Write');
    });

    it('--check fails when the hooks key is hand-edited, not when another key changes', () => {
      sync();
      const current = JSON.parse(read(settings)) as Record<string, unknown>;
      write(settings, JSON.stringify({ ...current, permissions: { allow: [] } }));

      expect(sync('--check').status).toBe(0);

      write(settings, JSON.stringify({ ...current, hooks: {} }));

      expect(sync('--check').stdout).toMatch(/^\.claude\/settings\.json ai-sync\/drift — /m);
    });
  });

  it('never changes a Spec Kit file', () => {
    const before = read('.claude/skills/speckit-plan/SKILL.md');

    expect(sync().status).toBe(0);

    expect(read('.claude/skills/speckit-plan/SKILL.md')).toBe(before);
  });

  it('stops with an error and writes nothing when a target is on the Spec Kit-owned list', () => {
    layTree(join(fixtures, 'owned-collision'), project);

    const result = sync();

    expect(result.status).toBe(1);
    expect(result.stdout).toMatch(
      /^\.agents\/skills\/sample-review\/SKILL\.md ai-sync\/spec-kit-owned — /m,
    );
    expect(existsSync(join(project, '.claude/agents'))).toBe(false);
  });

  describe('--check', () => {
    it('passes right after a sync, and writes nothing itself', () => {
      expect(sync('--check').status).toBe(1);
      expect(existsSync(join(project, '.claude/agents'))).toBe(false);

      expect(sync().status).toBe(0);
      expect(sync('--check').status).toBe(0);
    });

    it('fails on a hand-edited copy and says to edit .ia/ and run the sync', () => {
      sync();
      appendFileSync(join(project, '.codex/agents/sample-reviewer.toml'), '# hand edit\n');

      const result = sync('--check');

      expect(result.status).toBe(1);
      expect(result.stdout).toMatch(
        /^\.codex\/agents\/sample-reviewer\.toml ai-sync\/drift — .*edit \.ia\/.*pnpm ai:sync/m,
      );
    });

    it('fails on a missing copy', () => {
      sync();
      rmSync(join(project, '.claude/agents/sample-reviewer.md'));

      expect(sync('--check').stdout).toMatch(
        /^\.claude\/agents\/sample-reviewer\.md ai-sync\/drift/m,
      );
    });

    it('fails on a copy whose source is gone, which the sync then removes', () => {
      sync();
      rmSync(join(project, '.ia/skills/sample-review'), { recursive: true });

      expect(sync('--check').stdout).toMatch(
        /^\.claude\/skills\/sample-review\/SKILL\.md ai-sync\/drift/m,
      );
      expect(sync().status).toBe(0);
      expect(existsSync(join(project, '.claude/skills/sample-review'))).toBe(false);
      expect(existsSync(join(project, '.claude/skills/speckit-plan/SKILL.md'))).toBe(true);
    });

    it('fails on a manifest file that the Spec Kit-owned list does not cover', () => {
      sync();
      layTree(join(fixtures, 'uncovered-manifest'), project);

      const result = sync('--check');

      expect(result.status).toBe(1);
      expect(result.stdout).toMatch(
        /^\.codex\/prompts\/speckit\.plan\.md ai-sync\/uncovered-manifest-file — /m,
      );
    });
  });

  describe('source constraints (plan Model)', () => {
    const agent = '.ia/agents/sample-reviewer.md';
    const skill = '.ia/skills/sample-review/SKILL.md';

    it.each([
      ['an agent name that is not kebab-case', agent, agentSource({ name: 'Sample_Reviewer' })],
      ['an agent name that starts with speckit-', agent, agentSource({ name: 'speckit-reviewer' })],
      ['an empty agent description', agent, agentSource({ description: '' })],
      [
        'an agent description of two sentences',
        agent,
        agentSource({ description: 'Use when reviewing. Then report.' }),
      ],
      ['an agent without principles', agent, agentSource({ principles: [] })],
      ['a principle outside I to VIII', agent, agentSource({ principles: ['IX'] })],
      ['a skill name different from its folder', skill, skillSource({ name: 'other-review' })],
      ['an empty skill description', skill, skillSource({ description: '' })],
      [
        'a hook without its script and matchers',
        '.ia/hooks.json',
        JSON.stringify({ hooks: [{ event: 'PreToolUse' }] }),
      ],
      [
        'a hook on an event other than PreToolUse or PostToolUse',
        '.ia/hooks.json',
        JSON.stringify({
          hooks: [
            { event: 'Stop', script: 'tooling/hooks/x.ts', matcher: { claude: 'a', codex: 'b' } },
          ],
        }),
      ],
      [
        'a skill name that starts with speckit-',
        '.ia/skills/speckit-review/SKILL.md',
        skillSource({ name: 'speckit-review' }),
      ],
    ])('refuses %s and writes nothing', (_, path, content) => {
      write(path, content);

      const result = sync();

      expect(result.status).toBe(1);
      expect(result.stdout).toContain(`${path} ai-sync/invalid-source — `);
      expect(existsSync(join(project, '.claude/agents'))).toBe(false);
    });

    it('refuses a Spec Kit-owned list without .specify/**', () => {
      write('.ia/spec-kit-owned.txt', '.claude/skills/speckit-*/**\n.agents/skills/speckit-*/**\n');

      const result = sync();

      expect(result.status).toBe(1);
      expect(result.stdout).toContain('.ia/spec-kit-owned.txt ai-sync/invalid-source — ');
    });

    it('refuses agents without the shared rules file', () => {
      rmSync(join(project, '.ia/agents/_rules.md'));

      const result = sync();

      expect(result.status).toBe(1);
      expect(result.stdout).toContain('.ia/agents/_rules.md ai-sync/invalid-source — ');
    });

    it('refuses two agents with the same name', () => {
      write('.ia/agents/second-reviewer.md', agentSource({ name: 'sample-reviewer' }));

      const result = sync();

      expect(result.status).toBe(1);
      expect(result.stdout).toContain('.ia/agents/second-reviewer.md ai-sync/invalid-source — ');
    });
  });
});

describe('the .ia/ of this repository (FR-034, FR-035; plan Model)', () => {
  it('defines exactly the five agents of FR-034, each with its principles', () => {
    const agents = readdirSync(join(root, '.ia/agents'))
      .filter((file) => !file.startsWith('_'))
      .map((file) => frontmatterOf(readFileSync(join(root, '.ia/agents', file), 'utf8')));

    expect(
      Object.fromEntries(
        agents.map((agent) => {
          const { name, principles } = agent as { name: string; principles: string[] };
          return [name, principles];
        }),
      ),
    ).toEqual({
      'tech-lead': ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'],
      'mobile-architect': ['V', 'VII'],
      'privacy-guardian': ['II'],
      'test-writer': ['VI'],
      'docs-consistency-auditor': ['VIII'],
    });
  });

  it('defines exactly the six skills of FR-035', () => {
    expect(readdirSync(join(root, '.ia/skills')).sort()).toEqual(
      [
        'check-gates',
        'commit',
        'record-decision',
        'review',
        'review-privacy',
        'review-spec',
      ].sort(),
    );
  });

  it('is in sync with the copies of both tools', () => {
    const result = runScript(script, ['--check'], { cwd: root });

    expect(result.stdout).toBe('');
    expect(result.status).toBe(0);
  });
});
