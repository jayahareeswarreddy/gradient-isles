import { useState } from 'react';
import { ArrowLeft, Download } from 'lucide-react';
import { LEVELS } from '../curriculum';
import { isAvailable, useGame } from '../store';
import { NotePage } from './NotePage';
import { downloadPdf } from './pdf';

function Pages() {
  const progress = useGame(s => s.progress);
  const open = LEVELS.filter(l => isAvailable(progress, l.id));
  return (
    <div className="sheet">
      <div className="cover">
        <h1>My ML notebook</h1>
        <p>Gradient Isles · {open.length} of {LEVELS.length} lessons · {new Date().toLocaleDateString()}</p>
      </div>
      {open.map(l => <NotePage key={l.id} level={l} result={progress[l.id]?.result} stars={progress[l.id]?.stars} />)}
    </div>
  );
}

export function Notebook() {
  const go = useGame(s => s.go);
  const [busy, setBusy] = useState(false);
  const download = async () => {
    setBusy(true);
    try { await downloadPdf(<div className="nb-full" style={{ position: 'static', padding: 0, background: 'none' }}><Pages /></div>, 'gradient-isles-ml-notebook.pdf'); }
    finally { setBusy(false); }
  };
  return (
    <div className="nb-full">
      <div className="topbar">
        <button className="btn panel" onClick={() => go({ name: 'world' })}><ArrowLeft size={18} />Back to the map</button>
        <div className="spacer" />
        <button className="btn primary" onClick={download} disabled={busy}><Download size={18} />{busy ? 'Preparing PDF…' : 'Download PDF'}</button>
      </div>
      <Pages />
    </div>
  );
}
