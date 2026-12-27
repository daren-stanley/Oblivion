// Every unit's numbers. The eight upgradable stats are in BASE; the tech tree will raise them through `upgrades`.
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

// A hero flies in place of one standard unit. `times` multiplies, `plus` adds (percentage points).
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
export const DODGE = 0.4;             // share of shots dodged at 100 maneuver
export const hitChance = (accuracy, maneuver) => accuracy / 100 * (1 - maneuver / 100 * DODGE);
export const turnRate = (maneuver) => maneuver / 23;
