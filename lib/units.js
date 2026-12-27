// Every unit's numbers. The eight upgradable stats are in BASE; the tech tree (TECH, below) raises them.
// No Three.js here, so it can be tested on its own.

// firepower  damage per hit                    integrity  hull points            shield  shield points
// critRate   % chance that a hit is critical   critDamage extra % damage on a critical (50 = 1.5x)
// accuracy   % of shots that hit a target that isn't dodging
// maneuver   0 to 100: turning, weaving, and how many shots are dodged (see hitChance)
// speed      battle units per second
export const STAT_INFO = [
  ['firepower', 'Firepower', 'Damage per hit'],
  ['integrity', 'Integrity', 'Hull points'],
  ['shield', 'Shield', 'Soaks damage first'],
  ['critRate', 'Crit rate', 'Chance of a critical', '%'],
  ['critDamage', 'Crit damage', 'Extra when critical', '%'],
  ['accuracy', 'Accuracy', 'Shots on target', '%'],
  ['maneuver', 'Maneuver', 'Turns and dodges'],
  ['speed', 'Speed', 'Flight speed'],
];
const S = (firepower, integrity, shield, critRate, critDamage, accuracy, maneuver, speed) =>
  ({ firepower, integrity, shield, critRate, critDamage, accuracy, maneuver, speed });

// Balance: tuned with tools/sim.py
export const BASE = {
  remnant: { // you
    station: S(21, 6000, 3000, 5, 50, 75, 0, 0),
    mothership: S(27, 4200, 2400, 5, 50, 70, 12, 0.9),
    corvette: S(17, 1700, 1100, 5, 50, 80, 40, 2.4),
    fighter: S(17, 900, 600, 10, 50, 75, 70, 4.2),
  },
  brakk: { // thick shells, steady aim
    mothership: S(45, 4400, 2300, 5, 50, 70, 10, 0.9),
    corvette: S(28, 1800, 1050, 5, 50, 80, 38, 2.3),
    fighter: S(28, 960, 560, 5, 50, 76, 68, 4.1),
  },
  pirate: { // quick and vicious, but patched together
    mothership: S(49, 4100, 1900, 15, 75, 64, 14, 1.0),
    corvette: S(32, 1600, 850, 15, 75, 72, 46, 2.7),
    fighter: S(32, 820, 480, 20, 75, 68, 76, 4.6),
  },
};
// Fixed for now: not part of the tech tree
export const GEAR = {
  station: { label: 'Station', regen: 40, range: 22, ideal: 0, rate: 1.1 },
  mothership: { label: 'Mothership', regen: 30, range: 19, ideal: 14.5, rate: 1.15 },
  corvette: { label: 'Corvette', regen: 30, range: 15, ideal: 9.5, rate: 0.95 },
  fighter: { label: 'Fighter', regen: 30, range: 13, ideal: 7.5, rate: 0.78 },
};
export const FACTIONS = { remnant: 'Allied', brakk: 'Brakk', pirate: 'Pirate' };

// What you own is kept between battles. A Kestrel or Corvette that is shot down is gone until you build another.
// max: how many you can own. fly: how many go into a battle; the rest are spares for the next one.
// hull: shell metal, Crabonite or Stubbornium, whichever you have more of, so either enemy can pay for it
// wreck: shell metal the crew gets back from each of your wrecks after a defeat. Without it one bad battle is a trap that
// nobody can climb out of: check with tools/campaign.py after any change here
export const BUILD = {
  fighter: { name: 'Kestrel', plural: 'Kestrels', max: 5, fly: 3, start: 3, energy: 5, hull: 14, wreck: 11 },
  corvette: { name: 'Corvette', plural: 'Corvettes', max: 2, fly: 1, start: 1, energy: 8, hull: 30, wreck: 24 },
};
// The safety net, so a lost fleet is never the end: any ship you are short of is a wreck, patched up for free
export const PATCHED = 0.7;           // the share of its hull and shield a wreck has left
export function buildCost(kind, res) {
  const b = BUILD[kind];
  return { energy: b.energy, [res.stubbornium > res.crabonite ? 'stubbornium' : 'crabonite']: b.hull };
}

// A hero is a pilot. She takes the first Kestrel, and these are what she adds to it: `times` multiplies, `plus` adds
// (percentage points). Shot down, the pilot needs time to recover, and the Kestrel has to be built again.
export const HEROES = {
  magpie1: {
    id: 'magpie1', name: 'Magpie One', kind: 'fighter', slot: 1, recovery: 300, // seconds of real time after being shot down
    times: { firepower: 1.4, integrity: 1.35, shield: 1.35, speed: 1.1 },
    plus: { critRate: 10, critDamage: 50, accuracy: 10, maneuver: 12 },
  },
};

const LIMIT = { critRate: 100, accuracy: 100, maneuver: 100 };
// upgrades: { firepower: 0.1 } means +10% of the base value
export function unitStats(faction, kind, hero = null, upgrades = {}) {
  const out = {};
  for (const [k, base] of Object.entries(BASE[faction][kind])) {
    const v = base * (1 + (upgrades[k] || 0)) * (hero?.times[k] || 1) + (hero?.plus[k] || 0);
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
  critRate: { step: 0.4, cost: { kaboomite: 20, iridium: 9 } },
  critDamage: { step: 0.2, cost: { kaboomite: 25, gold: 9 } },
  accuracy: { step: 0.05, cost: { crabonite: 20, iridium: 9 } },
  maneuver: { step: 0.08, cost: { zoomium: 40, gold: 7 } },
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
export const branchStats = (kind) => Object.keys(TECH).filter((k) => BASE.remnant[kind][k] > 0); // the Station can't fly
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

export const DODGE = 0.4;             // share of shots dodged at 100 maneuver
export const hitChance = (accuracy, maneuver) => accuracy / 100 * (1 - maneuver / 100 * DODGE);
export const turnRate = (maneuver) => maneuver / 23;

// ---------- tactics: how you order ships matters as much as what they are ----------
// ideal: how close they fight. deal, take: damage given and received. wait: seconds without a hit before shields recharge
export const STANCES = {
  steady: { name: 'Steady', deal: 1, take: 1, ideal: 1, wait: 4, what: 'the normal way to fight' },
  aggressive: { name: 'Aggressive', deal: 1.25, take: 1.25, ideal: 0.8, wait: 4, what: 'closer, hits 25% harder, takes 25% more' },
  evasive: { name: 'Evasive', deal: 0.7, take: 0.7, ideal: 1.2, wait: 2, what: 'further out, takes 30% less, deals 30% less, shields recover sooner' },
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
export const IN_LINE = 0.6;           // share of its Maneuver a ship keeps for dodging while it holds a place in formation
