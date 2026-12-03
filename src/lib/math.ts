// Small, dependency-free ML maths used by the levels. Everything is deterministic (seeded).

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;

export type P = { x: number; y: number };

export const mse = (pts: P[], f: (x: number) => number) => mean(pts.map(p => (p.y - f(p.x)) ** 2));

export function fitLine(pts: P[]) {
  const mx = mean(pts.map(p => p.x)), my = mean(pts.map(p => p.y));
  const num = pts.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0);
  const den = pts.reduce((s, p) => s + (p.x - mx) ** 2, 0) || 1;
  const m = num / den; return { m, b: my - m * mx };
}

export function correlation(xs: number[], ys: number[]) {
  const mx = mean(xs), my = mean(ys);
  let n = 0, dx = 0, dy = 0;
  xs.forEach((x, i) => { n += (x - mx) * (ys[i] - my); dx += (x - mx) ** 2; dy += (ys[i] - my) ** 2; });
  return n / Math.sqrt(dx * dy || 1);
}

/** Least-squares polynomial fit (tiny ridge for stability). x should be roughly in [-1, 1]. */
export function polyfit(pts: P[], deg: number, ridge = 1e-6) {
  const k = deg + 1;
  const A: number[][] = Array.from({ length: k }, () => Array(k + 1).fill(0));
  for (const p of pts) {
    const pw = Array.from({ length: k }, (_, i) => p.x ** i);
    for (let i = 0; i < k; i++) { for (let j = 0; j < k; j++) A[i][j] += pw[i] * pw[j]; A[i][k] += pw[i] * p.y; }
  }
  for (let i = 0; i < k; i++) A[i][i] += ridge;
  for (let c = 0; c < k; c++) {           // Gauss-Jordan
    let piv = c; for (let r = c + 1; r < k; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
    [A[c], A[piv]] = [A[piv], A[c]];
    const d = A[c][c] || 1e-12;
    for (let j = c; j <= k; j++) A[c][j] /= d;
    for (let r = 0; r < k; r++) if (r !== c) { const f = A[r][c]; for (let j = c; j <= k; j++) A[r][j] -= f * A[c][j]; }
  }
  const w = A.map(row => row[k]);
  return { w, f: (x: number) => w.reduce((s, wi, i) => s + wi * x ** i, 0) };
}

export const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));
export const logLoss = (pts: { x: number; y: 0 | 1 }[], w: number, b: number) =>
  mean(pts.map(p => { const q = clamp(sigmoid(w * p.x + b), 1e-6, 1 - 1e-6); return -(p.y * Math.log(q) + (1 - p.y) * Math.log(1 - q)); }));

export const fmt = (v: number, d = 2) => (Math.abs(v) < 0.005 && d === 2 ? 0 : v).toFixed(d);
export const signed = (v: number, d = 2) => (v >= 0 ? `+ ${fmt(v, d)}` : `- ${fmt(-v, d)}`);

// ---------- shared datasets ----------
export type House = { size: number; rooms: number; age: number; price: number };
/** size in 100 m², price in ₹ lakh / 10 so numbers stay small and readable. */
export function houses(n: number, seed = 7): House[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const size = 0.6 + r() * 2.2;
    const rooms = Math.max(1, Math.round(size * 1.6 + gauss(r) * 0.9));
    const age = Math.round(2 + r() * 38);
    const price = 1.2 + 2.1 * size + 0.15 * rooms - 0.012 * age + gauss(r) * 0.45;
    return { size: +size.toFixed(2), rooms, age, price: +price.toFixed(2) };
  });
}
