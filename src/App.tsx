import { Suspense, lazy, useEffect, type ComponentType, type LazyExoticComponent } from 'react';
import { useGame } from './store';
import { WorldMap } from './world/WorldMap';
import { Notebook } from './notes/Notebook';

const LEVEL_VIEWS: Record<string, LazyExoticComponent<ComponentType>> = {
  'basics-1': lazy(() => import('./levels/Basics').then(m => ({ default: m.Basics1 }))),
  'basics-2': lazy(() => import('./levels/Basics').then(m => ({ default: m.Basics2 }))),
  'basics-3': lazy(() => import('./levels/Basics').then(m => ({ default: m.Basics3 }))),
  'data-1': lazy(() => import('./levels/Data1MeetData')),
  'data-2': lazy(() => import('./levels/Data2Pattern')),
  'data-3': lazy(() => import('./levels/Data3Split')),
  'reg-1': lazy(() => import('./levels/Reg1FitLine')),
  'reg-2': lazy(() => import('./levels/Reg2Downhill')),
  'reg-3': lazy(() => import('./levels/Reg3Wiggly')),
  'cls-1': lazy(() => import('./levels/Cls1Border')),
  'cls-2': lazy(() => import('./levels/Cls2Sigmoid')),
  'cls-3': lazy(() => import('./levels/Cls3Threshold')),
};

function Loading() {
  return <div style={{ position: 'fixed', inset: 0, display: 'grid', placeItems: 'center', color: 'var(--muted)' }}>Flying there…</div>;
}

export default function App() {
  const route = useGame(s => s.route);
  const syncFromHash = useGame(s => s.syncFromHash);
  useEffect(() => { window.addEventListener('hashchange', syncFromHash); return () => window.removeEventListener('hashchange', syncFromHash); }, [syncFromHash]);
  if (route.name === 'notebook') return <Notebook />;
  if (route.name === 'level') {
    const View = LEVEL_VIEWS[route.id];
    return <Suspense fallback={<Loading />}><View key={route.id} /></Suspense>;
  }
  return <WorldMap key={route.name === 'world' ? route.focus ?? '' : ''} />;
}
