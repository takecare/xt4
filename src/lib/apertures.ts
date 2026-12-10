/** Third-stop f-numbers as the X-T4 displays them. */
export const THIRD_STOP_APERTURES = [
  1.2, 1.4, 1.6, 1.8, 2, 2.2, 2.5, 2.8, 3.2, 3.5, 4, 4.5, 5, 5.6, 6.4, 7.1, 8, 9, 10, 11, 13, 14, 16, 18, 20, 22,
] as const;

/** Exact third-stop value for an index from f/1 (used for interpolation): N = 2^(k/6). */
export function apertureFromStops(stopsFromF1: number): number {
  return Math.pow(2, stopsFromF1 / 2);
}

export function stopsFromF1(N: number): number {
  return 2 * Math.log2(N);
}

/** Difference in stops between two f-numbers (positive when b lets in less light). */
export function stopDifference(a: number, b: number): number {
  return stopsFromF1(b) - stopsFromF1(a);
}

export function formatAperture(N: number): string {
  const r = Math.round(N * 10) / 10;
  return `f/${Number.isInteger(r) ? r.toFixed(0) : r.toFixed(1)}`;
}

/** Nearest listed aperture to a value (by stops). */
export function nearestListed(N: number, list: readonly number[] = THIRD_STOP_APERTURES): number {
  let best = list[0];
  for (const a of list) if (Math.abs(stopDifference(a, N)) < Math.abs(stopDifference(best, N))) best = a;
  return best;
}
