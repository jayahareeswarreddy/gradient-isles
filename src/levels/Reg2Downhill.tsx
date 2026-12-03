import { useEffect, useMemo, useRef, useState } from 'react';
import { FastForward, RotateCcw, StepForward } from 'lucide-react';
import * as THREE from 'three';
import { C, levelById } from '../curriculum';
import { clamp, fitLine, fmt, houses, mse } from '../lib/math';
import { useGame } from '../store';
import { COL, Glow } from '../three/kit';
import { Stage } from '../three/Stage';
import { LevelShell } from '../ui/LevelShell';

const level = levelById('reg-2');
const PTS = houses(12, 11).map(h => ({ x: h.size, y: h.price }));
const BEST = fitLine(PTS);
const BEST_MSE = mse(PTS, x => BEST.m * x + BEST.b);
const loss = (m: number, b: number) => mse(PTS, x => m * x + b);
const grad = (m: number, b: number) => {
  let gm = 0, gb = 0;
  for (const p of PTS) { const r = p.y - (m * p.x + b); gm += (-2 * p.x * r) / PTS.length; gb += (-2 * r) / PTS.length; }
  return { gm, gb };
};
// landscape space: m ∈ [-1, 4] → X ∈ [-5, 5], b ∈ [-2, 6] → Z ∈ [3.5, -3.5]
const MR: [number, number] = [-1, 4], BR: [number, number] = [-2, 6];
const toX = (m: number) => -5 + ((m - MR[0]) / (MR[1] - MR[0])) * 10;
const toZ = (b: number) => 3.5 - ((b - BR[0]) / (BR[1] - BR[0])) * 7;
const toY = (l: number) => 0.9 + 1.25 * Math.log1p(l);
const RATES = [0.01, 0.02, 0.05, 0.08, 0.12, 0.16, 0.2, 0.22, 0.26, 0.3];
const START = { m: -0.5, b: 5.5 };
const GOAL = BEST_MSE * 1.15;

function Landscape() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(10, 7, 70, 50); g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute; const cols = new Float32Array(pos.count * 3); const c = new THREE.Color();
    const lo = toY(BEST_MSE), hi = toY(loss(MR[0], BR[1]));
    for (let i = 0; i < pos.count; i++) {
      const m = MR[0] + ((pos.getX(i) + 5) / 10) * (MR[1] - MR[0]);
      const b = BR[0] + ((3.5 - pos.getZ(i)) / 7) * (BR[1] - BR[0]);
      const y = toY(loss(m, b)); pos.setY(i, y);
      const t = clamp((y - lo) / (hi - lo), 0, 1);
      c.set(t < 0.5 ? '#16A34A' : '#CA8A04').lerp(new THREE.Color(t < 0.5 ? '#CA8A04' : '#B91C1C'), t < 0.5 ? t * 2 : (t - 0.5) * 2);
      cols.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3)); g.computeVertexNormals(); return g;
  }, []);
  return (
    <group>
      <mesh geometry={geo} receiveShadow castShadow><meshStandardMaterial vertexColors roughness={0.7} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={geo} position={[0, 0.01, 0]}><meshBasicMaterial color="#0B1220" wireframe transparent opacity={0.12} /></mesh>
      <mesh position={[toX(BEST.m), toY(BEST_MSE) + 0.05, toZ(BEST.b)]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.25, 0.32, 32]} /><Glow color={COL.ok} /></mesh>
    </group>
  );
}

function MiniPlot({ m, b }: { m: number; b: number }) {
  const W = 284, H = 120, sx = (x: number) => 10 + ((x - 0.4) / 2.6) * (W - 20), sy = (y: number) => H - 8 - (y / 9) * (H - 16);
  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ marginTop: 10, background: 'rgba(255,255,255,.03)', borderRadius: 10, border: '1px solid var(--edge)' }} aria-label="Current line on the data">
      {PTS.map((p, i) => <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={3.5} fill="#E6EDF7" />)}
      <line x1={sx(0.4)} y1={sy(m * 0.4 + b)} x2={sx(3)} y2={sy(m * 3 + b)} stroke="#22D3EE" strokeWidth={2.5} strokeLinecap="round" />
    </svg>
  );
}

export default function Reg2Downhill() {
  const { setLive, setScore, setComplete } = useGame();
  const [rateIdx, setRateIdx] = useState(3);
  const [state, setState] = useState({ ...START, steps: 0, trail: [START] as { m: number; b: number }[], diverged: false });
  const [reachedAt, setReachedAt] = useState<number | null>(null);
  const run = useRef(0);
  const lr = RATES[rateIdx];
  const L = loss(state.m, state.b);

  const step = (n: number) => {
    setState(s => {
      if (s.diverged) return s;
      let { m, b } = s; const trail = [...s.trail]; let steps = s.steps, diverged = false;
      for (let i = 0; i < n; i++) {
        const g = grad(m, b); m -= lr * g.gm; b -= lr * g.gb; steps++;
        if (!Number.isFinite(m) || Math.abs(m) > 30 || Math.abs(b) > 60) { diverged = true; break; }
        trail.push({ m, b });
      }
      return { m, b, steps, trail: trail.slice(-400), diverged };
    });
  };
  const runMany = () => {
    let left = 20;
    const tick = () => { step(1); left--; if (left > 0) run.current = window.setTimeout(tick, 70); };
    tick();
  };
  const reset = () => { clearTimeout(run.current); setState({ ...START, steps: 0, trail: [START], diverged: false }); };
  useEffect(() => () => clearTimeout(run.current), []);

  useEffect(() => {
    const g = grad(state.m, state.b);
    setLive({
      grad: `\\frac{\\partial\\,\\text{MSE}}{\\partial \\textcolor{${C.model}}{m}} = ${fmt(g.gm)}, \\quad \\frac{\\partial\\,\\text{MSE}}{\\partial \\textcolor{${C.param}}{b}} = ${fmt(g.gb)}`,
      lr: `\\alpha = ${lr}, \\quad \\text{step } ${state.steps}, \\quad \\text{MSE} = \\textcolor{${C.err}}{${state.diverged ? '\\infty' : fmt(L)}}`,
    });
    setScore(state.diverged ? 0 : clamp(BEST_MSE / L, 0, 1));
    if (!state.diverged && L <= GOAL && reachedAt === null) { setReachedAt(state.steps); setComplete(true); }
  }, [state, lr]); // eslint-disable-line react-hooks/exhaustive-deps

  const starScore = reachedAt === null ? 0 : reachedAt <= 80 ? 1 : reachedAt <= 140 ? 0.8 : 0.6;
  const status = state.diverged ? { text: 'Diverged! The steps were so big the ball flew out of the valley. Lower α and reset.', tone: 'bad' as const }
    : reachedAt !== null ? { text: `Reached the valley floor in ${reachedAt} steps.${reachedAt > 80 ? ' A bigger safe α gets there faster.' : ' Fast and stable!'}`, tone: 'good' as const }
      : state.steps === 0 ? { text: 'Pick a learning rate, then step. The green ring marks the lowest point.' }
        : { text: `Step ${state.steps}. Error ${fmt(L)} → target ${fmt(GOAL)}.` };

  const ballY = state.diverged ? 6 : toY(L);
  const trailPts = state.trail.filter(p => p.m >= MR[0] && p.m <= MR[1] && p.b >= BR[0] && p.b <= BR[1]).map(p => new THREE.Vector3(toX(p.m), toY(loss(p.m, p.b)) + 0.08, toZ(p.b)));

  return (
    <LevelShell level={level} status={status} starScore={starScore} meterLabel="How low is the ball?"
      result={reachedAt !== null ? `α = ${lr}, reached the bottom in ${reachedAt} steps` : undefined}
      scene={focus => (
        <Stage theme="valley" focus={focus} explorer={false}>
          <group position={[0, 0.7, 0]}>
            <Landscape />
            {trailPts.length > 1 && <primitive object={new THREE.Line(new THREE.BufferGeometry().setFromPoints(trailPts), new THREE.LineBasicMaterial({ color: '#F8FAFC' }))} />}
            <mesh position={[clamp(toX(state.m), -5.5, 5.5), ballY + 0.22, clamp(toZ(state.b), -4, 4)]} castShadow>
              <sphereGeometry args={[0.24, 24, 16]} /><Glow color={state.diverged ? COL.err : COL.model} intensity={2.6} />
            </mesh>
          </group>
        </Stage>
      )}>
      <div className="control">
        <label htmlFor="lr"><span>Learning rate α</span><b>{lr}</b></label>
        <input id="lr" type="range" min={0} max={RATES.length - 1} step={1} value={rateIdx} onChange={e => setRateIdx(+e.target.value)} />
      </div>
      <div className="row" style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <button className="btn sm" style={{ flex: 1 }} onClick={() => step(1)} disabled={state.diverged}><StepForward size={16} />Step</button>
        <button className="btn sm primary" style={{ flex: 1 }} onClick={runMany} disabled={state.diverged}><FastForward size={16} />20 steps</button>
        <button className="btn sm icon-btn" onClick={reset} aria-label="Reset ball"><RotateCcw size={16} /></button>
      </div>
      <MiniPlot m={state.diverged ? START.m : state.m} b={state.diverged ? START.b : state.b} />
    </LevelShell>
  );
}
