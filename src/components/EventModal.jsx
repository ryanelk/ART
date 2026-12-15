import { useState } from 'react';
import { COLORS, STATUSES } from '../lib/events.js';

export default function EventModal({ initial, onSave, onClose, onDelete }) {
  const [ev, setEv] = useState(initial);
  const set = (k, v) => setEv(e => ({ ...e, [k]: v }));
  const valid = ev.name.trim() && ev.start;

  const save = () => {
    if (!valid) return;
    let start = ev.start, end = ev.end || ev.start;
    if (end < start) { const t = start; start = end; end = t; }
    onSave({ ...ev, name: ev.name.trim(), start, end, notes: (ev.notes || '').trim() });
  };

  return (
    <div className="overlay on" onClick={e => { if (e.target.classList.contains('overlay')) onClose(); }}>
      <div className="formcard wide" role="dialog" aria-modal="true">
        <h3>{ev.id ? 'Edit event' : 'Add event'}</h3>
        <div className="fld"><label>Name</label>
          <input type="text" value={ev.name} autoFocus placeholder="e.g. Raz Fest 2026"
            onChange={e => set('name', e.target.value)} /></div>
        <div className="row2">
          <div className="fld"><label>Start date</label>
            <input type="date" value={ev.start} onChange={e => {
              const start = e.target.value; setEv(v => ({ ...v, start, end: (!v.end || v.end < start) ? start : v.end }));
            }} /></div>
          <div className="fld"><label>End date</label>
            <input type="date" value={ev.end} onChange={e => set('end', e.target.value)} /></div>
        </div>
        <div className="row2">
          <div className="fld"><label>Status</label>
            <select value={ev.status} onChange={e => set('status', e.target.value)}>
              <option value="">— none —</option>
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select></div>
          <div className="fld"><label>App deadline</label>
            <input type="text" value={ev.deadline} placeholder="Oct 15" onChange={e => set('deadline', e.target.value)} /></div>
        </div>
        <div className="row2">
          <div className="fld"><label>Location</label>
            <input type="text" value={ev.location} placeholder="Gallery Nucleus" onChange={e => set('location', e.target.value)} /></div>
          <div className="fld"><label>Type</label>
            <input type="text" value={ev.type} placeholder="Craft market / con" onChange={e => set('type', e.target.value)} /></div>
        </div>
        <div className="row2">
          <div className="fld"><label>Booth cost</label>
            <input type="text" value={ev.booth} placeholder="$500" onChange={e => set('booth', e.target.value)} /></div>
          <div className="fld"><label>Link</label>
            <input type="url" value={ev.link} placeholder="https://…" onChange={e => set('link', e.target.value)} /></div>
        </div>
        <div className="fld"><label>Color</label>
          <div className="swatches">
            {COLORS.map(c => (
              <button key={c.hex} type="button" className="swatch" title={c.name} aria-label={c.name}
                aria-pressed={ev.color === c.hex} style={{ background: c.hex }} onClick={() => set('color', c.hex)} />
            ))}
          </div></div>
        <div className="fld"><label>Notes</label>
          <textarea value={ev.notes} placeholder="Hours, organizer, anything worth remembering…"
            onChange={e => set('notes', e.target.value)} /></div>
        <div className="formacts">
          {ev.id && onDelete
            ? <button className="iconbtn del" onClick={() => onDelete(ev.id)}>Delete</button>
            : <span />}
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="ghost" onClick={onClose}>Cancel</button>
            <button className="primary" onClick={save} disabled={!valid} style={valid ? {} : { opacity: .5, cursor: 'default' }}>Save</button>
          </div>
        </div>
      </div>
    </div>
  );
}
