/** Parts of lens names and what they mean. Used by the name decoder and search. */

export interface NamePart {
  id: string;
  /** Regex that matches the token in a normalised lens name. */
  pattern: RegExp;
  label: (match: RegExpMatchArray) => string;
  meaning: (match: RegExpMatchArray) => string;
}

const ff = (mm: number) => Math.round(mm * 1.5);

export const NAME_PARTS: NamePart[] = [
  {
    id: 'fujinon',
    pattern: /\bFUJINON\b/i,
    label: () => 'FUJINON',
    meaning: () => 'Fujifilm’s lens brand.',
  },
  {
    id: '7artisans',
    pattern: /\b7\s?ARTISANS\b/i,
    label: () => '7Artisans',
    meaning: () => 'Chinese maker of affordable manual-focus lenses. No autofocus and usually no electronic contacts.',
  },
  {
    id: 'xf',
    pattern: /\bXF(?=\s?\d|\b)/i,
    label: () => 'XF',
    meaning: () => 'Fujifilm’s main X-mount line: metal build, better optics, most have an aperture ring.',
  },
  {
    id: 'xc',
    pattern: /\bXC(?=\s?\d|\b)/i,
    label: () => 'XC',
    meaning: () => 'Fujifilm’s budget X-mount line: lighter and plastic, no aperture ring (set aperture with the command dial).',
  },
  {
    id: 'zoom',
    pattern: /(\d{1,3})\s?-\s?(\d{1,3})\s?mm/i,
    label: (m) => `${m[1]}-${m[2]}mm`,
    meaning: (m) =>
      `Zoom from ${m[1]} to ${m[2]} mm. On the X-T4 (APS-C) that frames like about ${ff(+m[1])}–${ff(+m[2])} mm on full frame.`,
  },
  {
    id: 'prime',
    pattern: /(?<![-\d])(\d{1,3})\s?mm/i,
    label: (m) => `${m[1]}mm`,
    meaning: (m) => `Fixed (prime) focal length of ${m[1]} mm, framing like about ${ff(+m[1])} mm on full frame.`,
  },
  {
    id: 'aperture-range',
    pattern: /(?<=mm|\s|^)F\s?\/?\s?(\d+(?:\.\d+)?)\s?-\s?(\d+(?:\.\d+)?)/i,
    label: (m) => `F${m[1]}-${m[2]}`,
    meaning: (m) =>
      `Variable maximum aperture: f/${m[1]} at the wide end, closing to f/${m[2]} at the long end. Smaller numbers let in more light.`,
  },
  {
    id: 'aperture',
    pattern: /(?<=mm|\s|^)F\s?\/?\s?(\d+(?:\.\d+)?)(?![\d.]|\s?-)/i,
    label: (m) => `F${m[1]}`,
    meaning: (m) =>
      `Maximum aperture f/${m[1]}, the same across the range.${+m[1] <= 1.4 ? ' Very fast: good in low light and for shallow depth of field.' : ''}`,
  },
  {
    id: 'r',
    pattern: /\bR\b/,
    label: () => 'R',
    meaning: () => 'Ring: the lens has an aperture ring (on some, like the XF18-55, it carries no numbers).',
  },
  {
    id: 'lm',
    pattern: /\bLM\b/i,
    label: () => 'LM',
    meaning: () => 'Linear Motor: fast, quiet autofocus.',
  },
  {
    id: 'wr',
    pattern: /\bWR\b/i,
    label: () => 'WR',
    meaning: () => 'Weather Resistant: sealed against dust and drizzle (the X-T4 body is sealed too).',
  },
  {
    id: 'ois',
    pattern: /\bOIS\b/i,
    label: () => 'OIS',
    meaning: () => 'Optical Image Stabiliser in the lens. Works together with the X-T4’s body IS.',
  },
  {
    id: 'apd',
    pattern: /\bAPD\b/i,
    label: () => 'APD',
    meaning: () => 'Apodisation filter: smoother out-of-focus highlights (bokeh) at a small cost in light.',
  },
  {
    id: 'macro',
    pattern: /\bMACRO\b/i,
    label: () => 'Macro',
    meaning: () => 'Focuses very close; true macro lenses reach 1:1 (life size) magnification.',
  },
  {
    id: 'mark',
    pattern: /\b(?:MARK|MK)\.?\s?(II|III|IV|2|3|4)\b|\b(II|III)\b/i,
    label: (m) => (m[1] ? `Mark ${m[1].toUpperCase()}` : m[2].toUpperCase()),
    meaning: () => 'A later version of the same lens: usually revised optics, coatings or build.',
  },
  {
    id: 'mf',
    pattern: /\bMF\b/,
    label: () => 'MF',
    meaning: () => 'Manual focus only.',
  },
];

export interface DecodedPart {
  id: string;
  label: string;
  meaning: string;
  index: number;
}

/** Decode a lens name into its parts, in the order they appear. */
export function decodeLensName(name: string): DecodedPart[] {
  const parts: DecodedPart[] = [];
  const used: [number, number][] = [];
  for (const p of NAME_PARTS) {
    const m = name.match(p.pattern);
    if (!m || m.index === undefined) continue;
    const start = m.index;
    const end = start + m[0].length;
    // Skip a match that overlaps one already taken (e.g. "18-55mm" vs "55mm").
    if (used.some(([a, b]) => start < b && end > a)) continue;
    used.push([start, end]);
    parts.push({ id: p.id, label: p.label(m), meaning: p.meaning(m), index: start });
  }
  return parts.sort((a, b) => a.index - b.index);
}

export const EXAMPLE_NAMES: string[] = [
  'FUJINON XF18-55mmF2.8-4 R LM OIS',
  '7Artisans 35mm F1.2 Mark II',
  'FUJINON XC50-230mmF4.5-6.7 OIS',
  'FUJINON XF16-80mmF4 R OIS WR',
  'FUJINON XF56mmF1.2 R APD',
  'FUJINON XF80mmF2.8 R LM OIS WR Macro',
];
