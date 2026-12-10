import { describe, expect, it } from 'vitest';
import {
  blurDiscMm,
  depthOfField,
  farLimit,
  fullFrameEquivalent,
  horizontalAngleOfView,
  hyperfocal,
  nearLimit,
  zoneFocus,
} from '../../src/lib/dof';

describe('hyperfocal', () => {
  it('matches the plan check value: 35 mm at f/8, c = 0.020 mm gives H ≈ 7.69 m', () => {
    const H = hyperfocal(35, 8, 0.02);
    expect(H).toBeCloseTo(7691.25, 6);
    expect(H / 1000).toBeCloseTo(7.69, 2);
  });

  it('follows H = f²/(Nc) + f exactly', () => {
    expect(hyperfocal(18, 2.8, 0.02)).toBeCloseTo((18 * 18) / (2.8 * 0.02) + 18, 9);
    expect(hyperfocal(230, 6.7, 0.015)).toBeCloseTo((230 * 230) / (6.7 * 0.015) + 230, 9);
  });

  it('rejects non-positive inputs', () => {
    expect(() => hyperfocal(0, 8, 0.02)).toThrow(RangeError);
    expect(() => hyperfocal(35, -1, 0.02)).toThrow(RangeError);
    expect(() => hyperfocal(35, 8, 0)).toThrow(RangeError);
  });
});

describe('near and far limits', () => {
  const f = 35;
  const N = 8;
  const c = 0.02;
  const H = hyperfocal(f, N, c);

  it('uses the plan formulas', () => {
    const s = 3000;
    expect(nearLimit(s, f, N, c)).toBeCloseTo((s * (H - f)) / (H + s - 2 * f), 9);
    expect(farLimit(s, f, N, c)).toBeCloseTo((s * (H - f)) / (H - s), 9);
  });

  it('far limit is infinite at and beyond the hyperfocal distance', () => {
    expect(farLimit(H, f, N, c)).toBe(Infinity);
    expect(farLimit(H + 1, f, N, c)).toBe(Infinity);
    expect(Number.isFinite(farLimit(H - 1, f, N, c))).toBe(true);
  });

  it('focused at H, the near limit is exactly H/2', () => {
    expect(nearLimit(H, f, N, c)).toBeCloseTo(H / 2, 9);
  });

  it('near ≤ subject ≤ far', () => {
    for (const s of [300, 1000, 2500, 5000]) {
      expect(nearLimit(s, f, N, c)).toBeLessThanOrEqual(s);
      expect(farLimit(s, f, N, c)).toBeGreaterThanOrEqual(s);
    }
  });

  it('stopping down increases depth of field', () => {
    const a = depthOfField(35, 2, 0.02, 3);
    const b = depthOfField(35, 8, 0.02, 3);
    expect(b.totalM).toBeGreaterThan(a.totalM);
  });

  it('stricter CoC gives less depth of field', () => {
    expect(depthOfField(35, 8, 0.015, 3).totalM).toBeLessThan(depthOfField(35, 8, 0.02, 3).totalM);
  });
});

describe('depthOfField (metres)', () => {
  it('returns metres and a consistent total', () => {
    const r = depthOfField(35, 8, 0.02, 3);
    expect(r.hyperfocalM).toBeCloseTo(7.69125, 5);
    expect(r.totalM).toBeCloseTo(r.farM - r.nearM, 9);
    expect(r.frontM + r.backM).toBeCloseTo(r.totalM, 9);
    // Hand-computed: near = 3000·7656.25/(7691.25+3000−70) = 2162.5 mm, far = 3000·7656.25/4691.25 = 4896.1 mm
    expect(r.nearM).toBeCloseTo(2.1625, 3);
    expect(r.farM).toBeCloseTo(4.8961, 3);
  });

  it('handles a subject at infinity', () => {
    const r = depthOfField(35, 8, 0.02, Infinity);
    expect(r.farM).toBe(Infinity);
    expect(r.totalM).toBe(Infinity);
    expect(r.nearM).toBeCloseTo((hyperfocal(35, 8, 0.02) - 35) / 1000, 9);
  });

  it('is wafer thin at f/1.2 and 1 m', () => {
    const r = depthOfField(35, 1.2, 0.02, 1);
    expect(r.totalM).toBeLessThan(0.06);
    expect(r.totalM).toBeGreaterThan(0.03);
  });
});

describe('zone focus', () => {
  it('gives H and about H/2 for the 7Artisans at f/8', () => {
    const z = zoneFocus(35, 8, 0.02);
    expect(z.focusM).toBeCloseTo(7.69, 2);
    expect(z.nearM).toBeCloseTo(7.69125 / 2, 9);
  });
});

describe('equivalents and helpers', () => {
  it('full-frame equivalent multiplies by 1.5', () => {
    expect(fullFrameEquivalent(35, 1.2)).toEqual({ f: 52.5, N: expect.closeTo(1.8, 9) });
    expect(fullFrameEquivalent(18, 2.8).f).toBe(27);
  });

  it('angle of view matches Fujifilm’s published figures (±1°)', () => {
    // XF18-55 is quoted as 76.5°–29° (diagonal); horizontal is narrower. Check the 35 mm diagonal value of 43.9°.
    const diag = (f: number) => (2 * Math.atan(Math.hypot(23.5, 15.6) / (2 * f)) * 180) / Math.PI;
    expect(diag(35)).toBeCloseTo(43.9, 0);
    expect(diag(18)).toBeCloseTo(76.5, 0);
    expect(horizontalAngleOfView(35)).toBeLessThan(diag(35));
  });

  it('blur disc grows with aperture and vanishes at the focus distance', () => {
    expect(blurDiscMm(35, 8, 3, 3)).toBe(0);
    expect(blurDiscMm(35, 1.2, 2, Infinity)).toBeGreaterThan(blurDiscMm(35, 8, 2, Infinity));
    // f²/(N(s−f)) = 1225 / (1.2 · 1965) ≈ 0.5195 mm
    expect(blurDiscMm(35, 1.2, 2, Infinity)).toBeCloseTo(0.5195, 3);
  });
});
