import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { REGIONS, type Block, type Level, type Note } from '../curriculum';
import { Rich, Tex } from '../ui/Tex';

type Props = {
  level: Level;
  live?: Record<string, string>;
  result?: string;
  stars?: number;
  paged?: boolean;   // one note per page, swiped left to right
  extra?: Note[];    // worked examples and more, shown after the level's own notes in the full notebook
};

export function Blocks({ blocks, live }: { blocks: Block[]; live: Record<string, string> }) {
  return (
    <>
      {blocks.map((blk, j) => {
        if ('p' in blk) return <p key={j}><Rich text={blk.p} /></p>;
        if ('tex' in blk) return <div key={j} className="fx"><Tex tex={blk.tex} display /></div>;
        const v = live[blk.live];
        if (!v) return null;
        return <div key={j} className="live"><span className="lbl">{blk.label ?? 'Live'}:</span><Tex tex={v} display /></div>;
      })}
    </>
  );
}

/** One level's notes on ruled paper. Paged (left to right) in the floating notebook; one long sheet in the full notebook and PDF. */
export function NotePage({ level, live = {}, result, stars, paged = false, extra = [] }: Props) {
  const region = REGIONS.find(r => r.id === level.region)!;
  const head = (
    <>
      <div className="date">{region.name} · level {level.n}</div>
      <h3>{level.topic}</h3>
      <p className="sub">{level.title}: {level.tagline.toLowerCase()}</p>
    </>
  );
  const mine = result ? <p className="yours">My result: {result}{stars ? ` · ${'★'.repeat(stars)}` : ''}</p> : null;

  if (!paged) {
    return (
      <section className="page pdf-section">
        <div className="pdf-block">{head}</div>
        {[...level.notes, ...extra].map((note, i) => (
          <div key={note.title} className="pdf-block"><h4><span className="n">{i + 1}.</span>{note.title}</h4><Blocks blocks={note.blocks} live={live} /></div>
        ))}
        {mine && <div className="pdf-block">{mine}</div>}
      </section>
    );
  }
  return (
    <Pager>
      {level.notes.map((note, i) => (
        <section key={note.title} className="page" aria-label={`Note ${i + 1} of ${level.notes.length}`}>
          {i === 0 ? head : <div className="date">{level.topic} · {i + 1}/{level.notes.length}</div>}
          <h4><span className="n">{i + 1}.</span>{note.title}</h4>
          <Blocks blocks={note.blocks} live={live} />
          {i === level.notes.length - 1 && mine}
        </section>
      ))}
    </Pager>
  );
}

function Pager({ children }: { children: ReactNode[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const n = children.length;
  const iRef = useRef(0); iRef.current = i;
  useEffect(() => {
    const el = track.current; if (!el) return;
    const ro = new ResizeObserver(() => { el.scrollLeft = iRef.current * el.clientWidth; });
    ro.observe(el); return () => ro.disconnect();
  }, []);
  const goTo = (k: number) => { const el = track.current; if (!el) return; const c = Math.max(0, Math.min(n - 1, k)); el.scrollTo({ left: c * el.clientWidth, behavior: 'smooth' }); };
  return (
    <div className="pager">
      <div ref={track} className="pages-track" tabIndex={0}
        onScroll={e => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        onKeyDown={e => { if (e.key === 'ArrowRight') { e.preventDefault(); goTo(i + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(i - 1); } }}
        onWheel={e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && e.shiftKey) e.currentTarget.scrollLeft += e.deltaY; }}>
        {children}
      </div>
      <div className="pager-nav">
        <button className="nb-btn" onClick={() => goTo(i - 1)} disabled={i === 0} aria-label="Previous note"><ChevronLeft size={18} /></button>
        <div className="dots">{children.map((_, k) => <button key={k} className={k === i ? 'on' : ''} onClick={() => goTo(k)} aria-label={`Go to note ${k + 1}`} />)}</div>
        <button className="nb-btn" onClick={() => goTo(i + 1)} disabled={i === n - 1} aria-label="Next note"><ChevronRight size={18} /></button>
      </div>
    </div>
  );
}
