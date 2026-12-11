import { href } from '../../app/router';
import { Icon, type IconName } from '../../components/Icon';

const LINKS: { to: string; icon: IconName; title: string; sub: string }[] = [
  { to: href('composition'), icon: 'composition', title: 'Composition', sub: 'Verticals, layering, leading lines, light' },
  { to: href('lenses'), icon: 'lens', title: 'Lenses', sub: 'My lenses, name decoder, focal lengths, f-numbers' },
  { to: href('settings'), icon: 'settings', title: 'Settings', sub: 'Install as an app, theme, units, saved data' },
];

const QUICK: { to: string; title: string }[] = [
  { to: href('settings', 'install'), title: 'Save as an app' },
  { to: href('dof', 'zone'), title: 'Zone focus (7Artisans)' },
  { to: href('lenses', 'decoder'), title: 'Lens name decoder' },
  { to: href('lenses', 'focal'), title: 'Focal length on APS-C' },
  { to: href('composition', 'verticals'), title: 'Verticals and keystone' },
  { to: href('metering', 'equivalent'), title: 'Equivalent exposures' },
  { to: href('reference', 'checklist'), title: 'Quick-start checklist' },
];

export default function More() {
  return (
    <div className="space-y-4">
      <ul className="overflow-hidden rounded-2xl border border-line bg-surface">
        {LINKS.map((l) => (
          <li key={l.to} className="border-b border-line last:border-0">
            <a href={l.to} className="flex min-h-16 items-center gap-3 px-4 py-3 active:bg-surface-2">
              <Icon name={l.icon} className="text-accent" />
              <span className="flex-1">
                <span className="block font-medium">{l.title}</span>
                <span className="block text-sm text-muted">{l.sub}</span>
              </span>
              <Icon name="chevron" className="text-muted" />
            </a>
          </li>
        ))}
      </ul>
      <div>
        <h2 className="px-1 pb-2 text-sm font-medium text-muted">Jump to</h2>
        <div className="grid grid-cols-2 gap-2">
          {QUICK.map((q) => (
            <a key={q.to} href={q.to} className="flex min-h-14 items-center rounded-xl border border-line bg-surface px-3 text-sm">
              {q.title}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
