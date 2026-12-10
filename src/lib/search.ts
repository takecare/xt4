import Fuse from 'fuse.js';
import { SETTINGS, REFERENCE_GROUPS } from '../content/settings';
import { METER_MODES, SCENES } from '../content/metering';
import { WB_MODES } from '../content/wb';
import { COMPOSITION } from '../content/composition';
import { MY_LENSES } from '../content/lenses';

export interface SearchEntry {
  /** Hash route, e.g. "/reference/photometry". */
  route: string;
  title: string;
  /** Camera menu path, when there is one. */
  path?: string;
  section: string;
  text: string;
  keywords?: string;
}

/** Build the search index from the same content files the screens render. */
export function buildIndex(): SearchEntry[] {
  const groupTitle = Object.fromEntries(REFERENCE_GROUPS.map((g) => [g.id, g.title]));
  const entries: SearchEntry[] = [];

  for (const s of SETTINGS) {
    entries.push({
      route: `/reference/${s.id}`,
      title: s.name,
      path: s.path,
      section: `Reference · ${groupTitle[s.group]}`,
      text: [s.what, s.why, s.start, ...(s.options ?? [])].join(' '),
      keywords: (s.keywords ?? []).join(' '),
    });
  }

  for (const m of METER_MODES) {
    entries.push({
      route: `/metering/${m.id}`,
      title: `${m.name} metering`,
      path: 'SHOOTING SETTING > PHOTOMETRY',
      section: 'Metering',
      text: `${m.reads} ${m.use} ${m.watch}`,
      keywords: 'metering photometry meter',
    });
  }
  for (const s of SCENES) {
    entries.push({
      route: `/metering/scene-${s.id}`,
      title: `Scene: ${s.name}`,
      section: 'Metering · Which mode?',
      text: `${s.mode} ${s.compensation} ${s.why} ${s.tip ?? ''}`,
      keywords: 'scene exposure compensation',
    });
  }
  entries.push(
    topic('/metering/interlock', 'Interlock spot AE & focus area', 'Metering', 'Spot exposure follows the focus square; white balance does not.', 'spot focus point', 'AF/MF SETTING > INTERLOCK SPOT AE & FOCUS AREA'),
    topic('/metering/compensation', 'Exposure compensation guide', 'Metering', 'Which way to turn the dial for bright and dark scenes.', 'ev brighter darker plus minus'),
    topic('/metering/histogram', 'Reading the histogram', 'Metering', 'Left black, right white; check the edges for clipping.', 'clipping highlights shadows expose to the right'),
    topic('/metering/equivalent', 'Equivalent exposures', 'Metering', 'Trade aperture, shutter and ISO while keeping brightness the same.', 'reciprocity stops exposure triangle'),
  );

  for (const w of WB_MODES) {
    entries.push({
      route: `/wb/${w.id}`,
      title: `${w.name} white balance`,
      path: 'IMAGE QUALITY SETTING > WHITE BALANCE',
      section: 'White balance',
      text: w.when,
      keywords: 'wb white balance',
    });
  }
  entries.push(
    topic('/wb/kelvin', 'Kelvin scale', 'White balance', 'Colour temperature from 2,500 to 10,000 K: candle, tungsten, daylight, overcast, shade.', 'colour temperature color temperature k'),
    topic('/wb/shift', 'WB shift grid', 'White balance', 'Shift R and B from −9 to +9 to fine-tune a white balance.', 'fine tune tint cast'),
    topic('/wb/custom', 'Custom white balance with a grey card', 'White balance', 'Measure white balance from a white or grey card.', 'grey card gray card custom measure'),
    topic('/wb/raw', 'RAW and white balance', 'White balance', 'Shooting RAW means white balance can be fixed later.', 'raw'),
  );

  entries.push(
    topic('/dof', 'Depth-of-field simulator', 'DoF', 'Near and far limits, total depth of field and hyperfocal distance for your lens.', 'dof depth of field hyperfocal focus distance'),
    topic('/dof/zone', 'Zone focus', 'DoF', 'Pick an aperture and get the hyperfocal distance and near limit to set on the 7Artisans scale.', 'zone focusing hyperfocal street pre-focus'),
    topic('/dof/blur', 'Background blur preview', 'DoF', 'How soft the background gets at your settings.', 'bokeh blur background'),
  );

  for (const c of COMPOSITION) {
    entries.push({
      route: `/composition/${c.id}`,
      title: c.title,
      path: c.camera,
      section: 'Composition',
      text: `${c.doThis} ${c.points.join(' ')}`,
      keywords: 'composition',
    });
  }

  for (const l of MY_LENSES) {
    entries.push({
      route: `/lenses/${l.id}`,
      title: l.fullName,
      section: 'Lenses · My lenses',
      text: `${l.role} ${l.bestFor.join(' ')} ${l.tips.join(' ')}`,
      keywords: 'lens my lenses',
    });
  }
  entries.push(
    topic('/lenses/decoder', 'Lens name decoder', 'Lenses', 'What XF, XC, R, LM, OIS, WR and Mark II mean.', 'xf xc r lm ois wr apd mark'),
    topic('/lenses/markings', 'Barrel markings', 'Lenses', 'Aperture ring and A position, distance scale, DoF scale, filter thread.', 'aperture ring distance scale filter thread'),
    topic('/lenses/focal', 'Focal length on APS-C', 'Lenses', 'Field of view of common focal lengths and full-frame equivalents.', 'crop factor field of view angle equivalent'),
    topic('/lenses/fnumbers', 'What f-numbers mean', 'Lenses', 'Light, depth of field, constant versus variable maximum aperture.', 'aperture f-stop stops'),
    topic('/settings', 'App settings', 'More', 'Theme (light, dark, night red) and units (metres, feet).', 'theme dark mode night red units metres feet'),
  );

  return entries;
}

function topic(route: string, title: string, section: string, text: string, keywords = '', path?: string): SearchEntry {
  return { route, title, section, text, keywords, path };
}

export function createSearcher(entries: SearchEntry[] = buildIndex()) {
  const fuse = new Fuse(entries, {
    keys: [
      { name: 'title', weight: 3 },
      { name: 'keywords', weight: 2 },
      { name: 'path', weight: 1.5 },
      { name: 'text', weight: 1 },
    ],
    threshold: 0.35,
    ignoreLocation: true,
    minMatchCharLength: 2,
    includeScore: true,
  });
  return (query: string, limit = 20): SearchEntry[] => {
    const q = query.trim();
    if (q.length < 2) return [];
    return fuse.search(q, { limit }).map((r) => r.item);
  };
}
