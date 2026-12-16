export const STORAGE_KEY = 'art-data-v2';

// Reference content (static — rendered, not stored in the gist DB).
export const CHANNELS = {
  feedback: {
    heading: 'Best for real feedback / community',
    items: [
      { name: 'Reddit', tag: 'critique', kind: 'art', track: 'reddit', note: 'Strongest for honest critique. Track the subreddits you want to post in below. Post WIP, not just finished pieces.' },
      { name: 'Discord servers', tag: 'community', kind: 'art', track: 'discord', note: "Fast, ongoing feedback. Track the servers you're active in below — be a regular, not a drive-by poster." },
      { name: 'itch.io + devlogs', tag: 'game', kind: 'game', note: 'Post builds and devlogs; get real playtesting feedback on the game side.' },
      { name: 'Feedback Friday / TIGSource', tag: 'game', kind: 'game', note: 'Structured game-feedback threads (r/gamedev weekly + TIGForums). Trade critique to get it.' },
    ],
  },
  reach: {
    heading: 'Best for reach / discovery',
    items: [
      { name: 'Instagram', tag: 'core', kind: 'art', note: 'Core visual channel. Reels for reach, carousels for process shots.' },
      { name: 'TikTok', tag: 'reach', kind: 'art', note: 'Highest organic reach. Making-of clips, order packing, timelapses.' },
    ],
  },
};

const FAIR = '#0E9E86'; // teal — fairs/events

// Dynamic data — this is what lives in the gist.
export const DEFAULT_DATA = {
  organizers: [
    { id: 'org-takumi',     name: 'Takumi Alley',          ig: 'takumialley',     description: 'Artist market & events in Little Tokyo (watch JACCC listings + their IG).' },
    { id: 'org-1111',       name: '11:11',                 ig: '1111.projects',   description: 'SFV-based organizer of artists.' },
    { id: 'org-indietoy',   name: 'IndieToy',              ig: 'indietoy.la',     description: 'Organizer focused on physical toys; runs IndieToyCon.' },
    { id: 'org-nucleus',    name: 'Gallery Nucleus',       ig: 'gallerynucleus',  description: 'Art gallery (Alhambra) that hosts shows + events.' },
    { id: 'org-glitchcity', name: 'Glitch City LA',        ig: 'glitchcityla',    description: 'LA indie game collective; events via Luma / the LA indie meetup.' },
    { id: 'org-dames',      name: 'Dames 4 Games',         ig: 'dames_4_games',   description: 'LA game community.' },
    { id: 'org-latinxgf',   name: 'Latinx Games Festival', ig: 'latinxgamesfest', description: 'Latinx games festival + Latinx Game Awards (shown at GDC).' },
    { id: 'org-creativebrief', name: 'Creative Brief', ig: '', site: 'creativebrief.gg', description: 'Bi-monthly LA networking night for people who make & market games (Boomtown Brewery).' },
  ],
  // ONE events collection — shown in both the Art Fairs "Events" table and the Calendar.
  events: [
    // Real events to apply to / attend.
    { id: 'fair-razfest',        name: 'Raz Fest 2026',    color: FAIR, start: '2026-09-19', end: '2026-09-20', status: 'want to apply', location: 'Gallery Nucleus', type: '', booth: '', deadline: '', link: '', notes: '11am–5pm' },
    { id: 'fair-indietoycon',    name: 'IndieToyCon',      color: FAIR, start: '2026-09-12', end: '2026-09-13', status: 'want to apply', location: 'Gallery Nucleus', type: '', booth: '', deadline: '', link: '', notes: '11am–6pm' },
    { id: 'fair-indiegamenight', name: 'Indie Game Night', color: FAIR, start: '2026-10-05', end: '2026-10-05', status: 'want to apply', location: '', type: '', booth: '', deadline: '', link: '', notes: '6pm–9pm' },
    { id: 'fair-lazinefest',     name: 'LA Zine Fest',     color: FAIR, start: '2026-11-07', end: '2026-11-07', status: 'want to apply', location: '', type: '', booth: '', deadline: '', link: '', notes: '' },
    { id: 'fair-animeexpo',      name: 'Anime Expo',       color: FAIR, start: '2027-07-02', end: '2027-07-05', status: 'want to apply', location: 'LA Convention Center', type: 'Convention', booth: '', deadline: '', link: '', notes: 'Assumed 2027 (July 2026 already passed) — adjust if needed.' },
    { id: 'fair-lightbox',       name: 'Lightbox Expo',    color: FAIR, start: '2026-10-23', end: '2026-10-25', status: 'want to apply', location: '', type: 'Convention', booth: '', deadline: '', link: '', notes: '' },
    // Content challenges (annual).
    { id: 'seed-mermay',     name: 'Mermay',    color: '#E23E6D', start: '2026-05-01', end: '2026-05-31', status: '', location: '', type: '', booth: '', deadline: '', link: '', notes: 'Daily mermaid art — big, popular hashtag. Good sticker fodder.' },
    { id: 'seed-artfight',   name: 'Art Fight', color: '#8B5CF6', start: '2026-07-01', end: '2026-07-31', status: '', location: '', type: '', booth: '', deadline: '', link: '', notes: 'Character-art attack battle — very social, huge art-community engagement.' },
    { id: 'seed-smaugust',   name: 'Smaugust',  color: '#F26D5B', start: '2026-08-01', end: '2026-08-31', status: '', location: '', type: '', booth: '', deadline: '', link: '', notes: 'Daily dragons.' },
    { id: 'seed-peachtober', name: 'Peachtober', color: '#64748B', start: '2026-10-01', end: '2026-10-31', status: '', location: '', type: '', booth: '', deadline: '', link: '', notes: 'Daily ink prompts (Peachtober list) — same span as Inktober, friendlier prompts.' },
    { id: 'seed-huevember',  name: 'Huevember', color: '#2C6ED6', start: '2026-11-01', end: '2026-11-30', status: '', location: '', type: '', booth: '', deadline: '', link: '', notes: 'Daily color-wheel challenge.' },
  ],
  social: { reddit: [], discord: [] },
  weekly: [],
  feedState: { dismissed: [], added: {} },
};

export function getInitialData() {
  return JSON.parse(JSON.stringify(DEFAULT_DATA));
}
