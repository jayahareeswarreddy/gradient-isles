import { useEffect, useRef, useState } from 'react';
import { BookOpen, Download, GripVertical, Minus, NotebookPen, Plus } from 'lucide-react';
import type { Level } from '../curriculum';
import { useGame } from '../store';
import { NotePage } from './NotePage';
import { downloadPdf } from './pdf';

const W = 380;

/** Paper notebook that floats over the level. Drag it by its top edge; position is remembered. */
export function FloatingNotebook({ level }: { level: Level }) {
  const { live, unlocked, notesPos, setNotesPos, notesOpen, toggleNotes, go, progress } = useGame();
  const [pos, setPos] = useState(() => notesPos ?? { x: window.innerWidth - W - 16, y: 84 });
  const [busy, setBusy] = useState(false);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  // keep it on screen after resizes
  useEffect(() => {
    const fit = () => setPos(p => ({ x: Math.min(Math.max(8, p.x), window.innerWidth - 120), y: Math.min(Math.max(8, p.y), window.innerHeight - 60) }));
    fit(); window.addEventListener('resize', fit); return () => window.removeEventListener('resize', fit);
  }, []);

  const onDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    setPos({ x: Math.min(Math.max(8, e.clientX - drag.current.dx), window.innerWidth - 120), y: Math.min(Math.max(8, e.clientY - drag.current.dy), window.innerHeight - 60) });
  };
  const onUp = () => { if (drag.current) setNotesPos(pos); drag.current = null; };
  const onKey = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 40 : 10;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!d) return; e.preventDefault();
    const p = { x: pos.x + d[0], y: pos.y + d[1] }; setPos(p); setNotesPos(p);
  };

  const download = async () => {
    setBusy(true);
    try {
      await downloadPdf(<NotePage level={level} live={live} unlocked={unlocked} result={progress[level.id]?.result} stars={progress[level.id]?.stars} />, `notes-${level.id}-${level.title.toLowerCase().replace(/\s+/g, '-')}.pdf`);
    } finally { setBusy(false); }
  };

  return (
    <div ref={ref} className={`notebook${notesOpen ? '' : ' min'}`} style={{ left: pos.x, top: pos.y }} role="complementary" aria-label="Notes">
      <div className="nb-head" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onKeyDown={onKey} tabIndex={0}
        aria-label="Drag to move the notebook. Arrow keys also move it.">
        <GripVertical className="grip" size={18} aria-hidden />
        <b>My notes</b>
        <button className="nb-btn" onClick={download} disabled={busy} aria-label="Download these notes as PDF" title="Download PDF"><Download size={18} /></button>
        <button className="nb-btn" onClick={() => go({ name: 'notebook' })} aria-label="Open the full notebook" title="Full notebook"><BookOpen size={18} /></button>
        <button className="nb-btn" onClick={toggleNotes} aria-label={notesOpen ? 'Minimise notes' : 'Open notes'} title={notesOpen ? 'Minimise' : 'Open'}>
          {notesOpen ? <Minus size={18} /> : <Plus size={18} />}
        </button>
      </div>
      {notesOpen && (
        <>
          <div className="nb-body"><NotePage level={level} live={live} unlocked={unlocked} /></div>
          <div className="nb-foot">
            <button className="btn primary sm" onClick={download} disabled={busy}><Download size={16} />{busy ? 'Preparing PDF…' : 'Download notes'}</button>
            <button className="btn sm" onClick={() => go({ name: 'notebook' })}><NotebookPen size={16} />All notes</button>
          </div>
        </>
      )}
    </div>
  );
}
