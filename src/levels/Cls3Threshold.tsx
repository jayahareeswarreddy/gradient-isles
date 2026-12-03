import { useEffect, useMemo, useState } from 'react';
import { C, levelById } from '../curriculum';
import { clamp, fmt, rng } from '../lib/math';
import { useGame } from '../store';
import { COL } from '../three/kit';
import { Board, Handle, Segment, Stage, boardMap } from '../three/Stage';
import { Dot, Shroom } from '../three/viz';
import { LevelShell } from '../ui/LevelShell';

const level = levelById('cls-3');
const r = rng(91);
const beta = (a: number) => { const u = r(), v = r(); return clamp(a ? 1 - Math.pow(u, 1.7) * 0.75 * (0.6 + v * 0.4) : Math.pow(u, 1.7) * 0.8 * (0.6 + v * 0.4), 0.01, 0.99); };
type M = { p: number; c: 0 | 1; row: number };
const DATA: M[] = [
  ...Array.from({ length: 20 }, (_, i) => ({ p: beta(1), c: 1 as const, row: 0.6 + (i % 5) * 0.08 })),
  ...Array.from({ length: 24 }, (_, i) => ({ p: beta(0), c: 0 as const, row: 0.06 + (i % 5) * 0.08 })),
];
const MAP = boardMap([0, 1], [0, 1]);
const stats = (t: number) => {
  let tp = 0, fp = 0, fn = 0, tn = 0;
  for (const d of DATA) { const yes = d.p >= t; if (yes && d.c) tp++; else if (yes) fp++; else if (d.c) fn++; else tn++; }
  return { tp, fp, fn, tn, precision: tp / Math.max(1, tp + fp), recall: tp / Math.max(1, tp + fn) };
};
const BEST_P = Math.max(...Array.from({ length: 101 }, (_, i) => stats(i / 100)).filter(s => s.recall >= 0.95).map(s => s.precision));

export default function Cls3Threshold() {
  const { setLive, setScore, setComplete } = useGame();
  const [t, setT] = useState(0.8);
  const s = useMemo(() => stats(t), [t]);
  const ok = s.recall >= 0.95;
  const score = ok ? clamp(s.precision / BEST_P, 0, 1) : s.recall * 0.6;
  const [best, setBest] = useState(0);

  useEffect(() => {
    setScore(score); setBest(b => Math.max(b, score));
    if (ok && s.precision >= BEST_P - 0.02) setComplete(true);
    setLive({
      cm: `\\begin{array}{c|cc} & \\text{flag toxic} & \\text{call safe} \\\\ \\hline \\text{toxic} & TP = ${s.tp} & \\textcolor{${C.err}}{FN = ${s.fn}} \\\\ \\text{safe} & FP = ${s.fp} & TN = ${s.tn} \\end{array}`,
      pr: `t = ${fmt(t)}: \\quad \\text{precision} = ${fmt(s.precision)}, \\quad \\text{recall} = \\textcolor{${C.model}}{${fmt(s.recall)}}`,
    });
  }, [t]); // eslint-disable-line react-hooks/exhaustive-deps

  const status = !ok ? { text: `Recall ${Math.round(s.recall * 100)}%: ${s.fn} toxic mushroom${s.fn === 1 ? '' : 's'} would be eaten! Lower the threshold.`, tone: 'bad' as const }
    : s.precision >= BEST_P - 0.02 ? { text: `Safe and sharp: recall ${Math.round(s.recall * 100)}%, precision ${Math.round(s.precision * 100)}%.`, tone: 'good' as const }
      : { text: `Safe, but ${s.fp} good mushrooms get thrown away. Can you raise the threshold a bit?` };

  return (
    <LevelShell level={level} status={status} starScore={best} meterLabel="Safety and sharpness"
      result={`threshold ${fmt(t)} · recall ${fmt(s.recall)} · precision ${fmt(s.precision)}`}
      scene={focus => (
        <Stage theme="forest" focus={focus}>
          <Board xLabel="Model's p(toxic)" yLabel="Truth" grid={[10, 2]} />
          <mesh position={[(MAP.X(t) + MAP.X(1)) / 2, MAP.Y(0.5), -0.1]}><planeGeometry args={[MAP.X(1) - MAP.X(t), MAP.Y(1) - MAP.Y(0)]} /><meshBasicMaterial color={COL.classB} transparent opacity={0.1} /></mesh>
          {DATA.map((d, i) => {
            const wrong = (d.p >= t ? 1 : 0) !== d.c;
            return (
              <group key={i} position={[MAP.X(d.p), MAP.Y(d.row + 0.05), 0.05]}>
                <Shroom color={d.c ? COL.classB : COL.classA} scale={1.15} />
                {wrong && <Dot color={d.c ? COL.err : COL.warn} r={0.24} ring position={[0, 0, -0.02]} />}
              </group>
            );
          })}
          <Segment a={[MAP.X(t), MAP.Y(0)]} b={[MAP.X(t), MAP.Y(1)]} color={COL.param} />
          <Handle position={[MAP.X(t), MAP.Y(1) + 0.3, 0.1]} onDrag={X => setT(clamp(Math.round(MAP.x(X) * 100) / 100, 0.01, 0.99))} />
        </Stage>
      )}>
      <div className="control">
        <label htmlFor="thr"><span>Threshold: flag as toxic when p ≥</span><b>{fmt(t)}</b></label>
        <input id="thr" type="range" min={0.01} max={0.99} step={0.01} value={t} onChange={e => setT(+e.target.value)} />
      </div>
      <div className="cm" aria-label="Confusion matrix">
        <div className="h" /><div className="h">flag toxic</div><div className="h">call safe</div>
        <div className="h">toxic</div><div className="tp"><b>{s.tp}</b>TP</div><div className="fn"><b>{s.fn}</b>FN · eaten!</div>
        <div className="h">safe</div><div className="fp"><b>{s.fp}</b>FP · wasted</div><div className="tn"><b>{s.tn}</b>TN</div>
      </div>
      <p className="mono" style={{ fontSize: 13, margin: '10px 0 0' }}>recall {fmt(s.recall)} · precision {fmt(s.precision)}</p>
    </LevelShell>
  );
}
