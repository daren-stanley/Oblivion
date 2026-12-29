// How a Brawler carries itself. The better the pilot and the machine, the bolder the poses and the quicker the changes.
//   const mv = createMover(tier);  k.set(m, aim, mv.tick(dt, { bank, kick }))   tier 0 Rookie, 1 Trained, 2 Ace
// Numbers are added to the plain standing pose in kestrel.js, in degrees and metres. In pairs the left side comes first.
//   hip, knee, splay: + lifts the thigh forward, - bends the knee, + swings the leg out.  loose: 0 the sole stays level, 1 the toes hang
//   waist: turn and tip of the hips.  head: turn and nod.  shrug: shoulder plates up.  flare: 0 wings folded as a cape, 1 thrown open
//   one: 1 fires one-handed, so the left hand is free to go to `left`.  tilt: pitch (- leans forward), turn and roll of the whole machine
const NAMES = { hip: 2, knee: 2, splay: 2, loose: 2, waist: 2, head: 2, shrug: 2, flare: 1, one: 1, left: 3, tilt: 3 }, REST = { left: [-2.55, -2.45, 0.15] };
const P = (o) => Object.entries(NAMES).flatMap(([k, n]) => (o[k] === undefined ? REST[k] || Array(n).fill(0) : [].concat(o[k])));
export const TIERS = [
  { name: 'Rookie', hold: [4, 7], snap: 14, ease: 0.95, sway: 0.5, poses: [ // feet apart, both hands on the rifle, trying to remember the manual
    P({ hip: [10, -6], knee: [-12, -4], splay: [3, 5], waist: [10, 0], tilt: [-4, 0, 0] }),
    P({ hip: [-8, 14], knee: [-6, -18], splay: [5, 3], waist: [-10, 0], tilt: [-6, 0, 2] }) ] },
  { name: 'Trained', hold: [2.4, 4.2], snap: 34, ease: 0.72, sway: 1, poses: [ // knows that nothing in space needs to stand
    P({ hip: [58, -20], knee: [-84, -26], splay: [2, 8], loose: [0.6, 0.9], waist: [16, 5], head: [0, 0], shrug: [6, 0], flare: 0.35, tilt: [-13, 0, 7] }),
    P({ hip: [24, 46], knee: [-62, -78], splay: [14, 6], loose: [0.7, 0.4], waist: [-16, -5], shrug: [0, 8], flare: 0.45, tilt: [8, 0, -15] }),
    P({ hip: [-24, 34], knee: [-34, -30], splay: [12, 10], loose: [1, 0.5], waist: [-12, 4], flare: 0.4, tilt: [-20, 0, -6] }) ] },
  { name: 'Ace', hold: [1.3, 2.6], snap: 62, ease: 0.6, sway: 1.5, poses: [ // showing off, and hitting things anyway
    P({ hip: [22, -34], knee: [-82, -20], splay: [10, 16], loose: [1, 1], waist: [14, 6], head: [-8, 0], shrug: [22, 4], flare: 0.95, one: 1, left: [-4.1, -0.9, 2.6], tilt: [-40, 0, 13] }),
    P({ hip: [82, -14], knee: [-112, -44], splay: [4, 10], loose: [1, 0.9], waist: [-26, 8], head: [6, 0], shrug: [26, 0], flare: 1, one: 1, left: [-4.6, 1.3, 0.2], tilt: [9, 30, -20] }),
    P({ hip: [-46, 66], knee: [-28, -70], splay: [16, 8], loose: [1, 0.7], waist: [-18, -6], shrug: [10, 10], flare: 0.7, one: 1, left: [-3.4, -2.3, 2.3], tilt: [-22, -24, -12] }),
    P({ hip: [50, 16], knee: [-30, -84], splay: [18, 6], loose: [0.9, 1], waist: [20, -8], shrug: [12, 18], flare: 0.85, tilt: [24, 0, 24] }) ] },
];
// pilot: level 1 to 10. ace: a hero. mark: 1 for the KF-1, 2 for the KF-2 ...
export const tierOf = (pilot = 1, ace = false, mark = 1) => { const n = pilot - 1 + (ace ? 2 : 0) + (mark - 1) * 2; return n >= 5 ? 2 : n >= 2 ? 1 : 0; };

const SLOTS = {}; { let i = 0; for (const [k, n] of Object.entries(NAMES)) { SLOTS[k] = [i, i + n]; i += n; } }
export function createMover(tier = 0, rnd = Math.random) {
  let T = TIERS[tier], at = 0, left = 0, t = rnd() * 9, kick = 0, bank = 0, still = false;
  const now = Float32Array.from(T.poses[0]), v = new Float32Array(now.length), act = { n: 0 };
  for (const k in SLOTS) act[k] = now.slice(...SLOTS[k]);
  return {
    act, get pose() { return at; }, get tier() { return TIERS.indexOf(T); },
    set tier(n) { T = TIERS[n]; at = 0; left = 0; },
    hold(i) { still = i !== null; if (still) { at = i; now.set(T.poses[i]); v.fill(0); } },   // for pictures
    // bank: -1 to 1, drifting sideways. kick: true on a shot, false otherwise
    tick(dt, { bank: b = 0, kick: k = false } = {}) {
      dt = Math.min(dt, 0.05); t += dt;
      if (!still && (left -= dt) <= 0) { left = T.hold[0] + rnd() * (T.hold[1] - T.hold[0]); at = (at + 1 + Math.floor(rnd() * (T.poses.length - 1))) % T.poses.length; }
      const goal = T.poses[at], c = 2 * T.ease * Math.sqrt(T.snap); // a spring: the bolder tiers overshoot a little
      if (!still) for (let i = 0; i < now.length; i++) { v[i] += ((goal[i] - now[i]) * T.snap - v[i] * c) * dt; now[i] += v[i] * dt; }
      if (k) kick = 1; kick *= Math.exp(-dt * 9); bank += (b - bank) * Math.min(1, dt * 3);
      for (const n in SLOTS) { const [a] = SLOTS[n], o = act[n]; for (let i = 0; i < o.length; i++) o[i] = now[a + i]; }
      const s = still ? 0 : T.sway;
      act.tilt[0] += Math.sin(t * 1.3) * 1.6 * s + kick * 3 * (0.6 + s * 0.6); act.tilt[2] += Math.sin(t * 0.9 + 1) * 2 * s - bank * (6 + 9 * s);
      act.hip[0] += Math.sin(t * 1.1) * 3 * s; act.hip[1] += Math.sin(t * 1.1 + 2) * 3 * s; act.knee[0] -= (1 + Math.sin(t * 1.4)) * 2 * s; act.knee[1] -= (1 + Math.sin(t * 1.2 + 1)) * 2 * s;
      act.flare[0] = Math.max(0, Math.min(1, act.flare[0] + Math.sin(t * 1.7) * 0.04 * s)); act.one[0] = Math.max(0, Math.min(1, act.one[0])); act.n++;
      return act;
    },
  };
}
