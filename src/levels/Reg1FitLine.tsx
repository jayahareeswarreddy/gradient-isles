import { useEffect, useMemo, useRef, useState } from 'react';
import { Bot, RotateCcw } from 'lucide-react';
import { C, levelById } from '../curriculum';
import { clamp, fitLine, fmt, houses, mse, signed } from '../lib/math';
import { useGame } from '../store';
import { Board, Handle, Segment, Stage, boardMap } from '../three/Stage';
import { ErrorSquare, HouseDot } from '../three/viz';
import { LevelShell } from '../ui/LevelShell';

const level = levelById('reg-1');
const PTS = houses(12, 11).map(h => ({ x: h.size, y: h.price }));
const BEST = fitLine(PTS);
const BEST_MSE = mse(PTS, x => BEST.m * x + BEST.b);
const MAP = boardMap([0.4, 3.0], [0, 9]);
const START = { m: -0.6, b: 6.5 };

export default function Reg1FitLine() {
  const { setLive, setScore, setComplete, unlock, complete } = useGame();
  const [line, setLine] = useState(START);
  const [manualBest, setManualBest] = useState(0);
  const [auto, setAuto] = useState(0);
  const raf = useRef(0);

  const err = mse(PTS, x => line.m * x + line.b);
  const score = clamp(BEST_MSE / err, 0, 1);
  const [xa, xb] = MAP.xd;
  const yA = line.m * xa + line.b, yB = line.m * xb + line.b;

  useEffect(() => {
    setScore(score);
    setLive({
      line: `\\hat{y} = \\textcolor{${C.model}}{${fmt(line.m)}}\\,x ${signed(line.b).replace(/[\d.]+/, v => `\\textcolor{${C.param}}{${v}}`)}`,
      mse: `\\text{MSE} = \\textcolor{${C.err}}{${fmt(err)}} \\quad (\\text{best possible: } ${fmt(BEST_MSE)})`,
    });
    if (!auto) setManualBest(b => Math.max(b, score));
    if (score >= 0.9) setComplete(true);
  }, [line]); // eslint-disable-line react-hooks/exhaustive-deps

  const drag = (side: 'a' | 'b') => (_X: number, Y: number) => {
    const y = clamp(MAP.y(Y), 0.2, 8.8);
    const ya = side === 'a' ? y : yA, yb = side === 'b' ? y : yB;
    const m = (yb - ya) / (xb - xa);
    setLine({ m, b: ya - m * xa });
  };

  const runAuto = () => {
    unlock('auto'); setAuto(1);
    let { m, b } = line, step = 0;
    const tick = () => {
      for (let k = 0; k < 3; k++) {
        let gm = 0, gb = 0;
        for (const p of PTS) { const r = p.y - (m * p.x + b); gm += (-2 * p.x * r) / PTS.length; gb += (-2 * r) / PTS.length; }
        m -= 0.1 * gm; b -= 0.1 * gb; step++;
      }
      setLine({ m, b }); setAuto(step);
      if (step < 300) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const status = auto ? { text: `Gradient descent · step ${auto}/300: nudging m and b downhill on the error.` }
    : complete ? { text: 'Great fit! Finish the level, or try for a perfect line.', tone: 'good' as const }
      : score > 0.6 ? { text: 'Close. Tilt it a little more.' } : { text: 'Drag the yellow orbs to move the line.' };

  const squares = useMemo(() => PTS.map(p => ({ x: MAP.X(p.x), y0: MAP.Y(p.y), y1: MAP.Y(line.m * p.x + line.b) })), [line]);

  return (
    <LevelShell level={level} status={status} starScore={manualBest} meterLabel="How good is your line?"
      result={`my best line scored ${Math.round(manualBest * 100)}% (MSE ${fmt(BEST_MSE / Math.max(manualBest, 0.01))})`}
      scene={focus => (
        <Stage theme="valley" focus={focus}>
          <Board xLabel="House size (100 m²)" yLabel="Price (₹10 lakh)" />
          {squares.map((s, i) => <ErrorSquare key={i} {...s} />)}
          {PTS.map((p, i) => <HouseDot key={i} position={[MAP.X(p.x), MAP.Y(p.y), 0.05]} />)}
          <Segment a={[MAP.X(xa), MAP.Y(yA)]} b={[MAP.X(xb), MAP.Y(yB)]} />
          <Handle position={[MAP.X(xa), MAP.Y(yA), 0.1]} onDrag={drag('a')} />
          <Handle position={[MAP.X(xb), MAP.Y(yB), 0.1]} onDrag={drag('b')} />
        </Stage>
      )}>
      <div className="row" style={{ display: 'flex', gap: 8 }}>
        <button className="btn sm" style={{ flex: 2 }} onClick={runAuto} disabled={manualBest < 0.7 || auto > 0}
          title={manualBest < 0.7 ? 'Reach 70% yourself first' : undefined}><Bot size={16} />Let the computer try</button>
        <button className="btn sm" style={{ flex: 1 }} onClick={() => { cancelAnimationFrame(raf.current); setAuto(0); setLine(START); }}><RotateCcw size={16} />Reset</button>
      </div>
      {manualBest < 0.7 && <p className="muted" style={{ fontSize: 12.5, margin: '6px 0 0' }}>Reach 70% yourself to unlock the computer's turn.</p>}
    </LevelShell>
  );
}
