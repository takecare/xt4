import { Icon } from '../components/Icon';

const THEME_LABEL = { light: 'Light theme', dark: 'Dark theme', night: 'Night (red) theme' } as const;
const THEME_ICON = { light: 'sun', dark: 'moon', night: 'night' } as const;

export function TopBar({
  title,
  backTo,
  onSearch,
  theme,
  onTheme,
}: {
  title: string;
  backTo?: string;
  onSearch: () => void;
  theme: 'light' | 'dark' | 'night';
  onTheme: () => void;
}) {
  const btn = 'flex h-11 w-11 items-center justify-center rounded-full text-fg active:bg-surface-2';
  return (
    <header
      className="sticky top-0 z-20 border-b border-line bg-bg/95 backdrop-blur"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="flex h-14 items-center gap-1 px-2">
        {backTo ? (
          <a href={backTo} className={btn} aria-label="Back to More">
            <Icon name="back" />
          </a>
        ) : (
          <span className="w-2" />
        )}
        <h1 className="flex-1 truncate text-lg font-semibold">{title}</h1>
        <button type="button" className={btn} onClick={onSearch} aria-label="Search settings and topics">
          <Icon name="search" />
        </button>
        <button
          type="button"
          className={btn}
          onClick={onTheme}
          aria-label={`${THEME_LABEL[theme]}. Switch theme`}
          title={THEME_LABEL[theme]}
        >
          <Icon name={THEME_ICON[theme]} />
        </button>
      </div>
    </header>
  );
}
