import { describe, expect, it } from 'vitest';
import { createSearcher, buildIndex } from '../../src/lib/search';
import { SETTINGS, CHECKLIST, REFERENCE_GROUPS } from '../../src/content/settings';
import { decodeLensName } from '../../src/content/lensNames';
import { MY_LENSES } from '../../src/content/lenses';
import { brightness, shutterFor, isoFor, apertureFor } from '../../src/lib/exposure';
import { distanceToSlider, sliderToDistance, SLIDER_STEPS } from '../../src/lib/distance';

describe('content', () => {
  it('has unique setting ids in known groups', () => {
    const ids = SETTINGS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    const groups = new Set(REFERENCE_GROUPS.map((g) => g.id));
    for (const s of SETTINGS) expect(groups.has(s.group)).toBe(true);
  });

  it('checklist links point at real cards', () => {
    for (const c of CHECKLIST) if (c.card) expect(SETTINGS.some((s) => s.id === c.card)).toBe(true);
  });

  it('every group has cards', () => {
    for (const g of REFERENCE_GROUPS) expect(SETTINGS.some((s) => s.group === g.id)).toBe(true);
  });
});

describe('search', () => {
  const search = createSearcher();

  it('finds "spot" and lands on the metering card', () => {
    const r = search('spot');
    expect(r.length).toBeGreaterThan(0);
    expect(r.slice(0, 3).map((x) => x.route)).toEqual(
      expect.arrayContaining([expect.stringMatching(/photometry|interlock-spot|metering\/spot/)]),
    );
  });

  it('finds "film simulation" first', () => {
    expect(search('film simulation')[0].route).toBe('/reference/film-simulation');
  });

  it('finds menu paths and topics', () => {
    expect(search('SHUTTER TYPE')[0].route).toBe('/reference/shutter-type');
    expect(search('hyperfocal').map((x) => x.route)).toContain('/dof/zone');
    expect(search('kelvin').map((x) => x.route)).toContain('/wb/kelvin');
  });

  it('indexes every setting', () => {
    const routes = new Set(buildIndex().map((e) => e.route));
    for (const s of SETTINGS) expect(routes.has(`/reference/${s.id}`)).toBe(true);
  });
});

describe('lens name decoder', () => {
  const labels = (n: string) => decodeLensName(n).map((p) => p.label);

  it('explains every part of the XF18-55', () => {
    expect(labels('FUJINON XF18-55mmF2.8-4 R LM OIS')).toEqual(['FUJINON', 'XF', '18-55mm', 'F2.8-4', 'R', 'LM', 'OIS']);
  });

  it('explains every part of the 7Artisans', () => {
    expect(labels('7Artisans 35mm F1.2 Mark II')).toEqual(['7Artisans', '35mm', 'F1.2', 'Mark II']);
  });

  it('explains every part of the XC50-230', () => {
    expect(labels('FUJINON XC50-230mmF4.5-6.7 OIS')).toEqual(['FUJINON', 'XC', '50-230mm', 'F4.5-6.7', 'OIS']);
    expect(labels('FUJINON XC50-230mmF4.5-6.7 OIS II')).toContain('II');
  });

  it('decodes each owned lens full name without leftovers', () => {
    for (const l of MY_LENSES) {
      const parts = decodeLensName(l.fullName);
      const covered = parts.map((p) => p.label.replace(/\s/g, '').toLowerCase()).join('');
      const name = l.fullName.replace(/\s/g, '').toLowerCase();
      expect(covered).toBe(name);
    }
  });

  it('handles WR, APD and Macro', () => {
    expect(labels('XF80mmF2.8 R LM OIS WR Macro')).toEqual(['XF', '80mm', 'F2.8', 'R', 'LM', 'OIS', 'WR', 'Macro']);
    expect(labels('XF56mmF1.2 R APD')).toContain('APD');
  });
});

describe('equivalent exposures', () => {
  it('keeps brightness constant when trading stops', () => {
    const b = brightness(8, 1 / 125, 400);
    expect(brightness(5.6, shutterFor(b, 5.6, 400), 400)).toBeCloseTo(b, 9);
    expect(brightness(8, 1 / 500, isoFor(b, 8, 1 / 500))).toBeCloseTo(b, 9);
    expect(brightness(apertureFor(b, 1 / 60, 400), 1 / 60, 400)).toBeCloseTo(b, 9);
    // one stop wider aperture = half the shutter time
    expect(shutterFor(b, 8 / Math.SQRT2, 400)).toBeCloseTo(1 / 250, 9);
  });
});

describe('distance slider', () => {
  it('runs 0.2 m to infinity on a log scale', () => {
    expect(sliderToDistance(0)).toBe(0.2);
    expect(sliderToDistance(SLIDER_STEPS)).toBe(Infinity);
    expect(distanceToSlider(Infinity)).toBe(SLIDER_STEPS);
    for (const d of [0.5, 1, 3, 10, 50]) expect(sliderToDistance(distanceToSlider(d))).toBeCloseTo(d, 0);
  });
});
