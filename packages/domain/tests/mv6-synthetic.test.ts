import { describe, expect, it } from 'vitest';

// MV6 (bootstrap): a synthetic failing test for the tests job. Never merge.
describe('MV6 synthetic violation', () => {
  it('fails on purpose', () => {
    expect(1 + 1).toBe(3);
  });
});
