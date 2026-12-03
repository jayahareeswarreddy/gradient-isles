import { useEffect, useMemo, useState } from 'react';
import { Html } from '@react-three/drei';
import { C, levelById } from '../curriculum';
import { useGame } from '../store';
import { Glow } from '../three/kit';
import { Stage } from '../three/Stage';
import { LevelShell } from '../ui/LevelShell';

export type Bucket = { id: string; label: string; short: string; color: string };
export type Card = { text: string; answer: string; why: string };
type Placed = { card: number; bucket: string; firstTry: boolean };

function shuffle<T>(a: T[]) { const b = [...a]; for (let k = b.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [b[k], b[j]] = [b[j], b[k]]; } return b; }

/** Sort real-world examples into buckets. Each bucket is a glowing pedestal in the 3D world. */
export function CardSort({ levelId, buckets, cards: deck }: { levelId: string; buckets: Bucket[]; cards: Card[] }) {
  // random card order each play, so answers never follow a pattern
  const [cards] = useState(() => shuffle(deck));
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
  const options = useMemo(() => shuffle(buckets), [i, buckets]);   // answer buttons in a new order for every card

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
                <Html position={[0, 1.75 + n * 0.13, 0]} center zIndexRange={[5, 0]}>
                  <div style={{ font: '600 13px Outfit, sans-serif', color: '#F1F5F9', background: 'rgba(8,15,30,.8)', border: `1px solid ${b.color}`, padding: '4px 10px', borderRadius: 8, whiteSpace: 'nowrap', textAlign: 'center' }}>
                    {b.label}<div style={{ font: '500 11px Work Sans, sans-serif', color: '#94A3B8' }}>{n} card{n === 1 ? '' : 's'}</div>
                  </div>
                </Html>
              </group>
            );
          })}
        </Stage>
      )}
      center={done ? undefined : (
        <div className="qcard" key={i} role="group" aria-labelledby="qcard-q">
          <div className="count">Card {i + 1} of {cards.length} · where does it go?</div>
          <div className="q" id="qcard-q">{card.text}</div>
          <div className="opts">
            {options.map(b => (
              <button key={b.id} className={missed === b.id ? 'wrong' : ''} onClick={() => choose(b.id)}>
                <i style={{ background: b.color }} aria-hidden />{b.label}
              </button>
            ))}
          </div>
          {missed && <div className="fb bad" aria-live="polite">Not {buckets.find(b => b.id === missed)!.short}. {level.hint.split('.')[0]}.</div>}
          {!missed && last && <div className="fb good" aria-live="polite">Previous card: {cards[last.card].why}</div>}
        </div>
      )}>
      <p className="muted" style={{ fontSize: 13, margin: 0 }}>{done ? 'All cards sorted. Finish the level below.' : `Sorted ${i} of ${cards.length}. Answer in the card in the middle, or click a pedestal.`}</p>
    </LevelShell>
  );
}
