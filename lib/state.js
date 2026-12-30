// The save: names, resources, ships with their hulls, crew and their levels, rooms, jobs, calls for help and battle count, kept in localStorage.
// The rules are in lib/base.js. No Three.js here, so it can be tested on its own.
const at = new URL(import.meta.url).search; // same version as the page asked for, never an older cached one
const B = await import('./base.js' + at);
const { HEROES, keepLevels, heir } = await import('./units.js' + at);
const { DRIVE, HOME_RAID, validCall, PLANETS } = await import('./colonies.js' + at);
const KEY = 'oblivion.save';
export const FAST = typeof location !== 'undefined' && /[?&]fast\b/.test(location.search) ? 20 : 1; // ?fast in the address: jobs, repairs and power run 20 times faster, for testing

// drop: who leaves it behind. use: what the tech tree spends it on (prices are in lib/units.js)
export const RESOURCES = {
  energy: { name: 'Energy', sym: 'E', group: 'Energy', use: 'Expansions and instant repairs', from: 'Whatever the base makes and doesn’t use', color: '#ffe066' },
  crabonite: { name: 'Crabonite', sym: 'Cb', group: 'Elements', use: 'Shields, evasion and new ships', from: 'Brakk wrecks', drop: 'brakk', color: '#e58aa8' },
  kaboomite: { name: 'Kaboomite', sym: 'Kb', group: 'Elements', use: 'Weapons and solar panels', from: 'Brakk wrecks', drop: 'brakk', color: '#ff8a3c' },
  stubbornium: { name: 'Stubbornium', sym: 'St', group: 'Elements', use: 'Hulls and bigger rooms', from: 'Pirate wrecks', drop: 'pirate', color: '#a9b8c9' },
  zoomium: { name: 'Zoomium', sym: 'Zm', group: 'Elements', use: 'Engines and evasion', from: 'Pirate wrecks', drop: 'pirate', color: '#9dff7a' },
  iridium: { name: 'Iridium', sym: 'Ir', group: 'Precious metals', use: 'Targeting chips', from: 'Brakk wrecks', drop: 'brakk', color: '#d9d4ff' },
  gold: { name: 'Gold', sym: 'Au', group: 'Precious metals', use: 'Circuits', from: 'Pirate wrecks', drop: 'pirate', color: '#ffcf4a' },
  platinum: { name: 'Platinum', sym: 'Pt', group: 'Precious metals', use: 'The best upgrades', from: 'Any wreck, rarely', drop: 'both, rarely', color: '#eef3f7' },
};
// Average amounts from one fighter; bigger wrecks hold more
const LOOT = {
  brakk: { crabonite: 6, kaboomite: 4, iridium: 1, platinum: 0.15 },
  pirate: { stubbornium: 6, zoomium: 4, gold: 1.4, platinum: 0.15 },
};
const WRECK = { fighter: 1, corvette: 2.5, mothership: 8 };

export function rollLoot(faction, kind, rnd = Math.random) {
  const out = {};
  for (const [k, avg] of Object.entries(LOOT[faction])) {
    const v = avg * WRECK[kind] * (0.7 + 0.6 * rnd()), n = Math.floor(v) + (rnd() < v % 1 ? 1 : 0); // odd bits become a chance of one more
    if (n) out[k] = n;
  }
  return out;
}
export const addTo = (a, b) => { for (const k in b) a[k] = (a[k] || 0) + b[k]; return a; };

const num = (v, d = 0) => (Number.isFinite(v) && v >= 0 ? v : d), whole = (v, d = 0) => Math.floor(num(v, d));
const between = (v, a, b) => Math.min(b, Math.max(a, whole(v, a)));
function clean(d) {
  const s = { v: 3, at: num(d.at, num(d.energyAt, Date.now())), res: {}, battles: whole(d.battles), wins: whole(d.wins), tech: {} };
  for (const k in RESOURCES) s.res[k] = num(d.res && d.res[k], k === 'energy' ? 100 : 0);
  for (const [kind, levels] of Object.entries(d.tech || {})) {
    s.tech[kind] = {};
    for (const [k, n] of Object.entries(levels || {})) s.tech[kind][k] = whole(n);
    s.tech[kind] = keepLevels(kind, s.tech[kind]);
  }
  s.names = { base: B.cleanName(d.names && d.names.base, 'Last Orders'), done: !!(d.names && d.names.done) };
  s.drive = d.drive === true;                                   // the Mothership's Hyperdrive
  s.assists = whole(d.assists);                                 // colonies saved
  s.rough = Math.min(2, whole(d.rough));                        // how badly it has been going lately (makeCalls)
  s.calls = Array.isArray(d.calls) && d.calls.length && d.calls.every(validCall) ? d.calls.map((c) => ({ ...c, left: Number.isFinite(c.left) ? c.left : null })) : null;
  s.heard = d.heard && typeof d.heard === 'object' ? d.heard : {}; // radio lines that are only said once
  s.seen = Array.isArray(d.seen) ? d.seen.filter((k) => RESOURCES[k]) : Object.keys(s.res).filter((k) => k === 'energy' || s.res[k] > 0);
  s.looked = d.looked && typeof d.looked === 'object' ? d.looked : {};
  s.size = { stores: between(d.size && d.size.stores, 1, 3), quarters: between(d.size && d.size.quarters, 1, 3) };
  s.solar = between(d.solar, 1, 4); s.cls = between(d.cls, 1, B.CLASSES.length); s.far = Array.isArray(d.far) ? PLANETS.filter((k) => d.far.includes(k)) : []; s.built = whole(d.built);
  s.jobs = d.jobs && typeof d.jobs === 'object' ? d.jobs : {};
  if (!(d.v >= 3)) { // the base had five sizes until 30 Dec 2026
    const was = between(d.cls, 1, 5), j = s.jobs.base; s.cls = B.OLD_CLS[was];
    if (j && j.what === 'class') { s.cls = B.OLD_CLS[Math.min(5, was + 1)] - 1; j.name = 'Building the ' + B.CLASSES[s.cls].name; }
  }
  const lab = s.jobs.labs && String(s.jobs.labs.what).split(':'); // an upgrade under way that no longer exists
  if (lab && (lab[2] === 'maneuver' || (lab[2] === 'shield' && (lab[1] === 'fighter' || lab[1] === 'corvette')))) s.jobs.labs.what = `tech:${lab[1]}:${heir(lab[1], s.tech[lab[1]] || {})}`;
  s.away = Array.isArray(d.away) ? d.away : [];                 // ships out on a battle: not mended meanwhile
  s.news = Array.isArray(d.news) ? d.news : [];                 // finished jobs nobody has been told about
  const first = B.freshFleet();
  if (Array.isArray(d.ships) && d.ships.length && Array.isArray(d.crew)) {
    s.ships = d.ships.map((x) => ({ ...x, hull: Math.min(1, num(x.hull, 1)) }));
    s.crew = d.crew.map((m) => ({ ...m, name: B.cleanName(m.name, 'Rookie'), out: num(m.out), xp: whole(m.xp) }));
  } else { // a save from before the base (27 Dec 2026): it counted ships, and nobody but the ace had a name
    s.ships = first.ships; s.crew = first.crew;
    const had = d.fleet; if (had) {
      s.ships.filter((x) => x.kind === 'fighter').forEach((x, i) => { if (i >= whole(had.fighter, 3)) Object.assign(x, { wreck: true, hull: B.WRECK.cap }); });
      if (whole(had.corvette, 1) < 1) Object.assign(B.shipOf(s, 'c1'), { wreck: true, hull: B.WRECK.cap });
      const more = Math.max(0, Math.min(3, whole(had.fighter) - 3)), two = whole(had.corvette) > 1; if (more || two) s.size.quarters = 2;
      for (let i = 0; i < more; i++) { B.addShip(s, 'kf1'); B.addCrew(s); }
      if (two) { B.addShip(s, 'corvette'); for (let i = 0; i < 3 && s.crew.length < B.beds(s); i++) B.addCrew(s); }
    }
    while (s.size.stores < 3 && Object.keys(s.res).some((k) => s.res[k] > B.limit(s, k))) s.size.stores++;
  }
  return s;
}

let mem = null; // also the save itself when storage is blocked
function load() {
  let d = mem;
  try { d = JSON.parse(localStorage.getItem(KEY)) || mem; } catch (e) { /* blocked or damaged: use what we have */ }
  mem = clean(d || {});
  const now = Date.now();
  B.advance(mem, Math.min(90 * 86400, Math.max(0, now - mem.at) / 1000 * FAST)); // everything goes on while you are away
  mem.at = now;
  return mem;
}
function change(fn) {
  const s = load(), out = fn(s);
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* storage blocked */ }
  return out;
}

export const state = {
  get: load,
  // The end of a battle. ships: { id: share of hull left }. crew: ids of everyone who flew and wasn't shot down.
  // Returns what the summary card needs
  battleOver({ won, loot, assist, colony = null, tier, ships, crew }) {
    return change((s) => {
      const rows = [], up = []; let joined = null;
      s.battles++; if (won) s.wins++; s.rough = won ? Math.max(0, s.rough - 1) : Math.min(2, s.rough + 1); s.calls = null;
      for (const [id, h] of Object.entries(ships)) { const x = B.shipOf(s, id); if (x) x.hull = Math.min(B.cap(x), Math.max(0, h)); }
      if (won) {
        for (const id of crew) { const m = s.crew.find((c) => c.id === id); if (!m) continue; const was = B.levelOf(m); m.xp += (B.XP[tier] || 1) + (s.cls >= B.PERK.learn ? 1 : 0); if (B.levelOf(m) > was) up.push({ name: m.name, level: B.levelOf(m) }); }
        for (const k in RESOURCES) if (loot[k]) {
          const had = s.res[k], now = Math.max(had, Math.min(B.limit(s, k), had + loot[k])), isNew = !s.seen.includes(k);
          if (isNew) s.seen.push(k); s.res[k] = now; rows.push({ k, got: loot[k], lost: Math.round(had + loot[k] - now), isNew });
        }
        const order = Object.keys(RESOURCES); s.seen.sort((a, b) => order.indexOf(a) - order.indexOf(b));
        if (assist) { s.assists++; if (PLANETS.includes(colony) && !s.far.includes(colony)) s.far.push(colony); if (s.crew.length < B.beds(s)) joined = B.addCrew(s).name; }
      }
      return { rows, up, joined };
    });
  },
  // Who has left the base for a battle; [] when everyone is home
  out(ids) { change((s) => { s.away = ids; }); },
  // Shot down: a wreck from now on, saved at once, so Restart can't bring it back. The escape pod brings the crew home. crew: ids
  shipLost(id, crew) {
    change((s) => {
      const x = B.shipOf(s, id); if (!x) return;
      x.wreck = true; x.hull = B.WRECK.start;
      if (B.crewed(s)) for (const m of s.crew) if (crew.includes(m.id)) m.out = m.hero ? HEROES[m.hero].recovery : B.WRECK.back;
    });
  },
  // Colonies calling for help
  calls() {
    if (!load().calls) change((s) => { s.calls = B.freshCalls(s); });
    return load().calls;
  },
  dropCalls() { change((s) => { s.calls = null; }); },
  // Time at home counts down the deadlines. Returns the colonies that gave up waiting
  tickCalls(dt) {
    if (!load().calls || !load().calls.some((c) => c.left !== null)) return [];
    return change((s) => { const gone = []; s.calls.forEach((c, i) => { if (c.left !== null && (c.left -= dt) <= 0) { gone.push(c.colony); B.newCall(s, i); } }); return gone; });
  },
  job: (what) => change((s) => B.startJob(s, what)),
  news: () => (load().news.length ? change((s) => s.news.splice(0)) : []),
  rush: (id) => change((s) => { const x = B.shipOf(s, id), c = x && B.rushCost(x); if (!x || !B.hurt(x) || !B.canPay(s, c)) return false; s.res.energy -= c.energy; x.hull = B.cap(x); return true; }),
  pilot: (id) => change((s) => B.nextPilot(s, id)),
  look: (room) => change((s) => B.look(s, room)),
  // names: { base, crew: { id: name } }
  rename(names) { change((s) => { if (names.base !== undefined) s.names.base = B.cleanName(names.base, s.names.base); for (const [id, n] of Object.entries(names.crew || {})) { const m = s.crew.find((c) => c.id === id); if (m) m.name = B.cleanName(n, m.name); } s.names.done = true; }); },
  // The station was overrun: what the raiders carried off
  ransack() {
    const gone = {};
    change((s) => { for (const k in s.res) { const n = Math.floor(s.res[k] * HOME_RAID.toll); if (n) { gone[k] = n; s.res[k] -= n; } } });
    return gone;
  },
  // True the first time a line is said
  firstTime(line) { if (load().heard[line]) return false; change((s) => { s.heard[line] = 1; }); return true; },
  wipe() { try { localStorage.removeItem(KEY); } catch (e) { /* storage blocked */ } mem = null; change(() => {}); },
  canPay: (cost, s = load()) => B.canPay(s, cost),
  edit: change, // for tools/ and tests
};
export { DRIVE };
load(); change(() => {}); // starts the clock on the first visit
