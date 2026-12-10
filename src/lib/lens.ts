import { THIRD_STOP_APERTURES, stopsFromF1, apertureFromStops } from './apertures';

/** What the DoF simulator needs to know about a lens. */
export interface LensLimits {
  id: string;
  /** Short label for pickers. */
  label: string;
  minFocal: number;
  maxFocal: number;
  /** Maximum aperture at the wide and long ends (same for primes). */
  maxApertureWide: number;
  maxApertureTele: number;
  minAperture: number;
  /** Closest focus distance in metres at wide / tele. */
  minFocusWideM: number;
  minFocusTeleM: number;
  /** Focal lengths the slider snaps to on zooms. */
  focalStops?: number[];
  manual?: boolean;
}

export function isZoom(lens: LensLimits): boolean {
  return lens.maxFocal > lens.minFocal;
}

/**
 * Maximum (widest) aperture available at focal length f.
 * Variable-aperture zooms are modelled as a smooth slide in stops over log focal length,
 * e.g. the XF18-55 goes from f/2.8 at 18 mm to f/4 at 55 mm.
 */
export function maxApertureAt(lens: LensLimits, f: number): number {
  if (!isZoom(lens) || lens.maxApertureWide === lens.maxApertureTele) return lens.maxApertureWide;
  const fc = clamp(f, lens.minFocal, lens.maxFocal);
  const t = Math.log(fc / lens.minFocal) / Math.log(lens.maxFocal / lens.minFocal);
  const stops = stopsFromF1(lens.maxApertureWide) + t * (stopsFromF1(lens.maxApertureTele) - stopsFromF1(lens.maxApertureWide));
  const exact = apertureFromStops(stops);
  // Ends are exact; in between, round to one decimal like the camera display.
  if (t === 0) return lens.maxApertureWide;
  if (t === 1) return lens.maxApertureTele;
  return Math.round(exact * 10) / 10;
}

/** Apertures selectable at focal length f: the lens's max aperture, then the third-stop list down to its min. */
export function aperturesFor(lens: LensLimits, f: number): number[] {
  const max = maxApertureAt(lens, f);
  const rest = THIRD_STOP_APERTURES.filter((a) => a > max + 1e-9 && a <= lens.minAperture + 1e-9);
  return [max, ...rest];
}

/** Clamp an aperture to what the lens allows at f, picking the nearest allowed value. */
export function clampAperture(lens: LensLimits, f: number, N: number): number {
  const allowed = aperturesFor(lens, f);
  if (N <= allowed[0]) return allowed[0];
  if (N >= allowed[allowed.length - 1]) return allowed[allowed.length - 1];
  let best = allowed[0];
  for (const a of allowed) if (Math.abs(Math.log(a / N)) < Math.abs(Math.log(best / N))) best = a;
  return best;
}

export function clampFocal(lens: LensLimits, f: number): number {
  return clamp(Math.round(f), lens.minFocal, lens.maxFocal);
}

/** Snap a focal length to the nearest marked focal length when within `tolerance` mm. */
export function snapFocal(lens: LensLimits, f: number, tolerance = 2): number {
  const fc = clampFocal(lens, f);
  for (const m of lens.focalStops ?? []) if (Math.abs(m - fc) <= tolerance) return m;
  return fc;
}

/** Closest focus distance (m) at focal length f, interpolated linearly between wide and tele. */
export function minFocusAt(lens: LensLimits, f: number): number {
  if (!isZoom(lens)) return lens.minFocusWideM;
  const t = (clamp(f, lens.minFocal, lens.maxFocal) - lens.minFocal) / (lens.maxFocal - lens.minFocal);
  return lens.minFocusWideM + t * (lens.minFocusTeleM - lens.minFocusWideM);
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}
