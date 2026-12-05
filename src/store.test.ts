// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { LEVELS, REGIONS } from './curriculum';
import { hashToRoute, isAvailable, routeToHash, totalStars, useGame, type Route } from './store';

const [first, second, third] = LEVELS;

beforeEach(() => {
  localStorage.clear();
  window.location.hash = '';
  useGame.setState({ progress: {}, route: { name: 'world' }, cameFrom: null, live: {}, score: 0, complete: false });
});

describe('finishLevel', () => {
  it('marks the level done with its stars and result', () => {
    useGame.getState().finishLevel(first.id, 2, 'r = 0.9');
    expect(useGame.getState().progress[first.id]).toEqual({ done: true, stars: 2, result: 'r = 0.9' });
  });

  it('keeps the best stars and the last known result on a replay', () => {
    const { finishLevel } = useGame.getState();
    finishLevel(first.id, 3, 'best run');
    finishLevel(first.id, 1);
    expect(useGame.getState().progress[first.id]).toMatchObject({ stars: 3, result: 'best run' });
  });
});

describe('skipLevel', () => {
  it('marks the level done with no stars and a skipped flag', () => {
    useGame.getState().skipLevel(first.id);
    expect(useGame.getState().progress[first.id]).toEqual({ done: true, stars: 0, skipped: true });
  });

  it('does not wipe out a level that was already played', () => {
    const { finishLevel, skipLevel } = useGame.getState();
    finishLevel(first.id, 3);
    skipLevel(first.id);
    expect(useGame.getState().progress[first.id]).toMatchObject({ stars: 3 });
    expect(useGame.getState().progress[first.id].skipped).toBeUndefined();
  });

  it('playing a skipped level later replaces the skip', () => {
    const { finishLevel, skipLevel } = useGame.getState();
    skipLevel(first.id);
    finishLevel(first.id, 2);
    expect(useGame.getState().progress[first.id]).toEqual({ done: true, stars: 2, result: undefined });
  });
});

describe('availability and stars', () => {
  it('only the first level is open at the start', () => {
    const { progress } = useGame.getState();
    expect(isAvailable(progress, first.id)).toBe(true);
    expect(isAvailable(progress, second.id)).toBe(false);
  });

  it('finishing or skipping a level unlocks the next one only', () => {
    useGame.getState().skipLevel(first.id);
    const { progress } = useGame.getState();
    expect(isAvailable(progress, second.id)).toBe(true);
    expect(isAvailable(progress, third.id)).toBe(false);
  });

  it('totalStars adds stars and counts skips as zero', () => {
    const { finishLevel, skipLevel } = useGame.getState();
    finishLevel(first.id, 3); finishLevel(second.id, 2); skipLevel(third.id);
    expect(totalStars(useGame.getState().progress)).toBe(5);
  });

  it('resetProgress clears everything', () => {
    useGame.getState().finishLevel(first.id, 3);
    useGame.getState().resetProgress();
    expect(useGame.getState().progress).toEqual({});
  });
});

describe('routes', () => {
  it('round-trips every route through the URL hash', () => {
    const routes: Route[] = [
      { name: 'world' },
      { name: 'notebook' },
      ...REGIONS.map(r => ({ name: 'world' as const, focus: r.id })),
      ...LEVELS.map(l => ({ name: 'level' as const, id: l.id })),
    ];
    for (const r of routes) expect(hashToRoute(routeToHash(r))).toEqual(r);
  });

  it('falls back to the world map for unknown or empty hashes', () => {
    for (const h of ['', '#', '#/', '#/level/nope', '#/island/atlantis', '#/garbage']) expect(hashToRoute(h)).toEqual({ name: 'world' });
  });

  it('go() updates the hash, remembers where we came from and resets the run', () => {
    useGame.setState({ live: { a: 'x' }, score: 0.8, complete: true });
    useGame.getState().go({ name: 'level', id: second.id });
    const s = useGame.getState();
    expect(window.location.hash).toBe(`#/level/${second.id}`);
    expect(s.cameFrom).toEqual({ name: 'world' });
    expect(s).toMatchObject({ live: {}, score: 0, complete: false });
  });
});

describe('persistence', () => {
  it('saves progress but not the per-run state', () => {
    useGame.getState().finishLevel(first.id, 2);
    useGame.getState().setScore(0.5);
    const saved = JSON.parse(localStorage.getItem('gradient-isles')!).state;
    expect(saved.progress[first.id].stars).toBe(2);
    expect(saved).not.toHaveProperty('score');
    expect(saved).not.toHaveProperty('route');
    expect(saved).not.toHaveProperty('live');
  });
});
