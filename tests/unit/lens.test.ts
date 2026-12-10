import { describe, expect, it } from 'vitest';
import { MY_LENSES, CUSTOM_LENS, lensById } from '../../src/content/lenses';
import { aperturesFor, clampAperture, maxApertureAt, minFocusAt, snapFocal } from '../../src/lib/lens';
import { THIRD_STOP_APERTURES, formatAperture } from '../../src/lib/apertures';

const xf = lensById('xf18-55');
const xc = lensById('xc50-230');
const sa = lensById('7artisans-35');

describe('lens presets', () => {
  it('has the three owned lenses plus Custom', () => {
    expect(MY_LENSES.map((l) => l.id)).toEqual(['xf18-55', '7artisans-35', 'xc50-230']);
    expect(lensById('custom')).toBe(CUSTOM_LENS);
  });

  it('XF18-55 max aperture slides from f/2.8 at 18 mm to f/4 at 55 mm', () => {
    expect(maxApertureAt(xf, 18)).toBe(2.8);
    expect(maxApertureAt(xf, 55)).toBe(4);
    const mid = maxApertureAt(xf, 35);
    expect(mid).toBeGreaterThan(2.8);
    expect(mid).toBeLessThan(4);
    // monotonic
    let prev = 0;
    for (let f = 18; f <= 55; f++) {
      const a = maxApertureAt(xf, f);
      expect(a).toBeGreaterThanOrEqual(prev);
      prev = a;
    }
  });

  it('XC50-230 max aperture slides from f/4.5 to f/6.7', () => {
    expect(maxApertureAt(xc, 50)).toBe(4.5);
    expect(maxApertureAt(xc, 230)).toBe(6.7);
  });

  it('limits apertures to the lens', () => {
    expect(aperturesFor(sa, 35)[0]).toBe(1.2);
    expect(aperturesFor(sa, 35).at(-1)).toBe(22);
    expect(aperturesFor(xf, 18)[0]).toBe(2.8);
    expect(aperturesFor(xf, 55)[0]).toBe(4);
    expect(aperturesFor(xc, 230)).toEqual([6.7, 7.1, 8, 9, 10, 11, 13, 14, 16, 18, 20, 22]);
  });

  it('clamps an aperture that is too wide for the focal length', () => {
    expect(clampAperture(xf, 55, 2.8)).toBe(4);
    expect(clampAperture(xc, 230, 1.2)).toBe(6.7);
    expect(clampAperture(sa, 35, 1.2)).toBe(1.2);
    expect(clampAperture(sa, 35, 32)).toBe(22);
  });

  it('clamps and snaps focal length on zooms', () => {
    expect(snapFocal(xf, 10)).toBe(18);
    expect(snapFocal(xf, 70)).toBe(55);
    expect(snapFocal(xf, 24)).toBe(23);
    expect(snapFocal(xf, 30)).toBe(30);
    expect(snapFocal(xc, 134)).toBe(135);
  });

  it('interpolates closest focus distance', () => {
    expect(minFocusAt(xf, 18)).toBeCloseTo(0.3, 9);
    expect(minFocusAt(xf, 55)).toBeCloseTo(0.4, 9);
    expect(minFocusAt(sa, 35)).toBe(0.28);
  });
});

describe('aperture list', () => {
  it('is the third-stop list from the plan', () => {
    expect([...THIRD_STOP_APERTURES]).toEqual([
      1.2, 1.4, 1.6, 1.8, 2, 2.2, 2.5, 2.8, 3.2, 3.5, 4, 4.5, 5, 5.6, 6.4, 7.1, 8, 9, 10, 11, 13, 14, 16, 18, 20, 22,
    ]);
  });
  it('formats like the camera', () => {
    expect(formatAperture(8)).toBe('f/8');
    expect(formatAperture(2.8)).toBe('f/2.8');
  });
});
