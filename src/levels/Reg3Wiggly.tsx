import { useEffect, useMemo, useState } from 'react';
import { Check, Eye } from 'lucide-react';
import { C, levelById } from '../curriculum';
import { clamp, fmt, gauss, mse, polyfit, rng } from '../lib/math';
import { useGame } from '../store';
import { COL } from '../three/kit';
import { Board, Curve, Stage, boardMap } from '../three/Stage';
import { Dot, ErrorSquare } from '../three/viz';
import { LevelShell } from '../ui/LevelShell';

const level = levelById('reg-3');
const truth = (x: number) => Math.sin(2.2 * x) * 1.6 + 0.5 * x;
const r = rng(21);
const TRAIN = Array.from({ length: 10 }, (_, i) => { const x = -1 + (i + 0.5) * 0.2 + (r() - 0.5) * 0.08; return { x, y: truth(x) + gauss(r) * 0.35 }; });
const TEST = Array.from({ length: 10 }, () => { const x = -0.98 + r() * 1.96; return { x, y: truth(x) + gauss(r) * 0.35 }; });
const MAP = boardMap([-1.1, 1.1], [-3, 3]);
const DEGS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const ERR = DEGS.map(d => { const { f } = polyfit(TRAIN, d); return { d, train: mse(TRAIN, f), test: mse(TEST, f) }; });
const BEST_TEST = Math.min(...ERR.map(e => e.test));

function UCurve({ deg }: { deg: number }) {
  const W = 284, H = 130, top = Math.min(6, Math.max(...ERR.map(e => e.test)));
  const sx = (d: number) => 18 + ((d - 1) / 8) * (W - 30), sy = (v: number) => H - 18 - (Math.min(v, top) / top) * (H - 30);
  const path = (k: 'train' | 'test') => ERR.map((e, i) => `${i ? 'L' : 'M'}${sx(e.d)},${sy(e[k])}`).join(' ');
  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ marginTop: 10, background: 'rgba(255,255,255,.03)', borderRadius: 10, border: '1px solid var(--edge)' }} aria-label="Train and test error by degree">
      <line x1={sx(deg)} x2={sx(deg)} y1={8} y2={H - 18} stroke="#94A3B8" strokeDasharray="3 3" />
      <path d={path('train')} fill="none" stroke="#F1F5F9" strokeWidth={2} />
      <path d={path('test')} fill="none" stroke={COL.param} strokeWidth={2.5} />
      {DEGS.map(d => <text key={d} x={sx(d)} y={H - 4} fill="#94A3B8" fontSize="10" textAnchor="middle">{d}</text>)}
      <text x={W - 8} y={16} fill={COL.param} fontSize="11" textAnchor="end">test error</text>
      <text x={W - 8} y={30} fill="#F1F5F9" fontSize="11" textAnchor="end">train error</text>
    </svg>
  );
}

export default function Reg3Wiggly() {
  const { setLive, setScore, setComplete } = useGame();
  const [deg, setDeg] = useState(1);
  const [revealed, setRevealed] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const fit = useMemo(() => polyfit(TRAIN, deg), [deg]);
  const e = ERR[deg - 1];
  const curve = useMemo(() => Array.from({ length: 90 }, (_, i) => { const x = -1.08 + (i / 89) * 2.16; return [MAP.X(x), MAP.Y(clamp(fit.f(x), -3.3, 3.3))] as [number, number]; }), [fit]);

  useEffect(() => {
    setLive({
      deg: `d = ${deg}: \\quad \\hat{y} = ${fit.w.slice(0, 4).map((w, i) => `${i ? (w >= 0 ? '+' : '-') : w < 0 ? '-' : ''}${fmt(Math.abs(w))}${i ? `x${i > 1 ? `^${i}` : ''}` : ''}`).join(' ')}${deg > 3 ? ' + \\dots' : ''}`,
      errs: `\\text{train} = ${fmt(e.train)}, \\quad \\text{test} = \\textcolor{${C.err}}{${revealed ? fmt(e.test) : '?'}}`,
    });
    if (!picked) setScore(revealed ? clamp(BEST_TEST / e.test, 0, 1) : 0.3);
  }, [deg, revealed]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = () => {
    setPicked(deg);
    const s = clamp(BEST_TEST / e.test, 0, 1); setScore(s);
    if (s >= 0.7) setComplete(true);
  };
  const reveal = () => { setRevealed(true); };
  const status = picked ? (ERR[picked - 1].test <= BEST_TEST * 1.1
    ? { text: `Degree ${picked} is the sweet spot: low error on houses it never saw.`, tone: 'good' as const }
    : { text: `Degree ${picked} has test error ${fmt(ERR[picked - 1].test)}. Look for the bottom of the green curve, then pick again.`, tone: 'bad' as const })
    : !revealed ? { text: deg >= 7 ? 'Wow, it almost hits every dot. Suspicious? Reveal the test data.' : 'Raise the degree and watch the curve bend.' }
      : { text: e.test > e.train * 4 ? 'Overfitting: great on training dots, bad on new ones.' : deg <= 2 ? 'Underfitting: too stiff to follow the pattern.' : 'Looking balanced.' };

  return (
    <LevelShell level={level} status={status} result={picked ? `chose degree ${picked} (test error ${fmt(ERR[picked - 1].test)})` : undefined}
      scene={focus => (
        <Stage theme="valley" focus={focus}>
          <Board xLabel="Input x" yLabel="Output y" />
          <Curve pts={curve} />
          {revealed && TEST.map((p, i) => <ErrorSquare key={`e${i}`} x={MAP.X(p.x)} y0={MAP.Y(p.y)} y1={MAP.Y(clamp(fit.f(p.x), -3.3, 3.3))} />)}
          {TRAIN.map((p, i) => <Dot key={i} position={[MAP.X(p.x), MAP.Y(p.y), 0.05]} />)}
          {revealed && TEST.map((p, i) => <Dot key={`t${i}`} color={COL.param} ring position={[MAP.X(p.x), MAP.Y(p.y), 0.06]} />)}
        </Stage>
      )}>
      <div className="control">
        <label htmlFor="deg"><span>Degree (how bendy)</span><b>{deg}</b></label>
        <input id="deg" type="range" min={1} max={9} step={1} value={deg} onChange={e2 => { setDeg(+e2.target.value); if (picked) setPicked(null); }} />
      </div>
      <div className="legend"><span><i style={{ background: '#F1F5F9' }} />Training data</span>{revealed && <span><i style={{ background: COL.param }} />Test data</span>}</div>
      <div className="row" style={{ display: 'flex', gap: 8, marginTop: 10 }}>
        <button className="btn sm" style={{ flex: 1 }} onClick={reveal} disabled={revealed}><Eye size={16} />Reveal test data</button>
        <button className="btn sm primary" style={{ flex: 1 }} onClick={choose} disabled={!revealed}><Check size={16} />Pick degree {deg}</button>
      </div>
      {revealed && <UCurve deg={deg} />}
    </LevelShell>
  );
}
