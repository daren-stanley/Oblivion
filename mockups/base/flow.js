// Mockup of the first six visits home: what is new each time, and what every room can do. No drawing here.
// Battles are skipped, and the salvage is an average one. Prices and stats come from the game itself; times and limits from the scope doc.
const at = new URL(import.meta.url).search;
const { unitStats, techCost, techShares, branchStats, STAT_INFO, HEROES, TECH_MAX } = await import('../../lib/units.js' + at);
const { COLONIES, DRIVE, fleetWords, TIERS } = await import('../../lib/colonies.js' + at);

export const SPEED = 10; // jobs and repairs run this much faster here
export const RES = {
  energy: { name: 'Energy', sym: 'E', color: '#ffe066', use: 'Expansions and instant repairs', from: 'Whatever the base makes and doesn’t use' },
  crabonite: { name: 'Crabonite', sym: 'Cb', color: '#e58aa8', use: 'Shields and new ships', from: 'Brakk wrecks' },
  kaboomite: { name: 'Kaboomite', sym: 'Kb', color: '#ff8a3c', use: 'Weapons', from: 'Brakk wrecks' },
  iridium: { name: 'Iridium', sym: 'Ir', color: '#d9d4ff', use: 'Targeting chips', from: 'Brakk wrecks' },
  stubbornium: { name: 'Stubbornium', sym: 'St', color: '#a9b8c9', use: 'Hulls and bigger rooms', from: 'Pirate wrecks' },
  zoomium: { name: 'Zoomium', sym: 'Zm', color: '#9dff7a', use: 'Engines', from: 'Pirate wrecks' },
  gold: { name: 'Gold', sym: 'Au', color: '#ffcf4a', use: 'Circuits', from: 'Pirate wrecks' },
  platinum: { name: 'Platinum', sym: 'Pt', color: '#eef3f7', use: 'The best upgrades', from: 'Any wreck, rarely' },
};
// ---------- power: what the base makes and uses, Energy a minute. The rest goes into the stores ----------
const SOLAR = [12, 18, 26, 36], ROOM_USE = 1, SIZE_USE = 2;
const PANELS = [{ cost: { kaboomite: 40, gold: 8 }, time: 600 }, { cost: { kaboomite: 120, gold: 25 }, time: 14400 }, { cost: { kaboomite: 260, gold: 50, platinum: 4 }, time: 43200 }];
// How far Last Orders can grow. life: power for the people aboard. extra: its own reactors
export const CLASSES = [
  { name: 'Outpost', what: 'Six rooms, one bar, no plan.', life: 3, extra: 0 },
  { name: 'Starport', what: 'A ring of berths. Bigger fleets, more beds.', life: 6, extra: 6, cost: { stubbornium: 180, kaboomite: 120, gold: 30, energy: 200 }, time: 86400 },
  { name: 'Citadel', what: 'An armoured keel and gun towers. It can hold out alone.', life: 12, extra: 20, cost: { stubbornium: 300, crabonite: 300, iridium: 50, platinum: 6 }, time: 172800 },
  { name: 'Ark', what: 'Engines. Last Orders leaves Earth, and home comes with you.', life: 24, extra: 48, cost: { stubbornium: 400, zoomium: 400, gold: 80, platinum: 12 }, time: 345600 },
  { name: 'Wandering Fortress', what: 'A city that flies, looking for a new world to call home.', life: 45, extra: 100, cost: { stubbornium: 400, zoomium: 400, crabonite: 400, platinum: 15 }, time: 604800 },
];
export function power() {
  const c = CLASSES[S.cls - 1], open = Object.keys(ROOMS).filter(isOpen).length, big = S.size.stores + S.size.quarters - 2;
  const makes = [['Solar panels', SOLAR[S.solar - 1]]], uses = [['Air, heat and the bar', c.life], [`${open} room${open > 1 ? 's' : ''} lit`, open * ROOM_USE]];
  if (c.extra) makes.push(['Reactors', c.extra]); if (big) uses.push(['Expansions', big * SIZE_USE]);
  const sum = (l) => l.reduce((a, x) => a + x[1], 0), up = sum(makes), down = sum(uses);
  return { makes, uses, up, down, net: up - down, low: down > up && S.res.energy < 1 };
}
export const SIZE_POWER = SIZE_USE;
export const panels = () => (S.solar < SOLAR.length ? { ...PANELS[S.solar - 1], more: SOLAR[S.solar] - SOLAR[S.solar - 1] } : null);
export function addPanels() { const g = panels(); if (!g || S.jobs.base || !canPay(g.cost)) return; pay(g.cost); start('base', 'More solar panels', g.time, () => { S.solar++; return `New panels are up. The base makes ${g.more} more.`; }); }

export const ROOMS = { base: ['Last Orders', 'Can we power it?'],  deck: ['Command Deck', 'Where next?'], hangar: ['Hangar', 'What have we got?'], workshop: ['Workshop', 'What can we build?'], labs: ['Labs', 'What can we improve?'], stores: ['Stores', 'What can we hold?'], quarters: ['Living Quarters', 'Who can fly?'] };
const LIMIT = [{ el: 100, metal: 20, platinum: 5, energy: 150 }, { el: 200, metal: 40, platinum: 8, energy: 300 }, { el: 400, metal: 80, platinum: 15, energy: 500 }];
export const BEDS = [6, 10, 14];
const GROW = {
  stores: [{ cost: { stubbornium: 60, energy: 60 }, time: 300 }, { cost: { stubbornium: 150, gold: 15, energy: 150 }, time: 86400 }],
  quarters: [{ cost: { stubbornium: 80, energy: 80 }, time: 1800 }, { cost: { stubbornium: 160, gold: 15, energy: 200 }, time: 86400 }],
};
const LAB_TIME = [60, 600, 3600, 14400, 43200], MEND = { fighter: 180, corvette: 360, mothership: 720 }, RUSH = { fighter: 15, corvette: 30, mothership: 60 };
export const KIND = { fighter: 'Kestrel', corvette: 'Corvette', mothership: 'Mothership', station: 'Station' }, STATS = STAT_INFO;

export let S;
const ship = (id, name, kind, hull = 1, more = {}) => ({ id, name, kind, hull, cap: 1, ...more });
function fresh() {
  return { n: 0, res: { energy: 108 }, seen: ['energy'], lvl: { fighter: {}, corvette: {}, mothership: {}, station: {} }, size: { stores: 1, quarters: 1 }, drive: false, jobs: {}, looked: {}, built: 0, solar: 1, cls: 1, volunteers: 0,
    ships: [ship('m', 'EOS Reluctant', 'mothership'), ship('k1', 'Kestrel 1', 'fighter', 1, { hero: 'magpie1' }), ship('k2', 'Kestrel 2', 'fighter'), ship('k3', 'Kestrel 3', 'fighter'), ship('c1', 'Corvette 1', 'corvette')],
    crew: [['Magpie One', 'k1'], ['Biscuit', 'k2'], ['Nobby', 'k3'], ['Old Doris', 'c1'], ['Tinker', 'c1'], ['Quiet Dave', 'c1']].map(([name, on]) => ({ name, on, out: 0 })), calls: [], sum: null };
}
export const limit = (k, size = S.size.stores) => { const l = LIMIT[size - 1]; return l[k] ?? (k === 'iridium' || k === 'gold' ? l.metal : l.el); };
export const canPay = (cost) => Object.entries(cost).every(([k, n]) => (S.res[k] || 0) >= n);
const pay = (cost) => { for (const k in cost) S.res[k] -= cost[k]; };
export const by = (id) => S.ships.find((s) => s.id === id);

const LOOT = { brakk: { crabonite: 6, kaboomite: 4, iridium: 1 }, pirate: { stubbornium: 6, zoomium: 4, gold: 1.4 } };
const loot = (foe, worth) => Object.fromEntries(Object.entries(LOOT[foe]).map(([k, v]) => [k, Math.round(v * worth)]));
const call = (colony, foe, tier, left = null) => ({ colony, foe, tier, left });
export const callInfo = (c) => ({ ...COLONIES[c.colony], foe: c.foe === 'brakk' ? 'Brakk' : 'Pirates', tier: TIERS[c.tier].name, fleet: fleetWords(TIERS[c.tier].fleet) });

// Each visit: what the battle did, which room opens, and which calls are waiting
const VISIT = [null,
  { title: 'Raid beaten', line: 'Kestrel 3 was lost. A patched-up wreck fills its place for free.', foe: 'brakk', worth: 5.5, room: 'workshop', hint: 'Enough for a Hyperdrive. See the Workshop.', hurt: {}, wreck: 'k3', calls: [call('allotment', 'brakk', 'light')],
    say: 'The Workshop still has power. Fit the Hyperdrive, and we can answer calls.' },
  { title: 'Allotment Nine saved', line: 'No ships lost. Three came home damaged.', foe: 'brakk', worth: 5.5, gift: { crabonite: 30 }, room: 'hangar', hint: 'The Hangar has power again. See what needs mending.', hurt: { m: 0.7, k2: 0.45, c1: 0.6 }, calls: [call('halfway', 'pirate', 'light')],
    say: 'The Hangar is open. Repairs take time, so wait, or fly as you are.' },
  { title: 'Halfway Services saved', line: 'Your first pirates, and their wrecks hold different things.', foe: 'pirate', worth: 5.5, gift: { zoomium: 20 }, room: 'labs', hint: 'Three new materials. The Labs know what to do with them.', hurt: { k2: 0.6, k1: 0.8 }, calls: [call('foundry', 'pirate', 'fair')],
    say: 'The Labs are open. One upgrade there improves every Kestrel you have.' },
  { title: 'Nightshift Foundry saved', line: 'Their Mothership is scrap. Ours has seen better days.', foe: 'pirate', worth: 12.5, gift: { stubbornium: 15 }, room: 'stores', hint: 'The Stores are too small for a haul like that.', hurt: { m: 0.4, k3: 0.4, c1: 0.7 }, calls: [call('reading', 'brakk', 'light', 480), call('bonfire', 'brakk', 'fair', 480), call('property', 'pirate', 'fair', 480)],
    say: 'What doesn’t fit drifts away for good. Make the Stores bigger.' },
  { title: 'saved', line: 'Kestrel 2 was shot down. Its escape pod reached the Mothership.', foe: 'brakk', worth: 12.5, room: 'quarters', hint: 'Somebody has to fly these. See the Living Quarters.', hurt: { m: 0.55, k1: 0.7 }, wreck: 'k2', out: 'k2', calls: [call('allotment', 'pirate', 'light', 480), call('foundry', 'brakk', 'heavy', 480), call('halfway', 'brakk', 'fair', 480)],
    say: 'Every ship needs a crew, and every crew needs beds.' },
  { title: 'saved', line: 'Two ships took a beating.', foe: 'brakk', worth: 12.5, room: 'base', hint: 'The base uses almost all the power it makes. See the power gauge.', hurt: { k1: 0.6, c1: 0.5 }, calls: [call('allotment', 'pirate', 'fair', 480), call('foundry', 'brakk', 'light', 480), call('property', 'pirate', 'heavy', 480)],
    say: 'Every room we light uses power. Tap the gauge and put up more panels.' },
  { title: 'saved', line: 'Everyone came home.', foe: 'brakk', worth: 15, room: 'base', hint: 'Last Orders could be so much more than an outpost. Tap the power gauge.', hurt: { m: 0.65, k2: 0.5, c2: 0.35 }, calls: [call('reading', 'pirate', 'light', 480), call('property', 'brakk', 'heavy', 480), call('bonfire', 'pirate', 'fair', 480)], say: 'Earth won’t recover in our time. Build this place up, and one day it can leave.' },
];
export const visit = () => VISIT[S.n];

function gain(got) {
  const rows = [];
  for (const [k, n] of Object.entries(got)) {
    const had = S.res[k] || 0, now = Math.min(limit(k), had + n), isNew = !S.seen.includes(k);
    if (isNew) S.seen.push(k);
    S.res[k] = now; rows.push({ k, got: n, lost: had + n - now, isNew });
  }
  S.seen.sort((a, b) => Object.keys(RES).indexOf(a) - Object.keys(RES).indexOf(b));
  return rows;
}
export function arrive(n, from) { // home again after battle n
  const v = VISIT[n], c = from || null, foe = n >= 5 && c ? c.foe : v.foe, worth = n >= 5 && c ? TIERS[c.tier].worth : v.worth;
  S.n = n;
  const got = loot(foe, worth); let gift = v.gift;
  if (n >= 5 && c) { const k = COLONIES[c.colony].thanks; gift = { [k]: k in LOOT.brakk || k in LOOT.pirate ? Math.round((LOOT.brakk[k] || LOOT.pirate[k]) * worth * 0.6) : 5 }; }
  for (const k in gift) got[k] = (got[k] || 0) + gift[k];
  if (n === 7) got.platinum = 1;
  for (const [id, h] of Object.entries(v.hurt)) { const s = by(id); if (s) s.hull = Math.min(s.hull, h * s.cap); }
  if (v.wreck) Object.assign(by(v.wreck), { wreck: true, cap: 0.5, hull: 0.5 });
  if (v.out) for (const m of S.crew) if (m.on === v.out) m.out = 120;
  if (n > 1) { if (S.crew.length < BEDS[S.size.quarters - 1]) { S.crew.push({ name: ['Marge', 'Sprocket', 'Lefty', 'Aunt Bea', 'Crumpet', 'Wobble', 'Half-Pint', 'The Vicar'][S.volunteers++ % 8], on: null, out: 0 }); S.joined = true; } else S.joined = false; }
  S.calls = v.calls.map((x) => ({ ...x }));
  S.sum = { title: n >= 5 ? COLONIES[c ? c.colony : 'bonfire'].name + ' saved' : v.title, line: v.line, hint: v.hint, gift: gift ? Object.keys(gift)[0] : null, rows: gain(got) };
  if (n === 1) S.res.energy = 112; else S.res.energy = Math.max(0, Math.min(limit('energy'), S.res.energy + power().net * 5)); // about five minutes away
}

const secs = (s) => (s < 60 ? s + ' s' : s < 3600 ? s / 60 + ' min' : s < 86400 ? s / 3600 + (s === 3600 ? ' hour' : ' hours') : s / 86400 + (s === 86400 ? ' day' : ' days'));
export const span = secs;
export const clock = (s) => { s = Math.ceil(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, p = (x) => String(x).padStart(2, '0'); return h ? `${h}:${p(m)}:${p(s % 60)}` : `${m}:${p(s % 60)}`; };
const start = (room, name, time, done) => { S.jobs[room] = { name, time, left: time, done }; };

export const isOpen = (r) => ({ base: false, workshop: S.n >= 1, deck: S.drive, hangar: S.n >= 2, labs: S.n >= 3, stores: S.n >= 4, quarters: S.n >= 5 })[r];
export const openRooms = () => Object.keys(ROOMS).filter(isOpen);
// What the Workshop offers now
export function builds() {
  if (!S.drive) return [{ id: 'drive', name: 'Hyperdrive', what: 'Lets the Mothership jump to colonies that call for help, with your Kestrels aboard.', cost: DRIVE.cost, time: 60 }];
  if (S.n < 2) return []; // one new thing per visit
  const metal = (S.res.stubbornium || 0) > (S.res.crabonite || 0) ? 'stubbornium' : 'crabonite', out = [], n = (k) => S.ships.filter((s) => s.kind === k).length, wreck = (k) => S.ships.find((s) => s.kind === k && s.wreck), beds = BEDS[S.size.quarters - 1];
  const add = (kind, max, energy, hull, time) => { const w = wreck(kind); if (w || (S.n >= 5 && n(kind) < max)) out.push({ id: kind, name: KIND[kind], what: w ? `Replaces the wreck flying as ${w.name}.` : `One more for the fleet. Needs ${kind === 'fighter' ? 'a pilot' : 'a crew of 3'}.`, cost: { energy, [metal]: hull }, time }); };
  add('fighter', beds > 6 ? 6 : 4, 5, 14, S.built ? 300 : 60); add('corvette', 2, 8, 30, 600);
  return out;
}
export function build(id) {
  const b = builds().find((x) => x.id === id); if (!b || S.jobs.workshop || !canPay(b.cost)) return;
  pay(b.cost);
  start('workshop', b.name, b.time, () => {
    if (id === 'drive') { S.drive = true; return 'Hyperdrive fitted. The Command Deck has a call for help.'; }
    if (id === 'fighter') S.built++;
    const w = S.ships.find((s) => s.kind === id && s.wreck);
    if (w) { Object.assign(w, { wreck: false, cap: 1, hull: 1 }); return `${w.name} is brand new again.`; }
    const n = S.ships.filter((s) => s.kind === id).length + 1; S.ships.push(ship(id[0] === 'f' ? 'k' + n : 'c' + n, `${KIND[id]} ${n}`, id)); return `${KIND[id]} ${n} is ready. Find it a crew.`;
  });
}
export const labKinds = () => (S.n >= 4 ? ['fighter', 'corvette', 'mothership', 'station'] : ['fighter']);
export function labRows(kind) {
  const now = unitStats('remnant', kind, null, techShares(S.lvl[kind]));
  return branchStats(kind).map((k) => {
    const level = S.lvl[kind][k] || 0, cost = techCost(kind, k, level), info = STAT_INFO.find((x) => x[0] === k), unit = info[3] || '';
    return { id: k, name: info[1], what: info[2], level, max: TECH_MAX, now: now[k] + unit, next: cost && unitStats('remnant', kind, null, techShares({ ...S.lvl[kind], [k]: level + 1 }))[k] + unit, cost, time: LAB_TIME[level], big: cost && Object.entries(cost).some(([r, n]) => n > limit(r)) };
  });
}
export function improve(kind, stat) {
  const r = labRows(kind).find((x) => x.id === stat); if (!r || !r.cost || S.jobs.labs || !canPay(r.cost)) return;
  pay(r.cost); start('labs', `${KIND[kind]} ${r.name.toLowerCase()} ${r.level + 1}`, r.time, () => { S.lvl[kind][stat] = r.level + 1; return `${r.name} ${r.next} for every ${KIND[kind]}.`; });
}
export const grow = (room) => GROW[room][S.size[room] - 1] || null;
export function expand(room) {
  const g = grow(room); if (!g || S.jobs[room] || !canPay(g.cost)) return;
  pay(g.cost); start(room, 'Expanding', g.time, () => { S.size[room]++; return `The ${ROOMS[room][0]} ${room === 'quarters' ? 'are' : 'are'} bigger.`; });
}
export const stats = (s) => { const v = unitStats('remnant', s.kind, s.hero ? HEROES[s.hero] : null, techShares(S.lvl[s.kind])); return STAT_INFO.filter(([k]) => v[k]).map(([k, name, , unit = '']) => ({ name, v: v[k] + unit })); };
export const mending = (s) => (s.cap - s.hull) * MEND[s.kind];
export const rushCost = (s) => ({ energy: Math.max(1, Math.ceil((s.cap - s.hull) * RUSH[s.kind])) });
export function rush(id) { const s = by(id), c = rushCost(s); if (s.hull < s.cap && canPay(c)) { pay(c); s.hull = s.cap; } }

const NEED = { fighter: 1, corvette: 3, mothership: 0 };
// Who flies what: a ship keeps its own crew, and spare crew step in for anyone recovering
export function roster() {
  const free = S.crew.filter((m) => !m.on && !m.out), out = {};
  for (const s of S.ships) { let have = S.crew.filter((m) => m.on === s.id && !m.out).length; while (have < NEED[s.kind] && free.length) { free.pop(); have++; } out[s.id] = { have, need: NEED[s.kind], ok: have >= NEED[s.kind], back: Math.max(0, ...S.crew.filter((m) => m.on === s.id).map((m) => m.out)) }; }
  return out;
}
// Something in this room is new or can be paid for
export function marker(r) {
  if (r === 'base') return S.n >= 6 && !S.jobs.base && (!S.looked[r + S.n] || (!!panels() && canPay(panels().cost)));
  if (!isOpen(r) || S.jobs[r]) return false;
  if (!S.looked[r + S.n]) return VISIT[S.n].room === r || r === 'deck';
  if (r === 'workshop') return builds().some((b) => canPay(b.cost));
  if (r === 'labs') return labKinds().some((k) => labRows(k).some((x) => x.cost && canPay(x.cost)));
  if (r === 'stores' || r === 'quarters') { const g = grow(r); return !!g && canPay(g.cost); }
  return false;
}
export function tick(dt) { // returns lines worth saying
  const said = [], q = dt * SPEED, p = power();
  for (const [r, j] of Object.entries(S.jobs)) if ((j.left -= p.low ? q / 2 : q) <= 0) // out of power: everything takes twice as long
    { delete S.jobs[r]; said.push(j.done()); }
  for (const s of S.ships) if (s.hull < s.cap) { s.hull = Math.min(s.cap, s.hull + q / MEND[s.kind]); if (s.hull > s.cap - 1e-6) s.hull = s.cap; }
  for (const m of S.crew) m.out = Math.max(0, m.out - q);
  S.res.energy = Math.max(0, Math.min(limit('energy'), S.res.energy + q * p.net / 60));
  for (const c of S.calls) if (c.left !== null && (c.left -= dt) <= 0) { const free = Object.keys(COLONIES).filter((k) => !S.calls.some((x) => x.colony === k)); said.push(`${COLONIES[c.colony].name} held out alone. Another call has come in.`); Object.assign(c, { colony: free[Math.floor(Math.random() * free.length)], left: 480 }); }
  return said;
}
export function goTo(n) { // straight to a visit, as if everything new had been used on the way
  S = fresh();
  const settle = () => { const e = S.res.energy; for (let i = 0; i < 9 && Object.keys(S.jobs).length; i++) tick(1e5); for (const s of S.ships) s.hull = s.cap; for (const m of S.crew) m.out = 0; S.res.energy = Math.min(limit('energy'), e + 40); };
  for (let i = 1; i <= n; i++) {
    if (i === 7) { S.solar = 3; S.size = { stores: 3, quarters: 2 }; Object.assign(S.res, { energy: 410, crabonite: 212, kaboomite: 188, iridium: 41, stubbornium: 240, zoomium: 176, gold: 46 }); S.lvl.fighter = { shield: 2, firepower: 2, maneuver: 1, speed: 1 }; S.lvl.corvette = { accuracy: 1 }; S.lvl.mothership = { integrity: 1 };
      S.ships.push(ship('k4', 'Kestrel 4', 'fighter'), ship('c2', 'Corvette 2', 'corvette')); S.crew.push({ name: 'Marge', on: 'k4', out: 0 }, { name: 'Sprocket', on: 'c2', out: 0 }, { name: 'Lefty', on: 'c2', out: 0 }); S.volunteers = 3; }
    arrive(i);
    if (i === n) break;
    S.looked = {};
    if (i === 1) build('drive'); if (i === 2) build('fighter'); if (i === 3) improve('fighter', 'shield'); if (i === 4) expand('stores');
    settle();
  }
  if (n === 7) improve('fighter', 'shield');
}
