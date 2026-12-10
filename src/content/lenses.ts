import type { LensLimits } from '../lib/lens';

export interface LensSpec {
  label: string;
  value: string;
}

export interface OwnedLens extends LensLimits {
  /** Full name as printed by the maker. */
  fullName: string;
  maker: string;
  /** One-line role in the kit. */
  role: string;
  specs: LensSpec[];
  bestFor: string[];
  tips: string[];
  /** Facts we could not confirm from the maker's pages. */
  unconfirmed?: string[];
  source: string;
}

/**
 * The three lenses in Rui's kit. Specs from the makers' pages (fetched Dec 2026).
 * Focal snap points on the zooms are common stops, not confirmed barrel markings.
 */
export const MY_LENSES: OwnedLens[] = [
  {
    id: 'xf18-55',
    label: 'XF18-55mm',
    fullName: 'FUJINON XF18-55mmF2.8-4 R LM OIS',
    maker: 'Fujifilm',
    role: 'Everyday zoom: wide street to short portrait',
    minFocal: 18,
    maxFocal: 55,
    maxApertureWide: 2.8,
    maxApertureTele: 4,
    minAperture: 22,
    minFocusWideM: 0.3,
    minFocusTeleM: 0.4,
    focalStops: [18, 23, 35, 55],
    specs: [
      { label: 'Focal length', value: '18–55 mm (27–84 mm full-frame equivalent)' },
      { label: 'Angle of view', value: '76.5° – 29°' },
      { label: 'Max aperture', value: 'f/2.8 at 18 mm to f/4 at 55 mm' },
      { label: 'Min aperture', value: 'f/22, 1/3-stop steps' },
      { label: 'Blades', value: '7, rounded' },
      { label: 'Construction', value: '14 elements in 10 groups (3 aspherical, 1 ED)' },
      { label: 'Closest focus', value: '0.3 m (wide), 0.4 m (tele)' },
      { label: 'Max magnification', value: '0.15× (tele)' },
      { label: 'Stabilisation', value: 'OIS, 4 stops' },
      { label: 'Filter', value: '58 mm' },
      { label: 'Weight', value: '310 g' },
    ],
    bestFor: ['Architecture at 18–23 mm', 'Street at 23 mm (35 mm equivalent)', 'Details and portraits at 55 mm'],
    tips: [
      'The aperture ring has no numbers: set the aperture switch to the A position for auto, or off A and turn the ring while watching the f-number on screen.',
      'At 18 mm keep the camera level to stop verticals converging; use the electronic level.',
      'Lens OIS and the body IS work together for handheld low light.',
    ],
    unconfirmed: ['Focal-length numbers printed on the zoom ring (snap points used here: 18, 23, 35, 55).'],
    source: 'https://www.fujifilm-x.com/global/products/lenses/xf18-55mmf28-4-r-lm-ois/specifications/',
  },
  {
    id: '7artisans-35',
    label: '7Artisans 35mm',
    fullName: '7Artisans 35mm F1.2 Mark II',
    maker: '7Artisans',
    role: 'Fast manual prime for street and low light',
    minFocal: 35,
    maxFocal: 35,
    maxApertureWide: 1.2,
    maxApertureTele: 1.2,
    minAperture: 22,
    minFocusWideM: 0.28,
    minFocusTeleM: 0.28,
    manual: true,
    specs: [
      { label: 'Focal length', value: '35 mm (52.5 mm full-frame equivalent)' },
      { label: 'Angle of view', value: '43.9°' },
      { label: 'Aperture', value: 'f/1.2 to f/22, set on the ring' },
      { label: 'Blades', value: '10, rounded' },
      { label: 'Construction', value: '6 elements in 5 groups, multi-coated' },
      { label: 'Closest focus', value: '0.28 m' },
      { label: 'Focus', value: 'Manual only, with distance and depth-of-field scales' },
      { label: 'Filter', value: '46 mm' },
    ],
    bestFor: ['Zone-focused street shooting at f/5.6–f/8', 'Night street at f/1.2–f/2', 'Subject separation and soft backgrounds'],
    tips: [
      'The lens has no electronic contacts, so turn on SET UP > BUTTON/DIAL SETTING > SHOOT WITHOUT LENS or the shutter will not fire.',
      'Enter 35 mm in IMAGE QUALITY SETTING > MOUNT ADAPTER SETTING so EXIF and body stabilisation know the focal length.',
      'Use MF ASSIST > FOCUS PEAK HIGHLIGHT and FOCUS CHECK for precise focus wide open.',
      'The camera cannot read the aperture, so exposure metering works but EXIF shows no f-number.',
    ],
    unconfirmed: [
      'Electronic contacts: none stated by the maker; assumed none (the usual case for this lens).',
      'Which f-numbers are printed on the ring and on the DoF scale.',
    ],
    source: 'https://7artisans.store/products/7artisans-35mm-f1-2-ii',
  },
  {
    id: 'xc50-230',
    label: 'XC50-230mm',
    fullName: 'FUJINON XC50-230mmF4.5-6.7 OIS',
    maker: 'Fujifilm',
    role: 'Telephoto: compression, distant details, candids',
    minFocal: 50,
    maxFocal: 230,
    maxApertureWide: 4.5,
    maxApertureTele: 6.7,
    minAperture: 22,
    minFocusWideM: 1.1,
    minFocusTeleM: 1.1,
    focalStops: [50, 70, 100, 135, 200, 230],
    specs: [
      { label: 'Focal length', value: '50–230 mm (76–350 mm full-frame equivalent)' },
      { label: 'Angle of view', value: '31.7° – 7.1°' },
      { label: 'Max aperture', value: 'f/4.5 at 50 mm to f/6.7 at 230 mm' },
      { label: 'Min aperture', value: 'f/22, 1/3-stop steps' },
      { label: 'Blades', value: '7, rounded' },
      { label: 'Construction', value: '13 elements in 10 groups (1 aspherical, 1 ED)' },
      { label: 'Closest focus', value: '1.1 m' },
      { label: 'Max magnification', value: '0.2× (tele)' },
      { label: 'Stabilisation', value: 'OIS, about 3.5 stops' },
      { label: 'Filter', value: '58 mm' },
    ],
    bestFor: ['Compressing layers of buildings', 'Architectural details from street level', 'Candid street from a distance'],
    tips: [
      'XC lenses have no aperture ring: set the aperture with the front command dial.',
      'At 230 mm the handheld rule says 1/350 s without stabilisation; OIS and the body IS buy you several stops.',
      'Use Auto ISO with a minimum shutter speed so long-end shots stay sharp.',
    ],
    unconfirmed: [
      'Whether yours is the OIS or OIS II version (check the barrel). Specs here are from the OIS II page; the original’s page shows no specs.',
      'Focal-length numbers printed on the zoom ring (snap points used here: 50, 70, 100, 135, 200, 230).',
    ],
    source: 'https://www.fujifilm-x.com/global/products/lenses/xc50-230mmf45-67-ois-ii/specifications/',
  },
];

/** "Custom" lens for the DoF simulator: any focal length and aperture. */
export const CUSTOM_LENS: LensLimits = {
  id: 'custom',
  label: 'Custom',
  minFocal: 8,
  maxFocal: 600,
  maxApertureWide: 1.2,
  maxApertureTele: 1.2,
  minAperture: 22,
  minFocusWideM: 0.2,
  minFocusTeleM: 0.2,
};

export const DOF_LENSES: LensLimits[] = [...MY_LENSES, CUSTOM_LENS];

export function lensById(id: string): LensLimits {
  return DOF_LENSES.find((l) => l.id === id) ?? MY_LENSES[0];
}
