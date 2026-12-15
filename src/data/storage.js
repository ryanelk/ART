import { STORAGE_KEY, DEFAULT_DATA, getInitialData } from './defaults.js';

export { getInitialData };

const clone = (x) => JSON.parse(JSON.stringify(x));

export function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return migrateData(JSON.parse(raw));
    return null;
  } catch {
    return null;
  }
}

export function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, savedAt: new Date().toISOString() }));
  } catch (e) {
    console.error('[ART] Failed to save:', e);
  }
}

export function migrateData(data) {
  if (!data) return null;

  if (!Array.isArray(data.organizers)) data.organizers = clone(DEFAULT_DATA.organizers);
  if (!Array.isArray(data.events)) data.events = clone(DEFAULT_DATA.events);
  if (!data.social || typeof data.social !== 'object') data.social = clone(DEFAULT_DATA.social);
  if (!Array.isArray(data.social.reddit)) data.social.reddit = [];
  if (!Array.isArray(data.social.discord)) data.social.discord = [];
  if (!Array.isArray(data.weekly)) data.weekly = clone(DEFAULT_DATA.weekly);

  // Legacy: a separate `fairs` list -> merge into the unified events list.
  if (Array.isArray(data.fairs)) {
    const merged = data.fairs.map((f, i) => ({
      id: f.id || `f${i}_${Date.now()}`,
      name: f.name || 'Untitled',
      start: typeof f.start === 'string' ? f.start : '',
      end: typeof f.end === 'string' ? f.end : '',
      color: f.color || '#0E9E86',
      status: f.status || '', link: f.link || '',
      location: f.location || '', type: f.type || '', booth: f.booth || '', deadline: f.deadline || '',
      notes: [f.notes, f.dates].filter(Boolean).join(' · '),
    }));
    data.events = [...merged, ...data.events];
    delete data.fairs;
  }

  // Normalize every event to the current shape.
  data.events = data.events.map((e, i) => {
    const ev = { ...e };
    if (ev.id === 'seed-inktober') { ev.id = 'seed-peachtober'; ev.name = 'Peachtober'; }
    if (ev.notes === undefined) ev.notes = ev.description || '';
    delete ev.description;
    ev.color = ev.color || '#64748B';
    ev.status = ev.status || '';
    ev.link = ev.link || '';
    ev.location = ev.location || ''; ev.type = ev.type || ''; ev.booth = ev.booth || ''; ev.deadline = ev.deadline || '';
    ev.start = typeof ev.start === 'string' ? ev.start : '';
    ev.end = (typeof ev.end === 'string' && ev.end) ? ev.end : ev.start;
    ev.id = ev.id || `e${i}_${Date.now()}`;
    return ev;
  });

  data.organizers = data.organizers.map((o, i) => ({ ...o, id: o.id || `o${i}_${Date.now()}` }));
  return data;
}
