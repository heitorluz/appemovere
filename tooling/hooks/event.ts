// Reads the tool event an agent hook receives on stdin (plan Contract, Agent hooks). Claude Code
// names the file in `tool_input.file_path`; a Codex `apply_patch` names it in the patch headers
// of `tool_input.command`. The rules stay in the check modules; hooks only find the paths.
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path';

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

// git reports the physical root, so a path named through a symlink (macOS `/tmp` is one to
// `/private/tmp`) is compared by the real path of its nearest existing folder. The file itself
// is not followed: a symlink inside the repository is checked by its own name.
function physicalPath(path: string): string {
  const folder = dirname(path);
  if (folder === path) return path;
  return join(existsSync(folder) ? realpathSync(folder) : physicalPath(folder), basename(path));
}

// Repository-relative paths of the files the tool writes; paths outside the repository are left
// out, since the data-file and term rules apply to the repository only.
export function changedPaths(event: ToolEvent): { root: string; paths: string[] } {
  const cwd = event.cwd ?? process.cwd();
  const root = repositoryRoot(cwd);
  const paths = namedPaths(event)
    .map((path) => relative(root, physicalPath(resolve(cwd, path))))
    .filter((path) => path !== '' && !path.startsWith('..') && !isAbsolute(path));
  return { root, paths };
}
