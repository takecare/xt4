import { useEffect, useState } from 'react';
import { load, save } from './storage';

export type TabId = 'reference' | 'metering' | 'wb' | 'dof' | 'more';
export type SectionId = 'reference' | 'metering' | 'wb' | 'dof' | 'more' | 'composition' | 'lenses' | 'settings';

export interface Route {
  section: SectionId;
  /** Card or topic inside the section, e.g. "photometry". */
  sub?: string;
  raw: string;
}

const SECTIONS: SectionId[] = ['reference', 'metering', 'wb', 'dof', 'more', 'composition', 'lenses', 'settings'];

export const TAB_OF: Record<SectionId, TabId> = {
  reference: 'reference',
  metering: 'metering',
  wb: 'wb',
  dof: 'dof',
  more: 'more',
  composition: 'more',
  lenses: 'more',
  settings: 'more',
};

export function parseHash(hash: string): Route {
  const raw = hash.replace(/^#/, '') || '/reference';
  const [, section, sub] = raw.split('/');
  const s = (SECTIONS as string[]).includes(section) ? (section as SectionId) : 'reference';
  return { section: s, sub: sub ? decodeURIComponent(sub) : undefined, raw };
}

/** href for a route, e.g. href('dof', 'zone') → "#/dof/zone". */
export function href(section: SectionId, sub?: string): string {
  return `#/${section}${sub ? `/${encodeURIComponent(sub)}` : ''}`;
}

export function navigate(to: string): void {
  const target = to.startsWith('#') ? to : `#${to}`;
  if (location.hash === target) {
    // Same route: still re-trigger scrolling to the card.
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    location.hash = target;
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => {
    if (!location.hash || location.hash === '#' || location.hash === '#/') {
      const last = load<string>('lastRoute', '/reference');
      history.replaceState(null, '', `#${last}`);
    }
    return parseHash(location.hash);
  });
  useEffect(() => {
    save('lastRoute', `/${route.section}`);
  }, [route.section]);
  useEffect(() => {
    const onHash = () => setRoute(parseHash(location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  return route;
}

/** DOM id for a card or topic inside a section. */
export function anchorId(section: SectionId, sub: string): string {
  return `${section}-${sub}`;
}
