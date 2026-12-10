import { useEffect } from 'react';
import { useStored } from './storage';

export type ThemeChoice = 'auto' | 'light' | 'dark' | 'night';
export const THEME_ORDER: ThemeChoice[] = ['light', 'dark', 'night'];

const THEME_COLOR: Record<Exclude<ThemeChoice, 'auto'>, string> = {
  light: '#f6f5f2',
  dark: '#111111',
  night: '#000000',
};

function resolve(t: ThemeChoice): Exclude<ThemeChoice, 'auto'> {
  if (t !== 'auto') return t;
  return matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export function useTheme() {
  const [theme, setTheme] = useStored<ThemeChoice>('theme', 'dark');
  useEffect(() => {
    const apply = () => {
      const r = resolve(theme);
      document.documentElement.dataset.theme = r;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[r]);
    };
    apply();
    if (theme !== 'auto') return;
    const mq = matchMedia('(prefers-color-scheme: light)');
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);
  const cycle = () => {
    const current = resolve(theme);
    const i = THEME_ORDER.indexOf(current);
    setTheme(THEME_ORDER[(i + 1) % THEME_ORDER.length]);
  };
  return { theme, resolved: resolve(theme), setTheme, cycle };
}
