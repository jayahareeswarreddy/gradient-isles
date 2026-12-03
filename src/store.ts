import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { LEVELS, REGIONS } from './curriculum';

export type Route = { name: 'world'; focus?: string } | { name: 'level'; id: string } | { name: 'notebook' };
type LevelProgress = { stars: number; done: boolean; result?: string; skipped?: boolean };

type Saved = {
  progress: Record<string, LevelProgress>;
  notesPos: { x: number; y: number } | null;
  notesOpen: boolean;
  notesW: number | null;
  seenIntro: boolean;
};
type Runtime = {
  route: Route;
  cameFrom: Route | null;            // previous page inside the app, for Back buttons
  live: Record<string, string>;      // tex strings for live note slots
  score: number;                     // 0..1 for the current level
  complete: boolean;                 // goal reached in this run
};
type Actions = {
  go: (r: Route) => void;
  back: () => void;
  syncFromHash: () => void;
  setLive: (patch: Record<string, string>) => void;
  setScore: (s: number) => void;
  setComplete: (v: boolean) => void;
  finishLevel: (id: string, stars: number, result?: string) => void;
  skipLevel: (id: string) => void;
  setNotesPos: (p: { x: number; y: number }) => void;
  setNotesW: (w: number) => void;
  toggleNotes: () => void;
  dismissIntro: () => void;
  resetProgress: () => void;
};

const freshRun = { live: {}, score: 0, complete: false };

/** The current page lives in the URL hash so a refresh (or the Back button) keeps the learner where they were. */
export function routeToHash(r: Route) {
  if (r.name === 'level') return `#/level/${r.id}`;
  if (r.name === 'notebook') return '#/notebook';
  return r.focus ? `#/island/${r.focus}` : '#/';
}
export function hashToRoute(h: string): Route {
  const [, kind, id] = h.replace(/^#/, '').split('/');
  if (kind === 'level' && LEVELS.some(l => l.id === id)) return { name: 'level', id };
  if (kind === 'notebook') return { name: 'notebook' };
  if (kind === 'island' && REGIONS.some(r => r.id === id)) return { name: 'world', focus: id };
  return { name: 'world' };
}

export const useGame = create<Saved & Runtime & Actions>()(
  persist(
    (set) => ({
      progress: {}, notesPos: null, notesOpen: true, notesW: null, seenIntro: false,
      route: hashToRoute(window.location.hash), cameFrom: null, ...freshRun,
      back: () => { if (useGame.getState().cameFrom) window.history.back(); else useGame.getState().go({ name: 'world' }); },
      go: (route) => { set(s => ({ route, cameFrom: s.route, ...freshRun })); const h = routeToHash(route); if (window.location.hash !== h) window.location.hash = h; },
      syncFromHash: () => set(s => { const r = hashToRoute(window.location.hash); return routeToHash(r) === routeToHash(s.route) ? s : { route: r, cameFrom: s.route, ...freshRun }; }),
      setLive: (patch) => set(s => ({ live: { ...s.live, ...patch } })),
      setScore: (score) => set({ score }),
      setComplete: (complete) => set({ complete }),
      finishLevel: (id, stars, result) => set(s => {
        const prev = s.progress[id];
        return { progress: { ...s.progress, [id]: { done: true, stars: Math.max(stars, prev?.stars ?? 0), result: result ?? prev?.result } } };
      }),
      // already-known topic: unlock what comes next without stars; playing it later replaces this
      skipLevel: (id) => set(s => (s.progress[id]?.done ? s : { progress: { ...s.progress, [id]: { done: true, stars: 0, skipped: true } } })),
      setNotesPos: (notesPos) => set({ notesPos }),
      setNotesW: (notesW) => set({ notesW }),
      toggleNotes: () => set(s => ({ notesOpen: !s.notesOpen })),
      dismissIntro: () => set({ seenIntro: true }),
      resetProgress: () => set({ progress: {} }),
    }),
    {
      name: 'gradient-isles',
      partialize: (s) => ({ progress: s.progress, notesPos: s.notesPos, notesOpen: s.notesOpen, notesW: s.notesW, seenIntro: s.seenIntro }),
    },
  ),
);

export const isAvailable = (progress: Record<string, LevelProgress>, id: string) => {
  const i = LEVELS.findIndex(l => l.id === id);
  return i === 0 || !!progress[LEVELS[i - 1].id]?.done;
};
export const totalStars = (progress: Record<string, LevelProgress>) =>
  Object.values(progress).reduce((a, p) => a + p.stars, 0);
