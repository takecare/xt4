import { lazy, Suspense, useState } from 'react';
import { useRoute, type SectionId } from './router';
import { useTheme } from './theme';
import { TopBar } from './TopBar';
import { TabBar } from './TabBar';
import { InstallBanner } from './InstallBanner';
import { Reference } from '../sections/reference/Reference';
import { useLanding } from '../components/useLanding';

const SearchOverlay = lazy(() => import('./SearchOverlay').then((m) => ({ default: m.SearchOverlay })));
const Metering = lazy(() => import('../sections/metering/Metering'));
const WhiteBalance = lazy(() => import('../sections/wb/WhiteBalance'));
const Dof = lazy(() => import('../sections/dof/Dof'));
const More = lazy(() => import('../sections/more/More'));
const Composition = lazy(() => import('../sections/composition/Composition'));
const Lenses = lazy(() => import('../sections/lenses/Lenses'));
const AppSettings = lazy(() => import('../sections/more/AppSettings'));

const TITLES: Record<SectionId, string> = {
  reference: 'Quick reference',
  metering: 'Metering',
  wb: 'White balance',
  dof: 'Depth of field',
  more: 'More',
  composition: 'Composition',
  lenses: 'Lenses',
  settings: 'Settings',
};

export function App() {
  const route = useRoute();
  const theme = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  const isSub = route.section === 'composition' || route.section === 'lenses' || route.section === 'settings';

  return (
    <div className="mx-auto min-h-dvh max-w-xl">
      <TopBar
        title={TITLES[route.section]}
        backTo={isSub ? '#/more' : undefined}
        onSearch={() => setSearchOpen(true)}
        theme={theme.resolved}
        onTheme={theme.cycle}
      />
      <main
        id="main"
        className="px-3 pt-2"
        style={{ paddingBottom: 'calc(5.5rem + env(safe-area-inset-bottom))' }}
      >
        <Suspense fallback={<p className="p-6 text-center text-muted">Loading…</p>}>
          <Screen section={route.section} route={route} />
        </Suspense>
      </main>
      <TabBar active={route.section} />
      {route.section !== 'settings' && <InstallBanner />}
      {searchOpen && (
        <Suspense fallback={null}>
          <SearchOverlay onClose={() => setSearchOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}

function Screen({ section, route }: { section: SectionId; route: ReturnType<typeof useRoute> }) {
  useLanding(route);
  switch (section) {
    case 'reference':
      return <Reference />;
    case 'metering':
      return <Metering />;
    case 'wb':
      return <WhiteBalance />;
    case 'dof':
      return <Dof />;
    case 'more':
      return <More />;
    case 'composition':
      return <Composition />;
    case 'lenses':
      return <Lenses />;
    case 'settings':
      return <AppSettings />;
  }
}
