import { rmSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { checkConstitution } from '../checks/constitution.ts';
import { formatFinding } from '../lib/findings.ts';
import { root } from './support/eslint.ts';
import { layTree as layFixture } from './support/fixtures.ts';
import { createRepository, removeRepository, runScript } from './support/repository.ts';

const fixtures = join(root, 'tooling/fixtures/constitution');
const script = join(root, 'tooling/checks/constitution.ts');

function layTree(tree: string, project: string): void {
  layFixture(join(fixtures, tree), project);
}

describe('constitution:check (FR-013; plan Contract)', () => {
  let project: string;

  beforeEach(() => {
    project = createRepository();
    layTree('clean', project);
  });

  afterEach(() => {
    removeRepository(project);
  });

  function findingsWith(tree: string): string[] {
    layTree(tree, project);
    return checkConstitution(project).map(formatFinding);
  }

  it('passes a clean tree', () => {
    expect(checkConstitution(project)).toEqual([]);
  });

  it('(a) fails a resolved template without "## Decided without asking"', () => {
    expect(findingsWith('template-without-decided')).toEqual([
      expect.stringMatching(/^tasks-template constitution\/decided-without-asking — /),
    ]);
  });

  it('(a) fails a resolved template whose last section is not "## Decided without asking"', () => {
    expect(findingsWith('template-decided-not-last')).toEqual([
      expect.stringMatching(/^spec-template constitution\/decided-without-asking — .*## Notes/),
    ]);
  });

  it('(b) fails a command that mentions research.md without "## Emovere Overrides"', () => {
    expect(findingsWith('command-without-override')).toEqual([
      expect.stringMatching(
        /^\.claude\/skills\/speckit-plan\/SKILL\.md:7 constitution\/command-override — .*research\.md/,
      ),
    ]);
  });

  it('(b) fails a speckit-checklist that is not the disabled stub', () => {
    expect(findingsWith('checklist-enabled')).toEqual([
      expect.stringMatching(
        /^\.agents\/skills\/speckit-checklist\/SKILL\.md constitution\/checklist-stub — /,
      ),
    ]);
  });

  it('(c) fails a plan template whose Constitution Check lacks principle VI', () => {
    expect(findingsWith('plan-without-principle-vi')).toEqual([
      expect.stringMatching(/^plan-template constitution\/principle-items — .*\bVI\b/),
    ]);
  });

  it('(d) fails a feature folder that holds quickstart.md', () => {
    expect(findingsWith('removed-artifact')).toEqual([
      expect.stringMatching(/^specs\/001-sample\/quickstart\.md constitution\/removed-artifact — /),
    ]);
  });

  it('reports a template that Spec Kit cannot resolve', () => {
    rmSync(join(project, '.specify/templates/overrides/plan-template.md'));

    expect(checkConstitution(project).map(formatFinding)).toEqual([
      expect.stringMatching(/^plan-template constitution\/template-resolution — /),
    ]);
  });

  it('runs from the command line: exit 1 and one line per finding', () => {
    layTree('removed-artifact', project);

    const result = runScript(script, [], { cwd: project });

    expect(result.status).toBe(1);
    expect(result.stdout).toMatch(
      /^specs\/001-sample\/quickstart\.md constitution\/removed-artifact/m,
    );
  });

  it('runs from the command line: exit 0 on a clean tree', () => {
    expect(runScript(script, [], { cwd: project }).status).toBe(0);
  });
});
