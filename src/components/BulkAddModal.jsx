import { useState } from 'react';
import { parseBulk } from '../lib/events.js';

const EXAMPLE = `[
  {
    "name": "Raz Fest 2026",
    "start": "2026-09-19",
    "end": "2026-09-20",
    "location": "Gallery Nucleus",
    "status": "want to apply",
    "link": "https://example.com/razfest",
    "notes": "11am–5pm"
  }
]`;

export default function BulkAddModal({ onAdd, onClose }) {
  const [text, setText] = useState('');
  const [err, setErr] = useState('');

  const submit = () => {
    const r = parseBulk(text);
    if (r.error) { setErr(r.error); return; }
    onAdd(r.events);
  };

  return (
    <div className="overlay on" onClick={e => { if (e.target.classList.contains('overlay')) onClose(); }}>
      <div className="formcard wide" role="dialog" aria-modal="true">
        <h3>Bulk add events</h3>
        <p className="bulkhint">Paste a JSON array of events. Each needs a <code>name</code> and a <code>start</code> date
          (<code>YYYY-MM-DD</code>). Optional: <code>end</code>, <code>color</code>, <code>status</code>,
          <code> location</code>, <code>type</code>, <code>booth</code>, <code>deadline</code>, <code>link</code>, <code>notes</code>.</p>
        <textarea className="bulkarea" value={text} spellCheck={false} autoFocus
          placeholder={EXAMPLE} onChange={e => { setText(e.target.value); setErr(''); }} />
        {err && <pre className="bulkerr">{err}</pre>}
        <div className="formacts">
          <button className="iconbtn" onClick={() => setText(EXAMPLE)}>Insert example</button>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="ghost" onClick={onClose}>Cancel</button>
            <button className="primary" onClick={submit}>Add events</button>
          </div>
        </div>
      </div>
    </div>
  );
}
