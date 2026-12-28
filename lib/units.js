// Every unit's numbers. The eight upgradable stats are in BASE; the tech tree (TECH, below) raises them.
// No Three.js here, so it can be tested on its own.

// firepower  damage per hit                    integrity  hull points            shield  shield points
// critRate   % chance that a hit is critical   critDamage extra % damage on a critical (50 = 1.5x)
// accuracy   % of shots that hit a target that isn't dodging
// evasion    points taken off the attacker's Accuracy while it is fresh. Small ships have this instead of a shield, big ships the other way round (see EVADE)
// speed      battle units per second
export const STAT_INFO = [
  ['firepower', 'Firepower', 'Damage per hit'],
  ['integrity', 'Integrity', 'Hull points'],
  ['shield', 'Shield', 'Soaks damage first'],
  ['evasion', 'Evasion', 'Makes shots miss, until it is worn down', '%'],
  ['critRate', 'Crit rate', 'Chance of a critical', '%'],
  ['critDamage', 'Crit damage', 'Extra when critical', '%'],
  ['accuracy', 'Accuracy', 'Shots on target', '%'],
  ['speed', 'Speed', 'Flight speed'],
];
const S = (firepower, integrity, shield, critRate, critDamage, accuracy, evasion, speed) =>
  ({ firepower, integrity, shield, critRate, critDamage, accuracy, evasion, speed });

// Balance: tuned with tools/sim.py
export const BASE = {
  remnant: { // you
    station: S(21, 6000, 3000, 5, 50, 75, 0, 0),
    mothership: S(27, 4200, 2400, 5, 50, 70, 0, 0.9),
    corvette: S(17, 2400, 0, 5, 50, 80, 25, 2.4),
    fighter: S(17, 1020, 0, 10, 50, 75, 60, 4.2),
  },
  brakk: { // thick shells, steady aim
    mothership: S(45, 5200, 2300, 5, 50, 70, 0, 0.9),
    corvette: S(29, 2450, 0, 5, 50, 80, 24, 2.3),
    fighter: S(29, 1020, 0, 5, 50, 76, 58, 4.1),
  },
  pirate: { // quick and vicious, but patched together
    mothership: S(49, 4900, 1900, 15, 75, 64, 0, 1.0),
    corvette: S(33, 2150, 0, 15, 75, 72, 30, 2.7),
    fighter: S(33, 870, 0, 20, 75, 68, 64, 4.6),
  },
};
// Fixed for now: not part of the tech tree
export const GEAR = {
  station: { label: 'Station', regen: 40, range: 22, ideal: 0, rate: 1.1, turn: 0 },
  mothership: { label: 'Mothership', regen: 30, range: 19, ideal: 14.5, rate: 1.15, turn: 0.5 },
  corvette: { label: 'Corvette', regen: 30, range: 15, ideal: 9.5, rate: 0.95, turn: 1.75 },
  fighter: { label: 'Fighter', regen: 30, range: 13, ideal: 7.5, rate: 0.78, turn: 3 },
};
export const FACTIONS = { remnant: 'Allied', brakk: 'Brakk', pirate: 'Pirate' };

// A later Kestrel is the same machine with better numbers. What it costs and who may fly it: MODELS in lib/base.js
export const MODEL_STATS = { kf2: { firepower: 1.15, integrity: 1.2, evasion: 1.1, speed: 1.1 } };

// A hero is a pilot. She takes the first Kestrel, and these are what she adds to it: `times` multiplies, `plus` adds
// (percentage points). Shot down, the pilot needs time to recover, and the Kestrel has to be built again. The player names her.
export const HEROES = {
  magpie1: {
    id: 'magpie1', name: 'Magpie One', kind: 'fighter', slot: 1, recovery: 300, // seconds of real time after being shot down
    times: { firepower: 1.4, integrity: 1.35, speed: 1.1 },
    plus: { critRate: 10, critDamage: 50, accuracy: 10, evasion: 12 },
  },
};

const LIMIT = { critRate: 100, accuracy: 100, evasion: 95 };
// upgrades: { firepower: 0.1 } means +10% of the base value
// model: 'kf2' ... skill: points of Accuracy from the crew's levels
export function unitStats(faction, kind, hero = null, upgrades = {}, model = null, skill = 0) {
  const out = {};
  for (const [k, base] of Object.entries(BASE[faction][kind])) {
    const v = base * (1 + (upgrades[k] || 0)) * (hero?.times[k] || 1) * (MODEL_STATS[model]?.[k] || 1) + (hero?.plus[k] || 0) + (k === 'accuracy' ? skill : 0);
    out[k] = Math.min(LIMIT[k] || Infinity, k === 'speed' ? Math.round(v * 10) / 10 : Math.round(v));
  }
  return out;
}
// The pilot's gifts in words, for the Base screen
export const heroBuffs = (hero) => STAT_INFO.filter(([k]) => hero.times[k] || hero.plus[k])
  .map(([k, name, , unit = '']) => `${name} +${hero.times[k] ? Math.round((hero.times[k] - 1) * 100) + '%' : hero.plus[k] + unit}`);

// ---------- the tech tree: one branch per ship type, one line per stat, five levels each ----------
export const TECH_MAX = 5;
// step: share of the base value gained per level. cost: level 1 on a Fighter; energy is added to all of them
export const TECH = {
  firepower: { step: 0.08, cost: { kaboomite: 45, iridium: 4 } },
  integrity: { step: 0.1, cost: { stubbornium: 60, gold: 5 } },
  shield: { step: 0.1, cost: { crabonite: 60, iridium: 4 } },
  evasion: { step: 0.08, cost: { crabonite: 35, zoomium: 12 } },
  critRate: { step: 0.4, cost: { kaboomite: 20, iridium: 9 } },
  critDamage: { step: 0.2, cost: { kaboomite: 25, gold: 9 } },
  accuracy: { step: 0.05, cost: { crabonite: 20, iridium: 9 } },
  speed: { step: 0.1, cost: { zoomium: 40, gold: 5 } },
};
const TECH_ENERGY = 4;
const LEVEL_PRICE = [1, 1.5, 2.2, 3.2, 4.5], PLATINUM = [0, 0, 1, 2, 4];
export const BRANCHES = { // price: a Fighter upgrade counts for three ships, so single ships are not dearer
  fighter: { name: 'Kestrels', price: 1 },
  corvette: { name: 'Corvette', price: 0.8 },
  mothership: { name: 'Mothership', price: 1 },
  station: { name: 'Station', price: 0.8 },
};
export const branchStats = (kind) => Object.keys(TECH).filter((k) => BASE.remnant[kind][k] > 0); // big ships have shields, small ones evasion
// Upgrades a ship type no longer has (27 and 28 Dec 2026: small ships had shields, all had Maneuver) become the nearest thing it does have
const HEIRS = ['evasion', 'shield', 'integrity', 'speed', 'firepower', 'accuracy'];
export function heir(kind, levels) { const ok = branchStats(kind); return HEIRS.find((k) => ok.includes(k) && (levels[k] || 0) < TECH_MAX) || 'integrity'; }
export function keepLevels(kind, levels) {
  if (!BASE.remnant[kind]) return {};
  const ok = branchStats(kind), out = {}; let spare = 0;
  for (const [k, n] of Object.entries(levels)) if (ok.includes(k)) out[k] = Math.min(TECH_MAX, n); else spare += n;
  for (; spare > 0; spare--) { const k = heir(kind, out); out[k] = Math.min(TECH_MAX, (out[k] || 0) + 1); }
  return out;
}
// What the next level costs, or null at the top. level: the one you have
export function techCost(kind, stat, level) {
  if (level >= TECH_MAX) return null;
  const k = LEVEL_PRICE[level] * BRANCHES[kind].price, out = {};
  for (const [r, n] of Object.entries(TECH[stat].cost)) out[r] = Math.max(1, Math.round(n * k));
  if (PLATINUM[level]) out.platinum = PLATINUM[level];
  out.energy = Math.round(TECH_ENERGY * k);
  return out;
}
// Levels from the save, { firepower: 2 }, as shares for unitStats, { firepower: 0.16 }
export function techShares(levels = {}) {
  const out = {};
  for (const k in TECH) out[k] = Math.min(TECH_MAX, levels[k] || 0) * TECH[k].step;
  return out;
}
// The enemy learns too: a little tougher with every battle you win, slowing down as your upgrades do.
// It creeps towards max and is halfway there after `half` wins. Tuned with tools/sim.py
export const THREAT = { max: 1.2, half: 70 };
export const threat = (wins) => THREAT.max * wins / (wins + THREAT.half);
export const threatShares = (wins) => { const t = threat(wins); return { firepower: t, integrity: t, shield: t }; };

// ---------- evasion (Daren and his friend, 28 Dec 2026): Accuracy minus Evasion is the chance to hit, never under MIN_HIT ----------
// Every shot fired at a ship wears its Evasion down, hit or miss (a Corvette's flak most, the big slow guns least), so several attackers get through where one can't. It comes back all the time.
// drain: points a shot takes, by who fires it. back: points a second. shape: share a Kestrel has as a jet, on its feet (WADDLE) and as a Brawler
export const EVADE = { drain: { fighter: 4, corvette: 6, mothership: 2, station: 3 }, back: 3, docked: 30, shape: [1, 0.67, 0.33] };
export const MIN_HIT = 10;
export const hitChance = (accuracy, evasion) => Math.max(MIN_HIT, Math.min(100, accuracy - evasion)) / 100;
// Degrees a Kestrel can fire through in each shape: a jet has to point at its target. Other fighters are always jets; bigger ships have turrets
export const ARC = [90, 180, 360];

// ---------- the Spaghetti Salvo: a swarm of missiles (lib/missiles.js) ----------
// count: missiles in one salvo. share: damage of each, as a share of Firepower. reload: seconds. range: battle units
// Yours fly when you say so. Enemy Corvettes fire theirs by themselves, but only in attacks that bring a Mothership, so the first battles stay easy
export const SALVO = {
  fighter: { count: 8, share: 1.4, reload: 30, range: 16 },
  corvette: { count: 6, share: 0.9, reload: 26, range: 15 },
};
// The ace's own: three times as many at once, half at her target and the rest at everyone else in reach. Only docking loads it again. dock: seconds
export const GRAND = { count: 24, share: 1.2, dock: 7 };

// ---------- torpedoes and flak: who is good against whom comes from what they carry, not from hidden multipliers (28 Dec 2026) ----------
// One torpedo for every fighter, for Motherships and stations only. It flies by itself once the target is in range, and docking loads the next one.
// Enemy fighters only bring theirs in attacks with a Mothership, so the first battles stay easy
// power: damage, times Firepower. toughness: hits of flak it survives, less one. rearm: seconds in the dock
export const TORPEDO = { power: 40, range: 11.5, toughness: 3, rearm: 5, at: ['mothership', 'station'] };
// Shooting down missiles. every: seconds between shots. chance: that one hits. range: battle units
// A Kestrel can do it too, but only as a Brawler
export const FLAK = { corvette: { every: 0.3, chance: 0.5, range: 10 }, fighter: { every: 0.5, chance: 0.5, range: 7.5 } };
// What the enemy likes to go for (higher is better), and who to send, in words for the HUD
export const SEEK = {
  fighter: { fighter: 1, corvette: 0.5, mothership: 2, station: 1 },
  corvette: { fighter: 2, corvette: 1, mothership: 0.5, station: 0.75 },
  mothership: { fighter: 0.5, corvette: 2, mothership: 1, station: 1.25 },
  station: { fighter: 0.75, corvette: 1, mothership: 1, station: 1 },
};
export const SEND = { fighter: 'Corvette flak', corvette: 'Mothership', mothership: 'Kestrel torpedoes' };

// ---------- tactics: how you order ships matters as much as what they are ----------
// ideal: how close they fight. deal, take: damage given and received. wait: seconds without a hit before shields recharge. back: how fast evasion returns
export const STANCES = {
  steady: { name: 'Steady', deal: 1, take: 1, ideal: 1, wait: 4, back: 1, what: 'the normal way to fight' },
  aggressive: { name: 'Aggressive', deal: 1.25, take: 1.25, ideal: 0.8, wait: 4, back: 1, what: 'closer, hits 25% harder, takes 25% more' },
  evasive: { name: 'Evasive', deal: 0.7, take: 0.7, ideal: 1.2, wait: 2, back: 2, what: 'further out, takes 30% less, deals 30% less, shields and evasion recover sooner' },
};
export const FORMATIONS = {
  loose: { name: 'Loose', what: 'every ship weaves and dodges for itself' },
  arrow: { name: 'Arrowhead', what: 'fly together, round to the enemy\u2019s stern' },
  wall: { name: 'Wall', what: 'side by side, noses to the enemy, holding their distance' },
};
export const HEIGHTS = {
  level: { name: 'Level', up: 0, what: 'on the enemy\u2019s level' },
  above: { name: 'Above', up: 1, what: 'climb and attack from above' },
  below: { name: 'Below', up: -1, what: 'dive and attack from below' },
};
// Damage multiplier by the side that is hit. Every faction has its own soft spot
export const ARMOUR = {
  remnant: { front: 0.85, side: 1, rear: 1.35, top: 1, bottom: 1 },
  brakk: { front: 0.85, side: 1, rear: 1.35, top: 0.75, bottom: 1.35 },   // a shell on top, soft underneath
  pirate: { front: 0.85, side: 1, rear: 1.35, top: 1.35, bottom: 0.75 },  // thick stolen keels, scrap for a roof
};
export const SOFT_SPOT = { brakk: 'below and behind', pirate: 'above and behind' };
export const IN_LINE = 0.6;           // share of its Evasion a ship keeps for dodging while it holds a place in formation
