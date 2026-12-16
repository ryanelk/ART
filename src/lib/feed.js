import { newId, isISO } from './events.js';

// Load the discovered feed (produced by the GitHub Action + Claude research task).
export async function loadFeed() {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}feed.json`, { cache: 'no-cache' });
    if (!res.ok) return { items: [], error: 'Feed file not found yet.' };
    const data = await res.json();
    return { items: Array.isArray(data.items) ? data.items : [], generatedAt: data.generatedAt || '' };
  } catch {
    return { items: [], error: 'Could not load the feed.' };
  }
}

// The date a feed item "happens" — event start, else the deadline.
export function feedWhen(item) {
  if (isISO(item.start)) return item.start;
  if (isISO(item.deadline)) return item.deadline;
  return '';
}

export function isDeadlineItem(item) {
  return !isISO(item.start) && isISO(item.deadline);
}

// Turn a feed item into an event for the unified calendar/events db.
export function feedItemToEvent(item) {
  const deadline = isDeadlineItem(item);
  const start = isISO(item.start) ? item.start : (isISO(item.deadline) ? item.deadline : '');
  const end = isISO(item.end) ? item.end : start;
  return {
    id: newId('e'),
    name: deadline ? `${item.title} (deadline)` : item.title,
    start, end,
    color: deadline ? '#D68A12' : '#0E9E86',
    status: 'want to apply',
    link: item.url || '',
    location: item.location || '',
    type: item.kind === 'deadline' ? 'Submission' : '',
    booth: '',
    deadline: deadline ? item.deadline : '',
    notes: [item.source ? 'Via ' + item.source : '', item.summary].filter(Boolean).join(' — '),
    fromFeed: item.id,
  };
}
