// Who else is still up there: the colonies that call for help, what attacks them, and the rules for leaving home.
// No Three.js here, so it can be tested on its own. Every number is meant to be tuned: tools/sim.py and tools/campaign.py
const { FACTIONS } = await import('./units.js' + new URL(import.meta.url).search); // same version as the page asked for

// look: its shape in lib/ships.js. thanks: what it can spare
export const COLONIES = {
  allotment: { name: 'Allotment Nine', look: 'farm', what: 'The last farm. Potatoes, mostly', thanks: 'crabonite' },
  bonfire: { name: 'Bonfire Works', look: 'yard', what: 'Makes fireworks. Has had to branch out', thanks: 'kaboomite' },
  foundry: { name: 'Nightshift Foundry', look: 'yard', what: 'Melts wrecks into hulls, never sleeps', thanks: 'stubbornium' },
  halfway: { name: 'Halfway Services', look: 'ring', what: 'Fuel, toilets and regret', thanks: 'zoomium' },
  reading: { name: 'The Reading Room', look: 'ring', what: 'Eleven thousand books and one telescope', thanks: 'iridium' },
  property: { name: 'Lost Property', look: 'farm', what: 'Everything that ever floated off, labelled', thanks: 'gold' },
};

// Attacks on a colony. Corvettes decide how hard a fight is: without one, Kestrels beat almost anything. worth: scales the thanks. from: colonies you must have saved before this kind of call comes in
export const TIERS = {
  light: { name: 'Light', fleet: { fighter: 3, corvette: 1 }, worth: 5.5, from: 0 },
  fair: { name: 'Fair', fleet: { mothership: 1, fighter: 2, corvette: 1 }, worth: 12.5, from: 1 },
  heavy: { name: 'Heavy', fleet: { mothership: 1, fighter: 3, corvette: 1 }, worth: 15, from: 3 },
  severe: { name: 'Severe', fleet: { mothership: 1, fighter: 4, corvette: 1 }, worth: 20, from: 10 },
  // The safety net. Beaten battles bring home nothing, so after one or two defeats the light call is a smaller one, or a player
  // without ships or stores could never climb back: check with tools/campaign.py
  small: { name: 'Small', fleet: { fighter: 2, corvette: 1 }, worth: 4.5, from: Infinity },
  skirmish: { name: 'Tiny', fleet: { fighter: 2 }, worth: 3, from: Infinity },
};
const PLURAL = { mothership: 'Motherships', corvette: 'Corvettes', fighter: 'fighters' }, ONE = { mothership: 'Mothership', corvette: 'Corvette', fighter: 'fighter' };
export const fleetWords = (fleet) => Object.keys(ONE).filter((k) => fleet[k]).map((k) => `${fleet[k]} ${fleet[k] > 1 ? PLURAL[k] : ONE[k]}`).join(', ');

// Only the Brakk come for Earth, and only with a light force: no Mothership, always fewer than you have there, and never more than 5
export function raidFleet(defenders) {
  const n = Math.min(5, Math.max(2, defenders - 1));
  return { corvette: 1, fighter: n - 1 };
}
export const raidMission = (defenders = 5) => ({ kind: 'raid', foe: 'brakk', fleet: raidFleet(defenders), colony: null });

// The first upgrade. The worst possible salvage from the first battle still covers it
export const DRIVE = { cost: { energy: 20, crabonite: 12, kaboomite: 8 }, minHull: 0.25 }; // minHull: the least hull the Mothership may fly out with
export const SOS_TIME = 480;   // seconds at home before a colony stops waiting
// Brakk who notice that you are out. after: colonies saved before it can happen. from, to: seconds into the battle.
// time: seconds until your station falls. guard: extra seconds for every ship you left at home. toll: share of your stores they carry off
export const HOME_RAID = { after: 2, chance: 0.15, from: 20, to: 45, time: 75, guard: 20, toll: 0.25 };
// A saved colony may send something extra: share is compared with what the attackers would drop of it
export const THANKS = { chance: 0.7, share: 1, platinum: 0.3 };
const PER_SHIP = { crabonite: 6, kaboomite: 4, iridium: 1, stubbornium: 6, zoomium: 4, gold: 1.4 }; // as LOOT in lib/state.js
export function thanksFrom(call, rnd = Math.random) {
  if (rnd() > THANKS.chance) return null;
  const r = COLONIES[call.colony].thanks, t = TIERS[call.tier], out = { [r]: Math.max(1, Math.round(PER_SHIP[r] * t.worth * THANKS.share * (0.8 + 0.4 * rnd()))) };
  if (t.worth > 13 && rnd() < THANKS.platinum) out.platinum = 1;
  return out;
}

const pick = (list, rnd) => list[Math.floor(rnd() * list.length)];
// Three calls to choose from: one is always light or easier, and there are always both Brakk and pirates to fight
// rough: 0 to 2, up with every defeat and down with every win
export function makeCalls(assists, rough = 0, rnd = Math.random) {
  const open = Object.keys(TIERS).filter((t) => assists >= TIERS[t].from), names = Object.keys(COLONIES), top = open[open.length - 1];
  const tiers = [['light', 'small', 'skirmish'][rough], open.length > 1 ? pick(open.slice(1), rnd) : 'light', top], first = rnd() < 0.5 ? 'brakk' : 'pirate';
  return tiers.map((tier, i) => {
    const colony = names.splice(Math.floor(rnd() * names.length), 1)[0];
    return { colony, tier, foe: i === 1 || (i === 2 && rnd() < 0.5) ? first : first === 'brakk' ? 'pirate' : 'brakk' };
  });
}
export const validCall = (c) => !!c && Object.hasOwn(COLONIES, c.colony) && Object.hasOwn(TIERS, c.tier) && (c.foe === 'brakk' || c.foe === 'pirate') && !!FACTIONS[c.foe];
export function aidMission(call, assists, safe = false, rnd = Math.random) {
  const raid = !safe && assists >= HOME_RAID.after && rnd() < HOME_RAID.chance;
  return { kind: 'assist', foe: call.foe, fleet: TIERS[call.tier].fleet, colony: call.colony, tier: call.tier, raidAt: raid ? HOME_RAID.from + rnd() * (HOME_RAID.to - HOME_RAID.from) : null };
}
