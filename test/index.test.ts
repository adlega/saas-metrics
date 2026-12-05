import { describe, expect, it } from 'vitest';
import {
  burnMultiple,
  burnRate,
  cac,
  cacPayback,
  churnRate,
  ltv,
  magicNumber,
  mrrToArr,
  quickRatio,
  revenueRetention,
  ruleOf40,
  runway,
} from '../src/index.js';

const bad = [NaN, Infinity, -Infinity, '5' as unknown as number];

describe('mrrToArr', () => {
  it('multiplies by 12', () => {
    // 50,000 * 12 = 600,000
    expect(mrrToArr(50000)).toBe(600000);
    expect(mrrToArr(0)).toBe(0);
  });
  it('rejects negative and non-finite input', () => {
    expect(() => mrrToArr(-1)).toThrow(RangeError);
    for (const v of bad) expect(() => mrrToArr(v)).toThrow(TypeError);
  });
});

describe('churnRate', () => {
  it('computes logo churn', () => {
    // 15 lost of 500 = 0.03
    expect(churnRate(15, 500)).toBeCloseTo(0.03, 12);
  });
  it('computes revenue churn', () => {
    // 2,000 lost of 50,000 MRR = 0.04
    expect(churnRate(2000, 50000)).toBeCloseTo(0.04, 12);
  });
  it('handles zero lost, zero base and total loss', () => {
    expect(churnRate(0, 100)).toBe(0);
    expect(churnRate(0, 0)).toBeNull();
    expect(churnRate(100, 100)).toBe(1);
  });
  it('rejects bad input', () => {
    expect(() => churnRate(101, 100)).toThrow(RangeError);
    expect(() => churnRate(-1, 100)).toThrow(RangeError);
    expect(() => churnRate(1, -100)).toThrow(RangeError);
    for (const v of bad) {
      expect(() => churnRate(v, 100)).toThrow(TypeError);
      expect(() => churnRate(1, v)).toThrow(TypeError);
    }
  });
});

describe('revenueRetention', () => {
  it('computes NRR and GRR', () => {
    // start 100,000 + 10,000 - 3,000 - 2,000 = 105,000; NRR 1.05; GRR 95,000 / 100,000 = 0.95
    const r = revenueRetention(100000, 10000, 3000, 2000);
    expect(r.ending).toBe(105000);
    expect(r.nrr).toBeCloseTo(1.05, 12);
    expect(r.grr).toBeCloseTo(0.95, 12);
  });
  it('returns nulls when start is 0', () => {
    expect(revenueRetention(0, 500, 0, 0)).toEqual({ nrr: null, grr: null, ending: 500 });
  });
  it('floors GRR at 0 when losses exceed start but are covered by expansion', () => {
    // ending 100 + 50 - 120 = 30; NRR 0.3; GRR (100 - 120) / 100 floored to 0
    const r = revenueRetention(100, 50, 120, 0);
    expect(r.nrr).toBeCloseTo(0.3, 12);
    expect(r.grr).toBe(0);
  });
  it('rejects losses larger than start + expansion and bad input', () => {
    expect(() => revenueRetention(100, 10, 100, 11)).toThrow(RangeError);
    expect(() => revenueRetention(-1, 0, 0, 0)).toThrow(RangeError);
    expect(() => revenueRetention(1, -1, 0, 0)).toThrow(RangeError);
    expect(() => revenueRetention(1, 0, -1, 0)).toThrow(RangeError);
    expect(() => revenueRetention(1, 0, 0, -1)).toThrow(RangeError);
    for (const v of bad) expect(() => revenueRetention(100, v, 0, 0)).toThrow(TypeError);
  });
});

describe('ltv', () => {
  it('computes gross-margin LTV', () => {
    // 120 * 0.8 / 0.02 = 96 / 0.02 = 4,800
    expect(ltv(120, 0.8, 0.02)).toBeCloseTo(4800, 9);
  });
  it('is Infinity with zero churn', () => {
    expect(ltv(120, 0.8, 0)).toBe(Infinity);
  });
  it('rejects bad input', () => {
    expect(() => ltv(-1, 0.8, 0.02)).toThrow(RangeError);
    expect(() => ltv(120, 1.1, 0.02)).toThrow(RangeError);
    expect(() => ltv(120, 0.8, -0.1)).toThrow(RangeError);
    expect(() => ltv(120, 0.8, 1.5)).toThrow(RangeError);
    for (const v of bad) expect(() => ltv(120, 0.8, v)).toThrow(TypeError);
  });
});

describe('cac', () => {
  it('divides spend by new customers', () => {
    // 60,000 / 50 = 1,200
    expect(cac(60000, 50)).toBe(1200);
  });
  it('returns null with no new customers', () => {
    expect(cac(60000, 0)).toBeNull();
  });
  it('rejects bad input', () => {
    expect(() => cac(-1, 5)).toThrow(RangeError);
    expect(() => cac(1, -5)).toThrow(RangeError);
    for (const v of bad) expect(() => cac(v, 5)).toThrow(TypeError);
  });
});

describe('cacPayback', () => {
  it('computes months of gross profit', () => {
    // gross profit 120 * 0.8 = 96 per month; 1,200 / 96 = 12.5
    expect(cacPayback(1200, 120, 0.8)).toBeCloseTo(12.5, 12);
  });
  it('is Infinity with no gross profit', () => {
    expect(cacPayback(1200, 0, 0.8)).toBe(Infinity);
    expect(cacPayback(1200, 120, 0)).toBe(Infinity);
  });
  it('rejects bad input', () => {
    expect(() => cacPayback(-1, 120, 0.8)).toThrow(RangeError);
    expect(() => cacPayback(1, -120, 0.8)).toThrow(RangeError);
    expect(() => cacPayback(1, 120, 2)).toThrow(RangeError);
    for (const v of bad) expect(() => cacPayback(1, 120, v)).toThrow(TypeError);
  });
});

describe('burnRate', () => {
  it('computes gross and net burn', () => {
    // gross 80,000; net 80,000 - 30,000 = 50,000
    expect(burnRate(80000, 30000)).toEqual({ gross: 80000, net: 50000 });
  });
  it('gives negative net burn when profitable', () => {
    expect(burnRate(20000, 30000).net).toBe(-10000);
  });
  it('rejects bad input', () => {
    expect(() => burnRate(-1, 0)).toThrow(RangeError);
    expect(() => burnRate(0, -1)).toThrow(RangeError);
    for (const v of bad) expect(() => burnRate(1, v)).toThrow(TypeError);
  });
});

describe('runway', () => {
  it('divides cash by net burn', () => {
    // 400,000 / 50,000 = 8 months
    expect(runway(400000, 50000)).toBe(8);
  });
  it('is Infinity when not burning', () => {
    expect(runway(400000, 0)).toBe(Infinity);
    expect(runway(400000, -5000)).toBe(Infinity);
  });
  it('is 0 with no cash', () => {
    expect(runway(0, 5000)).toBe(0);
  });
  it('rejects bad input', () => {
    expect(() => runway(-1, 1)).toThrow(RangeError);
    for (const v of bad) expect(() => runway(100, v)).toThrow(TypeError);
  });
});

describe('burnMultiple', () => {
  it('divides net burn by net new ARR', () => {
    // net burn 90,000 in a month; net new MRR 5,000 -> net new ARR 60,000; 90,000 / 60,000 = 1.5
    expect(burnMultiple(90000, mrrToArr(5000))).toBe(1.5);
  });
  it('returns null when not burning or not growing', () => {
    expect(burnMultiple(0, 60000)).toBeNull();
    expect(burnMultiple(-5, 60000)).toBeNull();
    expect(burnMultiple(90000, 0)).toBeNull();
    expect(burnMultiple(90000, -1)).toBeNull();
  });
  it('rejects non-finite input', () => {
    for (const v of bad) {
      expect(() => burnMultiple(v, 1)).toThrow(TypeError);
      expect(() => burnMultiple(1, v)).toThrow(TypeError);
    }
  });
});

describe('magicNumber', () => {
  it('computes the magic number', () => {
    // (1,200,000 - 1,000,000) * 4 = 800,000; / 800,000 = 1
    expect(magicNumber(1200000, 1000000, 800000)).toBe(1);
  });
  it('applies the gross margin variant', () => {
    // 800,000 * 0.8 / 800,000 = 0.8
    expect(magicNumber(1200000, 1000000, 800000, 0.8)).toBeCloseTo(0.8, 12);
  });
  it('is negative when revenue shrank and null with zero spend', () => {
    // (900,000 - 1,000,000) * 4 = -400,000; / 800,000 = -0.5
    expect(magicNumber(900000, 1000000, 800000)).toBeCloseTo(-0.5, 12);
    expect(magicNumber(1200000, 1000000, 0)).toBeNull();
  });
  it('rejects bad input', () => {
    expect(() => magicNumber(-1, 1, 1)).toThrow(RangeError);
    expect(() => magicNumber(1, -1, 1)).toThrow(RangeError);
    expect(() => magicNumber(1, 1, -1)).toThrow(RangeError);
    expect(() => magicNumber(1, 1, 1, 1.5)).toThrow(RangeError);
    for (const v of bad) expect(() => magicNumber(1, 1, v)).toThrow(TypeError);
  });
});

describe('quickRatio', () => {
  it('computes gains over losses', () => {
    // (100 + 50) / (20 + 30) = 3
    expect(quickRatio(100, 50, 20, 30)).toBe(3);
  });
  it('returns null with no losses', () => {
    expect(quickRatio(100, 50, 0, 0)).toBeNull();
  });
  it('rejects bad input', () => {
    expect(() => quickRatio(-1, 0, 1, 1)).toThrow(RangeError);
    expect(() => quickRatio(0, -1, 1, 1)).toThrow(RangeError);
    expect(() => quickRatio(0, 0, -1, 1)).toThrow(RangeError);
    expect(() => quickRatio(0, 0, 1, -1)).toThrow(RangeError);
    for (const v of bad) expect(() => quickRatio(1, 1, 1, v)).toThrow(TypeError);
  });
});

describe('ruleOf40', () => {
  it('adds growth and margin', () => {
    // 30 + 15 = 45
    expect(ruleOf40(30, 15)).toBe(45);
    expect(ruleOf40(-10, 20)).toBe(10);
  });
  it('rejects non-finite input', () => {
    for (const v of bad) {
      expect(() => ruleOf40(v, 1)).toThrow(TypeError);
      expect(() => ruleOf40(1, v)).toThrow(TypeError);
    }
  });
});
