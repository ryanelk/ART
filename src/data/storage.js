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
  if (!data.feedState || typeof data.feedState !== 'object') data.feedState = { dismissed: [], added: {} };
  if (!Array.isArray(data.feedState.dismissed)) data.feedState.dismissed = [];
  if (!data.feedState.added || typeof data.feedState.added !== 'object') data.feedState.added = {};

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

  // Reconcile organizers BY NAME so Ryan's own app-added orgs merge cleanly
  // (pick up handles / the Takumi rename) instead of duplicating on deploy.
  const norm = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const KNOWN_ORGS = [
    { name: 'Takumi Alley',          ig: 'takumialley',     site: '',                  match: ['takumi alley', 'takumi valley'],               description: 'Artist market & events in Little Tokyo (watch JACCC listings + their IG).' },
    { name: '11:11',                 ig: '1111.projects',   site: '',                  match: ['11 11'],                                       description: 'SFV-based organizer of artists.' },
    { name: 'IndieToy',              ig: 'indietoy.la',     site: '',                  match: ['indietoy'],                                    description: 'Organizer focused on physical toys; runs IndieToyCon.' },
    { name: 'Gallery Nucleus',       ig: 'gallerynucleus',  site: 'gallerynucleus.com', match: ['gallery nucleus'],                            description: 'Art gallery (Alhambra) that hosts shows + events.' },
    { name: 'Glitch City LA',        ig: 'glitchcityla',    site: '',                  match: ['glitch city la', 'glitch city'],               description: 'LA indie game collective; events via Luma / the LA indie meetup.' },
    { name: 'Dames 4 Games',         ig: 'dames_4_games',   site: '',                  match: ['dames 4 games'],                               description: 'LA game community.' },
    { name: 'Latinx Games Festival', ig: 'latinxgamesfest', site: '',                  match: ['latinx games festival', 'latinx games fest'], description: 'Latinx games festival + Latinx Game Awards (shown at GDC).' },
    { name: 'Creative Brief',        ig: '',                site: 'creativebrief.gg',  match: ['creative brief'],                              description: 'Bi-monthly LA networking night for people who make & market games (Boomtown Brewery); odd-month pattern; shows community trailers/art.' },
  ];
  const findKnown = (nm) => { const n = norm(nm); return KNOWN_ORGS.find(k => norm(k.name) === n || k.match.includes(n)); };
  // canonicalize existing records + backfill ig (never overwrite a set handle); ensure ig field exists
  data.organizers = data.organizers.map(o => {
    const k = findKnown(o.name);
    if (k) return { ...o, name: k.name, ig: o.ig || k.ig, site: o.site || k.site || '' };
    return { ...o, ig: o.ig || '', site: o.site || '' };
  });
  // add any known org Ryan doesn't already have (matched by name, not id)
  KNOWN_ORGS.forEach(k => {
    const has = data.organizers.some(o => norm(o.name) === norm(k.name) || k.match.includes(norm(o.name)));
    if (!has) data.organizers.push({ id: 'org-' + norm(k.name).replace(/ /g, '-'), name: k.name, ig: k.ig, site: k.site || '', description: k.description });
  });
  data.organizers = data.organizers.map((o, i) => ({ ...o, id: o.id || `o${i}_${Date.now()}` }));

  return data;
}
