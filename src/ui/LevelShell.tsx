import { useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronUp, Lightbulb, Map as MapIcon, Maximize2, Minimize2, SkipForward, Trophy } from 'lucide-react';
import { REGIONS, nextLevel, type Level } from '../curriculum';
import { FloatingNotebook } from '../notes/FloatingNotebook';
import { useGame } from '../store';
import { Rich } from './Tex';
import { Stars } from './Stars';

export const starsFor = (score: number) => (score >= 0.9 ? 3 : score >= 0.7 ? 2 : 1);

type Props = {
  level: Level;
  scene: (focus: boolean) => ReactNode;
  children?: ReactNode;          // level-specific controls
  status?: { text: string; tone?: 'good' | 'bad' };
  result?: string;               // written into the notebook on finish
  meterLabel?: string;
  focusable?: boolean;
  center?: ReactNode;            // interactive card shown in the middle of the screen
  starScore?: number;            // stars come from the learner's own best, not from auto-solve
};

export function LevelShell({ level, scene, children, status, result, meterLabel = 'How well are you doing?', focusable = true, starScore, center }: Props) {
  const { score, complete, go, finishLevel, skipLevel } = useGame();
  const [askSkip, setAskSkip] = useState(false);
  const skip = () => { skipLevel(level.id); const n = nextLevel(level.id); go(n ? { name: 'level', id: n.id } : { name: 'world', focus: level.region }); };
  const [focus, setFocus] = useState(false);
  const [hint, setHint] = useState(false);
  const [quiz, setQuiz] = useState(false);
  const [sheet, setSheet] = useState(true);   // phones: the HUD is a bottom sheet that can fold down to its title
  const region = REGIONS.find(r => r.id === level.region)!;
  const stars = starsFor(starScore ?? score);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { if (quiz) setQuiz(false); else go({ name: 'world', focus: level.region }); } };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, [quiz, go, level.region]);

  return (
    <>
      <div style={{ position: 'fixed', inset: 0 }}>{scene(focus)}</div>
      <button className="btn panel back" onClick={() => go({ name: 'world', focus: level.region })}><ArrowLeft size={18} />Map</button>

      <aside className={`hud panel${sheet ? '' : ' collapsed'}`} aria-label="Level">
        <button className="sheet-grip" onClick={() => setSheet(o => !o)} aria-expanded={sheet} aria-label={sheet ? 'Hide level panel' : 'Show level panel'}>
          <i />{sheet ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
        </button>
        <div className="eyebrow" style={{ color: region.accent }}>{region.name} · Level {level.n}</div>
        <h2>{level.title}</h2>
        <div className="topic"><span>Topic</span>{level.topic}</div>
        <p className="goal"><Rich text={level.goal} /></p>
        {children}
        <div className="control">
          <div className="meter-label"><span>{meterLabel}</span><span className="mono">{Math.round(score * 100)}%</span></div>
          <div className="meter" role="progressbar" aria-valuenow={Math.round(score * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${score * 100}%` }} /></div>
        </div>
        <Stars n={complete ? stars : 0} />
        <div className={`status ${status?.tone ?? ''}`} aria-live="polite">{status?.text}</div>
        <div className="actions">
          {complete && <button className="btn primary block" onClick={() => setQuiz(true)}><Trophy size={18} />Finish level</button>}
          <div className="row">
            {focusable && <button className="btn sm" onClick={() => setFocus(f => !f)} aria-pressed={focus}>{focus ? <Minimize2 size={16} /> : <Maximize2 size={16} />}{focus ? '3D view' : 'Focus'}</button>}
            <button className="btn sm" onClick={() => setHint(h => !h)} aria-expanded={hint}><Lightbulb size={16} />Hint</button>
            <button className="btn sm" onClick={() => setAskSkip(true)} aria-expanded={askSkip}><SkipForward size={16} />Skip</button>
          </div>
          {askSkip && (
            <div className="skip-ask" role="alert">
              <p>Already know <b>{level.topic}</b>? Skipping unlocks the next level. You can come back for stars any time, and its notes stay in your notebook.</p>
              <div className="row"><button className="btn sm" onClick={() => setAskSkip(false)}>Keep playing</button><button className="btn sm primary" onClick={skip}><SkipForward size={16} />Skip level</button></div>
            </div>
          )}
        </div>
        {hint && <div className="hint">{level.hint}</div>}
        <div className="realworld"><b>Real world:</b> {level.realWorld}</div>
      </aside>

      {center && <div className="center-stage">{center}</div>}

      <FloatingNotebook level={level} />

      {quiz && <QuizModal level={level} stars={stars} onClose={() => setQuiz(false)} onPass={() => finishLevel(level.id, stars, result)} />}
    </>
  );
}

function QuizModal({ level, stars, onClose, onPass }: { level: Level; stars: number; onClose: () => void; onPass: () => void }) {
  const go = useGame(s => s.go);
  const [pick, setPick] = useState<number | null>(null);
  const right = pick === level.quiz.answer;
  const next = nextLevel(level.id);
  useEffect(() => { if (right) onPass(); }, [right]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="quiz-title">
        <div className="eyebrow">Quick check before you go</div>
        <h2 id="quiz-title">{level.quiz.q}</h2>
        {level.quiz.options.map((o, i) => (
          <button key={i} className={`option ${pick === i ? (right ? 'right' : 'wrong') : ''}`} onClick={() => setPick(i)} disabled={right}>{o}</button>
        ))}
        {pick !== null && <div className="why">{right ? <><Check size={16} style={{ verticalAlign: -3, color: 'var(--ok)' }} /> {level.quiz.why}</> : 'Not quite. Have another think, the notes can help.'}</div>}
        {right && (
          <>
            <div className="big-stars"><Stars n={stars} /></div>
            <p className="muted" style={{ margin: 0 }}>Saved to your notebook. {stars < 3 ? 'Replay any time to earn more stars.' : 'Perfect run!'}</p>
            <div className="row" style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button className="btn" style={{ flex: 1 }} onClick={() => go({ name: 'world', focus: level.region })}><MapIcon size={18} />Map</button>
              {next && <button className="btn primary" style={{ flex: 2 }} onClick={() => go({ name: 'level', id: next.id })}>Next: {next.title}<ArrowRight size={18} /></button>}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
