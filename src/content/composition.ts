/** Composition cards. Each names the SVG overlay and sample scene it uses. */

export type SceneId = 'street' | 'facade' | 'arch' | 'lone' | 'layers' | 'skyline';
export type OverlayId =
  | 'thirds'
  | 'leading'
  | 'symmetry'
  | 'framing'
  | 'negative'
  | 'layers'
  | 'verticals'
  | 'level'
  | 'light';

export interface CompositionCard {
  id: string;
  title: string;
  /** One-line "do this". */
  doThis: string;
  scene: SceneId;
  overlay: OverlayId;
  points: string[];
  camera?: string;
  /** Street and architecture tips sort first. */
  priority: 'street-arch' | 'general';
}

export const COMPOSITION: CompositionCard[] = [
  {
    id: 'verticals',
    title: 'Verticals and keystone',
    doThis: 'Keep the camera level and back up or go wider, rather than tilting up.',
    scene: 'facade',
    overlay: 'verticals',
    priority: 'street-arch',
    points: [
      'Tilting up makes parallel walls lean together (keystoning). It reads as a mistake unless it is extreme.',
      'Hold the sensor vertical: watch the ELECTRONIC LEVEL pitch line, not just the horizon.',
      'Shoot at 18 mm with space around the building and crop the empty foreground later.',
      'Small leftover lean is easy to fix in RAW with a transform or vertical tool.',
    ],
    camera: 'SET UP > SCREEN SET-UP > DISP. CUSTOM SETTING > ELECTRONIC LEVEL',
  },
  {
    id: 'level',
    title: 'Use the electronic level',
    doThis: 'Line the level bar up green before pressing the shutter.',
    scene: 'skyline',
    overlay: 'level',
    priority: 'street-arch',
    points: [
      'A horizon a degree off is visible; the level catches it before the shot.',
      'With TOUCH FUNCTION on, a flick down on the rear screen toggles the level.',
      'Combine with GRID 9 to place the horizon on a third.',
    ],
    camera: 'SET UP > BUTTON/DIAL SETTING > TOUCH SCREEN SETTING > TOUCH FUNCTION',
  },
  {
    id: 'layering',
    title: 'Layering in busy streets',
    doThis: 'Find a foreground, middle and background subject and wait for all three to separate.',
    scene: 'layers',
    overlay: 'layers',
    priority: 'street-arch',
    points: [
      'Three planes of interest give depth that a single subject cannot.',
      'Keep gaps between people: overlapping heads merge into one shape.',
      'Zone focus at f/8 on the 7Artisans keeps all layers acceptably sharp (see DoF > Zone focus).',
      'Telephoto (50–230 mm) compresses layers; wide (18 mm) separates them.',
    ],
  },
  {
    id: 'leading-lines',
    title: 'Leading lines',
    doThis: 'Place the vanishing point on a third and let the lines run into the frame.',
    scene: 'street',
    overlay: 'leading',
    priority: 'street-arch',
    points: [
      'Kerbs, tram lines and building edges pull the eye towards the subject.',
      'Lines entering from the corners are strongest.',
      'Wait for a person to reach the point where the lines meet.',
    ],
  },
  {
    id: 'symmetry',
    title: 'Symmetry',
    doThis: 'Stand on the centre line and centre the subject exactly.',
    scene: 'facade',
    overlay: 'symmetry',
    priority: 'street-arch',
    points: [
      'Facades, bridges and corridors reward a dead-centre composition.',
      'Use GRID 9 or GRID 24 to check both halves match.',
      'A small break in symmetry (one person, one open window) gives a focal point.',
    ],
    camera: 'SET UP > SCREEN SET-UP > FRAMING GUIDELINE',
  },
  {
    id: 'thirds',
    title: 'Rule of thirds',
    doThis: 'Put the subject on a grid intersection, not in the middle.',
    scene: 'lone',
    overlay: 'thirds',
    priority: 'general',
    points: [
      'Off-centre subjects create tension and room to look or move into.',
      'Horizons on the top or bottom line, not through the middle.',
      'Turn on GRID 9 so the lines are always in the viewfinder.',
    ],
    camera: 'SET UP > SCREEN SET-UP > FRAMING GUIDELINE > GRID 9',
  },
  {
    id: 'framing',
    title: 'Framing',
    doThis: 'Shoot through an arch, doorway or gap so it frames the subject.',
    scene: 'arch',
    overlay: 'framing',
    priority: 'general',
    points: [
      'A dark frame around a bright scene draws the eye inward and adds depth.',
      'Expose for the bright scene; let the frame go dark.',
      'Keep the frame in or out of focus deliberately: f/8 for both, f/2 to soften the frame.',
    ],
  },
  {
    id: 'negative-space',
    title: 'Negative space',
    doThis: 'Make the subject small and let empty sky, wall or ground fill most of the frame.',
    scene: 'lone',
    overlay: 'negative',
    priority: 'general',
    points: [
      'Empty space isolates the subject and sets a calm or lonely mood.',
      'Plain backgrounds work best: sky, a painted wall, wet pavement.',
      'Leave the space in the direction the subject faces or moves.',
    ],
  },
  {
    id: 'light',
    title: 'The light: golden and blue hour',
    doThis: 'Shoot in the hour after sunrise and before sunset, and the 20–40 minutes after sunset.',
    scene: 'skyline',
    overlay: 'light',
    priority: 'general',
    points: [
      'Golden hour: low, warm, side light. Long shadows give streets texture; facades glow.',
      'Blue hour: deep blue sky balances with city lights; best for architecture at night.',
      'Midday: look for shade, reflections and graphic shadows instead.',
      'Set WB to Direct sunlight (not AUTO) at golden hour so AUTO does not cancel the warmth.',
    ],
  },
];
