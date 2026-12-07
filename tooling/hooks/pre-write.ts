// PreToolUse hook for file-writing tools (FR-036; plan D16). Calls the data-file check on the
// paths the tool is about to write; on a block, exits 2 with the check's own message on stderr,
// which stops the write and tells the agent why.
import { findBlockedPath, loadRules } from '../checks/data-files.ts';
import { formatFindings } from '../lib/findings.ts';
import { changedPaths, readEvent } from './event.ts';

const { paths } = changedPaths(readEvent());
const rules = loadRules();
const findings = paths.flatMap((path) => findBlockedPath(path, rules) ?? []);

if (findings.length > 0) {
  process.stderr.write(`${formatFindings(findings)}\n`);
  process.exitCode = 2;
}
