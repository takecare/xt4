import { useState } from 'react';
import { useTheme, type ThemeChoice } from '../../app/theme';
import { clearAll, useStored } from '../../app/storage';
import type { Units } from '../../lib/units';
import { MANUAL_URL } from '../../content/settings';
import { Card } from '../../components/Card';
import { Segmented } from '../../components/Segmented';
import { InstallPanel } from '../../app/InstallPanel';
import { anchorId } from '../../app/router';

export default function AppSettings() {
  const { theme, setTheme } = useTheme();
  const [units, setUnits] = useStored<Units>('units', 'metric');
  const [cleared, setCleared] = useState(false);
  return (
    <div className="space-y-3">
      <Card id={anchorId('settings', 'install')} className="space-y-3">
        <h2 className="font-semibold">Save as an app</h2>
        <InstallPanel />
      </Card>
      <Card className="space-y-2">
        <h2 className="font-semibold">Theme</h2>
        <Segmented<ThemeChoice>
          label="Theme"
          value={theme}
          onChange={setTheme}
          options={[
            { value: 'auto', label: 'Auto' },
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
            { value: 'night', label: 'Night' },
          ]}
        />
        <p className="text-sm text-muted">
          Night uses only dim red on black to keep your night vision. Turn screen brightness down too. The top-bar
          button cycles light, dark and night.
        </p>
      </Card>
      <Card className="space-y-2">
        <h2 className="font-semibold">Distance units</h2>
        <Segmented<Units>
          label="Distance units"
          value={units}
          onChange={setUnits}
          options={[
            { value: 'metric', label: 'Metres' },
            { value: 'imperial', label: 'Feet' },
          ]}
        />
      </Card>
      <Card className="space-y-2">
        <h2 className="font-semibold">Saved on this phone</h2>
        <p className="text-sm text-muted">
          Favourites, checklist ticks, DoF inputs, theme and last tab are kept in this browser only. Nothing is sent
          anywhere.
        </p>
        <button
          type="button"
          className="min-h-11 w-full rounded-xl border border-line font-medium"
          onClick={() => {
            if (confirm('Clear favourites, checklist, DoF inputs and preferences?')) {
              clearAll();
              setCleared(true);
              location.reload();
            }
          }}
        >
          {cleared ? 'Cleared' : 'Clear saved data'}
        </button>
      </Card>
      <Card className="space-y-1 text-sm text-muted">
        <h2 className="font-semibold text-fg">About</h2>
        <p>X-T4 Companion {__APP_VERSION__}. Works offline once loaded.</p>
        <p>
          Menu names follow{' '}
          <a href={MANUAL_URL} target="_blank" rel="noreferrer" className="underline">
            Fujifilm’s online X-T4 owner’s manual
          </a>
          . Not affiliated with Fujifilm.
        </p>
      </Card>
    </div>
  );
}
