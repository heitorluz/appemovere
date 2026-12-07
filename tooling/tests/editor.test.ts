import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { root } from './support/eslint.ts';

// FR-040: exactly these, and no SQLite viewer or other AI assistant (principle II).
const recommended = [
  'anthropic.claude-code',
  'openai.chatgpt',
  'editorconfig.editorconfig',
  'github.vscode-pull-request-github',
  'github.vscode-github-actions',
  'redhat.vscode-yaml',
  'davidanson.vscode-markdownlint',
  'bierner.markdown-mermaid',
  'streetsidesoftware.code-spell-checker',
  'streetsidesoftware.code-spell-checker-portuguese-brazilian',
  'pomdtr.excalidraw-editor',
  'dbaeumer.vscode-eslint',
  'esbenp.prettier-vscode',
  'expo.vscode-expo-tools',
  'bradlc.vscode-tailwindcss',
  'vitest.explorer',
  'yoavbls.pretty-ts-errors',
];

interface Recommendations {
  readonly recommendations: readonly string[];
  readonly unwantedRecommendations: readonly string[];
}

function readRecommendations(): Recommendations {
  return JSON.parse(readFileSync(join(root, '.vscode/extensions.json'), 'utf8')) as Recommendations;
}

// Exit status 0 means ignored; --no-index tests the patterns even for tracked files.
function isIgnored(path: string): boolean {
  return (
    spawnSync('git', ['check-ignore', '--no-index', '--quiet', path], { cwd: root }).status === 0
  );
}

describe('editor recommendations (FR-040, FR-022)', () => {
  it('recommends exactly the FR-040 extensions', () => {
    const { recommendations } = readRecommendations();
    expect(recommendations).toHaveLength(recommended.length);
    expect([...recommendations].sort()).toEqual([...recommended].sort());
  });

  it('lists msjsdiag.vscode-react-native as unwanted', () => {
    expect(readRecommendations().unwantedRecommendations).toEqual(['msjsdiag.vscode-react-native']);
  });

  it('versions only the recommendations file from .vscode/', () => {
    expect(isIgnored('.vscode/extensions.json')).toBe(false);
    for (const path of ['.vscode/settings.json', '.vscode/launch.json', '.vscode/tasks.json']) {
      expect(isIgnored(path)).toBe(true);
    }
  });
});
