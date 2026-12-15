export const COLORS = [
  { name: 'Pink', hex: '#E23E6D' }, { name: 'Teal', hex: '#0E9E86' }, { name: 'Amber', hex: '#D68A12' },
  { name: 'Blue', hex: '#2C6ED6' }, { name: 'Purple', hex: '#8B5CF6' }, { name: 'Green', hex: '#1B9E5A' },
  { name: 'Coral', hex: '#F26D5B' }, { name: 'Slate', hex: '#64748B' },
];
export const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export const STATUSES = ['want to apply', 'applied', 'accepted', 'confirmed', 'passed'];
export const STATUS_CLASS = {
  'want to apply': 'd-want', 'applied': 'd-applied', 'accepted': 'd-accept',
  'confirmed': 'd-accept', 'passed': 'd-pass',
};

const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;
export const isISO = (s) => typeof s === 'string' && ISO_RE.test(s);
export const pad = (n) => String(n).padStart(2, '0');
export const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export function parseISO(s) { const [y, m, d] = s.split('-').map(Number); const dt = new Date(y, m - 1, d); dt.setHours(0, 0, 0, 0); return dt; }
export const dayDiff = (a, b) => Math.round((a - b) / 86400000);
export function newId(p) { return (p || 'e') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

// Full range with year (tooltips, month list).
export function fmtRange(s, e) {
  const a = parseISO(s), b = parseISO(e), mo = x => MONTHS[x.getMonth()].slice(0, 3);
  if (s === e) return mo(a) + ' ' + a.getDate() + ', ' + a.getFullYear();
  if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()) return mo(a) + ' ' + a.getDate() + '–' + b.getDate() + ', ' + a.getFullYear();
  if (a.getFullYear() === b.getFullYear()) return mo(a) + ' ' + a.getDate() + ' – ' + mo(b) + ' ' + b.getDate() + ', ' + a.getFullYear();
  return mo(a) + ' ' + a.getDate() + ', ' + a.getFullYear() + ' – ' + mo(b) + ' ' + b.getDate() + ', ' + b.getFullYear();
}
// Compact, no year (table).
export function fmtShort(s, e) {
  if (!isISO(s)) return '—';
  const a = parseISO(s), b = isISO(e) ? parseISO(e) : a, mo = x => MONTHS[x.getMonth()].slice(0, 3);
  if (!isISO(e) || s === e) return mo(a) + ' ' + a.getDate();
  if (a.getMonth() === b.getMonth()) return mo(a) + ' ' + a.getDate() + '–' + b.getDate();
  return mo(a) + ' ' + a.getDate() + ' – ' + mo(b) + ' ' + b.getDate();
}

export function blankEvent(preset) {
  return { name: '', start: preset || '', end: preset || '', color: COLORS[0].hex,
    status: '', link: '', location: '', type: '', booth: '', deadline: '', notes: '' };
}

// Normalize an object into a full event record (fills defaults). Returns null if invalid.
export function normalizeEvent(it) {
  if (!it || typeof it !== 'object') return null;
  if (!it.name || !String(it.name).trim()) return null;
  if (!isISO(it.start)) return null;
  const end = isISO(it.end) ? it.end : it.start;
  return {
    id: it.id || newId('e'),
    name: String(it.name).trim(),
    start: it.start, end,
    color: it.color || COLORS[0].hex,
    status: it.status || '',
    link: it.link || '',
    location: it.location || '', type: it.type || '',
    booth: it.booth || '', deadline: it.deadline || '',
    notes: it.notes || it.description || '',
  };
}

// Parse a pasted bulk-JSON string into events. Returns {events} or {error}.
export function parseBulk(text) {
  let raw;
  try { raw = JSON.parse(text); }
  catch (e) { return { error: 'Invalid JSON — ' + e.message }; }
  const arr = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.events)) ? raw.events : null;
  if (!arr) return { error: 'Expected a JSON array of events, or an object like {"events":[ … ]}.' };
  if (arr.length === 0) return { error: 'No events in the pasted list.' };
  const out = [], errs = [];
  arr.forEach((it, i) => {
    if (!it || typeof it !== 'object') { errs.push(`#${i + 1}: not an object`); return; }
    if (!it.name || !String(it.name).trim()) { errs.push(`#${i + 1}: missing "name"`); return; }
    if (!isISO(it.start)) { errs.push(`#${i + 1} (${it.name || '?'}): "start" must be a date like 2026-09-19`); return; }
    if (it.end && !isISO(it.end)) { errs.push(`#${i + 1} (${it.name}): "end" must be a date like 2026-09-20`); return; }
    out.push(normalizeEvent(it));
  });
  if (errs.length) return { error: errs.join('\n') };
  return { events: out };
}
