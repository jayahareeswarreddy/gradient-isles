import { useEffect, useMemo, useState } from 'react';
import { C, levelById } from '../curriculum';
import { clamp, fmt, gauss, rng } from '../lib/math';
import { useGame } from '../store';
import { COL } from '../three/kit';
import { Board, Handle, Segment, Stage, boardMap } from '../three/Stage';
import { Dot, Shroom } from '../three/viz';
import { LevelShell } from '../ui/LevelShell';

const level = levelById('cls-1');
const r = rng(33);
type Pt = { x: number; y: number; c: 0 | 1 };   // c = 1 toxic
const DATA: Pt[] = [
  ...Array.from({ length: 18 }, () => ({ x: 1.0 + gauss(r) * 0.42, y: 1.1 + gauss(r) * 0.45, c: 0 as const })),
  ...Array.from({ length: 18 }, () => ({ x: 2.2 + gauss(r) * 0.42, y: 2.4 + gauss(r) * 0.45, c: 1 as const })),
].map(p => ({ ...p, x: clamp(p.x, 0.15, 3.05), y: clamp(p.y, 0.15, 3.35) }));
const MAP = boardMap([0, 3.2], [0, 3.5]);

/** Accuracy of the line through A,B, choosing whichever side is "toxic" gives more correct answers. */
function classify(A: [number, number], B: [number, number]) {
  const side = (p: Pt) => (B[0] - A[0]) * (p.y - A[1]) - (B[1] - A[1]) * (p.x - A[0]);
  const raw = DATA.filter(p => (side(p) > 0 ? 1 : 0) === p.c).length / DATA.length;
  const flip = raw < 0.5;
  const pred = (p: Pt) => ((side(p) > 0) !== flip ? 1 : 0);
  return { acc: flip ? 1 - raw : raw, pred, side, flip };
}

export default function Cls1Border() {
  const { setLive, setScore, setComplete } = useGame();
  const [A, setA] = useState<[number, number]>([0.4, 2.9]);
  const [B, setB] = useState<[number, number]>([2.9, 3.2]);
  const [best, setBest] = useState(0);
  const { acc, pred, flip } = useMemo(() => classify(A, B), [A, B]);

  useEffect(() => {
    setScore(acc); setBest(b => Math.max(b, acc));
    if (acc >= 0.9) setComplete(true);
    // w·x + b = 0 for the line through A and B, oriented so toxic is positive
    let w1 = -(B[1] - A[1]), w2 = B[0] - A[0]; let b0 = -(w1 * A[0] + w2 * A[1]);
    if (flip) { w1 = -w1; w2 = -w2; b0 = -b0; }
    const s = Math.max(Math.abs(w1), Math.abs(w2)) || 1; w1 /= s; w2 /= s; b0 /= s;
    setLive({
      boundary: `\\textcolor{${C.model}}{${fmt(w1)}}\\,x_1 ${w2 >= 0 ? '+' : '-'} \\textcolor{${C.model}}{${fmt(Math.abs(w2))}}\\,x_2 ${b0 >= 0 ? '+' : '-'} \\textcolor{${C.param}}{${fmt(Math.abs(b0))}} = 0`,
      acc: `\\text{accuracy} = \\frac{${Math.round(acc * DATA.length)}}{${DATA.length}} = ${Math.round(acc * 100)}\\%`,
    });
  }, [A, B]); // eslint-disable-line react-hooks/exhaustive-deps

  const grid = useMemo(() => {
    const out: { X: number; Y: number; c: 0 | 1 }[] = [];
    for (let i = 0; i <= 24; i++) for (let j = 0; j <= 18; j++) { const p = { x: (i / 24) * 3.2, y: (j / 18) * 3.5, c: 0 as const }; out.push({ X: MAP.X(p.x), Y: MAP.Y(p.y), c: pred(p) as 0 | 1 }); }
    return out;
  }, [pred]);

  const move = (set: (v: [number, number]) => void) => (X: number, Y: number) => set([clamp(MAP.x(X), 0, 3.2), clamp(MAP.y(Y), 0, 3.5)]);
  const wrong = DATA.length - Math.round(acc * DATA.length);
  const status = acc >= 0.9 ? { text: `${Math.round(acc * 100)}% correct. ${wrong ? `The ${wrong} left over are tricky ones no straight line can fix.` : 'Perfect split!'}`, tone: 'good' as const }
    : { text: `${Math.round(acc * 100)}% correct. Ringed mushrooms are on the wrong side.` };

  return (
    <LevelShell level={level} status={status} starScore={best} meterLabel="Accuracy" result={`best border: ${Math.round(best * 100)}% accuracy`}
      scene={focus => (
        <Stage theme="forest" focus={focus}>
          <Board xLabel="Cap size" yLabel="Glow" />
          {grid.map((g, i) => <mesh key={i} position={[g.X, g.Y, -0.08]}><circleGeometry args={[0.07, 8]} /><meshBasicMaterial color={g.c ? COL.classB : COL.classA} transparent opacity={0.22} /></mesh>)}
          {DATA.map((p, i) => (
            <group key={i} position={[MAP.X(p.x), MAP.Y(p.y), 0.05]}>
              <Shroom color={p.c ? COL.classB : COL.classA} scale={1.25} />
              {pred(p) !== p.c && <Dot color={COL.err} r={0.26} ring position={[0, 0, -0.02]} />}
            </group>
          ))}
          <Segment a={[MAP.X(A[0]), MAP.Y(A[1])]} b={[MAP.X(B[0]), MAP.Y(B[1])]} color={COL.param} />
          <Handle position={[MAP.X(A[0]), MAP.Y(A[1]), 0.12]} onDrag={move(setA)} />
          <Handle position={[MAP.X(B[0]), MAP.Y(B[1]), 0.12]} onDrag={move(setB)} />
        </Stage>
      )}>
      <div className="legend"><span><i style={{ background: COL.classA }} />Safe</span><span><i style={{ background: COL.classB }} />Toxic</span><span><i style={{ border: `2px solid ${COL.err}` }} />Wrong side</span></div>
    </LevelShell>
  );
}
