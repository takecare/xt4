import { useState, type ReactNode } from 'react';
import { useInstall } from './install';
import { AddBoxIcon, ShareIcon } from '../components/ShareIcon';

/** Install instructions or the native install button, depending on the browser. */
export function InstallPanel({ compact = false }: { compact?: boolean }) {
  const { installed, platform, canPrompt, prompt } = useInstall();
  const [result, setResult] = useState<string>();

  if (installed) {
    return <p className="text-sm">Installed: you are using X-T4 from your Home Screen. It works offline.</p>;
  }

  if (canPrompt) {
    return (
      <div className="space-y-2">
        <button
          type="button"
          onClick={async () => setResult((await prompt()) ? 'Installed.' : 'Not installed. You can try again any time.')}
          className="min-h-12 w-full rounded-xl bg-accent font-semibold text-accent-fg"
        >
          Install X-T4 app
        </button>
        {result && (
          <p role="status" className="text-sm text-muted">
            {result}
          </p>
        )}
      </div>
    );
  }

  if (platform === 'ios') {
    return (
      <div className="space-y-2 text-sm">
        <ol className="space-y-2" aria-label="Steps to add X-T4 to your Home Screen">
          <Step n={1}>
            Tap <strong>Share</strong> <ShareIcon /> in Safari’s toolbar. If you can’t see it, tap{' '}
            <strong>•••</strong> first.
          </Step>
          <Step n={2}>
            Scroll down and tap <strong>Add to Home Screen</strong> <AddBoxIcon />.
          </Step>
          <Step n={3}>
            Keep <strong>Open as Web App</strong> on if you see it, then tap <strong>Add</strong>.
          </Step>
        </ol>
        {!compact && (
          <p className="text-muted">
            The X-T4 icon then opens full-screen, without Safari’s bars, and works with no signal. Chrome and Edge on
            iPhone have the same option in their Share menu.
          </p>
        )}
      </div>
    );
  }

  return (
    <p className="text-sm">
      Use your browser’s menu and choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.
      {platform === 'desktop' && ' On a desktop it opens in its own window.'}
    </p>
  );
}

function Step({ n, children }: { n: number; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-fg">
        {n}
      </span>
      <span>{children}</span>
    </li>
  );
}
