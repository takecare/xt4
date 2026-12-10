/** Exposure helpers for the equivalent-exposures tool. Pure functions. */

/** Shutter speeds in third stops, in seconds, from 30 s to 1/8000 s (mechanical range). */
export const SHUTTER_SPEEDS: number[] = [
  30, 25, 20, 15, 13, 10, 8, 6.5, 5, 4, 3.2, 2.5, 2, 1.6, 1.3, 1, 0.8, 0.6, 0.5, 0.4, 0.3,
  1 / 4, 1 / 5, 1 / 6, 1 / 8, 1 / 10, 1 / 13, 1 / 15, 1 / 20, 1 / 25, 1 / 30, 1 / 40, 1 / 50, 1 / 60, 1 / 80,
  1 / 100, 1 / 125, 1 / 160, 1 / 200, 1 / 250, 1 / 320, 1 / 400, 1 / 500, 1 / 640, 1 / 800, 1 / 1000,
  1 / 1250, 1 / 1600, 1 / 2000, 1 / 2500, 1 / 3200, 1 / 4000, 1 / 5000, 1 / 6400, 1 / 8000,
];

/** ISO values in third stops across the X-T4's standard range (160–12800). */
export const ISO_VALUES: number[] = [
  160, 200, 250, 320, 400, 500, 640, 800, 1000, 1250, 1600, 2000, 2500, 3200, 4000, 5000, 6400, 8000, 10000,
  12800,
];

export function formatShutter(t: number): string {
  if (t >= 0.3) return `${Number.isInteger(t) ? t : t.toFixed(1)} s`;
  return `1/${Math.round(1 / t)} s`;
}

/** Exposure value at ISO 100: EV = log2(N² / t). */
export function ev100(N: number, t: number): number {
  return Math.log2((N * N) / t);
}

/**
 * Scene brightness term that stays constant for equivalent exposures:
 * EV(N, t) − log2(ISO / 100). Two settings with the same value give the same image brightness.
 */
export function brightness(N: number, t: number, iso: number): number {
  return ev100(N, t) - Math.log2(iso / 100);
}

/** Shutter time that keeps brightness `b` at aperture N and ISO iso. */
export function shutterFor(b: number, N: number, iso: number): number {
  return (N * N) / Math.pow(2, b + Math.log2(iso / 100));
}

/** ISO that keeps brightness `b` at aperture N and shutter t. */
export function isoFor(b: number, N: number, t: number): number {
  return 100 * Math.pow(2, ev100(N, t) - b);
}

/** Aperture that keeps brightness `b` at shutter t and ISO iso. */
export function apertureFor(b: number, t: number, iso: number): number {
  return Math.sqrt(t * Math.pow(2, b + Math.log2(iso / 100)));
}

/** Pick the list value nearest to v in log space (i.e. nearest in stops). */
export function nearestInStops(v: number, list: readonly number[]): number {
  let best = list[0];
  for (const x of list) if (Math.abs(Math.log2(x / v)) < Math.abs(Math.log2(best / v))) best = x;
  return best;
}

/** Handheld rule of thumb: 1 / (focal length × crop) seconds, without stabilisation. */
export function handheldLimit(focalMm: number, crop = 1.5): number {
  return 1 / (focalMm * crop);
}
