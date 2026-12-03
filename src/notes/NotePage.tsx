import { REGIONS, type Level } from '../curriculum';
import { Rich, Tex } from '../ui/Tex';

type Props = {
  level: Level;
  live?: Record<string, string>;
  unlocked?: string[] | 'all';
  result?: string;
  stars?: number;
};

/** One level's notes, written on ruled paper. Used in the floating notebook, the full notebook and the PDF. */
export function NotePage({ level, live = {}, unlocked = 'all', result, stars }: Props) {
  const region = REGIONS.find(r => r.id === level.region)!;
  const isOpen = (key?: string) => !key || unlocked === 'all' || unlocked.includes(key);
  return (
    <section className="page">
      <div className="date">{region.name} · level {level.n}</div>
      <h3>{level.title}</h3>
      <p className="sub">{level.tagline}</p>
      {level.notes.map((note, i) => (
        <div key={note.title}>
          <h4><span className="n">{i + 1}.</span>{note.title}</h4>
          {isOpen(note.unlock) ? note.blocks.map((blk, j) => {
            if ('p' in blk) return <p key={j}><Rich text={blk.p} /></p>;
            if ('tex' in blk) return <div key={j} className="fx"><Tex tex={blk.tex} display /></div>;
            const v = live[blk.live];
            if (!v) return null;
            return (
              <div key={j} className="live">
                <span className="lbl">{blk.label ?? 'Live'}:</span>
                <Tex tex={v} display />
              </div>
            );
          }) : <p className="lockednote">(keep playing to unlock this note)</p>}
        </div>
      ))}
      {result && <p className="yours">My result: {result}{stars ? ` · ${'★'.repeat(stars)}` : ''}</p>}
    </section>
  );
}
