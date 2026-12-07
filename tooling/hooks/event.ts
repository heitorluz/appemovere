// Reads the tool event an agent hook receives on stdin (plan Contract, Agent hooks). Claude Code
// names the file in `tool_input.file_path`; a Codex `apply_patch` names it in the patch headers
// of `tool_input.command`. The rules stay in the check modules; hooks only find the paths.
import { readFileSync } from 'node:fs';
import { isAbsolute, relative, resolve } from 'node:path';

import { repositoryRoot } from '../lib/git.ts';

interface ToolEvent {
  readonly cwd?: string;
  readonly tool_input?: { readonly file_path?: string; readonly command?: string };
}

const patchHeader = /^\*\*\* (?:Add File|Update File|Move to): (.+)$/gm;

export function readEvent(): ToolEvent {
  return JSON.parse(readFileSync(0, 'utf8')) as ToolEvent;
}

function namedPaths(event: ToolEvent): string[] {
  const { file_path: filePath, command = '' } = event.tool_input ?? {};
  const fromPatch = [...command.matchAll(patchHeader)].map((match) => (match[1] ?? '').trim());
  return filePath === undefined ? fromPatch : [filePath, ...fromPatch];
}

// Repository-relative paths of the files the tool writes; paths outside the repository are left
// out, since the data-file and term rules apply to the repository only.
export function changedPaths(event: ToolEvent): { root: string; paths: string[] } {
  const cwd = event.cwd ?? process.cwd();
  const root = repositoryRoot(cwd);
  const paths = namedPaths(event)
    .map((path) => relative(root, resolve(cwd, path)))
    .filter((path) => path !== '' && !path.startsWith('..') && !isAbsolute(path));
  return { root, paths };
}
