/** White balance modes and light sources. Mode names as the X-T4 manual spells them. */

export interface WbMode {
  id: string;
  name: string;
  when: string;
  kelvin?: number;
  /** Fixed presets go in a collapsible list below the main modes. */
  preset?: boolean;
}

export const WB_MODES: WbMode[] = [
  { id: 'auto', name: 'AUTO', when: 'Default. Good outdoors and in mixed light; RAW can fix it later.' },
  {
    id: 'white-priority',
    name: 'WHITE PRIORITY',
    when: 'Under warm bulbs when you want whites truly white (removes the orange).',
  },
  {
    id: 'ambience-priority',
    name: 'AMBIENCE PRIORITY',
    when: 'Under warm bulbs when you want to keep the cosy orange mood.',
  },
  {
    id: 'custom',
    name: 'CUSTOM 1–3',
    when: 'Measured from a white or grey card: the most accurate colour under any light.',
  },
  { id: 'k', name: 'K (COLOR TEMPERATURE)', when: 'Dial in 2,500–10,000 K for consistent colour across a series.' },
  { id: 'sun', name: 'Direct sunlight', when: 'Sunny days outdoors.', kelvin: 5200, preset: true },
  { id: 'shade', name: 'Shade', when: 'Open shade or overcast; warms the blue cast.', kelvin: 7000, preset: true },
  { id: 'fl1', name: 'Daylight fluorescent', when: 'Cool, bluish tubes.', preset: true },
  { id: 'fl2', name: 'Warm white fluorescent', when: 'Warm, yellowish tubes.', preset: true },
  { id: 'fl3', name: 'Cool white fluorescent', when: 'Office-style white tubes.', preset: true },
  { id: 'incandescent', name: 'Incandescent', when: 'Tungsten bulbs and many warm LEDs.', kelvin: 3000, preset: true },
  { id: 'underwater', name: 'Underwater', when: 'Reduces the blue of underwater light.', preset: true },
];

export interface LightSource {
  name: string;
  kelvin: number;
  /** Shown as "about" — sources vary. */
  range?: string;
}

/** Approximate colour temperatures. Candle sits below the X-T4's 2,500 K minimum. */
export const LIGHT_SOURCES: LightSource[] = [
  { name: 'Candle', kelvin: 1900, range: '1,800–2,000 K' },
  { name: 'Tungsten bulb', kelvin: 2800, range: '2,700–3,200 K' },
  { name: 'Sunrise / sunset', kelvin: 3500, range: '3,000–4,000 K' },
  { name: 'Daylight', kelvin: 5500, range: '5,000–5,800 K' },
  { name: 'Overcast', kelvin: 6500, range: '6,000–7,000 K' },
  { name: 'Shade', kelvin: 8000, range: '7,000–9,000 K' },
];

export const KELVIN_MIN = 2500;
export const KELVIN_MAX = 10000;

export const CUSTOM_WB_STEPS: string[] = [
  'Open IMAGE QUALITY SETTING > WHITE BALANCE (or the Q menu) and highlight CUSTOM 1, 2 or 3.',
  'Press MENU/OK. A target frame appears in the centre.',
  'Fill the frame with a white or grey card in the light you will shoot in. It does not need to be in focus.',
  'Press the shutter fully to measure. If the camera reports the card as too dark or too bright, change exposure compensation and measure again.',
  'Press MENU/OK to keep it. The custom slot now holds that light until you measure again.',
];

export const RAW_NOTE =
  'Shooting RAW (FINE + RAW) records white balance only as a tag: you can change it later in any RAW editor with no loss. WB matters most for the JPEG.';
