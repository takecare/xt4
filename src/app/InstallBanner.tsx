import { useState } from 'react';
import { useStored } from './storage';
import { useInstall } from './install';
import { InstallPanel } from './InstallPanel';
import { Icon } from '../components/Icon';

/**
 * One-time, dismissible prompt to install the app. Sits above the tab bar so it never covers content you are
 * reading; hidden once installed or dismissed (Settings keeps the option).
 */
export function InstallBanner() {
  const { installed, platform, canPrompt } = useInstall();
  const [dismissed, setDismissed] = useStored<boolean>('installDismissed', false);
  const [open, setOpen] = useState(false);

  // Only show where installing is possible: iPhone/iPad, or a browser offering a native prompt.
  if (installed || dismissed || (platform !== 'ios' && !canPrompt)) return null;

  return (
    <aside
      aria-label="Install the app"
      className="fixed inset-x-0 z-30 mx-auto max-w-xl px-3"
      style={{ bottom: 'calc(4.5rem + env(safe-area-inset-bottom))' }}
    >
      <div className="rounded-2xl border border-accent/60 bg-surface p-3 shadow-lg shadow-black/30">
        <div className="flex items-center gap-2">
          <img src="./icon-192.png" alt="" className="photo h-9 w-9 rounded-lg" />
          <p className="flex-1 text-sm">
            <strong>Save X-T4 as an app</strong>
            <span className="block text-muted">Full-screen, one tap away, works offline.</span>
          </p>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted"
            aria-label="Dismiss install prompt"
          >
            <Icon name="close" />
          </button>
        </div>
        {open ? (
          <div className="mt-3">
            <InstallPanel compact />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mt-2 min-h-11 w-full rounded-xl bg-accent text-sm font-semibold text-accent-fg"
          >
            {canPrompt ? 'Install' : 'Show me how'}
          </button>
        )}
      </div>
    </aside>
  );
}
