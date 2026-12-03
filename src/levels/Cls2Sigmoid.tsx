import { useEffect, useMemo, useState } from 'react';
import { C, levelById } from '../curriculum';
import { clamp, fmt, gauss, logLoss, rng, sigmoid } from '../lib/math';
import { useGame } from '../store';
import { COL } from '../three/kit';
import { Board, Curve, Segment, Stage, boardMap } from '../three/Stage';
import { Shroom } from '../three/viz';
import { LevelShell } from '../ui/LevelShell';

const level = levelById('cls-2');
const r = rng(57);
const PTS = [
  ...Array.from({ length: 14 }, () => ({ x: clamp(1.3 + gauss(r) * 0.55, 0.1, 3.9), y: 0 as const })),
  ...Array.from({ length: 14 }, () => ({ x: clamp(2.6 + gauss(r) * 0.55, 0.1, 3.9), y: 1 as const })),
];
const MAP = boardMap([0, 4], [-0.15, 1.15]);
// best fit by a coarse grid search over steepness and middle
const BEST = (() => { let best = { w: 1, c: 2, l: Infinity }; for (let w = 0.2; w <= 12; w += 0.1) for (let c = 0.5; c <= 3.5; c += 0.02) { const l = logLoss(PTS, w, -w * c); if (l < best.l) best = { w, c, l }; } return best; })();

export default function Cls2Sigmoid() {
  const { setLive, setScore, setComplete } = useGame();
  const [w, setW] = useState(0.6);
  const [c, setC] = useState(3.3);
  const [best, setBest] = useState(0);
  const b = -w * c;
  const L = logLoss(PTS, w, b);
  const score = clamp(BEST.l / L, 0, 1);

  useEffect(() => {
    setScore(score); setBest(s => Math.max(s, score));
    if (score >= 0.9) setComplete(true);
    const xs = 2;
    setLive({
      sig: `p = \\sigma(\\textcolor{${C.model}}{${fmt(w)}}\\,x ${b >= 0 ? '+' : '-'} \\textcolor{${C.param}}{${fmt(Math.abs(b))}}), \\quad p(x{=}${xs}) = ${fmt(sigmoid(w * xs + b))}`,
      loss: `\\mathcal{L} = \\textcolor{${C.err}}{${fmt(L, 3)}} \\quad (\\text{best possible: } ${fmt(BEST.l, 3)})`,
    });
  }, [w, c]); // eslint-disable-line react-hooks/exhaustive-deps

  const curve = useMemo(() => Array.from({ length: 80 }, (_, i) => { const x = (i / 79) * 4; return [MAP.X(x), MAP.Y(sigmoid(w * x + b))] as [number, number]; }), [w, b]);
  const status = score >= 0.9 ? { text: 'Confident where it should be, unsure only where the groups overlap.', tone: 'good' as const }
    : { text: `Loss ${fmt(L, 3)}. Red lines show how far each mushroom is from the curve's guess.` };

  return (
    <LevelShell level={level} status={status} starScore={best} meterLabel="How good are the probabilities?" result={`log loss ${fmt(BEST.l / Math.max(best, 0.01), 3)} (best ${fmt(BEST.l, 3)})`}
      scene={focus => (
        <Stage theme="forest" focus={focus}>
          <Board xLabel="Cap size" yLabel="p(toxic)" grid={[8, 4]} />
          <Segment a={[MAP.X(0), MAP.Y(0.5)]} b={[MAP.X(4), MAP.Y(0.5)]} color="#64748B" r={0.015} glow={0.6} />
          {PTS.map((p, i) => { const q = sigmoid(w * p.x + b); return <Segment key={`e${i}`} a={[MAP.X(p.x), MAP.Y(p.y)]} b={[MAP.X(p.x), MAP.Y(q)]} color={COL.err} r={0.018} glow={1.2} />; })}
          <Curve pts={curve} />
          {PTS.map((p, i) => <Shroom key={i} color={p.y ? COL.classB : COL.classA} scale={1.2} position={[MAP.X(p.x), MAP.Y(p.y), 0.05]} />)}
        </Stage>
      )}>
      <div className="control">
        <label htmlFor="mid"><span>Middle of the S (where p = 0.5)</span><b>{fmt(c)}</b></label>
        <input id="mid" type="range" min={0.3} max={3.7} step={0.02} value={c} onChange={e => setC(+e.target.value)} />
      </div>
      <div className="control">
        <label htmlFor="steep"><span>Steepness w</span><b>{fmt(w)}</b></label>
        <input id="steep" type="range" min={0.2} max={10} step={0.1} value={w} onChange={e => setW(+e.target.value)} />
      </div>
      <div className="legend"><span><i style={{ background: COL.classA }} />Safe (y = 0)</span><span><i style={{ background: COL.classB }} />Toxic (y = 1)</span></div>
    </LevelShell>
  );
}
