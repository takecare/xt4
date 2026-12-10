/**
 * Approximate RGB of a black-body light source at a colour temperature (Tanner Helland's fit).
 * Good enough to draw a Kelvin gradient and tint a sample; not colourimetrically exact.
 */
export function kelvinToRgb(kelvin: number): [number, number, number] {
  const t = Math.min(40000, Math.max(1000, kelvin)) / 100;
  let r: number, g: number, b: number;
  if (t <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(t) - 161.1195681661;
    b = t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(t - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(t - 60, -0.0755148492);
    b = 255;
  }
  return [clamp255(r), clamp255(g), clamp255(b)];
}

export function rgbCss([r, g, b]: [number, number, number]): string {
  return `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)})`;
}

/**
 * Channel multipliers that show how a scene lit at `lightK` looks with the camera WB set to `cameraK`.
 * Camera set lower than the light → image goes blue; higher → image goes orange.
 */
export function wbMismatchGains(lightK: number, cameraK: number): [number, number, number] {
  const light = kelvinToRgb(lightK);
  const cam = kelvinToRgb(cameraK);
  const gains = light.map((v, i) => v / Math.max(1, cam[i])) as [number, number, number];
  const max = Math.max(...gains);
  return gains.map((g) => g / max) as [number, number, number];
}

/**
 * Gains for the X-T4 WB shift grid. R axis: + adds red, − adds cyan. B axis: + adds blue, − adds yellow.
 * Each step is modelled as about 3 % on the channel; ±9 is a strong but believable tint.
 */
export function wbShiftGains(r: number, b: number): [number, number, number] {
  const k = 0.035;
  const red = 1 + k * r;
  const blue = 1 + k * b;
  const green = 1 - (k / 3) * (r + b) * 0.5;
  const gains: [number, number, number] = [red, green, blue];
  const max = Math.max(...gains);
  return gains.map((g) => g / max) as [number, number, number];
}

/** feColorMatrix values string scaling R, G, B by the given gains. */
export function gainsToMatrix([r, g, b]: [number, number, number]): string {
  return `${r} 0 0 0 0  0 ${g} 0 0 0  0 0 ${b} 0 0  0 0 0 1 0`;
}

function clamp255(v: number): number {
  return Math.min(255, Math.max(0, v));
}
