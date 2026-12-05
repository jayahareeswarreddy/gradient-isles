import { useEffect, useRef, useState } from 'react';
import { BookOpen, Download, GripVertical, Minus, NotebookPen, Plus } from 'lucide-react';
import type { Level } from '../curriculum';
import { useGame } from '../store';
import { SMALL_SCREEN } from '../three/kit';
import { NotePage } from './NotePage';
import { downloadPdf } from './pdf';

const W = 380, MIN_W = 320;
const maxW = () => window.innerWidth - 16;
const bigW = () => Math.min(maxW(), Math.max(760, Math.round(window.innerWidth * 0.62)));

/** Paper notebook that floats over the level. Drag it by its top edge, resize it by its left or right edge; both are remembered. */
export function FloatingNotebook({ level }: { level: Level }) {
  const { live, notesPos, setNotesPos, notesW, setNotesW, notesOpen, toggleNotes, go, progress } = useGame();
  const [w, setW] = useState(() => Math.min(notesW ?? W, maxW()));
  const [pos, setPos] = useState(() => notesPos ?? { x: window.innerWidth - W - 16, y: 84 });
  const resize = useRef<{ side: 'l' | 'r'; x0: number; w0: number; left0: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  // phones: the open notebook would cover the whole level, so it starts folded on every visit
  const [phoneOpen, setPhoneOpen] = useState(false);
  const open = SMALL_SCREEN ? phoneOpen : notesOpen;
  const toggle = SMALL_SCREEN ? () => setPhoneOpen(o => !o) : toggleNotes;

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

  // resize from either side edge
  const onResizeDown = (side: 'l' | 'r') => (e: React.PointerEvent) => {
    e.stopPropagation(); resize.current = { side, x0: e.clientX, w0: w, left0: pos.x };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onResizeMove = (e: React.PointerEvent) => {
    const r = resize.current; if (!r) return;
    const dx = e.clientX - r.x0;
    if (r.side === 'r') setW(Math.max(MIN_W, Math.min(r.w0 + dx, window.innerWidth - r.left0 - 8)));
    else {
      const nw = Math.max(MIN_W, Math.min(r.w0 - dx, r.left0 + r.w0 - 8));
      setW(nw); setPos(p => ({ ...p, x: r.left0 + r.w0 - nw }));
    }
  };
  const onResizeUp = () => { if (resize.current) { setNotesW(w); setNotesPos(pos); } resize.current = null; };
  const toggleBig = () => {
    const right = pos.x + w; const nw = w < bigW() - 20 ? bigW() : W;
    const x = Math.max(8, Math.min(right - nw, window.innerWidth - nw - 8));
    setW(nw); setPos(p => ({ ...p, x })); setNotesW(nw); setNotesPos({ ...pos, x });
  };
  const onResizeKey = (side: 'l' | 'r') => (e: React.KeyboardEvent) => {
    const d = e.key === 'ArrowLeft' ? -20 : e.key === 'ArrowRight' ? 20 : 0; if (!d) return; e.preventDefault();
    const nw = Math.max(MIN_W, Math.min(maxW(), w + (side === 'r' ? d : -d)));
    const x = side === 'l' ? pos.x + w - nw : pos.x; setW(nw); setPos(p => ({ ...p, x })); setNotesW(nw); setNotesPos({ ...pos, x });
  };

  const download = async () => {
    setBusy(true);
    try {
      await downloadPdf(<NotePage level={level} live={live} result={progress[level.id]?.result} stars={progress[level.id]?.stars} />, `notes-${level.id}-${level.title.toLowerCase().replace(/\s+/g, '-')}.pdf`);
    } finally { setBusy(false); }
  };

  return (
    <div ref={ref} className={`notebook${open ? '' : ' min'}`} style={{ left: pos.x, top: pos.y, width: w }} role="complementary" aria-label="Notes">
      {(['l', 'r'] as const).map(side => (
        <div key={side} className={`nb-resize ${side}`} role="separator" aria-orientation="vertical" tabIndex={0}
          aria-label={`Resize notes from the ${side === 'l' ? 'left' : 'right'} edge. Double-click for big view.`} title="Drag to resize · double-click for big view"
          onPointerDown={onResizeDown(side)} onPointerMove={onResizeMove} onPointerUp={onResizeUp} onDoubleClick={toggleBig} onKeyDown={onResizeKey(side)} />
      ))}
      <div className="nb-head" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onKeyDown={onKey} tabIndex={0}
        aria-label="Drag to move the notebook. Arrow keys also move it.">
        <GripVertical className="grip" size={18} aria-hidden />
        <b>My notes</b>
        <button className="nb-btn" onClick={download} disabled={busy} aria-label="Download these notes as PDF" title="Download PDF"><Download size={18} /></button>
        <button className="nb-btn" onClick={() => go({ name: 'notebook' })} aria-label="Open the full notebook" title="Full notebook"><BookOpen size={18} /></button>
        <button className="nb-btn" onClick={toggle} aria-label={open ? 'Minimise notes' : 'Open notes'} title={open ? 'Minimise' : 'Open'}>
          {open ? <Minus size={18} /> : <Plus size={18} />}
        </button>
      </div>
      {open && (
        <>
          <div className="nb-body"><NotePage level={level} live={live} paged /></div>
          <div className="nb-foot">
            <button className="btn primary sm" onClick={download} disabled={busy}><Download size={16} />{busy ? 'Preparing PDF…' : 'Download notes'}</button>
            <button className="btn sm" onClick={() => go({ name: 'notebook' })}><NotebookPen size={16} />All notes</button>
          </div>
        </>
      )}
    </div>
  );
}
