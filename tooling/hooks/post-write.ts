// PostToolUse hook for file-writing tools (FR-036; plan D16). Calls the term linter on the
// changed content and translation files; on a finding, exits 2 with the findings on stderr so
// the agent sees them and can fix the text.
import { existsSync, readFileSync } from 'node:fs';
import { join, matchesGlob } from 'node:path';

import { findTerms, loadTermList } from '../checks/terms.ts';
import { formatFindings } from '../lib/findings.ts';
import { changedPaths, readEvent } from './event.ts';

const { root, paths } = changedPaths(readEvent());
const list = loadTermList();
const contentFiles = paths.filter(
  (path) =>
    list.contentGlobs.some((glob) => matchesGlob(path, glob)) && existsSync(join(root, path)),
);
const findings = contentFiles.flatMap((path) =>
  findTerms(path, readFileSync(join(root, path), 'utf8'), list),
);

if (findings.length > 0) {
  process.stderr.write(`${formatFindings(findings)}\n`);
  process.exitCode = 2;
}
