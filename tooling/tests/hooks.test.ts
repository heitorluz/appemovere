import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { root } from './support/eslint.ts';
import { createRepository, removeRepository, runScript } from './support/repository.ts';

const preWrite = join(root, 'tooling/hooks/pre-write.ts');
const postWrite = join(root, 'tooling/hooks/post-write.ts');
const locale = 'apps/mobile/src/locales/pt-BR.json';

function claudeEvent(cwd: string, tool: string, path: string): string {
  return JSON.stringify({ cwd, tool_name: tool, tool_input: { file_path: join(cwd, path) } });
}

function codexEvent(cwd: string, patch: string[]): string {
  const command = ['*** Begin Patch', ...patch, '*** End Patch', ''].join('\n');
  return JSON.stringify({ cwd, tool_name: 'apply_patch', tool_input: { command } });
}

describe('agent hooks (FR-036; plan D16, Contract)', () => {
  let repository: string;

  beforeEach(() => {
    repository = createRepository();
  });

  afterEach(() => {
    removeRepository(repository);
  });

  const run = (script: string, input: string) => runScript(script, [], { cwd: repository, input });
  const write = (path: string, content: string) => {
    mkdirSync(dirname(join(repository, path)), { recursive: true });
    writeFileSync(join(repository, path), content);
  };

  describe('pre-write.ts', () => {
    it('blocks a Claude Code write of synthetic.sqlite with the data-file message', () => {
      const result = run(preWrite, claudeEvent(repository, 'Write', 'synthetic.sqlite'));

      expect(result.status).toBe(2);
      expect(result.stderr).toMatch(/^synthetic\.sqlite leaks\/blocked-extension — /m);
    });

    it('blocks a Codex apply_patch that adds exports/x.json', () => {
      const event = codexEvent(repository, ['*** Add File: exports/x.json', '+{}']);

      const result = run(preWrite, event);

      expect(result.status).toBe(2);
      expect(result.stderr).toMatch(/^exports\/x\.json leaks\/blocked-folder — /m);
    });

    it('blocks a Codex apply_patch that moves a file to a database name', () => {
      const event = codexEvent(repository, [
        '*** Update File: notes.ts',
        '*** Move to: notes.db',
        '@@',
        '-a',
        '+b',
      ]);

      expect(run(preWrite, event).stderr).toMatch(/^notes\.db leaks\/blocked-extension/m);
    });

    it('lets an allowed path through', () => {
      const result = run(preWrite, claudeEvent(repository, 'Edit', 'apps/mobile/src/index.ts'));

      expect(result.status).toBe(0);
      expect(result.stderr).toBe('');
    });
  });

  describe('post-write.ts', () => {
    it('reports a forbidden term in a content file changed by Claude Code', () => {
      write(locale, '{\n  "home": "Você deve descansar"\n}\n');

      const result = run(postWrite, claudeEvent(repository, 'Edit', locale));

      expect(result.status).toBe(2);
      expect(result.stderr).toMatch(/^apps\/mobile\/src\/locales\/pt-BR\.json:2 terms\/sp-04 — /m);
    });

    it('reports a forbidden term in a content file changed by a Codex apply_patch', () => {
      write(locale, '{\n  "home": "você deve descansar"\n}\n');
      const event = codexEvent(repository, [`*** Update File: ${locale}`, '@@', '-a', '+b']);

      expect(run(postWrite, event).status).toBe(2);
    });

    it('ignores files outside the content globs', () => {
      write('docs/example.md', 'você deve\n');

      const result = run(postWrite, claudeEvent(repository, 'Write', 'docs/example.md'));

      expect(result.status).toBe(0);
      expect(result.stderr).toBe('');
    });

    it('passes a clean content file', () => {
      write(locale, '{\n  "home": "Se fizer sentido, descanse"\n}\n');

      expect(run(postWrite, claudeEvent(repository, 'Write', locale)).status).toBe(0);
    });
  });
});
