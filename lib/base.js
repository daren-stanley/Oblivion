// The rules of the base: power, rooms, jobs that take time, ships, crew and pilot levels. Works on a save (`s`, see lib/state.js) and
// never stores anything itself. No Three.js here, so it can be tested on its own. Every number is meant to be tuned.
const at = new URL(import.meta.url).search; // same version as the page asked for
const { techCost, branchStats, TECH_MAX } = await import('./units.js' + at);
const { missing, label } = await import('./tree.js' + at);
const { DRIVE, COLONIES, TIERS, makeCalls, SOS_TIME } = await import('./colonies.js' + at);

// ---------- names the player can choose ----------
export const NAME_MAX = 16;
export const cleanName = (t, old) => String(t ?? '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX).trim() || old;
export const BASE_NAMES = ['Last Orders', 'The Long Wait', 'Second Helping', 'Mind the Gap', 'Kettle’s On', 'Plan B', 'The Lock-In', 'Spare Room', 'Half Past Nine', 'Still Here'];
export const CREW_NAMES = ['Biscuit', 'Nobby', 'Old Doris', 'Tinker', 'Quiet Dave', 'Marge', 'Sprocket', 'Lefty', 'Aunt Bea', 'Crumpet', 'Wobble', 'Half-Pint', 'The Vicar', 'Pickles', 'Dodger', 'Mrs Khan', 'Gravy', 'Two Sugars', 'Dusty', 'Moth', 'Whistler', 'Nana', 'Bramble', 'Fuse'];
const ACE_NAMES = ['Magpie One', 'Trouble', 'Duchess', 'Lucky', 'Ghost', 'Rook'];
// Suggestions for everything on the naming card
export function shuffleNames(n, rnd = Math.random) {
  const pool = [...CREW_NAMES], take = () => pool.splice(Math.floor(rnd() * pool.length), 1)[0];
  return { base: BASE_NAMES[Math.floor(rnd() * BASE_NAMES.length)], crew: Array.from({ length: n }, (_, i) => (i ? take() : ACE_NAMES[Math.floor(rnd() * ACE_NAMES.length)])) };
}

// ---------- pilots learn: every won battle they come home from, without being shot down, gives experience ----------
export const LEVELS = [0, 2, 5, 9, 14, 20, 27, 35, 44, 54];   // experience needed for level 1, 2, 3 ...
export const XP = { raid: 1, skirmish: 1, small: 1, light: 1, fair: 2, heavy: 3, severe: 4, siege: 5 };
export const levelOf = (m) => { let l = 1; while (l < LEVELS.length && m.xp >= LEVELS[l]) l++; return l; };
export const nextLevel = (m) => LEVELS[levelOf(m)] ?? null;
export const skill = (crew) => (crew.length ? Math.round(crew.reduce((a, m) => a + levelOf(m) - 1, 0) / crew.length) : 0); // points of Accuracy; a Corvette uses its crew's average

// ---------- ships ----------
// level: what a pilot needs before they can fly it. saved: colonies saved before the Workshop knows how to build it
export const MODELS = {
  kf1: { code: 'KF-1', name: 'Kestrel', kind: 'fighter', level: 1, saved: 0, energy: 5, hull: 14, time: 300, what: 'Old, stubborn and yours.' },
  kf2: { code: 'KF-2', name: 'Kestrel', kind: 'fighter', level: 4, saved: 5, energy: 12, hull: 40, extra: { zoomium: 25, gold: 6 }, time: 3600, what: 'Hits harder, takes more, flies faster. Too much machine for a beginner.' },
  corvette: { code: '', name: 'Corvette', kind: 'corvette', level: 1, saved: 0, energy: 8, hull: 30, time: 600, what: 'Slow, steady, and murder on fighters.' },
};
export const NEED = { fighter: 1, corvette: 3, mothership: 0 }, BAYS = { fighter: 1, corvette: 2, mothership: 0 }; // crew, and room aboard the Mothership
export const MEND = { fighter: 180, corvette: 360, mothership: 720 }, RUSH = { fighter: 15, corvette: 30, mothership: 60 }; // seconds and Energy for a whole hull
export const REBUILD = 0.4;                                    // making a wreck whole again takes this share of building a new ship
export const WRECK = { cap: 0.5, start: 0.25, back: 120 };     // a lost ship flies again as a wreck, never above half hull. back: seconds its crew need to recover
export const model = (x) => MODELS[x.model] || null;
export const cap = (x) => (x.wreck ? WRECK.cap : 1);
export const shipName = (x) => { const m = model(x); return !m ? 'Reluctant' : `${m.code ? m.code + ' ' : ''}${m.name} ${x.n}${x.wreck ? 'W' : ''}`; };
export const shortName = (x) => { const m = model(x); return !m ? 'Reluctant' : `${m.name} ${x.n}${x.wreck ? 'W' : ''}`; };
export const shipOf = (s, id) => s.ships.find((x) => x.id === id);
export const mendTime = (x, s) => MEND[x.kind] / (s.cls >= PERK.mend ? 2 : 1); // seconds for a whole hull
export const mending = (x, s) => Math.max(0, cap(x) - x.hull) * mendTime(x, s);
export const rushCost = (x) => ({ energy: Math.max(1, Math.ceil((cap(x) - x.hull) * RUSH[x.kind])) });
export const hurt = (x) => x.hull < cap(x) - 1e-6;

const newShip = (id, kind, mod, n, more = {}) => ({ id, kind, model: mod, n, hull: 1, wreck: false, ...more });
const newCrew = (id, name, on, hero = null) => ({ id, name, on, out: 0, xp: 0, hero });
export function freshFleet() {
  return {
    ships: [newShip('m', 'mothership', null, 1), newShip('k1', 'fighter', 'kf1', 1), newShip('k2', 'fighter', 'kf1', 2), newShip('k3', 'fighter', 'kf1', 3), newShip('c1', 'corvette', 'corvette', 1)],
    crew: [['Magpie One', 'k1', 'magpie1'], ['Biscuit', 'k2'], ['Nobby', 'k3'], ['Old Doris', 'c1'], ['Tinker', 'c1'], ['Quiet Dave', 'c1']].map(([name, on, hero], i) => newCrew('p' + (i + 1), name, on, hero)),
  };
}
export function addShip(s, mod) {
  const m = MODELS[mod], n = Math.max(0, ...s.ships.filter((x) => x.kind === m.kind).map((x) => x.n)) + 1, x = newShip(m.kind[0] + n + (m.kind === 'fighter' ? 'k' : ''), m.kind, mod, n);
  while (s.ships.some((o) => o.id === x.id)) x.id += '_';
  s.ships.push(x); man(s); return x;
}
export function addCrew(s) {
  const used = new Set(s.crew.map((m) => m.name)), name = CREW_NAMES.find((c) => !used.has(c)) || 'Rookie ' + (s.crew.length + 1), m = newCrew('p' + (Math.max(0, ...s.crew.map((c) => +c.id.slice(1) || 0)) + 1), name, null);
  s.crew.push(m); man(s); return m;
}
export const fits = (m, x) => x.kind !== 'mothership' && levelOf(m) >= (model(x)?.level || 1);
// Gives spare crew to ships that are short of it
export function man(s) {
  for (const x of s.ships) for (const m of s.crew) if (m.on === x.id && !fits(m, x)) m.on = null;
  for (const x of s.ships) while (s.crew.filter((m) => m.on === x.id).length < NEED[x.kind]) { const m = s.crew.find((c) => !c.on && fits(c, x)); if (!m) break; m.on = x.id; }
}
// Who is aboard each ship right now: its own crew, with spare crew standing in for anyone recovering
export function roster(s) {
  const free = s.crew.filter((m) => !m.on && !m.out), out = {};
  for (const x of s.ships) {
    const own = s.crew.filter((m) => m.on === x.id), crew = own.filter((m) => !m.out), need = NEED[x.kind];
    while (crew.length < need) { const i = free.findIndex((m) => fits(m, x)); if (i < 0) break; crew.push(free.splice(i, 1)[0]); }
    out[x.id] = { crew, need, ok: crew.length >= need, back: Math.max(0, ...own.map((m) => m.out)) };
  }
  return out;
}
// Hands a Kestrel to the next pilot who may fly it; the two pilots swap ships if they both can
export function nextPilot(s, id) {
  const x = shipOf(s, id); if (!x || x.kind !== 'fighter') return false;
  const now = s.crew.find((m) => m.on === id), k = s.crew.indexOf(now), n = s.crew.length;
  for (let i = 1; i < n + 1; i++) {
    const m = s.crew[(k + i + n) % n], from = m && m.on && shipOf(s, m.on);
    if (!m || m === now || !fits(m, x) || (from && from.kind !== 'fighter')) continue;
    if (now) now.on = from && fits(now, from) ? from.id : null;
    m.on = id; man(s); return true;
  }
  return false;
}

// ---------- the base grows ----------
export const LIMIT = [{ el: 100, metal: 20, platinum: 5, energy: 150 }, { el: 200, metal: 40, platinum: 8, energy: 300 }, { el: 400, metal: 80, platinum: 15, energy: 500 }];
export const limit = (s, k, size = s.size.stores) => { const l = LIMIT[size - 1]; return Math.floor((l[k] ?? (k === 'iridium' || k === 'gold' ? l.metal : l.el)) * (s.cls >= PERK.stores ? 1.25 : 1)); };
export const GROW = {
  stores: [{ cost: { stubbornium: 60, energy: 60 }, time: 300 }, { cost: { stubbornium: 150, gold: 15, energy: 150 }, time: 86400 }],
  quarters: [{ cost: { stubbornium: 80, energy: 80 }, time: 1800 }, { cost: { stubbornium: 160, gold: 15, energy: 200 }, time: 86400 }],
};
export const grow = (s, room) => GROW[room][s.size[room] - 1] || null;
// The Keel, ten steps: shapes and where the rooms stand are in lib/keel.js. life: power for the people aboard. extra: its own reactors.
// said: what Control says when it is done. What the steps give besides power is in PERK
export const CLASSES = [
  { name: 'Outpost', what: 'Six rooms, one bar, no plan.', life: 3, extra: 0 },
  { name: 'Spine', what: 'The rooms line up along a long truss. 4 more beds.', life: 4, extra: 2, cost: { stubbornium: 120, kaboomite: 80, gold: 15, energy: 120 }, time: 7200, said: 'We’ve gone long and thin. Mind the draught in the corridor.' },
  { name: 'Lifeline', what: 'Tanks and solar wings along the spine. The Stores hold a quarter more, and there is power to spare.', life: 5, extra: 14, cost: { kaboomite: 140, zoomium: 100, gold: 25, energy: 180 }, time: 21600, said: 'Tanks are on, wings are out. The bar has hot water.' },
  { name: 'Tug', what: 'The first engines, strong enough to throw the Reluctant to the planets. Opens the solar system.', life: 7, extra: 16, cost: { zoomium: 180, crabonite: 120, iridium: 30, energy: 250 }, time: 43200, said: 'Engines are lit. We can throw the Reluctant all the way to Mars. And somebody at Mars is calling.' },
  { name: 'Skeleton', what: 'Ribs for a real ship, and bigger cradles: room for 2 more on every jump.', life: 9, extra: 18, cost: { stubbornium: 220, kaboomite: 150, iridium: 40, platinum: 4 }, time: 86400, said: 'She has bones. You can see what she wants to be.' },
  { name: 'Hull', what: 'Air from end to end. 4 more beds.', life: 11, extra: 21, cost: { stubbornium: 350, crabonite: 250, gold: 60, platinum: 6 }, time: 129600, said: 'The hull is closed. Someone has already started a football team.' },
  { name: 'Armour', what: 'Deck and side plates. Raiders leave the base alone while you are out.', life: 13, extra: 24, cost: { stubbornium: 400, crabonite: 400, iridium: 70, platinum: 8 }, time: 172800, said: 'Plates are on. Let them knock.' },
  { name: 'Ark', what: 'A bow, and engines to match. Room for everyone on every jump.', life: 18, extra: 32, cost: { zoomium: 450, kaboomite: 400, iridium: 90, platinum: 12 }, time: 259200, said: 'She’s a ship. She’s actually a ship.' },
  { name: 'Warship', what: 'Launch bays, workshops and gun turrets. Every ship is mended twice as fast.', life: 22, extra: 38, cost: { kaboomite: 500, crabonite: 400, gold: 90, platinum: 14 }, time: 345600, said: 'Turrets turn, bays are open. Nobody will call us a bar with a radio again.' },
  { name: 'Wandering Fortress', what: 'An armoured bridge, a garden and a number on the bow. Everyone who comes home from a win learns 1 experience more.', life: 28, extra: 50, cost: { stubbornium: 500, crabonite: 500, iridium: 100, gold: 100, platinum: 18 }, time: 604800, said: 'It’s finished. Eleven years, and it’s finished. First round is free.' },
];
export const PERK = { beds: [2, 6], stores: 3, planets: 4, bays: 5, armour: 7, all: 8, mend: 9, learn: 10 }; // the step from which each works
export const OLD_CLS = [0, 1, 5, 7, 8, 10];                    // where the five sizes of before 30 Dec 2026 went: nobody loses what they built
export const armoured = (s) => s.cls >= PERK.armour;
export const beds = (s, size = s.size.quarters) => [6, 10, 14][size - 1] + 4 * PERK.beds.filter((n) => s.cls >= n).length;
export const bays = (s) => (s.cls >= PERK.all ? 10 : s.cls >= PERK.bays ? 7 : 5);
export const most = (s, kind) => (kind === 'corvette' ? 2 : beds(s) > 6 ? 6 : 4);
export const nextClass = (s) => CLASSES[s.cls] || null;
export const canGrow = (s) => { const c = nextClass(s); return !!c && step(s) >= 7 && canPay(s, c.cost) && !missing(s, `class:${s.cls + 1}`).length; };
// Places beyond the Moon that call: null until the base has engines, then the ones already saved and one new one
export const reached = (s) => (s.cls >= PERK.planets ? s.far : null);

const SOLAR = [14, 20, 28, 38], ROOM_USE = 1; export const SIZE_USE = 2;
const PANELS = [{ cost: { kaboomite: 40, gold: 8 }, time: 600 }, { cost: { kaboomite: 120, gold: 25 }, time: 14400 }, { cost: { kaboomite: 260, gold: 50, platinum: 4 }, time: 43200 }];
export const panels = (s) => (s.solar < SOLAR.length ? { ...PANELS[s.solar - 1], more: SOLAR[s.solar] - SOLAR[s.solar - 1] } : null);
// What the base makes and uses, Energy a minute. The rest goes into the stores
export function power(s) {
  const c = CLASSES[s.cls - 1], open = openRooms(s).length, big = s.size.stores + s.size.quarters - 2;
  const makes = [['Solar panels', SOLAR[s.solar - 1]]], uses = [['Air, heat and the bar', c.life]];
  if (open) uses.push([`${open} room${open > 1 ? 's' : ''} lit`, open * ROOM_USE]);
  if (c.extra) makes.push(['Reactors', c.extra]); if (big) uses.push(['Expansions', big * SIZE_USE]);
  const sum = (l) => l.reduce((a, x) => a + x[1], 0), up = sum(makes), down = sum(uses);
  return { makes, uses, up, down, net: up - down };
}

// ---------- one new thing per visit ----------
export const ROOMS = { base: ['', 'Can we power it?'], deck: ['Command Deck', 'Where next?'], hangar: ['Hangar', 'What have we got?'], workshop: ['Workshop', 'What can we build?'], labs: ['Labs', 'What can we improve?'], stores: ['Stores', 'What can we hold?'], quarters: ['Living Quarters', 'Who can fly?'] };
export const step = (s) => (s.assists ? Math.min(7, 1 + s.assists) : s.battles || s.drive ? 1 : 0);
export const isOpen = (s, r) => ({ base: true, workshop: true, deck: s.drive, hangar: step(s) >= 2, labs: step(s) >= 3, stores: step(s) >= 4, quarters: step(s) >= 5 })[r];
export const openRooms = (s) => Object.keys(ROOMS).filter((r) => r !== 'base' && isOpen(s, r));
export const crewed = (s) => step(s) >= 5;    // before the Living Quarters open nobody needs time to recover
export const NEWS = [null, // room: what is new on this visit. hint: on the summary card. say: on the radio
  { room: 'workshop', hint: 'Enough for a Hyperdrive. See the Workshop.', say: 'The Workshop still has power. Fit the Hyperdrive, and we can answer calls.' },
  { room: 'hangar', hint: 'The Hangar has power again. See what needs mending.', say: 'The Hangar is open. Repairs take time, so wait, or fly as you are.' },
  { room: 'labs', hint: 'The Labs are open, and they know what to do with all this.', say: 'The Labs are open. One upgrade there improves every Kestrel you have.' },
  { room: 'stores', hint: 'The Stores are too small for hauls like that.', say: 'What doesn’t fit drifts away for good. Make the Stores bigger.' },
  { room: 'quarters', hint: 'Somebody has to fly these. See the Living Quarters.', say: 'Every ship needs a crew, and every crew needs beds.' },
  { room: 'base', hint: 'The base uses almost all the power it makes. See the power gauge.', say: 'Every room we light uses power. Pick the gauge and put up more panels.' },
  { room: 'base', hint: '{base} could be so much more than an outpost. Pick the power gauge.', say: 'Earth won’t recover in our time. Build this place up, and one day it can leave.' },
];
// The calls that are waiting. The first three are chosen, so that the salvage pays for what each visit opens; then three at a time, with a deadline
export function freshCalls(s, rnd = Math.random) {
  const n = step(s), light = ['light', 'small', 'skirmish'][s.rough], one = (colony, foe, tier) => [{ colony, foe, tier, left: null }];
  if (n <= 1) return one('allotment', 'brakk', light);
  if (n === 2) return one('halfway', 'pirate', light);
  if (n === 3) return one('foundry', 'pirate', s.rough ? light : 'fair');
  return makeCalls(s.assists, s.rough, rnd, reached(s)).map((c) => ({ ...c, left: isNew(s, c.colony) ? null : SOS_TIME })); // a planet waits for your first visit
}
export const isNew = (s, colony) => !!COLONIES[colony].far && !s.far.includes(colony);
export function newCall(s, i, rnd = Math.random) { // this one ran out: another colony calls, from the same distance
  const c = makeCalls(s.assists, s.rough, rnd, reached(s))[i], far = !!COLONIES[c.colony].far, free = Object.keys(COLONIES).filter((k) => !!COLONIES[k].far === far && (!far || s.far.includes(k)) && !s.calls.some((q) => q.colony === k));
  s.calls[i] = { ...c, colony: free[Math.floor(rnd() * free.length)], left: SOS_TIME };
}

export const canPay = (s, cost) => Object.entries(cost).every(([k, n]) => (s.res[k] || 0) >= n);
const pay = (s, cost) => { for (const k in cost) s.res[k] -= cost[k]; };

// ---------- jobs: one at a time in each room. They go on while you fight or are away ----------
export function builds(s) {
  if (!s.drive) return [{ id: 'drive', name: 'Hyperdrive', what: 'Lets the Mothership jump to colonies that call for help, with your ships aboard.', cost: DRIVE.cost, time: 60 }];
  if (step(s) < 2) return [];
  const metal = s.res.stubbornium > s.res.crabonite ? 'stubbornium' : 'crabonite', out = [];
  for (const [id, m] of Object.entries(MODELS)) {
    if (s.assists < m.saved) continue;
    const w = s.ships.find((x) => x.model === id && x.wreck), count = s.ships.filter((x) => x.kind === m.kind).length;
    if (!w && (step(s) < 5 || count >= most(s, m.kind))) continue;
    const need = m.level > 1 ? ` Needs a level ${m.level} pilot.` : m.kind === 'corvette' ? ' Needs a crew of 3.' : ' Needs a pilot.';
    out.push({ id, lock: w ? null : lockText(s, 'ship:' + id), name: `${m.code ? m.code + ' ' : ''}${m.name}`, what: w ? `Makes ${shipName(w)} whole again.` : m.what + need, cost: { energy: m.energy, [metal]: m.hull + ((m.extra || {})[metal] || 0), ...m.extra }, time: id === 'kf1' && !s.built ? 60 : w ? m.time * REBUILD : m.time });
  }
  return out;
}
// 'Needs Kestrel firepower 3 first', or null when nothing is in the way (lib/tree.js)
export const lockText = (s, id) => { const l = missing(s, id).map((x) => label(x)); return l.length ? `Needs ${l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' : ''}${l[l.length - 1]} first` : null; };
// Whether the next level of an upgrade could be started right now, if the Labs were free
export function canImprove(s, kind, stat) { const l = (s.tech[kind] || {})[stat] || 0, c = techCost(kind, stat, l); return !!c && canPay(s, c) && !missing(s, `${kind}:${stat}:${l + 1}`).length; }
const LAB_TIME = [60, 600, 3600, 14400, 43200];
export const labTime = (level) => LAB_TIME[level];
export const labKinds = (s) => (step(s) >= 4 ? ['fighter', 'corvette', 'mothership', 'station'] : ['fighter']);
// what: 'build:kf1', 'tech:fighter:evasion', 'grow:stores', 'panels', 'class'. False, and nothing is spent, if it can't be done
export function startJob(s, what) {
  const [verb, a, b] = what.split(':'); let room, name, j;
  if (verb === 'build') { j = builds(s).find((x) => x.id === a && !x.lock); room = 'workshop'; name = j && j.name; }
  else if (verb === 'tech') { const l = (s.tech[a] || {})[b] || 0, cost = isOpen(s, 'labs') && labKinds(s).includes(a) && l < TECH_MAX && !missing(s, `${a}:${b}:${l + 1}`).length && techCost(a, b, l); j = cost && { cost, time: LAB_TIME[l] }; room = 'labs'; name = 'Upgrade'; }
  else if (verb === 'grow') { j = isOpen(s, a) && grow(s, a); room = a; name = 'Expanding'; }
  else if (verb === 'panels') { j = panels(s); room = 'base'; name = 'More solar panels'; }
  else if (verb === 'class') { const c = step(s) >= 7 && CLASSES[s.cls]; j = c && !missing(s, `class:${s.cls + 1}`).length && c; room = 'base'; name = c && 'Building the ' + c.name; }
  if (!j || s.jobs[room] || !canPay(s, j.cost)) return false;
  pay(s, j.cost); s.jobs[room] = { what, name, time: j.time, left: j.time };
  return true;
}
const KIND = { fighter: 'Kestrel', corvette: 'Corvette', mothership: 'Mothership', station: 'Station' };
function finish(s, job) {
  const [verb, a, b] = job.what.split(':');
  if (verb === 'tech') { const t = s.tech[a] ||= {}; t[b] = (t[b] || 0) + 1; return `The upgrade is done, for every ${KIND[a]}.`; }
  if (verb === 'grow') { s.size[a]++; return `The ${ROOMS[a][0]} are bigger.`; }
  if (verb === 'panels') { const g = panels(s); s.solar++; return `New panels are up. The base makes ${g.more} more a minute.`; }
  if (verb === 'class') { const c = CLASSES[s.cls++]; if (s.cls === PERK.planets) s.calls = null; return c.said; } // with engines, the first planet calls at once
  if (a === 'drive') { s.drive = true; s.calls = null; return '!drive'; }
  if (a === 'kf1') s.built++;
  const w = s.ships.find((x) => x.model === a && x.wreck);
  if (w) { w.wreck = false; w.hull = 1; return `${shipName(w)} is brand new again.`; }
  const x = addShip(s, a); return `${shipName(x)} is ready. ${roster(s)[x.id].ok || roster(s)[x.id].back ? 'It has a crew.' : 'Now it needs a crew.'}`;
}
// Lets `t` seconds pass: power, jobs, repairs and recovery. Goes from one event to the next, so an hour away gives the same as an hour of watching
export function advance(s, t) {
  for (let g = 0; t > 1e-6 && g < 500; g++) {
    const net = power(s).net, dry = net < 0 && s.res.energy <= 0, speed = dry ? 0.5 : 1; let q = t; // out of power: jobs take twice as long
    for (const j of Object.values(s.jobs)) q = Math.min(q, Math.max(1e-3, j.left / speed));
    if (net < 0 && !dry) q = Math.min(q, Math.max(1e-3, s.res.energy / -net * 60));
    t -= q;
    s.res.energy = Math.max(0, Math.min(Math.max(limit(s, 'energy'), s.res.energy), s.res.energy + q * net / 60));
    if (s.res.energy < 1e-6) s.res.energy = 0;
    for (const x of s.ships) if (hurt(x) && !s.away.includes(x.id)) x.hull = Math.min(cap(x), x.hull + q / mendTime(x, s));
    for (const m of s.crew) m.out = Math.max(0, m.out - q);
    for (const [r, j] of Object.entries(s.jobs)) if ((j.left -= q * speed) <= 1e-6) { delete s.jobs[r]; s.news.push(finish(s, j)); }
  }
}
// This room is the one new thing of this visit, and hasn't been looked at yet
export const fresh = (s, r) => (s.looked[r] || 0) < step(s) && NEWS[step(s)]?.room === r;
// Something in this room is new, or can be paid for
export function marker(s, r) {
  const n = step(s);
  if (r === 'base') return n >= 6 && !s.jobs.base && ((s.looked[r] || 0) < Math.min(7, n) || (!!panels(s) && canPay(s, panels(s).cost)) || canGrow(s));
  if (!isOpen(s, r) || s.jobs[r]) return false;
  if (fresh(s, r)) return true;
  if (r === 'deck') return (s.looked.deck || 0) < s.battles + 1;
  if (r === 'workshop') return builds(s).some((b) => !b.lock && canPay(s, b.cost));
  if (r === 'labs') return labKinds(s).some((k) => branchStats(k).some((x) => canImprove(s, k, x)));
  if (r === 'stores' || r === 'quarters') { const g = grow(s, r); return !!g && canPay(s, g.cost); }
  return false;
}
export const look = (s, r) => { s.looked[r] = r === 'deck' ? s.battles + 1 : step(s); };
export const callTier = (c) => TIERS[c.tier];
