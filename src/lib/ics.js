import { isISO, parseISO, pad } from './events.js';

const esc = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const ymd = (isoStr) => isoStr.replace(/-/g, '');
function fold(line) {
  if (line.length <= 73) return line;
  let out = '', i = 0;
  while (i < line.length) { out += (i === 0 ? '' : '\r\n ') + line.slice(i, i + 73); i += 73; }
  return out;
}

// Build an iCalendar (.ics) string from ART events. All-day VEVENTs; DTEND is exclusive.
export function eventsToICS(events, calName = 'Art Resource Tracker') {
  const now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ART//Art Resource Tracker//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:' + esc(calName)];
  (events || []).forEach((e) => {
    const start = isISO(e.start) ? e.start : (isISO(e.deadline) ? e.deadline : null);
    if (!start) return;
    const endISO = isISO(e.end) ? e.end : start;
    const d = parseISO(endISO); d.setDate(d.getDate() + 1);
    const endExcl = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
    const uid = (e.id || ('e' + Math.random().toString(36).slice(2))) + '@art-resource-tracker';
    const desc = [e.status ? 'Status: ' + e.status : '', e.notes || '', e.link ? 'Link: ' + e.link : ''].filter(Boolean).join('\n');
    out.push('BEGIN:VEVENT', 'UID:' + uid, 'DTSTAMP:' + now,
      'DTSTART;VALUE=DATE:' + ymd(start), 'DTEND;VALUE=DATE:' + endExcl,
      fold('SUMMARY:' + esc(e.name)));
    if (e.location) out.push(fold('LOCATION:' + esc(e.location)));
    if (desc) out.push(fold('DESCRIPTION:' + esc(desc)));
    if (e.link) out.push(fold('URL:' + esc(e.link)));
    out.push('END:VEVENT');
  });
  out.push('END:VCALENDAR');
  return out.join('\r\n') + '\r\n';
}
