import { useEffect, useMemo, useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { C, levelById } from '../curriculum';
import { fitLine, fmt, houses, mse } from '../lib/math';
import { useGame } from '../store';
import { COL } from '../three/kit';
import { Board, Segment, Stage, boardMap } from '../three/Stage';
import { ErrorSquare, HouseDot } from '../three/viz';
import { LevelShell } from '../ui/LevelShell';

const level = levelById('data-3');
const DATA = houses(20, 9).map(h => ({ x: h.size, y: h.price }));
const MAP = boardMap([0.4, 3.0], [0, 9]);

export default function Data3Split() {
  const { setLive, setScore, setComplete, unlock } = useGame();
  const [pct, setPct] = useState(50);
  const [model, setModel] = useState<{ m: number; b: number; pct: number } | null>(null);
  const k = Math.round((DATA.length * pct) / 100);
  const train = DATA.slice(0, k), test = DATA.slice(k);
  const quality = pct >= 70 && pct <= 85 ? 1 : pct >= 60 && pct <= 90 ? 0.75 : 0.5;

  const errs = useMemo(() => {
    if (!model) return null;
    const f = (x: number) => model.m * x + model.b;
    const mk = Math.round((DATA.length * model.pct) / 100);
    return { train: mse(DATA.slice(0, mk), f), test: mse(DATA.slice(mk), f) };
  }, [model]);

  useEffect(() => { setLive({ split: `n_{\\text{train}} = ${k}, \\quad n_{\\text{test}} = ${DATA.length - k} \\quad (${pct}\\% / ${100 - pct}\\%)` }); }, [k, pct, setLive]);
  useEffect(() => {
    if (errs) setLive({ errors: `\\text{MSE}_{\\text{train}} = ${fmt(errs.train)}, \\quad \\text{MSE}_{\\text{test}} = \\textcolor{${C.err}}{${fmt(errs.test)}}` });
  }, [errs, setLive]);

  const trainIt = () => {
    const fit = fitLine(train); setModel({ ...fit, pct }); unlock('trained');
    setScore(quality); if (quality === 1) setComplete(true);
  };
  const stale = model && model.pct !== pct;

  const status = !model ? { text: `${k} houses to study, ${DATA.length - k} kept for the exam. Choose a split and train.` }
    : stale ? { text: 'You moved the slider. Train again to see the new result.' }
      : model.pct < 60 ? { text: 'The model studied too few houses, so its line is shaky. Give it more training data.', tone: 'bad' as const }
        : model.pct > 90 ? { text: `Only ${DATA.length - k} test houses: the exam grade is not reliable. Keep more aside.`, tone: 'bad' as const }
          : model.pct > 85 || model.pct < 70 ? { text: 'Not bad. The usual sweet spot is 70–85% for training.' }
            : { text: 'Good split: enough to learn from, enough to test honestly.', tone: 'good' as const };

  const f = model ? (x: number) => model.m * x + model.b : null;
  return (
    <LevelShell level={level} status={status} result={model ? `trained on ${model.pct}% · test MSE ${errs ? fmt(errs.test) : '?'}` : undefined}
      scene={focus => (
        <Stage theme="shore" focus={focus}>
          <Board xLabel="House size (100 m²)" yLabel="Price (₹10 lakh)" />
          {f && <Segment a={[MAP.X(0.4), MAP.Y(f(0.4))]} b={[MAP.X(3), MAP.Y(f(3))]} />}
          {f && !stale && test.map((p, i) => <ErrorSquare key={i} x={MAP.X(p.x)} y0={MAP.Y(p.y)} y1={MAP.Y(f(p.x))} />)}
          {train.map((p, i) => <HouseDot key={`a${i}`} position={[MAP.X(p.x), MAP.Y(p.y), 0.05]} />)}
          {test.map((p, i) => <HouseDot key={`b${i}`} color={COL.param} position={[MAP.X(p.x), MAP.Y(p.y), 0.05]} />)}
        </Stage>
      )}>
      <div className="control">
        <label htmlFor="split"><span>Training share</span><b>{pct}% · {k} houses</b></label>
        <input id="split" type="range" min={20} max={95} step={5} value={pct} onChange={e => setPct(+e.target.value)} />
      </div>
      <div className="legend"><span><i style={{ background: '#F1F5F9' }} />Train (model sees these)</span><span><i style={{ background: COL.param }} />Test (kept secret)</span></div>
      <button className="btn primary block" style={{ marginTop: 10 }} onClick={trainIt}><GraduationCap size={18} />Train the model</button>
      {errs && !stale && (
        <p className="mono" style={{ fontSize: 13, margin: '10px 0 0' }}>train error {fmt(errs.train)} · <span style={{ color: '#FCA5A5' }}>test error {fmt(errs.test)}</span></p>
      )}
    </LevelShell>
  );
}
