// Reads the live gist (id from the ART_GIST_ID env/secret), normalizes via the
// app's migrate, and writes public/calendar.ics. Run from the repo root.
import { writeFileSync } from 'fs';
import { migrateData } from '../src/data/storage.js';
import { eventsToICS } from '../src/lib/ics.js';

const GIST = process.env.ART_GIST_ID;
if (!GIST) { console.error('Missing ART_GIST_ID (set it as a repo Actions secret = the gist id).'); process.exit(1); }
const res = await fetch('https://api.github.com/gists/' + GIST);
if (!res.ok) { console.error('gist fetch failed:', res.status); process.exit(1); }
const gist = await res.json();
const raw = gist.files['art-data.json'] && gist.files['art-data.json'].content;
if (!raw) { console.error('art-data.json not found in gist'); process.exit(1); }
const data = migrateData(JSON.parse(raw));
writeFileSync('public/calendar.ics', eventsToICS(data.events));
const n = (data.events || []).filter(e => e.start || e.deadline).length;
console.log('wrote public/calendar.ics (' + n + ' dated events)');
