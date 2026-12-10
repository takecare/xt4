/**
 * Depth-of-field maths. Pure functions, no UI imports.
 * All lengths are in millimetres unless a name says otherwise.
 *   f = focal length, N = f-number, c = circle of confusion, s = subject distance.
 */

/** APS-C crop factor used for full-frame equivalents (the X-T4's is ~1.53; the plan rounds to 1.5). */
export const CROP_FACTOR = 1.5;

/** X-T4 sensor size in mm (APS-C X-Trans 4). */
export const SENSOR_WIDTH_MM = 23.5;
export const SENSOR_HEIGHT_MM = 15.6;

/** Hyperfocal distance H = f² / (N c) + f. */
export function hyperfocal(f: number, N: number, c: number): number {
  assertPositive({ f, N, c });
  return (f * f) / (N * c) + f;
}

/** Near limit of acceptable sharpness: s (H − f) / (H + s − 2f). */
export function nearLimit(s: number, f: number, N: number, c: number): number {
  if (s === Infinity) return hyperfocal(f, N, c) - f; // limit as s → ∞ is H − f
  const H = hyperfocal(f, N, c);
  return (s * (H - f)) / (H + s - 2 * f);
}

/** Far limit: s (H − f) / (H − s) for s < H, otherwise infinity. */
export function farLimit(s: number, f: number, N: number, c: number): number {
  const H = hyperfocal(f, N, c);
  if (s >= H) return Infinity;
  return (s * (H - f)) / (H - s);
}

export interface DofResult {
  /** All in metres. */
  hyperfocalM: number;
  nearM: number;
  farM: number;
  totalM: number;
  /** Depth in front of and behind the subject (metres). */
  frontM: number;
  backM: number;
}

/** Full DoF for focal length f (mm), f-number N, CoC c (mm), subject distance in metres (may be Infinity). */
export function depthOfField(f: number, N: number, c: number, subjectM: number): DofResult {
  const s = subjectM === Infinity ? Infinity : subjectM * 1000;
  const H = hyperfocal(f, N, c);
  const near = nearLimit(s, f, N, c);
  const far = s === Infinity ? Infinity : farLimit(s, f, N, c);
  return {
    hyperfocalM: H / 1000,
    nearM: near / 1000,
    farM: far / 1000,
    totalM: far === Infinity ? Infinity : (far - near) / 1000,
    frontM: s === Infinity ? Infinity : (s - near) / 1000,
    backM: far === Infinity ? Infinity : (far - s) / 1000,
  };
}

/**
 * Zone focus: focus at the hyperfocal distance and everything from H/2 to infinity is
 * acceptably sharp (the near-limit formula gives exactly H/2 at s = H). Returns metres.
 */
export function zoneFocus(f: number, N: number, c: number): { focusM: number; nearM: number } {
  const H = hyperfocal(f, N, c);
  return { focusM: H / 1000, nearM: nearLimit(H, f, N, c) / 1000 };
}

/**
 * Diameter (mm, on the sensor) of the blur disc for a point at distance d when focused at s.
 * b = f² |d − s| / (N d (s − f)). For d = ∞: f² / (N (s − f)).
 */
export function blurDiscMm(f: number, N: number, sM: number, dM: number): number {
  const s = sM * 1000;
  if (s <= f) return Infinity;
  if (dM === Infinity) return (f * f) / (N * (s - f));
  const d = dM * 1000;
  return (f * f * Math.abs(d - s)) / (N * d * (s - f));
}

/** Full-frame equivalent focal length and f-number (for depth of field and framing). */
export function fullFrameEquivalent(f: number, N: number, crop = CROP_FACTOR): { f: number; N: number } {
  return { f: f * crop, N: N * crop };
}

/** Horizontal angle of view in degrees on the X-T4 sensor. */
export function horizontalAngleOfView(f: number, sensorWidth = SENSOR_WIDTH_MM): number {
  return (2 * Math.atan(sensorWidth / (2 * f)) * 180) / Math.PI;
}

/** Magnification at subject distance s (metres), thin-lens: m = f / (s − f). */
export function magnification(f: number, sM: number): number {
  const s = sM * 1000;
  return s <= f ? Infinity : f / (s - f);
}

function assertPositive(values: Record<string, number>) {
  for (const [k, v] of Object.entries(values)) {
    if (!(v > 0) || !Number.isFinite(v)) throw new RangeError(`${k} must be a positive finite number, got ${v}`);
  }
}
