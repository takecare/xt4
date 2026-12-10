/** Metering modes, scene picker and exposure guidance. Mode names as the X-T4 spells them. */

export type MeterModeId = 'multi' | 'center' | 'spot' | 'average';

export interface MeterMode {
  id: MeterModeId;
  name: string;
  reads: string;
  use: string;
  watch: string;
}

export const METER_MODES: MeterMode[] = [
  {
    id: 'multi',
    name: 'MULTI',
    reads: 'The whole frame in zones, weighted by scene recognition.',
    use: 'Most shots: street, travel, architecture in even light.',
    watch: 'Can still be fooled by very bright or dark scenes (snow, night).',
  },
  {
    id: 'center',
    name: 'CENTER-WEIGHTED',
    reads: 'The whole frame, with the centre counting most.',
    use: 'Centred subjects; predictable, film-camera behaviour.',
    watch: 'A bright sky at the top still pulls exposure down.',
  },
  {
    id: 'spot',
    name: 'SPOT',
    reads: 'A small circle in the centre, or at the focus square with INTERLOCK SPOT AE & FOCUS AREA on.',
    use: 'Strong contrast: a lit face on a dark stage, a person against a bright window.',
    watch: 'Whatever is under the spot becomes mid-grey: aim at a mid-tone.',
  },
  {
    id: 'average',
    name: 'AVERAGE',
    reads: 'The whole frame equally.',
    use: 'Even scenes, and consistent exposure across a sequence.',
    watch: 'Easily swung by large bright or dark areas.',
  },
];

export interface Scene {
  id: string;
  name: string;
  mode: string;
  compensation: string;
  why: string;
  tip?: string;
}

export const SCENES: Scene[] = [
  {
    id: 'backlit',
    name: 'Backlit person',
    mode: 'SPOT on the face',
    compensation: '0 (or MULTI at +1 to +1⅔)',
    why: 'The bright background makes the meter underexpose the person; spot reads the face alone.',
    tip: 'Turn FACE/EYE DETECTION off or PHOTOMETRY is ignored.',
  },
  {
    id: 'snow',
    name: 'Snow or beach',
    mode: 'MULTI',
    compensation: '+1 to +1⅔',
    why: 'The meter turns bright white into grey; add light to keep snow and sand white.',
    tip: 'Check the histogram: the hump should sit right of centre without touching the edge.',
  },
  {
    id: 'stage',
    name: 'Stage or spotlight',
    mode: 'SPOT on the lit subject',
    compensation: '−⅔ to −1',
    why: 'A dark surround makes the meter overexpose; spot plus a little minus keeps skin and highlights.',
  },
  {
    id: 'sunset',
    name: 'Sunset',
    mode: 'MULTI',
    compensation: '−⅔ to −1',
    why: 'Less exposure deepens the colours and keeps the sky from washing out; silhouettes go black.',
    tip: 'Or SPOT on bright sky beside (never on) the sun, at 0.',
  },
  {
    id: 'mixed-street',
    name: 'Street in mixed light',
    mode: 'MULTI',
    compensation: '−⅓ to −⅔',
    why: 'Sunlit patches next to shade blow out first; a little minus protects highlights, and RAW lifts shadows.',
    tip: 'DYNAMIC RANGE DR200% or D RANGE PRIORITY WEAK helps here.',
  },
  {
    id: 'dark-interior',
    name: 'Dark interior',
    mode: 'MULTI',
    compensation: '−⅔ to −1',
    why: 'The meter brightens dark rooms to grey; less exposure keeps the mood and a faster shutter.',
    tip: 'Use Auto ISO with a max of 6400 or 12800.',
  },
  {
    id: 'facade-sky',
    name: 'Building against bright sky',
    mode: 'MULTI',
    compensation: '−⅓',
    why: 'The sky dominates the top of the frame; slight minus keeps clouds, shadows lift in RAW.',
    tip: 'For a white facade in sun go +⅓ to +⅔ instead.',
  },
  {
    id: 'night-street',
    name: 'Night street',
    mode: 'MULTI',
    compensation: '−1',
    why: 'Neon and streetlights stay bright while the night stays dark instead of a grey murk.',
    tip: 'Electronic shutter can band under LEDs; use MECHANICAL + ELECTRONIC.',
  },
];

export const COMPENSATION_GUIDE: { when: string; dial: string }[] = [
  { when: 'Mostly white or bright (snow, sand, white walls)', dial: '+⅔ to +1⅔' },
  { when: 'Subject in front of a bright background', dial: '+1 to +2 (or spot meter)' },
  { when: 'Average scene, mid-tones', dial: '0' },
  { when: 'Bright highlights you must keep (sky, white shirts)', dial: '−⅓ to −⅔' },
  { when: 'Mostly dark (night, black walls, stage)', dial: '−⅔ to −1⅔' },
];

export const HISTOGRAM_POINTS: string[] = [
  'Left is black, right is white, height is how many pixels have that tone.',
  'A tall bar pressed against the right edge means blown highlights; against the left, crushed shadows.',
  'There is no ideal shape: a night scene sits left, snow sits right. Check only the edges.',
  'Expose as bright as you can without touching the right edge (expose to the right) for the cleanest RAW.',
  'The histogram is drawn from the JPEG preview, so RAW has a little more headroom than it shows.',
];
