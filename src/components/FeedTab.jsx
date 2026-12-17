import { useEffect, useState } from 'react';
import { loadFeed, feedItemToEvent, feedWhen, isDeadlineItem } from '../lib/feed.js';
import { fmtRange, parseISO, isISO } from '../lib/events.js';

export default function FeedTab({ data, updateData }) {
  const [feed, setFeed] = useState(null);
  const [showDismissed, setShowDismissed] = useState(false);
  const fs = data.feedState || { dismissed: [], added: {} };
  const dismissed = fs.dismissed || [];
  const added = fs.added || {};

  useEffect(() => { let on = true; loadFeed().then(r => { if (on) setFeed(r); }); return () => { on = false; }; }, []);

  const addToCalendar = (item) => {
    const ev = feedItemToEvent(item);
    updateData(prev => {
      const pfs = prev.feedState || { dismissed: [], added: {} };
      return { ...prev, events: [...(prev.events || []), ev], feedState: { ...pfs, added: { ...(pfs.added || {}), [item.id]: ev.id } } };
    });
  };
  const dismiss = (id) => updateData(prev => {
    const pfs = prev.feedState || { dismissed: [], added: {} };
    return { ...prev, feedState: { ...pfs, dismissed: [...new Set([...(pfs.dismissed || []), id])] } };
  });
  const restore = (id) => updateData(prev => {
    const pfs = prev.feedState || { dismissed: [], added: {} };
    return { ...prev, feedState: { ...pfs, dismissed: (pfs.dismissed || []).filter(x => x !== id) } };
  });

  if (!feed) return <p className="lead">Loading feed…</p>;

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const sortByWhen = (a, b) => (feedWhen(a) || '9999').localeCompare(feedWhen(b) || '9999');
  const active = feed.items.filter(i => !dismissed.includes(i.id) && !added[i.id]).sort(sortByWhen);
  const dismissedItems = feed.items.filter(i => dismissed.includes(i.id));

  const dateLabel = (item) => {
    if (isDeadlineItem(item)) return 'Due ' + fmtRange(item.deadline, item.deadline);
    if (isISO(item.start)) return fmtRange(item.start, isISO(item.end) ? item.end : item.start);
    return 'Date TBA';
  };
  const soon = (item) => {
    const w = feedWhen(item);
    if (!isISO(w)) return false;
    const days = Math.round((parseISO(w) - today) / 86400000);
    return days >= 0 && days <= 30;
  };

  return (
    <>
      <p className="lead">New events and submission deadlines discovered for you. <b>Add</b> the ones you care about to your calendar, or <b>Dismiss</b> the rest — neither reappears.
        {feed.generatedAt && <span className="muted"> Updated {fmtRange(feed.generatedAt.slice(0, 10), feed.generatedAt.slice(0, 10))}.</span>}</p>

      {feed.error && <div className="note">Feed isn't populated yet ({feed.error}) — once the fetcher and research task run, new finds appear here.</div>}
      {active.length === 0 && !feed.error && <div className="none">Nothing new right now. Dismissed and added items won't come back.</div>}

      <div className="feedlist">
        {active.map(item => (
          <div className={'feedcard' + (isDeadlineItem(item) ? ' deadline' : '')} key={item.id}>
            <div className="feedhead">
              <span className="feedsrc">{item.source}</span>
              <span className={'feedkind ' + item.kind}>{item.kind === 'deadline' ? 'Deadline' : 'Event'}</span>
              {soon(item) && <span className="feedsoon">Soon</span>}
            </div>
            <div className="feedtitle">
              {item.url ? <a href={item.url} target="_blank" rel="noreferrer">{item.title} ↗</a> : item.title}
            </div>
            <div className="feedwhen">{dateLabel(item)}</div>
            {item.ig && <a className="feedig" href={"https://www.instagram.com/" + item.ig + "/"} target="_blank" rel="noreferrer">@{item.ig} ↗</a>}
            {item.summary && <div className="feedsum">{item.summary}</div>}
            <div className="feedacts">
              <button className="primary sm" onClick={() => addToCalendar(item)}>＋ Add to calendar</button>
              <button className="ghost sm" onClick={() => dismiss(item.id)}>Dismiss</button>
            </div>
          </div>
        ))}
      </div>

      {dismissedItems.length > 0 && (
        <div className="dismissed">
          <button className="linkbtn" onClick={() => setShowDismissed(s => !s)}>
            {showDismissed ? 'Hide' : 'Show'} dismissed ({dismissedItems.length})
          </button>
          {showDismissed && dismissedItems.map(item => (
            <div className="feedrow-dim" key={item.id}>
              <span>{item.source} — {item.title}</span>
              <button className="iconbtn" onClick={() => restore(item.id)}>Restore</button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
