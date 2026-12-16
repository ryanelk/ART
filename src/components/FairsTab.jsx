import { useState } from 'react';
import EventModal from './EventModal.jsx';
import BulkAddModal from './BulkAddModal.jsx';
import { STATUS_CLASS, fmtShort, blankEvent, newId } from '../lib/events.js';

const BLANK_ORG = { name: '', description: '', ig: '', site: '' };

export default function FairsTab({ data, updateData }) {
  const events = data.events || [];
  const organizers = data.organizers || [];
  const [eventForm, setEventForm] = useState(null);
  const [orgForm, setOrgForm] = useState(null);
  const [bulk, setBulk] = useState(false);

  // events (shared db)
  const putEvent = (ev) => updateData(prev => {
    const list = prev.events || [];
    if (ev.id && list.some(e => e.id === ev.id)) return { ...prev, events: list.map(e => e.id === ev.id ? ev : e) };
    return { ...prev, events: [...list, { ...ev, id: ev.id || newId('e') }] };
  });
  const removeEvent = (id) => updateData(prev => ({ ...prev, events: (prev.events || []).filter(e => e.id !== id) }));
  const addBulk = (list) => { updateData(prev => ({ ...prev, events: [...(prev.events || []), ...list] })); setBulk(false); };

  // organizers
  const saveOrg = () => {
    if (!orgForm.name.trim()) return;
    const clean = { ...orgForm, name: orgForm.name.trim(), description: orgForm.description.trim(), ig: (orgForm.ig || '').replace(/^@/, '').trim(), site: (orgForm.site || '').trim() };
    updateData(prev => {
      const list = prev.organizers || [];
      if (clean.id) return { ...prev, organizers: list.map(o => o.id === clean.id ? clean : o) };
      return { ...prev, organizers: [...list, { ...clean, id: newId('org-') }] };
    });
    setOrgForm(null);
  };
  const removeOrg = (id) => {
    if (!confirm('Delete this organizer?')) return;
    updateData(prev => ({ ...prev, organizers: (prev.organizers || []).filter(o => o.id !== id) }));
  };

  const sorted = [...events].sort((a, b) => (a.start || '').localeCompare(b.start || ''));

  return (
    <>
      <p className="lead">LA-area fairs, markets, and conventions to table at — plus the organizers whose rosters we watch for announcements. Events here also show on the Calendar (same list).</p>

      {/* Organizers */}
      <div className="subhead">
        <h2 className="sec">Organizers</h2>
        <button className="addbtn" onClick={() => setOrgForm({ ...BLANK_ORG })}><span className="plus">＋</span> Add</button>
      </div>
      <p className="subnote">Collectives &amp; galleries with artist rosters — they may not have an event right now, but watch for announcements.</p>
      <div className="grid">
        {organizers.length === 0 && <div className="none">No organizers yet — hit + Add.</div>}
        {organizers.map(o => (
          <div className="ch orgcard" key={o.id}>
            <h3>{o.name}
              <span className="cardacts">
                <button className="iconbtn" onClick={() => setOrgForm({ ...o })}>Edit</button>
                <button className="iconbtn del" onClick={() => removeOrg(o.id)}>✕</button>
              </span>
            </h3>
            <p>{o.description || '—'}</p>
            {o.ig && <a className="evlink" href={"https://www.instagram.com/" + o.ig.replace(/^@/, "") + "/"} target="_blank" rel="noreferrer">@{o.ig.replace(/^@/, "")} ↗</a>}
            {o.site && <a className="evlink" href={o.site.startsWith("http") ? o.site : "https://" + o.site} target="_blank" rel="noreferrer">{o.site.replace("https://", "").replace("http://", "")} ↗</a>}
          </div>
        ))}
      </div>

      {/* Events */}
      <div className="subhead">
        <h2 className="sec">Events</h2>
        <button className="ghost" onClick={() => setBulk(true)}>Bulk JSON</button>
        <button className="addbtn" onClick={() => setEventForm(blankEvent())}><span className="plus">＋</span> Add</button>
      </div>
      <div className="legend">
        {['want to apply', 'applied', 'accepted', 'confirmed', 'passed'].map(s => (
          <span className="pill" key={s}><span className={`dot ${STATUS_CLASS[s]}`}></span>{s}</span>
        ))}
      </div>
      <div className="tablecard">
        <div className="tscroll">
          <table>
            <thead>
              <tr>
                <th>Event</th><th className="mono">Dates</th><th>Location</th><th>Type</th>
                <th className="mono">Booth</th><th className="mono">Deadline</th><th>Status</th><th>Notes</th><th></th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 && (
                <tr><td colSpan={9}><div className="empty">
                  <div className="big">No events yet</div>
                  Hit <b>+ Add</b> or <b>Bulk JSON</b> to log some.
                </div></td></tr>
              )}
              {sorted.map(f => (
                <tr key={f.id}>
                  <td>
                    <span className="evswatch" style={{ background: f.color || '#64748B' }}></span>
                    {f.link
                      ? <a className="evlink" href={f.link} target="_blank" rel="noreferrer">{f.name} ↗</a>
                      : <b>{f.name}</b>}
                  </td>
                  <td className="mono">{fmtShort(f.start, f.end)}</td>
                  <td>{f.location || '—'}</td>
                  <td>{f.type || '—'}</td>
                  <td className="mono">{f.booth || '—'}</td>
                  <td className="mono">{f.deadline || '—'}</td>
                  <td>{f.status ? <span className="spill"><span className={`dot ${STATUS_CLASS[f.status] || 'd-want'}`}></span>{f.status}</span> : <span className="muted">—</span>}</td>
                  <td>{f.notes || '—'}</td>
                  <td className="rowacts">
                    <button className="iconbtn" onClick={() => setEventForm({ ...f })}>Edit</button>
                    <button className="iconbtn del" onClick={() => { if (confirm('Delete this event?')) removeEvent(f.id); }}>✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {eventForm && (
        <EventModal
          initial={eventForm}
          onSave={(ev) => { putEvent(ev); setEventForm(null); }}
          onClose={() => setEventForm(null)}
          onDelete={(id) => { if (confirm('Delete this event?')) { removeEvent(id); setEventForm(null); } }}
        />
      )}

      {bulk && <BulkAddModal onAdd={addBulk} onClose={() => setBulk(false)} />}

      {orgForm && (
        <div className="overlay on" onClick={e => { if (e.target.classList.contains('overlay')) setOrgForm(null); }}>
          <div className="formcard" role="dialog" aria-modal="true">
            <h3>{orgForm.id ? 'Edit organizer' : 'Add organizer'}</h3>
            <div className="fld"><label>Name</label>
              <input type="text" value={orgForm.name} autoFocus placeholder="e.g. Takumi Alley"
                onChange={e => setOrgForm({ ...orgForm, name: e.target.value })} /></div>
            <div className="fld"><label>Description</label>
              <textarea value={orgForm.description} placeholder="Who they are, where they're based, what they run…"
                onChange={e => setOrgForm({ ...orgForm, description: e.target.value })} /></div>
            <div className="fld"><label>Instagram</label>
              <input type="text" value={orgForm.ig || ''} placeholder="handle, e.g. takumialley"
                onChange={e => setOrgForm({ ...orgForm, ig: e.target.value })} /></div>
            <div className="fld"><label>Website</label>
              <input type="text" value={orgForm.site || ''} placeholder="e.g. creativebrief.gg"
                onChange={e => setOrgForm({ ...orgForm, site: e.target.value })} /></div>
            <div className="formacts">
              {orgForm.id
                ? <button className="iconbtn del" onClick={() => { removeOrg(orgForm.id); setOrgForm(null); }}>Delete</button>
                : <span />}
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="ghost" onClick={() => setOrgForm(null)}>Cancel</button>
                <button className="primary" onClick={saveOrg}>Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
