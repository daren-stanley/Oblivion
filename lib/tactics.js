// Tactics: where a ship in formation (or attacking from above or below) should be, and which side of a ship a shot hits.
// Everything here is in battle space. Ships are the entities made by index.html; numbers are in lib/units.js.
import * as THREE from 'three';
const { FORMATIONS, HEIGHTS, STANCES, ARMOUR, ARC } = await import('./units.js' + new URL(import.meta.url).search); // same version as the page asked for

const V3 = THREE.Vector3, UP = new V3(0, 1, 0);
export const SPACE = { low: -8, high: 11, flat: 41, climb: 7 };  // the battle's limits, and how far a move order climbs or dives
const CLIMB = 0.85;                 // attack angle from above or below, radians: steep enough to hit the top or belly
const SPREAD = { arrow: 2.3, wall: 2.6 };

export const cleanTactics = () => ({ form: 'loose', stance: 'steady', height: 'level' });
export const reach = (s) => Math.min(s.range - 2.2, s.ideal * STANCES[s.stance].ideal); // the distance it likes to fight at

// Which way the ship's nose points, as seen: a Kestrel on its legs turns to face its target
const nose = new V3(), roof = new V3(), back = new V3();
function noseOf(s) {
  nose.copy(s.forward);
  if (s.turn) nose.applyAxisAngle(UP, s.turn);
  return nose;
}
// The side of `s` that a shot flying along `dir` hits
export function sideHit(s, dir) {
  if (s.kind === 'station') return null;
  const f = noseOf(s);
  back.copy(dir).negate().normalize();
  roof.copy(UP).addScaledVector(f, -f.y).normalize();
  const ahead = back.dot(f), over = back.dot(roof);
  if (Math.abs(over) > 0.55 && Math.abs(over) > Math.abs(ahead)) return over > 0 ? 'top' : 'bottom';
  return ahead > 0.5 ? 'front' : ahead < -0.5 ? 'rear' : 'side';
}
// Whether a fighter's guns can reach what lies in direction `dir` (length 1). Anything bigger has turrets
export function bears(s, dir) {
  if (s.kind !== 'fighter') return true;
  const arc = ARC[Math.round(s.modeNow)];
  return arc >= 360 || noseOf(s).dot(dir) >= Math.cos(arc * Math.PI / 360);
}
export const armour = (s, side) => (side ? ARMOUR[s.faction][side] : 1);

// Ships that fly as one: same formation and height, same target. The first is the leader.
// Motherships are too slow to keep up, so they do the same thing on their own
const flies = (s) => s.alive && !s.docking && !s.docked && !s.moveTo;
export function wing(s, ships) {
  if (s.form === 'loose' || s.kind === 'mothership') return [s];
  const w = ships.filter((o) => flies(o) && o.team === s.team && o.form === s.form && o.height === s.height && o.target === s.target && o.kind !== 'mothership' && o.kind !== 'station');
  return w.length ? w.sort((a, b) => !!b.hero - !!a.hero) : [s];
}
// 0 for the leader, then right, left, right, left. row: how far out
const place = (i) => ({ side: i ? (i % 2 ? 1 : -1) : 0, row: Math.ceil(i / 2) });

export const inFormation = (s) => s.form !== 'loose' || s.height !== 'level';

// The point an attacking ship should hold, in `out`. Only for ships where inFormation() is true
const u = new V3(), right = new V3();
export function attackPoint(s, ships, out) {
  const t = s.target, w = wing(s, ships), lead = w[0], i = Math.max(0, w.indexOf(s)), R = reach(s);
  let a = Math.atan2(lead.pos.x - t.pos.x, lead.pos.z - t.pos.z);
  if (s.form === 'arrow' && t.kind !== 'station') { // swing round to the stern, in an arc and not straight through the target
    const f = noseOf(t), d = Math.atan2(-f.x, -f.z) - a;
    a += THREE.MathUtils.clamp(Math.atan2(Math.sin(d), Math.cos(d)), -0.7, 0.7);
  }
  const e = HEIGHTS[s.height].up * CLIMB, { side, row } = place(i);
  u.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); // from the target to the wing
  right.set(Math.cos(a), 0, -Math.sin(a));
  out.copy(t.pos).addScaledVector(u, R + (s.form === 'arrow' ? row * 1.4 : 0));
  out.addScaledVector(right, side * row * (SPREAD[s.form] || 0));
  return keepIn(out);
}
export function keepIn(p) {
  const flat = Math.hypot(p.x, p.z);
  if (flat > SPACE.flat) { p.x *= SPACE.flat / flat; p.z *= SPACE.flat / flat; }
  p.y = THREE.MathUtils.clamp(p.y, SPACE.low, SPACE.high);
  return p;
}

// Where each of these ships goes when they are sent to one point together: [ship, point] pairs
export function moveSlots(list, pt) {
  const mid = new V3();
  for (const s of list) mid.add(s.pos);
  mid.divideScalar(list.length);
  const dir = new V3(pt.x - mid.x, 0, pt.z - mid.z);
  if (dir.lengthSq() < 0.01) dir.set(0, 0, -1);
  dir.normalize();
  const side = new V3(-dir.z, 0, dir.x);
  // The Mothership takes the middle and the rest line up round it
  return [...list].sort((a, b) => (b.kind === 'mothership') - (a.kind === 'mothership') || !!b.hero - !!a.hero).map((s, i, all) => {
    const p = place(i), gap = all[0].kind === 'mothership' ? 4.2 : 2.8;
    const q = pt.clone().addScaledVector(side, p.side * p.row * gap).addScaledVector(dir, s.form === 'wall' ? 0 : -p.row * gap * 0.7);
    q.y = HEIGHTS[s.height].up * SPACE.climb;
    return [s, keepIn(q)];
  });
}
export const next = (table, now) => { const k = Object.keys(table); return k[(k.indexOf(now) + 1) % k.length]; };
export const TACTICS = { form: ['Formation', FORMATIONS], stance: ['Stance', STANCES], height: ['Height', HEIGHTS] };
