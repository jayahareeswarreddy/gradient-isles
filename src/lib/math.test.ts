import { describe, expect, it } from 'vitest';
import { clamp, correlation, fitLine, fmt, gauss, houses, logLoss, mean, mse, polyfit, rng, sigmoid, signed, type P } from './math';

const line = (m: number, b: number, xs: number[]): P[] => xs.map(x => ({ x, y: m * x + b }));
const noisy = (seed: number, n: number, f: (x: number) => number, sd = 0.3): P[] => {
  const r = rng(seed);
  return Array.from({ length: n }, () => { const x = r() * 2 - 1; return { x, y: f(x) + gauss(r) * sd }; });
};

describe('rng', () => {
  it('is deterministic for a seed and stays in [0, 1)', () => {
    const a = rng(42), b = rng(42);
    const xs = Array.from({ length: 1000 }, () => a());
    expect(xs).toEqual(Array.from({ length: 1000 }, () => b()));
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...xs)).toBeLessThan(1);
  });
  it('gives different streams for different seeds', () => {
    expect(rng(1)()).not.toBe(rng(2)());
  });
  it('gauss has roughly zero mean and unit spread', () => {
    const r = rng(9);
    const xs = Array.from({ length: 20000 }, () => gauss(r));
    const m = mean(xs);
    expect(m).toBeCloseTo(0, 1);
    expect(Math.sqrt(mean(xs.map(x => (x - m) ** 2)))).toBeCloseTo(1, 1);
  });
});

describe('basics', () => {
  it('clamp, mean and mse', () => {
    expect(clamp(5, 0, 1)).toBe(1);
    expect(clamp(-5, 0, 1)).toBe(0);
    expect(clamp(0.3, 0, 1)).toBe(0.3);
    expect(mean([1, 2, 3, 6])).toBe(3);
    expect(mse([{ x: 0, y: 1 }, { x: 1, y: 3 }], x => x)).toBe((1 + 4) / 2);
  });
  it('fmt and signed format for the notes', () => {
    expect(fmt(1.234)).toBe('1.23');
    expect(fmt(-0.001)).toBe('0.00');
    expect(signed(2)).toBe('+ 2.00');
    expect(signed(-0.5)).toBe('- 0.50');
  });
});

describe('fitLine (closed-form least squares)', () => {
  it('recovers an exact line', () => {
    const { m, b } = fitLine(line(2.5, -1, [-2, -1, 0, 1, 3]));
    expect(m).toBeCloseTo(2.5, 10);
    expect(b).toBeCloseTo(-1, 10);
  });

  it('agrees with gradient descent on noisy data', () => {
    const pts = noisy(3, 60, x => 1.7 * x + 0.4);
    const closed = fitLine(pts);
    let m = 0, b = 0;
    for (let i = 0; i < 5000; i++) {
      const gm = mean(pts.map(p => -2 * p.x * (p.y - (m * p.x + b))));
      const gb = mean(pts.map(p => -2 * (p.y - (m * p.x + b))));
      m -= 0.1 * gm; b -= 0.1 * gb;
    }
    expect(m).toBeCloseTo(closed.m, 4);
    expect(b).toBeCloseTo(closed.b, 4);
  });

  it('is the minimum of MSE: nudging either parameter makes it worse', () => {
    const pts = noisy(5, 40, x => -0.8 * x + 2);
    const { m, b } = fitLine(pts);
    const best = mse(pts, x => m * x + b);
    for (const [dm, db] of [[0.05, 0], [-0.05, 0], [0, 0.05], [0, -0.05]]) {
      expect(mse(pts, x => (m + dm) * x + (b + db))).toBeGreaterThan(best);
    }
  });

  it('does not blow up when every x is the same', () => {
    const { m, b } = fitLine([{ x: 1, y: 2 }, { x: 1, y: 4 }]);
    expect(Number.isFinite(m)).toBe(true);
    expect(Number.isFinite(b)).toBe(true);
  });
});

describe('correlation', () => {
  it('is +1 / -1 for perfect lines and about 0 for noise', () => {
    const xs = [1, 2, 3, 4, 5];
    expect(correlation(xs, xs.map(x => 3 * x + 1))).toBeCloseTo(1, 10);
    expect(correlation(xs, xs.map(x => -2 * x))).toBeCloseTo(-1, 10);
    const r = rng(11);
    const a = Array.from({ length: 5000 }, () => r()), c = Array.from({ length: 5000 }, () => r());
    expect(Math.abs(correlation(a, c))).toBeLessThan(0.05);
  });
  it('returns 0 instead of NaN for a constant series', () => {
    expect(correlation([1, 2, 3], [5, 5, 5])).toBe(0);
  });
});

describe('polyfit', () => {
  it('recovers the coefficients of an exact cubic', () => {
    const f = (x: number) => 0.5 - 1.2 * x + 2 * x ** 2 + 0.7 * x ** 3;
    const pts = Array.from({ length: 21 }, (_, i) => { const x = -1 + i / 10; return { x, y: f(x) }; });
    const { w, f: fit } = polyfit(pts, 3);
    [0.5, -1.2, 2, 0.7].forEach((c, i) => expect(w[i]).toBeCloseTo(c, 4));
    expect(fit(0.33)).toBeCloseTo(f(0.33), 4);
  });

  it('degree 1 matches the closed-form line', () => {
    const pts = noisy(8, 50, x => 0.9 * x - 0.3);
    const { w } = polyfit(pts, 1);
    const { m, b } = fitLine(pts);
    expect(w[1]).toBeCloseTo(m, 4);
    expect(w[0]).toBeCloseTo(b, 4);
  });

  it('a higher degree never has more training error (overfitting setup)', () => {
    const pts = noisy(13, 15, x => Math.sin(3 * x));
    const errs = [1, 3, 6, 9].map(d => { const { f } = polyfit(pts, d); return mse(pts, f); });
    for (let i = 1; i < errs.length; i++) expect(errs[i]).toBeLessThanOrEqual(errs[i - 1] + 1e-9);
  });
});

describe('sigmoid and log loss', () => {
  it('sigmoid is centred at 0.5 and symmetric', () => {
    expect(sigmoid(0)).toBe(0.5);
    expect(sigmoid(3) + sigmoid(-3)).toBeCloseTo(1, 12);
    expect(sigmoid(50)).toBeLessThanOrEqual(1);
  });

  it('log loss is ln 2 for a coin-flip model and small for a confident correct one', () => {
    const pts = [{ x: -1, y: 0 as const }, { x: 1, y: 1 as const }];
    expect(logLoss(pts, 0, 0)).toBeCloseTo(Math.LN2, 10);
    expect(logLoss(pts, 10, 0)).toBeLessThan(0.001);
    expect(logLoss(pts, -10, 0)).toBeGreaterThan(5);
  });

  it('stays finite when the model is certain and wrong', () => {
    expect(Number.isFinite(logLoss([{ x: 1, y: 0 }], 1000, 0))).toBe(true);
  });
});

describe('houses dataset', () => {
  it('is deterministic and price grows with size', () => {
    const a = houses(200), b = houses(200);
    expect(a).toEqual(b);
    expect(houses(5, 1)).not.toEqual(houses(5, 2));
    expect(correlation(a.map(h => h.size), a.map(h => h.price))).toBeGreaterThan(0.8);
    for (const h of a) { expect(h.rooms).toBeGreaterThanOrEqual(1); expect(h.age).toBeGreaterThanOrEqual(2); }
  });
});
