import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

// Imports the built package through its own name, so the `exports` map is exercised.
// Run `npm run build` first (`npm test` does this).
const require = createRequire(import.meta.url);
const pkg: string = '@adlega/saas-metrics';
const names = [
  'burnMultiple',
  'burnRate',
  'cac',
  'cacPayback',
  'churnRate',
  'ltv',
  'magicNumber',
  'mrrToArr',
  'quickRatio',
  'revenueRetention',
  'ruleOf40',
  'runway',
];

describe('built package', () => {
  it('works with import (ESM)', async () => {
    const m = await import(pkg);
    expect(Object.keys(m).sort()).toEqual(names);
    expect(m.mrrToArr(50000)).toBe(600000);
    expect(m.runway(400000, 50000)).toBe(8);
  });
  it('works with require (CJS)', () => {
    const m = require(pkg);
    expect(Object.keys(m).sort()).toEqual(names);
    expect(m.mrrToArr(50000)).toBe(600000);
    expect(m.runway(400000, 50000)).toBe(8);
  });
});
