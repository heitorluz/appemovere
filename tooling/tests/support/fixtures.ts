import { cpSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// Copies a fixture tree into a project, turning each `dot-<name>` folder into `.<name>`, so that
// Claude Code, Codex and Spec Kit never read the fixtures as the repository's own files.
export function layTree(source: string, project: string): void {
  for (const entry of readdirSync(source)) {
    const target = join(project, entry.replace(/^dot-/, '.'));
    cpSync(join(source, entry), target, { recursive: true });
  }
}
