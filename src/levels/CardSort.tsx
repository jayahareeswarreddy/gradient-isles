import { useEffect, useState } from 'react';
import { Html } from '@react-three/drei';
import { C, levelById } from '../curriculum';
import { useGame } from '../store';
import { Glow } from '../three/kit';
import { Stage } from '../three/Stage';
import { LevelShell } from '../ui/LevelShell';

export type Bucket = { id: string; label: string; short: string; color: string };
export type Card = { text: string; answer: string; why: string };
type Placed = { card: number; bucket: string; firstTry: boolean };

/** Sort real-world examples into buckets. Each bucket is a glowing pedestal in the 3D world. */
export function CardSort({ levelId, buckets, cards }: { levelId: string; buckets: Bucket[]; cards: Card[] }) {
  const level = levelById(levelId);
  const { setLive, setScore, setComplete } = useGame();
  const [placed, setPlaced] = useState<Placed[]>([]);
  const [missed, setMissed] = useState<string | null>(null);   // bucket id wrongly chosen for the current card
  const [triedWrong, setTriedWrong] = useState(false);
  const [last, setLast] = useState<{ card: number } | null>(null);
  const i = placed.length;
  const card = cards[i];
  const done = i >= cards.length;
  const firstTry = placed.filter(p => p.firstTry).length;

  useEffect(() => {
    setScore(cards.length ? firstTry / cards.length : 0);
    setLive({ sort: `\\text{sorted } ${i}/${cards.length}, \\quad \\text{right first time: } \\textcolor{${C.model}}{${firstTry}}` });
    if (done) setComplete(true);
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (b: string) => {
    if (done) return;
    if (b === card.answer) { setPlaced(p => [...p, { card: i, bucket: b, firstTry: !triedWrong }]); setLast({ card: i }); setMissed(null); setTriedWrong(false); }
    else { setMissed(b); setTriedWrong(true); }
  };

  const status = done ? { text: `All sorted. ${firstTry}/${cards.length} right first time.`, tone: 'good' as const }
    : missed ? { text: `Not ${buckets.find(b => b.id === missed)!.short}. Think again: ${level.hint.split('.')[0]}.`, tone: 'bad' as const }
      : last ? { text: cards[last.card].why, tone: 'good' as const } : { text: `Card ${i + 1} of ${cards.length}.` };
  const xs = buckets.map((_, k) => (buckets.length === 1 ? 0 : -4.2 + (8.4 * k) / (buckets.length - 1)));

  return (
    <LevelShell level={level} status={status} focusable={false} meterLabel="Right first time"
      result={`${firstTry}/${cards.length} right first time`}
      scene={focus => (
        <Stage theme="shore" focus={focus}>
          {buckets.map((b, k) => {
            const n = placed.filter(p => p.bucket === b.id).length;
            return (
              <group key={b.id} position={[xs[k], 0.6, 0.6]}>
                <mesh position={[0, 0.5, 0]} castShadow onClick={e => { e.stopPropagation(); choose(b.id); }}
                  onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = ''; }}>
                  <cylinderGeometry args={[0.85, 1, 1, 8]} /><meshStandardMaterial color="#1E293B" flatShading />
                </mesh>
                <mesh position={[0, 1.02, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.86, 0.05, 8, 40]} /><Glow color={b.color} intensity={missed === b.id ? 4 : 1.8} /></mesh>
                {Array.from({ length: n }, (_, j) => (
                  <mesh key={j} position={[0, 1.12 + j * 0.13, 0]} rotation={[0, j * 0.4, 0]}><boxGeometry args={[0.9, 0.08, 0.6]} /><Glow color={b.color} intensity={0.9} /></mesh>
                ))}
                <Html position={[0, -0.25, 1.05]} center zIndexRange={[5, 0]}>
                  <div style={{ font: '600 13px Outfit, sans-serif', color: '#F1F5F9', background: 'rgba(8,15,30,.8)', border: `1px solid ${b.color}`, padding: '4px 10px', borderRadius: 8, whiteSpace: 'nowrap', textAlign: 'center' }}>
                    {b.label}<div style={{ font: '500 11px Work Sans, sans-serif', color: '#94A3B8' }}>{n} card{n === 1 ? '' : 's'}</div>
                  </div>
                </Html>
              </group>
            );
          })}
          {!done && (
            <Html position={[0, 5.4, 0]} center zIndexRange={[6, 0]}>
              <div key={i} style={{ width: 340, padding: '18px 20px', borderRadius: 16, background: '#F8FAFC', color: '#0F172A', boxShadow: '0 20px 50px rgba(0,0,0,.45)', font: '600 18px/1.4 Outfit, sans-serif', textAlign: 'center', animation: 'pop .35s cubic-bezier(.22,1,.36,1)' }}>
                <div style={{ font: '600 11px Outfit, sans-serif', letterSpacing: '.12em', color: '#64748B', marginBottom: 6 }}>CARD {i + 1} / {cards.length}</div>
                {card.text}
              </div>
            </Html>
          )}
        </Stage>
      )}>
      <div className="control">
        <label><span>Where does this card go?</span></label>
        <div className="seg" style={{ flexDirection: buckets.length > 3 ? 'row' : 'column' }}>
          {buckets.map(b => (
            <button key={b.id} onClick={() => choose(b.id)} disabled={done}
              style={{ flex: buckets.length > 3 ? '1 1 45%' : undefined, borderColor: missed === b.id ? 'var(--err)' : undefined }}>{b.label}</button>
          ))}
        </div>
      </div>
      {!done && <p className="muted" style={{ fontSize: 13, margin: '10px 0 0' }}>“{card.text}”</p>}
    </LevelShell>
  );
}
