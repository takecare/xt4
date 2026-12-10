import { useEffect, useMemo, useRef, useState } from 'react';
import { createSearcher } from '../lib/search';
import { Icon } from '../components/Icon';
import { navigate } from './router';

export function SearchOverlay({ onClose }: { onClose: () => void }) {
  const search = useMemo(() => createSearcher(), []);
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const results = useMemo(() => search(q), [q, search]);

  useEffect(() => {
    input.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const go = (route: string) => {
    onClose();
    navigate(route);
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Search" className="fixed inset-0 z-40 flex flex-col bg-bg">
      <div className="mx-auto w-full max-w-xl" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <form
          className="flex items-center gap-2 border-b border-line p-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (results[0]) go(results[0].route);
          }}
        >
          <Icon name="search" className="ml-2 text-muted" />
          <input
            ref={input}
            type="search"
            enterKeyHint="go"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Settings, menu paths, topics…"
            aria-label="Search"
            className="h-11 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
          />
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-full active:bg-surface-2"
            aria-label="Close search"
          >
            <Icon name="close" />
          </button>
        </form>
      </div>
      <div className="mx-auto w-full max-w-xl flex-1 overflow-y-auto px-2 pb-8">
        {q.trim().length >= 2 && results.length === 0 && (
          <p className="p-6 text-center text-muted">Nothing found for “{q}”.</p>
        )}
        {q.trim().length < 2 && (
          <p className="p-6 text-center text-sm text-muted">
            Try “spot”, “film simulation”, “hyperfocal” or a menu name like “SHUTTER TYPE”.
          </p>
        )}
        <ul aria-label="Results">
          {results.map((r) => (
            <li key={r.route}>
              <a
                href={`#${r.route}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(r.route);
                }}
                className="block min-h-11 rounded-xl px-3 py-2.5 active:bg-surface-2"
              >
                <span className="block font-medium">{r.title}</span>
                {r.path && <span className="menu-path block text-muted">{r.path}</span>}
                <span className="block text-xs text-muted">{r.section}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
