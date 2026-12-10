import { useEffect } from 'react';
import type { Route } from '../app/router';
import { anchorId } from '../app/router';

/** When the route names a card, scroll to it, open any enclosing <details>, and flash it. */
export function useLanding(route: Route) {
  useEffect(() => {
    if (!route.sub) {
      window.scrollTo({ top: 0 });
      return;
    }
    const id = anchorId(route.section, route.sub);
    const go = () => {
      const el = document.getElementById(id);
      if (!el) return false;
      let p: HTMLElement | null = el;
      while (p) {
        if (p instanceof HTMLDetailsElement) p.open = true;
        p = p.parentElement;
      }
      el.scrollIntoView({ block: 'start' });
      el.classList.remove('landed');
      void el.offsetWidth;
      el.classList.add('landed');
      return true;
    };
    // Sections load lazily: retry for up to ~1 s until the card exists.
    let tries = 0;
    let frame = 0;
    const attempt = () => {
      if (go()) return;
      if (++tries > 60) {
        // A sub-route without a card (e.g. a mode like #/dof/zone): show the top of the screen.
        window.scrollTo({ top: 0 });
        return;
      }
      frame = requestAnimationFrame(attempt);
    };
    attempt();
    return () => cancelAnimationFrame(frame);
  }, [route]);
}
