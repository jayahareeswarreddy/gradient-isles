import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Download, Eye, EyeOff } from 'lucide-react';
import { LEVELS, REGIONS, type Note } from '../curriculum';
import { useGame } from '../store';
import { Rich } from '../ui/Tex';
import { EXTRA, GLOSSARY, QUESTIONS, WORKFLOW, type QA } from './handbook';
import { Blocks, NotePage } from './NotePage';
import { downloadPdf } from './pdf';

const PAGE_KEY = 'gradient-isles-notebook-page';
const CATEGORIES = [...new Set(QUESTIONS.map(q => q.cat))];

type Ctx = { answers: boolean; jump?: (k: number) => void; progress: ReturnType<typeof useGame.getState>['progress'] };
type PageDef = { key: string; group: string; label: string; render: (c: Ctx) => ReactNode };

function NoteSection({ eyebrow, title, sub, notes }: { eyebrow: string; title: string; sub: string; notes: Note[] }) {
  return (
    <section className="page pdf-section">
      <div className="pdf-block"><div className="date">{eyebrow}</div><h3>{title}</h3><p className="sub">{sub}</p></div>
      {notes.map((n, i) => (
        <div key={n.title} className="pdf-block"><h4><span className="n">{i + 1}.</span>{n.title}</h4><Blocks blocks={n.blocks} live={{}} /></div>
      ))}
    </section>
  );
}

function Question({ qa, n, answers }: { qa: QA; n: number; answers: boolean }) {
  const [open, setOpen] = useState(false);
  const shown = answers || open;
  return (
    <div className="qa pdf-block">
      <p className="q"><span className="qn">Q{n}.</span><Rich text={qa.q} /></p>
      {shown
        ? <p className="a"><span className="al">Answer:</span> <Rich text={qa.a} /></p>
        : <button className="reveal" onClick={() => setOpen(true)}>Show answer</button>}
    </div>
  );
}

function buildPages(): PageDef[] {
  const pages: PageDef[] = [];
  pages.push({
    key: 'cover', group: 'Start here', label: 'Cover',
    render: ({ progress }) => {
      const done = LEVELS.filter(l => progress[l.id]?.done && !progress[l.id]?.skipped).length;
      return (
        <section className="page cover-page pdf-section">
          <div className="pdf-block">
            <div className="date">Gradient Isles · course notebook</div>
            <h1>Machine Learning,<br />from zero</h1>
            <p className="sub">Every topic in the course, one per page, with real examples, worked maths, common mistakes and {QUESTIONS.length} exam &amp; interview questions.</p>
            <h4>How to use it</h4>
            <p>Read a topic page after you play its level, or on its own to revise. Try each worked example on paper before reading the steps. Finish with the question bank: answer out loud, then check.</p>
            <p className="yours">Lessons played: {done} of {LEVELS.length} · {new Date().toLocaleDateString()}</p>
          </div>
        </section>
      );
    },
  });
  pages.push({ key: 'contents', group: 'Start here', label: 'Contents', render: c => <Contents {...c} /> });
  LEVELS.forEach((l, i) => {
    const region = REGIONS.find(r => r.id === l.region)!;
    pages.push({
      key: l.id, group: region.name, label: `${i + 1}. ${l.topic}`,
      render: ({ progress }) => <NotePage level={l} extra={EXTRA[l.id]} result={progress[l.id]?.result} stars={progress[l.id]?.stars} />,
    });
  });
  pages.push({
    key: 'workflow', group: 'Putting it together', label: 'The ML workflow, end to end',
    render: () => <NoteSection eyebrow="Putting it together" title="The ML workflow, end to end" sub="How the topics fit into one real project" notes={WORKFLOW} />,
  });
  pages.push({
    key: 'glossary', group: 'Putting it together', label: 'Glossary',
    render: () => (
      <section className="page pdf-section">
        <div className="pdf-block"><div className="date">Putting it together</div><h3>Glossary</h3><p className="sub">The words you will meet in every ML course and interview</p></div>
        {GLOSSARY.map(([term, def]) => <p key={term} className="gloss pdf-block"><strong>{term}</strong> · {def}</p>)}
      </section>
    ),
  });
  let n = 0;
  CATEGORIES.forEach(cat => {
    const qs = QUESTIONS.filter(q => q.cat === cat).map(q => ({ q, n: ++n }));
    pages.push({
      key: `q-${cat}`, group: 'Question bank', label: cat,
      render: ({ answers }) => (
        <section className="page pdf-section">
          <div className="pdf-block"><div className="date">Exam &amp; interview questions · Q{qs[0].n}–Q{qs[qs.length - 1].n}</div><h3>{cat}</h3><p className="sub">Answer it yourself first, then check</p></div>
          {qs.map(({ q, n: k }) => <Question key={k} qa={q} n={k} answers={answers} />)}
        </section>
      ),
    });
  });
  return pages;
}

const PAGES = buildPages();

function Contents({ jump }: Ctx) {
  const groups = [...new Set(PAGES.map(p => p.group))];
  return (
    <section className="page pdf-section">
      <div className="pdf-block"><div className="date">Gradient Isles · course notebook</div><h3>Contents</h3><p className="sub">{LEVELS.length} topics · workflow · glossary · {QUESTIONS.length} questions</p></div>
      {groups.map(g => (
        <div key={g} className="pdf-block toc-group">
          <h4>{g}</h4>
          {PAGES.map((p, k) => p.group !== g ? null : (
            <div key={p.key} className="toc-line">
              {jump ? <button onClick={() => jump(k)}>{p.label}</button> : <span>{p.label}</span>}
              <span className="dots" aria-hidden /><span className="pg">{k + 1}</span>
            </div>
          ))}
        </div>
      ))}
    </section>
  );
}

function readPage() {
  const v = Number(localStorage.getItem(PAGE_KEY));
  return Number.isInteger(v) && v >= 0 && v < PAGES.length ? v : 0;
}

export function Notebook() {
  const back = useGame(s => s.back);
  const progress = useGame(s => s.progress);
  const [page, setPage] = useState(readPage);
  const [answers, setAnswers] = useState(false);
  const [busy, setBusy] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const cur = PAGES[page];
  const isQuestions = cur.group === 'Question bank';

  const jump = (k: number) => setPage(Math.max(0, Math.min(PAGES.length - 1, k)));
  useEffect(() => {
    localStorage.setItem(PAGE_KEY, String(page));
    scroller.current?.scrollTo({ top: 0 });
  }, [page]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') setPage(p => Math.min(PAGES.length - 1, p + 1));
      if (e.key === 'ArrowLeft') setPage(p => Math.max(0, p - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const download = async () => {
    setBusy(true);
    try {
      await downloadPdf(<>{PAGES.map(p => <div key={p.key}>{p.render({ answers: true, progress })}</div>)}</>, 'gradient-isles-ml-course-notebook.pdf');
    } finally { setBusy(false); }
  };
  const prev = PAGES[page - 1], next = PAGES[page + 1];

  return (
    <div className="nb-full" ref={scroller}>
      <div className="topbar">
        <button className="btn panel" onClick={back}><ArrowLeft size={18} />Back</button>
        <div className="brand panel nb-title">Course notebook<small>{cur.group} · page {page + 1} of {PAGES.length}</small></div>
        <div className="spacer" />
        {isQuestions && (
          <button className="btn panel" onClick={() => setAnswers(a => !a)} aria-pressed={answers}>
            {answers ? <EyeOff size={18} /> : <Eye size={18} />}{answers ? 'Hide answers' : 'Show all answers'}
          </button>
        )}
        <button className="btn primary" onClick={download} disabled={busy}><Download size={18} />{busy ? 'Preparing PDF…' : 'Download PDF'}</button>
      </div>

      <div className="book">
        <nav className="toc-side panel" aria-label="Notebook pages">
          {[...new Set(PAGES.map(p => p.group))].map(g => (
            <div key={g}>
              <div className="eyebrow">{g}</div>
              {PAGES.map((p, k) => p.group !== g ? null : (
                <button key={p.key} className={k === page ? 'on' : ''} aria-current={k === page ? 'page' : undefined} onClick={() => jump(k)}>{p.label}</button>
              ))}
            </div>
          ))}
        </nav>

        <div className="leaf-wrap">
          <select className="toc-select" value={page} onChange={e => jump(Number(e.target.value))} aria-label="Go to page">
            {PAGES.map((p, k) => <option key={p.key} value={k}>{k + 1}. {p.label}</option>)}
          </select>
          <div className="leaf" key={cur.key}>{cur.render({ answers, jump, progress })}</div>
          <div className="leaf-nav">
            <button className="btn panel" onClick={() => jump(page - 1)} disabled={!prev}><ChevronLeft size={18} /><span>{prev ? prev.label : 'Start'}</span></button>
            <span className="muted">{page + 1} / {PAGES.length}</span>
            <button className="btn panel" onClick={() => jump(page + 1)} disabled={!next}><span>{next ? next.label : 'The end'}</span><ChevronRight size={18} /></button>
          </div>
        </div>
      </div>
    </div>
  );
}
