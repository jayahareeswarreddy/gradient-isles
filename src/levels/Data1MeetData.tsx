import { useEffect, useState } from 'react';
import { Html } from '@react-three/drei';
import { levelById } from '../curriculum';
import { houses, type House } from '../lib/math';
import { useGame } from '../store';
import { COL, Glow, Hut } from '../three/kit';
import { Stage } from '../three/Stage';
import { LevelShell } from '../ui/LevelShell';

const level = levelById('data-1');
const DATA = houses(6, 3);
type Col = keyof House;
const COLS: { key: Col; name: string; unit: string }[] = [
  { key: 'size', name: 'Size', unit: '100 m²' }, { key: 'rooms', name: 'Rooms', unit: '' },
  { key: 'age', name: 'Age', unit: 'years' }, { key: 'price', name: 'Price', unit: '₹10 lakh' },
];
const max = (k: Col) => Math.max(...DATA.map(d => d[k]));

export default function Data1MeetData() {
  const { setLive, setScore, setComplete, unlock } = useGame();
  const [view, setView] = useState<Col>('size');
  const [seen, setSeen] = useState<Set<Col>>(new Set(['size']));
  const [label, setLabel] = useState<Col | null>(null);
  const [wrong, setWrong] = useState<Col | null>(null);

  useEffect(() => { setLive({ n: `n = ${DATA.length} \\text{ rows (houses)}, \\quad ${COLS.length} \\text{ columns}` }); }, [setLive]);
  useEffect(() => {
    const s = Math.min(seen.size, 4) / 4 * 0.6 + (label ? 0.4 : 0);
    setScore(s);
  }, [seen, label, setScore]);

  const show = (k: Col) => { setView(k); setSeen(s => new Set(s).add(k)); };
  const choose = (k: Col) => {
    if (k === 'price') { setLabel(k); setWrong(null); unlock('label'); setComplete(true); }
    else setWrong(k);
  };
  const colName = COLS.find(c => c.key === view)!;

  const status = label ? { text: 'Correct. Price is the label; size, rooms and age are features.', tone: 'good' as const }
    : wrong ? { text: `${COLS.find(c => c.key === wrong)!.name} is something we already know about a house before it sells, so it is a feature. What do we want to find out?`, tone: 'bad' as const }
      : { text: `Showing "${colName.name}" as bar height. Try all four columns.` };

  return (
    <LevelShell level={level} status={status} focusable={false} result="price is the label; size, rooms and age are features"
      scene={focus => (
        <Stage theme="shore" focus={focus}>
          {DATA.map((d, i) => {
            const x = -4.2 + i * 1.7, h = 0.4 + (d[view] / max(view)) * 4.6;
            const isLabel = label && view === label;
            return (
              <group key={i} position={[x, 0.6, 0]}>
                <mesh position={[0, h / 2, 0]} castShadow><boxGeometry args={[0.7, h, 0.7]} /><Glow color={isLabel ? COL.warn : COL.model} intensity={0.9} /></mesh>
                <Hut position={[0, h, 0]} scale={0.75} />
                <Html position={[0, -0.05, 0.6]} center zIndexRange={[5, 0]}>
                  <div style={{ font: '600 12px JetBrains Mono, monospace', color: '#E2E8F0', background: 'rgba(8,15,30,.75)', padding: '2px 6px', borderRadius: 6, whiteSpace: 'nowrap' }}>
                    #{i + 1} · {d[view]}
                  </div>
                </Html>
              </group>
            );
          })}
        </Stage>
      )}>
      <table className="data-table" aria-label="Houses dataset">
        <thead>
          <tr>{COLS.map(c => (
            <th key={c.key}>
              <button aria-pressed={view === c.key} onClick={() => show(c.key)}>
                {c.name}
                {label && <span className={`tag ${c.key === label ? 'label' : 'feat'}`}>{c.key === label ? 'label y' : 'feature'}</span>}
              </button>
            </th>
          ))}</tr>
        </thead>
        <tbody>{DATA.map((d, i) => <tr key={i}>{COLS.map(c => <td key={c.key}>{d[c.key]}</td>)}</tr>)}</tbody>
      </table>
      <div className="control">
        <label><span>Which column should the model predict?</span></label>
        <div className="seg">{COLS.map(c => <button key={c.key} aria-pressed={label === c.key} onClick={() => choose(c.key)} disabled={!!label}>{c.name}</button>)}</div>
      </div>
    </LevelShell>
  );
}
