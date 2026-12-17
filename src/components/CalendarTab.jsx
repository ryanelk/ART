import { useState } from 'react';
import EventModal from './EventModal.jsx';
import { MONTHS, iso, parseISO, dayDiff, fmtRange, newId, blankEvent, isISO } from '../lib/events.js';
import { eventsToICS } from '../lib/ics.js';

const LANE_TOP = 26, LANE_H = 21;

export default function CalendarTab({ data, updateData }) {
  const allEvents = data.events || [];
  const events = allEvents.filter(e => isISO(e.start)); // calendar needs real dates
  const weekly = data.weekly || [];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const [viewY, setViewY] = useState(today.getFullYear());
  const [viewM, setViewM] = useState(today.getMonth());
  const [form, setForm] = useState(null);
  const [tip, setTip] = useState(null);
  const [weeklyAdding, setWeeklyAdding] = useState(false);
  const [weeklyText, setWeeklyText] = useState('');

  const prevM = () => { let m = viewM - 1, y = viewY; if (m < 0) { m = 11; y--; } setViewM(m); setViewY(y); };
  const nextM = () => { let m = viewM + 1, y = viewY; if (m > 11) { m = 0; y++; } setViewM(m); setViewY(y); };
  const goToday = () => { setViewY(today.getFullYear()); setViewM(today.getMonth()); };

  const putEvent = (ev) => updateData(prev => {
    const list = prev.events || [];
    if (ev.id && list.some(e => e.id === ev.id)) return { ...prev, events: list.map(e => e.id === ev.id ? ev : e) };
    return { ...prev, events: [...list, { ...ev, id: ev.id || newId('e') }] };
  });
  const removeEvent = (id) => updateData(prev => ({ ...prev, events: (prev.events || []).filter(e => e.id !== id) }));

  const addWeekly = () => {
    const n = weeklyText.trim();
    if (n) updateData(prev => ({ ...prev, weekly: [...(prev.weekly || []), { id: newId('w'), name: n }] }));
    setWeeklyText(''); setWeeklyAdding(false);
  };
  const removeWeekly = (id) => updateData(prev => ({ ...prev, weekly: (prev.weekly || []).filter(w => w.id !== id) }));

  const exportICS = () => {
    const blob = new Blob([eventsToICS(allEvents)], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'art-calendar.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const subUrl = (typeof location !== 'undefined' ? location.origin + import.meta.env.BASE_URL + 'calendar.ics' : '').replace(/^https?:/, 'webcal:');

  const openAdd = (presetDate) => {
    const start = presetDate || iso(new Date(viewY, viewM, Math.min(today.getDate(), new Date(viewY, viewM + 1, 0).getDate())));
    setForm(blankEvent(start));
  };

  // Build weeks
  const firstWeekday = new Date(viewY, viewM, 1).getDay();
  const total = new Date(viewY, viewM + 1, 0).getDate();
  const nWeeks = Math.ceil((firstWeekday + total) / 7);
  const gridStart = new Date(viewY, viewM, 1 - firstWeekday); gridStart.setHours(0, 0, 0, 0);
  const evs = events.map(e => ({ ...e, s: parseISO(e.start), e2: parseISO(isISO(e.end) ? e.end : e.start) }));

  const weeks = [];
  for (let w = 0; w < nWeeks; w++) {
    const wkStart = new Date(gridStart); wkStart.setDate(gridStart.getDate() + w * 7);
    const wkEnd = new Date(wkStart); wkEnd.setDate(wkStart.getDate() + 6);
    const days = [];
    for (let d = 0; d < 7; d++) { const day = new Date(wkStart); day.setDate(wkStart.getDate() + d); days.push(day); }
    const inWeek = evs.filter(e => e.s <= wkEnd && e.e2 >= wkStart).sort((a, b) => a.s - b.s || b.e2 - a.e2);
    const lanes = []; const bars = []; let maxLane = -1;
    inWeek.forEach(e => {
      const c0 = Math.max(0, dayDiff(e.s, wkStart));
      const c1 = Math.min(6, dayDiff(e.e2, wkStart));
      let lane = 0;
      while (true) { const occ = lanes[lane] || (lanes[lane] = []); if (occ.every(seg => c1 < seg.c0 || c0 > seg.c1)) { occ.push({ c0, c1 }); break; } lane++; }
      maxLane = Math.max(maxLane, lane);
      bars.push({ e, c0, c1, lane, cl: e.s < wkStart, cr: e.e2 > wkEnd });
    });
    weeks.push({ days, bars, maxLane });
  }

  const monStart = new Date(viewY, viewM, 1), monEnd = new Date(viewY, viewM + 1, 0);
  monStart.setHours(0, 0, 0, 0); monEnd.setHours(0, 0, 0, 0);
  const monthList = events.filter(e => parseISO(e.start) <= monEnd && parseISO(isISO(e.end) ? e.end : e.start) >= monStart).sort((a, b) => a.start.localeCompare(b.start));
  const upcoming = events.filter(e => parseISO(isISO(e.end) ? e.end : e.start) >= monStart).sort((a, b) => a.start.localeCompare(b.start))[0];

  const tipStyle = tip ? { left: Math.min(tip.x + 14, (typeof window !== 'undefined' ? window.innerWidth : 1000) - 260) + 'px', top: (tip.y + 14) + 'px' } : {};

  return (
    <>
      <p className="lead">Every event from the Art Fairs tab plus your challenges, over their real dates. Click <b>+ Add event</b> or any day to drop one in. Hover a bar for details.</p>

      <div className="weekly">
        <b>Always-on weekly:</b>
        {weekly.map(w => (
          <span className="chip removable" key={w.id}>{w.name}
            <button className="chipx" onClick={() => removeWeekly(w.id)} aria-label={`Remove ${w.name}`}>×</button>
          </span>
        ))}
        {weeklyAdding ? (
          <input className="weeklyinput" autoFocus value={weeklyText} placeholder="e.g. #ScreenshotSaturday"
            onChange={e => setWeeklyText(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') addWeekly(); if (e.key === 'Escape') { setWeeklyText(''); setWeeklyAdding(false); } }}
            onBlur={addWeekly} />
        ) : (
          <button className="chip addchip" onClick={() => setWeeklyAdding(true)}><span className="plus">＋</span> Add</button>
        )}
        {weekly.length === 0 && !weeklyAdding && <span className="weekly-empty">add your recurring posts</span>}
      </div>

      <div className="calbar">
        <button className="navbtn" onClick={prevM} aria-label="Previous month">‹</button>
        <button className="navbtn" onClick={nextM} aria-label="Next month">›</button>
        <span className="caltitle">{MONTHS[viewM]} {viewY}</span>
        <button className="ghost" onClick={goToday}>Today</button>
        <span className="spacer" />
        <a className="ghost" href={subUrl} title="Subscribe in Apple Calendar (iPhone / Mac)">Subscribe</a>
        <button className="ghost" onClick={exportICS}>Export .ics</button>
        <button className="addbtn" onClick={() => openAdd()}><span className="plus">＋</span> Add event</button>
      </div>

      <div className="calscroll">
        <div className="cal">
          <div className="weekhead"><div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div></div>
          {weeks.map((week, wi) => (
            <div className="week" key={wi} style={{ minHeight: Math.max(72, LANE_TOP + (week.maxLane + 1) * LANE_H + 8) + 'px' }}>
              {week.days.map((day, di) => {
                const other = day.getMonth() !== viewM;
                const isToday = day.getTime() === today.getTime();
                return (
                  <div className={'daycell' + (other ? ' other' : '') + (isToday ? ' today' : '')} key={di}
                    onClick={() => openAdd(iso(day))}>
                    <span className="dnum">{day.getDate()}</span>
                  </div>
                );
              })}
              {week.bars.map((b, bi) => (
                <div key={bi}
                  className={'bar' + (b.cl ? ' cl' : '') + (b.cr ? ' cr' : '')}
                  style={{
                    left: `calc(${b.c0 / 7 * 100}% + 3px)`,
                    width: `calc(${(b.c1 - b.c0 + 1) / 7 * 100}% - 6px)`,
                    top: (LANE_TOP + b.lane * LANE_H) + 'px',
                    background: b.e.color || '#64748B',
                  }}
                  onMouseEnter={ev => setTip({ ev: b.e, x: ev.clientX, y: ev.clientY })}
                  onMouseMove={ev => setTip(t => t ? { ...t, x: ev.clientX, y: ev.clientY } : t)}
                  onMouseLeave={() => setTip(null)}
                  onClick={ev => { ev.stopPropagation(); setForm({ ...b.e }); }}>
                  {(b.cl ? '‹ ' : '') + b.e.name}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {tip && (
        <div className="caltip on" style={tipStyle}>
          <div className="tt"><span className="swdot" style={{ background: tip.ev.color || '#64748B' }}></span>{tip.ev.name}</div>
          <div className="td">{fmtRange(tip.ev.start, isISO(tip.ev.end) ? tip.ev.end : tip.ev.start)}</div>
          {tip.ev.location && <div className="tdesc">📍 {tip.ev.location}</div>}
          {tip.ev.notes && <div className="tdesc">{tip.ev.notes}</div>}
        </div>
      )}

      <details className="collap" open>
        <summary><span className="caret">▸</span> Events this month <span className="cnt">{monthList.length}</span></summary>
        <div className="elist">
          {monthList.length === 0 && (
            <div className="none">
              {upcoming
                ? <>Nothing in {MONTHS[viewM]}. Next up: <b>{upcoming.name}</b> — {fmtRange(upcoming.start, isISO(upcoming.end) ? upcoming.end : upcoming.start)}.</>
                : <>No dated events yet. Click <b>+ Add event</b> or any day to add one.</>}
            </div>
          )}
          {monthList.map(e => (
            <div className="erow" key={e.id}>
              <span className="swdot" style={{ background: e.color || '#64748B' }}></span>
              <div className="body">
                <div className="en">{e.name}
                  {e.link && <a className="evlink" href={e.link} target="_blank" rel="noreferrer"> ↗</a>}
                </div>
                <div className="ed">{fmtRange(e.start, isISO(e.end) ? e.end : e.start)}{e.location ? ' · ' + e.location : ''}</div>
                {e.notes && <div className="edesc">{e.notes}</div>}
              </div>
              <div className="acts">
                <button className="iconbtn" onClick={() => setForm({ ...e })}>Edit</button>
                <button className="iconbtn del" onClick={() => { if (confirm('Delete this event?')) removeEvent(e.id); }}>✕</button>
              </div>
            </div>
          ))}
        </div>
      </details>

      <div className="note"><b>Heads up:</b> game-jam dates shift every year — confirm the current year before you lock one in. The pre-loaded challenges are starter defaults; edit or delete any of them.</div>

      {form && (
        <EventModal
          initial={form}
          onSave={(ev) => { putEvent(ev); setForm(null); }}
          onClose={() => setForm(null)}
          onDelete={(id) => { if (confirm('Delete this event?')) { removeEvent(id); setForm(null); } }}
        />
      )}
    </>
  );
}
