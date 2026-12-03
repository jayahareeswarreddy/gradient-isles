import { useEffect, useMemo, useState } from 'react';
import { C, levelById } from '../curriculum';
import { correlation, fitLine, fmt, houses, type House } from '../lib/math';
import { useGame } from '../store';
import { Board, Segment, Stage, boardMap } from '../three/Stage';
import { HouseDot } from '../three/viz';
import { LevelShell } from '../ui/LevelShell';

const level = levelById('data-2');
const DATA = houses(24, 5);
type F = 'size' | 'rooms' | 'age';
const FEATS: { key: F; name: string; unit: string }[] = [
  { key: 'age', name: 'Age', unit: 'years' }, { key: 'rooms', name: 'Rooms', unit: 'count' }, { key: 'size', name: 'Size', unit: '100 m²' },
];
const R: Record<F, number> = Object.fromEntries(FEATS.map(f => [f.key, correlation(DATA.map(d => d[f.key]), DATA.map(d => d.price))])) as Record<F, number>;
const BEST: F = FEATS.reduce((a, f) => (Math.abs(R[f.key]) > Math.abs(R[a]) ? f.key : a), 'age' as F);
const ymax = Math.max(...DATA.map(d => d.price)) * 1.1;

export default function Data2Pattern() {
  const { setLive, setScore, setComplete } = useGame();
  const [feat, setFeat] = useState<F>('age');
  const [seen, setSeen] = useState<Set<F>>(new Set(['age']));
  const [picked, setPicked] = useState<F | null>(null);
  const [miss, setMiss] = useState<F | null>(null);

  const map = useMemo(() => { const xs = DATA.map(d => d[feat]); const lo = Math.min(...xs), hi = Math.max(...xs), pad = (hi - lo) * 0.08; return boardMap([lo - pad, hi + pad], [0, ymax]); }, [feat]);
  const trend = useMemo(() => fitLine(DATA.map(d => ({ x: d[feat], y: d.price }))), [feat]);

  useEffect(() => { setLive({ r: `r_{\\text{${FEATS.find(f => f.key === feat)!.name.toLowerCase()}},\\,\\text{price}} = \\textcolor{${C.model}}{${fmt(R[feat])}}` }); }, [feat, setLive]);
  useEffect(() => { setScore(seen.size / 3 * 0.5 + (picked ? 0.5 : 0)); }, [seen, picked, setScore]);

  const show = (f: F) => { setFeat(f); setSeen(s => new Set(s).add(f)); };
  const lock = () => {
    if (feat === BEST) { setPicked(feat); setMiss(null); setComplete(true); } else setMiss(feat);
  };
  const [xa, xb] = map.xd;
  const status = picked ? { text: `Yes: ${FEATS.find(f => f.key === BEST)!.name.toLowerCase()} has r = ${fmt(R[BEST])}, the tightest pattern. That is why the next island predicts price from size.`, tone: 'good' as const }
    : miss ? { text: `${FEATS.find(f => f.key === miss)!.name} has r = ${fmt(R[miss])}. Another feature lines up more tightly.`, tone: 'bad' as const }
      : { text: 'Each house is a dot. Switch the feature and watch how tightly they line up.' };

  return (
    <LevelShell level={level} status={status} result={`${BEST} predicts price best (r = ${fmt(R[BEST])})`}
      scene={focus => (
        <Stage theme="shore" focus={focus}>
          <Board xLabel={`${FEATS.find(f => f.key === feat)!.name} (${FEATS.find(f => f.key === feat)!.unit})`} yLabel="Price (₹10 lakh)" />
          <Segment a={[map.X(xa), map.Y(trend.m * xa + trend.b)]} b={[map.X(xb), map.Y(trend.m * xb + trend.b)]} r={0.03} glow={0.9} />
          {DATA.map((d: House, i) => <HouseDot key={i} position={[map.X(d[feat]), map.Y(d.price), 0.05]} />)}
        </Stage>
      )}>
      <div className="control">
        <label><span>Horizontal axis</span><b>r = {fmt(R[feat])}</b></label>
        <div className="seg">{FEATS.map(f => <button key={f.key} aria-pressed={feat === f.key} onClick={() => show(f.key)}>{f.name}</button>)}</div>
      </div>
      <button className="btn primary block" style={{ marginTop: 10 }} onClick={lock} disabled={!!picked || seen.size < 2}>
        Use {FEATS.find(f => f.key === feat)!.name.toLowerCase()} to predict price
      </button>
      {seen.size < 2 && <p className="muted" style={{ fontSize: 12.5, margin: '6px 0 0' }}>Look at at least two features first.</p>}
    </LevelShell>
  );
}
