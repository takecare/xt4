import { Icon, type IconName } from '../components/Icon';
import { TAB_OF, type SectionId, type TabId } from './router';

const TABS: { id: TabId; label: string; icon: IconName }[] = [
  { id: 'reference', label: 'Reference', icon: 'reference' },
  { id: 'metering', label: 'Metering', icon: 'metering' },
  { id: 'wb', label: 'WB', icon: 'wb' },
  { id: 'dof', label: 'DoF', icon: 'dof' },
  { id: 'more', label: 'More', icon: 'more' },
];

export function TabBar({ active }: { active: SectionId }) {
  const activeTab = TAB_OF[active];
  return (
    <nav
      aria-label="Sections"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 backdrop-blur"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ul className="mx-auto flex max-w-xl">
        {TABS.map((t) => {
          const on = t.id === activeTab;
          return (
            <li key={t.id} className="flex-1">
              <a
                href={`#/${t.id}`}
                aria-current={on ? 'page' : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-0.5 text-xs ${
                  on ? 'font-semibold text-accent' : 'font-medium text-muted'
                }`}
              >
                {/* Active state is not colour-only: a pill behind the icon marks it (matters in the red night theme). */}
                <span className={`flex h-7 w-12 items-center justify-center rounded-full ${on ? 'bg-surface-2 ring-1 ring-accent/50' : ''}`}>
                  <Icon name={t.icon} strokeWidth={on ? 2.2 : 1.8} />
                </span>
                {t.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
