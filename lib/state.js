// The save: resources, tech levels, the ships you own, hero recovery, the Hyperdrive, calls for help and battle count, kept in localStorage.
// No Three.js here, so it can be tested on its own.
const at = new URL(import.meta.url).search; // same version as the page asked for, never an older cached one
const { BUILD } = await import('./units.js' + at);
const { YARD, DRIVE, HOME_RAID, makeCalls, validCall } = await import('./colonies.js' + at);
const KEY = 'oblivion.save';

// drop: who leaves it behind. use: what the tech tree spends it on (prices are in lib/units.js)
export const RESOURCES = {
  energy: { name: 'Energy', sym: 'E', group: 'Energy', use: 'Runs everything. From your solar panels', color: '#ffe066' },
  crabonite: { name: 'Crabonite', sym: 'Cb', group: 'Elements', use: 'Shields', drop: 'brakk', color: '#e58aa8' },
  kaboomite: { name: 'Kaboomite', sym: 'Kb', group: 'Elements', use: 'Weapons', drop: 'brakk', color: '#ff8a3c' },
  stubbornium: { name: 'Stubbornium', sym: 'St', group: 'Elements', use: 'Hulls and station', drop: 'pirate', color: '#a9b8c9' },
  zoomium: { name: 'Zoomium', sym: 'Zm', group: 'Elements', use: 'Engines', drop: 'pirate', color: '#9dff7a' },
  iridium: { name: 'Iridium', sym: 'Ir', group: 'Precious metals', use: 'Targeting chips', drop: 'brakk', color: '#d9d4ff' },
  gold: { name: 'Gold', sym: 'Au', group: 'Precious metals', use: 'Circuits', drop: 'pirate', color: '#ffcf4a' },
  platinum: { name: 'Platinum', sym: 'Pt', group: 'Precious metals', use: 'Advanced tech', drop: 'both, rarely', color: '#eef3f7' },
};
export const SOLAR = { panels: 4, perPanel: 1, store: 500 };   // energy per panel per minute, and what the batteries hold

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

const num = (v, d = 0) => (Number.isFinite(v) && v >= 0 ? v : d);
function clean(d) {
  const s = { v: 1, res: {}, energyAt: num(d.energyAt, Date.now()), heroes: {}, battles: Math.floor(num(d.battles)), wins: Math.floor(num(d.wins)), tech: {}, fleet: {} };
  for (const k in RESOURCES) s.res[k] = num(d.res && d.res[k], k === 'energy' ? 100 : 0);
  for (const [k, t] of Object.entries(d.heroes || {})) s.heroes[k] = num(t);
  for (const [kind, levels] of Object.entries(d.tech || {})) {
    s.tech[kind] = {};
    for (const [k, n] of Object.entries(levels || {})) s.tech[kind][k] = Math.floor(num(n));
  }
  for (const [k, b] of Object.entries(BUILD)) s.fleet[k] = Math.min(b.max, Math.floor(num(d.fleet && d.fleet[k], b.start)));
  s.drive = d.drive === true;                                   // the Mothership's Hyperdrive
  s.assists = Math.floor(num(d.assists));                       // colonies saved
  s.rough = Math.min(2, Math.floor(num(d.rough)));              // how badly it has been going lately (makeCalls)
  s.calls = Array.isArray(d.calls) && d.calls.length && d.calls.every(validCall) ? d.calls : null;
  s.hull = { share: Math.min(1, num(d.hull && d.hull.share, 1)), at: num(d.hull && d.hull.at) }; // the Mothership's, when it was last written down
  s.heard = d.heard && typeof d.heard === 'object' ? d.heard : {}; // radio lines that are only said once
  return s;
}

let mem = null; // also the save itself when storage is blocked
function load() {
  let d = mem;
  try { d = JSON.parse(localStorage.getItem(KEY)) || mem; } catch (e) { /* blocked or damaged: use what we have */ }
  mem = clean(d || {});
  // Solar panels work while you are away, until the batteries are full
  const now = Date.now(), full = mem.res.energy >= SOLAR.store;
  if (!full) mem.res.energy = Math.min(SOLAR.store, mem.res.energy + Math.max(0, now - mem.energyAt) / 60000 * SOLAR.panels * SOLAR.perPanel);
  mem.energyAt = now;
  return mem;
}
function change(fn) {
  const s = load();
  fn(s);
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* storage blocked */ }
}

export const state = {
  get: load,
  // Seconds until a hero can fly again; 0 means ready
  recovering(hero) {
    const left = ((load().heroes[hero.id] || 0) - Date.now()) / 1000;
    if (left > hero.recovery + 1) { this.heroDown(hero); return hero.recovery; } // the clock was changed: start over, don't wait for years
    return Math.max(0, left);
  },
  heroDown(hero) { change((s) => { s.heroes[hero.id] = Date.now() + hero.recovery * 1000; }); },
  battleOver(won, loot, assist) { change((s) => { s.battles++; if (won) s.wins++; if (won && assist) s.assists++; s.rough = won ? Math.max(0, s.rough - 1) : Math.min(2, s.rough + 1); addTo(s.res, loot); s.calls = null; }); },
  // Colonies calling for help. The same ones until a battle has been fought
  calls() {
    if (!load().calls) change((s) => { s.calls = makeCalls(s.assists, s.rough); });
    return load().calls;
  },
  dropCalls() { change((s) => { s.calls = null; }); },
  fitDrive() {
    let ok = false;
    change((s) => {
      if (s.drive || !(ok = this.canPay(DRIVE.cost, s))) return;
      for (const k in DRIVE.cost) s.res[k] -= DRIVE.cost[k];
      s.drive = true;
    });
    return ok;
  },
  // The Mothership's hull, 0 to 1. It mends by itself at the Station
  hull() {
    const h = load().hull;
    return h.share >= 1 ? 1 : Math.min(1, h.share + Math.max(0, Date.now() - h.at) / 1000 / YARD.time);
  },
  setHull(share) { change((s) => { s.hull = { share, at: Date.now() }; }); },
  repairCost() { return { energy: Math.ceil((1 - this.hull()) * YARD.energy) }; },
  repair() {
    const cost = this.repairCost();
    if (this.hull() >= 1 || !this.canPay(cost)) return false;
    change((s) => { s.res.energy -= cost.energy; s.hull = { share: 1, at: Date.now() }; });
    return true;
  },
  // The station was overrun: what the raiders carried off
  ransack() {
    const gone = {};
    change((s) => { for (const k in s.res) { const n = Math.floor(s.res[k] * HOME_RAID.toll); if (n) { gone[k] = n; s.res[k] -= n; } } });
    return gone;
  },
  // True the first time a line is said
  firstTime(line) { if (load().heard[line]) return false; change((s) => { s.heard[line] = 1; }); return true; },
  wipe() { try { localStorage.removeItem(KEY); } catch (e) { /* storage blocked */ } mem = null; change(() => {}); },
  canPay: (cost, s = load()) => Object.entries(cost).every(([k, n]) => s.res[k] >= n),
  // Shot down: gone at once, so Restart can't bring it back
  shipLost(kind) { change((s) => { s.fleet[kind] = Math.max(0, s.fleet[kind] - 1); }); },
  // Adds one ship. False, and nothing is spent, if the hangar is full or the stores don't cover it
  build(kind, cost) {
    let ok = false;
    change((s) => {
      if (s.fleet[kind] >= BUILD[kind].max || !(ok = this.canPay(cost, s))) return;
      for (const k in cost) s.res[k] -= cost[k];
      s.fleet[kind]++;
    });
    return ok;
  },
  // Raises one stat by one level. False, and nothing is spent, if the stores don't cover it
  buy(kind, stat, cost) {
    let ok = false;
    change((s) => {
      if (!cost || !(ok = this.canPay(cost, s))) return;
      for (const k in cost) s.res[k] -= cost[k];
      const b = s.tech[kind] ||= {};
      b[stat] = (b[stat] || 0) + 1;
    });
    return ok;
  },
};
load(); change(() => {}); // starts the solar clock on the first visit
