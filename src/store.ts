import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { LEVELS } from './curriculum';

export type Route = { name: 'world'; focus?: string } | { name: 'level'; id: string } | { name: 'notebook' };
type LevelProgress = { stars: number; done: boolean; result?: string };

type Saved = {
  progress: Record<string, LevelProgress>;
  notesPos: { x: number; y: number } | null;
  notesOpen: boolean;
  seenIntro: boolean;
};
type Runtime = {
  route: Route;
  live: Record<string, string>;      // tex strings for live note slots
  unlocked: string[];                // note unlock keys reached in this level run
  score: number;                     // 0..1 for the current level
  complete: boolean;                 // goal reached in this run
};
type Actions = {
  go: (r: Route) => void;
  setLive: (patch: Record<string, string>) => void;
  unlock: (key: string) => void;
  setScore: (s: number) => void;
  setComplete: (v: boolean) => void;
  finishLevel: (id: string, stars: number, result?: string) => void;
  setNotesPos: (p: { x: number; y: number }) => void;
  toggleNotes: () => void;
  dismissIntro: () => void;
  resetProgress: () => void;
};

const freshRun = { live: {}, unlocked: [], score: 0, complete: false };

export const useGame = create<Saved & Runtime & Actions>()(
  persist(
    (set) => ({
      progress: {}, notesPos: null, notesOpen: true, seenIntro: false,
      route: { name: 'world' }, ...freshRun,
      go: (route) => set({ route, ...freshRun }),
      setLive: (patch) => set(s => ({ live: { ...s.live, ...patch } })),
      unlock: (key) => set(s => (s.unlocked.includes(key) ? s : { unlocked: [...s.unlocked, key] })),
      setScore: (score) => set({ score }),
      setComplete: (complete) => set({ complete }),
      finishLevel: (id, stars, result) => set(s => {
        const prev = s.progress[id];
        return { progress: { ...s.progress, [id]: { done: true, stars: Math.max(stars, prev?.stars ?? 0), result: result ?? prev?.result } } };
      }),
      setNotesPos: (notesPos) => set({ notesPos }),
      toggleNotes: () => set(s => ({ notesOpen: !s.notesOpen })),
      dismissIntro: () => set({ seenIntro: true }),
      resetProgress: () => set({ progress: {} }),
    }),
    {
      name: 'gradient-isles',
      partialize: (s) => ({ progress: s.progress, notesPos: s.notesPos, notesOpen: s.notesOpen, seenIntro: s.seenIntro }),
    },
  ),
);

export const isAvailable = (progress: Record<string, LevelProgress>, id: string) => {
  const i = LEVELS.findIndex(l => l.id === id);
  return i === 0 || !!progress[LEVELS[i - 1].id]?.done;
};
export const totalStars = (progress: Record<string, LevelProgress>) =>
  Object.values(progress).reduce((a, p) => a + p.stars, 0);
