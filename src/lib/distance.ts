/** Log-scale mapping for the subject distance slider: 0.2 m … MAX_M, with the final step meaning infinity. */
export const MIN_M = 0.2;
export const MAX_M = 100;
export const SLIDER_STEPS = 1000;

export function sliderToDistance(pos: number): number {
  if (pos >= SLIDER_STEPS) return Infinity;
  const t = Math.max(0, pos) / (SLIDER_STEPS - 1);
  const m = MIN_M * Math.pow(MAX_M / MIN_M, Math.min(1, t));
  return roundDistance(m);
}

export function distanceToSlider(m: number): number {
  if (m === Infinity || m > MAX_M) return SLIDER_STEPS;
  const t = Math.log(Math.max(MIN_M, m) / MIN_M) / Math.log(MAX_M / MIN_M);
  return Math.round(t * (SLIDER_STEPS - 1));
}

/** Round to sensible precision for display/inputs. */
export function roundDistance(m: number): number {
  if (m < 1) return Math.round(m * 100) / 100;
  if (m < 10) return Math.round(m * 10) / 10;
  return Math.round(m);
}

/** Position (0–1) of a distance on a log axis from lo to hi metres; infinity maps to 1. */
export function logAxis(m: number, lo: number, hi: number): number {
  if (m === Infinity) return 1;
  const t = Math.log(Math.max(lo, m) / lo) / Math.log(hi / lo);
  return Math.min(1, Math.max(0, t));
}
