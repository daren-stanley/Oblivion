// The Kestrel Mk I: one machine, three modes. The pilot's eye is the origin, forward is -z, metres.
// The cockpit tub swings nose-down round the pilot's eye (jet 0, waddle 25, brawler 90 degrees); the pilot stays upright and level.
import * as THREE from 'three';
import { DESIGNS } from './designs.js';
import { tint, toon, outlined, at, box, cyl, between, plate, basic, loft, limb } from './kit.js';
import { bake } from './bake.js';
import { armParts, HULL, HUL2, MB, MD, MR, GUN, GUN2, GUN3, BLK } from './parts.js';
const V = THREE.Vector3, Q = THREE.Quaternion, G = () => new THREE.Group(), PI = Math.PI, YEL = 0xe2a22b, WHITE = 0xf1efe6, AMBER = 0xffb02e, K = 0.014, KK = 0.008, GUNK = 0.68, FISTK = 0.74, L = 1.78, FK = 1.2, L2 = L * FK, THIGH = 1.58, SHANK = 3.17;   // upper arm, forearm, hip to knee, knee to ankle
const HOOPS = [-0.55, 0.46];   // canopy hoops along the tub. In Brawler the first sits behind the row of screens, the second above the view
export const MODES = ['jet', 'waddle', 'brawler'];

// ---- one number set per mode: jet, waddle, brawler. Angles in degrees, places in metres, when = the part of the change it moves in.
const POSE = {
  tub:   { r: [0, -25, -90], tip: [0, 0, 0.45], back: [0, 0, 0.42], when: [0.05, 0.85] },
  // back: how far the pilot sits behind the tub's pivot. The machine slides forward round him, so his eye stays the origin
  torso: { p: [[0, -0.45, 1.9], [0, -0.4, 1.9], [0, -0.15, 0.85]], r: [0, 6, -90], when: [0.05, 0.85] },
  head:  { z: [-0.62, 0.75, 1.18], y: [-0.12, 0.35, 0.02], r: [90, -6, 90], when: [0.3, 1] },   // in the torso's own space
  spine: { p: [[0, 0.02, 2.05], [0, 0.0, 2.35], [0, -0.12, 1.72]], r: [0, 4, -94], when: [0, 0.7] },
  sh:    { x: [1.45, 2.0, 1.86], y: [-0.27, 0, 0], z: [1.3, 0.7, 0.7], when: [0, 0.7] },
  wing:  { p: [[1.25, -0.02, 2.2], [1.25, 0.05, 2.25], [0.75, 0.5, 1.68]], when: [0, 0.8] },
  waist: { p: [[0, -0.95, 1.2], [0, -0.85, 1.3], [0, -1.45, 1.0]], r: [-90, -78, 0], when: [0, 0.8] },
  hip:   { r: [0, 132, 5], x: [0.5, 0.88, 0.88], when: [0.1, 0.85] },
  knee:  { r: [0, -68, -9], when: [0.15, 0.9] },
  splay: { r: [0, 9, 8], when: [0.2, 0.9] },
  toe:   { r: [-84, 0, 0], when: [0.4, 1] },
  spur:  { r: [82, 0, 0], when: [0.4, 1] },
  tail:  { r: [13, 15, 6], when: [0.1, 0.8] },
  gun:   { p: [[0, -1.75, 1.3], [2.15, -1.75, -1.2], [2.45, -1.95, -0.75]], e: [[0, 0, 0], [-6, 4, 0], [-44, -14, 0]], when: [0.05, 0.95] },
  aim:   { p: [0.72, -0.6, -1.25], e: [0, 0, 0], sh: 0.15 },   // both hands on; sh: shoulders reach forward
  left:  { p: [[0, 0, 0], [-3.0, -1.6, -1.1], [-2.55, -2.45, 0.15]], when: [0, 1] },            // left hand
};
const rad = PI / 180, clamp = (x) => Math.min(1, Math.max(0, x)), ease = (x) => x * x * (3 - 2 * x), mix = (a, b, t) => a + (b - a) * t;

let marks = {};
function mark(txt, w, c = '#26355c') { // painted lettering
  const k = txt + c; if (!marks[k]) { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const g = cv.getContext('2d'); g.fillStyle = c; g.font = '800 116px "Barlow Condensed","Arial Narrow",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, 70); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; marks[k] = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); }
  return new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), marks[k]);
}
const line = (w, h, d) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), basic(0x8b8f93)); // panel line

function wingGeo(s) { // cranked falcon wing with feathered tips and trailing edge. x: out along the span, y: forward
  const g = G(), sh = (pts, d, c, z = 0, k = K) => { const m = plate(pts.map(([x, y]) => [x * s, y]), d, c, k, 0.02); m.rotation.x = -PI / 2; m.position.y = z; return m; }, inner = G(), outer = G();
  g.add(inner); inner.rotation.z = s * 0.14; inner.add(sh([[0, -0.75], [1.8, -0.8], [1.8, 0.62], [0, 1.25]], 0.13, HULL), sh([[0.05, 0.86], [1.8, 0.32], [1.8, 0.65], [0.05, 1.28]], 0.15, MB, -0.01));
  for (let i = 0; i < 4; i++) inner.add(sh([[0.08 + i * 0.44, -0.6], [0.5 + i * 0.44, -0.6], [0.5 + i * 0.44, -1.18 - i * 0.03], [0.3 + i * 0.44, -1.3 - i * 0.03], [0.08 + i * 0.44, -1.1 - i * 0.03]], 0.06, i % 2 ? HUL2 : HULL, 0.02, KK));
  at(outer, s * 1.8, 0, 0, 0, 0, s * -0.24, inner); outer.add(sh([[0, -0.8], [1.35, -1.05], [1.35, 0.12], [0, 0.62]], 0.1, HULL), sh([[0, 0.32], [1.35, -0.14], [1.35, 0.14], [0, 0.64]], 0.12, MB, -0.01), sh([[0.85, -0.95], [1.08, -1.0], [1.08, 0.27], [0.85, 0.36]], 0.14, MR, -0.02));
  for (let i = 0; i < 3; i++) outer.add(sh([[0.02 + i * 0.44, -0.7], [0.44 + i * 0.44, -0.75], [0.44 + i * 0.44, -1.32 - i * 0.08], [0.26 + i * 0.44, -1.42 - i * 0.08], [0.02 + i * 0.44, -1.2 - i * 0.08]], 0.05, i % 2 ? HULL : HUL2, 0.02, KK));
  [[0.14, 2.95, -1.0], [-0.18, 2.75, -1.32], [-0.5, 2.45, -1.58], [-0.8, 2.05, -1.72]].forEach(([y, x1, y1], i) => outer.add(sh([[1.27, y - 0.36], [x1 - 0.24, y1 - 0.2], [x1, y1], [1.27, y]], 0.07, i % 2 ? GUN3 : BLK, 0.01, KK)));
  for (const x of [0.6, 1.2]) at(line(0.02, 0.01, 1.3), s * x, 0.155, 0.02, 0, 0, 0, inner); const n = mark('08', 0.95); at(n, s * 1.0, 0.16, 0.25, -PI / 2, 0, 0, inner);
  at(cyl(0.11, 0.13, 1.1, GUN2, 12, KK), s * 1.8, -0.02, -0.1, PI / 2, 0, 0, inner); at(cyl(0.035, 0.035, 0.9, GUN, 8, KK), s * 1.8, -0.02, -1.0, PI / 2, 0, 0, inner); return g;
}
function toeGeo(len, w = 0.2) { // plated talon pointing to -z: steel knuckles, yellow plates, dark claw
  const g = G(); g.add(loft([{ z: -len * 0.55, w: w * 0.8, h: 0.15, y: -0.09 }, { z: 0.14, w, h: 0.22 }], YEL, KK)); at(cyl(0.17, 0.17, w * 1.75, MD, 12, KK), 0, -0.08, -len * 0.57, 0, 0, PI / 2, g);
  g.add(loft([{ z: -len, w: w * 0.55, h: 0.1, y: -0.17 }, { z: -len * 0.6, w: w * 0.8, h: 0.15, y: -0.1 }], YEL, KK)); g.add(loft([{ z: -len - 0.4, w: 0.025, h: 0.025, y: -0.25 }, { z: -len - 0.15, w: 0.07, h: 0.08, y: -0.15 }, { z: -len + 0.06, w: w * 0.5, h: 0.1, y: -0.16 }], BLK, KK)); return g;
}
function headGeo() { // falcon helmet: hooked brow, amber eyes, dark cheek stripes, two swept feather fins. Neck base at the origin
  const H = G(), k = 0.009; at(cyl(0.2, 0.26, 0.4, GUN2, 14, k), 0, 0.02, 0.05, 0, 0, 0, H); at(box(0.62, 0.12, 0.6, MD, 0.05, k), 0, 0.02, 0.05, 0, 0, 0, H);
  H.add(loft([{ z: -0.46, w: 0.2, h: 0.17, y: 0.44, c: 0.08 }, { z: -0.3, w: 0.32, h: 0.3, y: 0.5 }, { z: 0.1, w: 0.42, h: 0.4, y: 0.6, c: 0.2 }, { z: 0.42, w: 0.34, h: 0.3, y: 0.62, c: 0.16 }, { z: 0.58, w: 0.2, h: 0.16, y: 0.62 }], HULL, k));
  H.add(loft([{ z: -0.7, w: 0.035, h: 0.035, y: 0.74, c: 0.012 }, { z: -0.5, w: 0.17, h: 0.06, y: 0.84 }, { z: -0.15, w: 0.33, h: 0.13, y: 0.92 }, { z: 0.4, w: 0.27, h: 0.12, y: 0.95 }], MB, k)); // hood and hooked brow
  H.add(loft([{ z: -0.5, w: 0.05, h: 0.07, y: 0.93, c: 0.02 }, { z: 0.05, w: 0.07, h: 0.16, y: 1.06 }, { z: 0.62, w: 0.04, h: 0.1, y: 1.08, c: 0.015 }], MR, k)); // crest
  H.add(loft([{ z: -0.58, w: 0.06, h: 0.07, y: 0.28, c: 0.02 }, { z: -0.42, w: 0.17, h: 0.14, y: 0.32 }, { z: -0.1, w: 0.24, h: 0.16, y: 0.3 }], HUL2, k)); at(box(0.09, 0.11, 0.06, MR, 0.02, 0.006), 0, 0.27, -0.55, 0.2, 0, 0, H);
  at(box(0.5, 0.2, 0.1, BLK, 0.03, 0.006), 0, 0.64, -0.36, 0.1, 0, 0, H);
  for (const s of [-1, 1]) { const e = plate([[0.025, -0.06], [0.27, 0.0], [0.3, 0.1], [0.025, 0.03]].map(([x, y]) => [x * s, y]), 0.02, AMBER, 0.004, 0.004); e.children[0].material = basic(0xffc443); at(e, 0, 0.64, -0.455, 0.1, s * -0.24, 0, H); H.add(between((l) => box(0.05, l, 0.11, MB, 0.02, 0.006), [s * 0.29, 0.56, -0.36], [s * 0.2, 0.2, -0.36]));
    at(cyl(0.17, 0.17, 0.12, HUL2, 16, k), s * 0.43, 0.58, 0.12, 0, 0, PI / 2, H); at(cyl(0.09, 0.09, 0.16, MR, 12, 0.006), s * 0.43, 0.58, 0.12, 0, 0, PI / 2, H); }
  return H;
}
function finGeo(s) { const g = G(); for (const [y, l, r, c] of [[0.08, 0.82, 0.95, MB], [-0.02, 0.62, 1.25, HULL]]) { const f = plate([[-0.09, 0], [0.09, 0], [0.05, l * 0.75], [-0.02, l], [-0.08, l * 0.7]], 0.045, c, 0.008, 0.008); at(f, s * 0.03, y, 0, r, s * 0.2, s * -0.3, g); } return g; }

// design: 'kf1' to 'kf4', see designs.js
export function buildKestrel({ cockpit = null, design = 'kf1' } = {}) {
  const D = DESIGNS[design] || DESIGNS.kf1; tint(D.colors); try { return assemble(cockpit, D); } finally { tint(null); }
}
function assemble(cockpit, D) {
  const done = new Set(), named = (g, n) => { g.userData.part = n; return g; };
  const outer = G(), root = G(), N = {}, dyn = (n, par) => { const g = named(G(), n); N[n] = g; (par || root).add(g); return g; }, put = (g, par) => { // a part with this mark's own proportions and extras
    const n = par.userData.part || '', id = n.replace(/\d$/, ''), k = D.size && D.size[id], more = !done.has(n) && D.add && D.add[id]; done.add(n);
    if (k || more) { const o = G(), q = G(); q.add(g); if (k) q.scale.set(...k); o.add(q); if (more) more(o, /1$/.test(n) ? 1 : -1); g = o; }
    par.add(bake(g).out);
  };
  outer.add(root);
  // ---- cockpit tub, in jet attitude, turning about the pilot's eye. One seat wide: 1.24 m outside, 0.95 m inside
  const tub = dyn('tub'); { const g = G(), n = G(), f = G();
    n.add(loft([{ z: -2.3, w: 0.33, h: 0.29, y: -0.55 }, { z: -1.75, w: 0.47, h: 0.4, y: -0.56 }, { z: -1.45, w: 0.55, h: 0.45, y: -0.57 }], HULL, K)); const tip = dyn('tip', tub), h = G();
    h.add(loft([{ z: -3.15, w: 0.04, h: 0.04, y: -0.86, c: 0.015 }, { z: -2.95, w: 0.13, h: 0.1, y: -0.74 }, { z: -2.55, w: 0.25, h: 0.21, y: -0.6 }, { z: -2.1, w: 0.33, h: 0.28, y: -0.55 }], GUN2, K)); at(box(0.34, 0.05, 0.62, MB, 0.02, KK), 0, -0.19, -1.92, 0.17, 0, 0, n);
    for (const s of [-1, 1]) { const w = G(); w.add(loft([{ z: -1.45, w: 0.05, h: 0.42, x: s * 0.51, y: -0.57, c: 0.02 }, { z: -0.6, w: 0.055, h: 0.42, x: s * 0.565, y: -0.6, c: 0.02 }, { z: 0.72, w: 0.055, h: 0.42, x: s * 0.565, y: -0.6, c: 0.02 }], HULL, K)); at(box(0.03, 0.1, 1.5, MB, 0.01, KK), s * 0.625, -0.42, -0.2, 0, 0, 0, w); at(box(0.03, 0.16, 0.24, MR, 0.01, KK), s * 0.6, -0.72, -1.05, 0, s * 0.06, 0, w); const m = mark('08', 0.5); at(m, s * 0.632, -0.7, -0.35, 0, s * PI / 2, 0, w); put(w, dyn('wall' + (s > 0 ? 1 : 0), tub)); }
    g.add(loft([{ z: -1.45, w: 0.52, h: 0.09, y: -0.98 }, { z: 0.72, w: 0.58, h: 0.1, y: -1.02 }], HUL2, K)); at(box(1.1, 0.95, 0.09, HUL2, 0.03, K), 0, -0.6, 0.72, 0, 0, 0, g); put(g, tub); put(n, dyn('nose', tub)); put(h, tip);
    const S = [{ z: -1.5, w: 0.4, h: 0.1, y: -0.17, c: 0.07 }, { z: -1.0, w: 0.48, h: 0.28, y: 0.02, c: 0.18 }, { z: -0.3, w: 0.5, h: 0.37, y: 0.11, c: 0.22 }, { z: 0.25, w: 0.49, h: 0.33, y: 0.07, c: 0.2 }, { z: 0.76, w: 0.38, h: 0.12, y: -0.13, c: 0.08 }], can = dyn('canopy', tub);
    const gl = new THREE.Mesh(loft(S, 0xffffff).children[0].geometry, new THREE.MeshToonMaterial({ color: AMBER, transparent: true, opacity: 0.3, depthWrite: false })); gl.renderOrder = 3; can.add(gl);
    const arch = (z, i) => { const { w, h, y, c } = i; return [[-w, y - h, z], [-w, y + h - c, z], [-w + c, y + h, z], [w - c, y + h, z], [w, y + h - c, z], [w, y - h, z]]; }; const cut = (z) => { const j = S.findIndex((o) => o.z > z), a = S[j - 1], b = S[j], t = (z - a.z) / (b.z - a.z), o = {}; for (const k of ['w', 'h', 'y', 'c']) o[k] = mix(a[k], b[k], t); return o; };
    for (const z of HOOPS) { const p = arch(z, cut(z)); for (let j = 0; j < 5; j++) f.add(between((l) => box(0.04, l + 0.03, 0.05, GUN2, 0.012, 0.005), p[j], p[j + 1])); }
    for (const s of [-1, 1]) f.add(between((l) => box(0.05, l, 0.06, GUN2, 0.015, 0.005), [s * 0.43, -0.24, -1.5], [s * 0.51, -0.22, 0.74])); put(f, dyn('frame', tub)); if (cockpit) tub.add(cockpit.tub); }
  if (cockpit) root.add(cockpit.rig);
  // ---- torso, in jet attitude about its own middle: two intake blocks with a gap for the tub and the stowed head
  const torso = dyn('torso'); { const g = G();
    for (const s of [-1, 1]) { const g = G(); g.add(loft([{ z: -1.45, w: 0.3, h: 0.42, x: s * 0.95, y: -0.1 }, { z: -0.7, w: 0.42, h: 0.56, x: s * 1.04, y: -0.02 }, { z: 0.4, w: 0.48, h: 0.62, x: s * 1.1 }, { z: 1.15, w: 0.42, h: 0.5, x: s * 1.02 }], HULL, K));
      at(box(0.44, 0.52, 0.1, BLK, 0.04, K), s * 0.96, -0.1, -1.47, 0, 0, 0, g); for (let i = 0; i < 3; i++) at(box(0.44, 0.04, 0.12, GUN, 0.01, KK), s * 0.96, -0.26 + i * 0.15, -1.48, 0, 0, 0, g);
      const p = plate([[0.7, -0.85], [1.2, -0.75], [1.36, 0.35], [1.25, 0.95], [0.98, 0.95], [0.7, 0.2]].map(([x, y]) => [x * s, y]), 0.05, MB, KK, 0.012); at(p, 0, 0.6, 0, -PI / 2, 0, 0, g); const q = plate([[0.62, -1.12], [1.32, -1.02], [1.24, -0.84], [0.72, -0.92], [0.62, -0.7]].map(([x, y]) => [x * s, y]), 0.06, MR, KK, 0.012); at(q, 0, 0.58, 0, -PI / 2, 0, 0, g);
      at(box(0.3, 0.05, 0.5, BLK, 0.015, KK), s * 1.12, 0.66, 0.62, 0, s * 0.12, 0, g); for (let i = 0; i < 3; i++) at(box(0.27, 0.03, 0.05, GUN, 0.008, 0.005), s * 1.12, 0.69, 0.47 + i * 0.14, 0, s * 0.12, 0, g); at(line(0.012, 0.8, 0.012), s * 1.47, -0.02, -0.3, 0, 0, 0, g); put(g, dyn('block' + (s > 0 ? 1 : 0), torso)); }
    at(box(1.5, 0.3, 2.4, GUN2, 0.06, K), 0, -0.52, -0.1, 0, 0, 0, g); at(box(0.9, 0.42, 0.4, GUN3, 0.06, K), 0, -0.24, 0.98, 0, 0, 0, g); put(g, torso); }
  { const c = G(); c.add(loft([{ z: -1.4, w: 0.4, h: 0.14, y: 0, c: 0.07 }, { z: -0.8, w: 0.6, h: 0.27, y: 0.05 }, { z: 0.5, w: 0.62, h: 0.26, y: 0.02 }, { z: 1.2, w: 0.42, h: 0.14, y: -0.05 }], HULL, K)); c.add(loft([{ z: -1.3, w: 0.12, h: 0.1, y: 0.1 }, { z: -0.7, w: 0.18, h: 0.12, y: 0.28 }, { z: 1.2, w: 0.09, h: 0.1, y: 0.1 }], MB, KK)); for (const s of [-1, 1]) { at(box(0.12, 0.04, 0.6, MR, 0.012, KK), s * 0.4, 0.27, 0.2, 0, 0, s * -0.35, c); at(cyl(0.15, 0.2, 0.35, GUN3, 14, KK), s * 0.32, -0.02, 1.2, PI / 2, 0, 0, c); } put(c, dyn('spine')); }
  { const H = dyn('head', torso); H.scale.setScalar(0.91); put(headGeo(), H); for (const s of [-1, 1]) { const f = dyn('fin' + (s > 0 ? 1 : 0), H); at(f, s * 0.48, 0.62, 0.16); put(finGeo(s), f); } }
  // ---- shoulders, arms, wings
  const A = armParts(), arm = [], X = (s, S) => S.map((o) => ({ ...o, x: (o.x || 0) * s }));
  for (const s of [-1, 1]) { const i = s > 0 ? 1 : 0, g = G();
    g.add(loft(X(s, [{ z: -0.55, w: 0.4, h: 0.4, x: 0.04, y: 0.04 }, { z: -0.2, w: 0.5, h: 0.5, x: 0.06, y: 0.06 }, { z: 0.35, w: 0.5, h: 0.5, x: 0.06, y: 0.06 }, { z: 0.6, w: 0.36, h: 0.36, x: 0.04, y: 0.02 }]), HULL, K)); at(box(0.62, 0.08, 0.8, MB, 0.03, KK), s * 0.06, 0.55, 0.06, 0, 0, 0, g); at(box(0.26, 0.17, 0.06, AMBER, 0.02, KK), s * 0.06, 0.2, -0.56, 0.1, 0, 0, g); at(box(0.4, 0.1, 0.05, BLK, 0.015, KK), s * 0.06, -0.08, -0.57, 0, 0, 0, g);
    for (let r = 0; r < 2; r++) for (let j = 0; j < 4 - r; j++) { const l = 0.84 - r * 0.2 + (j === 1 ? 0.08 : 0), f = plate([[-0.13, 0], [0.13, 0], [0.13, -l * 0.75], [0, -l], [-0.13, -l * 0.75]], 0.05, r ? MB : j % 2 ? HUL2 : WHITE, KK, 0.01); f.rotation.order = 'YXZ'; at(f, s * (0.56 + r * 0.06), 0.36 + r * 0.12, -0.33 + j * 0.24 + r * 0.11, 0.24 - r * 0.02, s * PI / 2, 0, g); f.rotation.x = -0.24; } // wing-covert plates
    at(cyl(0.3, 0.3, 0.6, MD, 14, K), s * -0.28, 0, 0, 0, 0, PI / 2, g); put(g, dyn('sh' + i));
    const a = { up: named(G(), 'up' + i), fo: named(G(), 'fore' + i), fist: G() }, u = G(), f = G(); u.add(loft([{ z: 0.1, w: 0.22, h: 0.24 }, { z: 0.9, w: 0.27, h: 0.29 }, { z: 1.5, w: 0.22, h: 0.23 }], HUL2, K)); at(box(0.58, 0.1, 0.3, MD, 0.03, KK), 0, 0, 1.2, 0, 0, 0, u); at(cyl(0.25, 0.25, 0.56, MD, 14, K), 0, 0, L, 0, 0, PI / 2, u);
    f.add(loft([{ z: 0.12, w: 0.25, h: 0.27 }, { z: 0.5, w: 0.33, h: 0.36, y: 0.03 }, { z: 1.25, w: 0.35, h: 0.37, y: 0.03 }, { z: 1.48, w: 0.27, h: 0.29 }], HULL, K)); at(box(0.4, 0.06, 0.8, MB, 0.02, KK), 0, 0.4, 0.85, 0, 0, 0, f); f.add(loft([{ z: 1.06, w: 0.355, h: 0.38, y: 0.03 }, { z: 1.18, w: 0.36, h: 0.385, y: 0.03 }], MR, KK)); at(cyl(0.15, 0.17, 0.3, GUN2, 12, KK), 0, 0, 1.55, PI / 2, 0, 0, f); for (let j = 0; j < 3; j++) at(box(0.03, 0.05, 0.3, BLK, 0.01, 0.005), s * 0.35, 0.12 - j * 0.1, 0.8, 0, 0, 0, f);
    put(u, a.up); f.scale.z = FK; put(f, a.fo); { const n = G(), o = a.noz = G(); n.add(at(cyl(0.29, 0.24, 0.34, GUN3, 16, KK), 0, 0, 0, PI / 2, 0, 0)); n.add(at(cyl(0.31, 0.31, 0.07, MD, 16, KK), 0, 0, -0.12, PI / 2, 0, 0)); put(n, o); at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 16), basic(0x9fe8ff)), 0, 0, 0.175, PI / 2, 0, 0, o); a.fo.add(o); } const F = i ? A.fistR : A.fistL, fg = G(); F.position.set(0, i ? 0 : 0, 0); fg.add(F); fg.scale.setScalar(FISTK); put(fg, a.fist); a.fist.children[0].scale.setScalar(FISTK); root.add(a.up, a.fo, a.fist); arm[i] = a; put(wingGeo(s), dyn('wing' + i)); }
  const rifle = dyn('rifle'); put(A.rifle, rifle); rifle.scale.setScalar(GUNK);
  // ---- waist, tail fan, legs
  const W = dyn('waist'); { const g = G(); g.add(limb([{ z: -0.2, w: 0.5, h: 0.42 }, { z: 0.8, w: 0.42, h: 0.38 }, { z: 1.05, w: 0.6, h: 0.42 }], GUN2, K)); for (let i = 0; i < 3; i++) at(box(0.82, 0.09, 0.84, MD, 0.03, KK), 0, -0.2 - i * 0.22, 0, 0, 0, 0, g);
    g.add(limb([{ z: 0.95, w: 0.62, h: 0.44 }, { z: 1.4, w: 0.55, h: 0.48 }, { z: 1.85, w: 0.2, h: 0.28 }], HULL, K)); at(cyl(0.25, 0.25, 1.7, MD, 14, K), 0, -1.4, 0, 0, 0, PI / 2, g); put(g, W); }
  for (let i = 0; i < 5; i++) { const f = dyn('tail' + i, W), g = G(), w = 0.17, l = 2.0 - Math.abs(i - 2) * 0.16, pl = (y0, y1, c, a = w) => g.add(plate([[-a, -y1], [a, -y1], [a, -y0], [-a, -y0]], 0.05, c, KK, 0.012)); f.position.set((i - 2) * 0.08, -1.1, 0.5 + (2 - Math.abs(i - 2)) * 0.065); pl(0, l * 0.66, i % 2 ? MB : HUL2); pl(l * 0.66, l * 0.86, BLK); g.add(plate([[-w, -l * 0.86], [-w * 0.4, -l], [w * 0.4, -l], [w, -l * 0.86]], 0.05, WHITE, KK, 0.012)); put(g, f); }
  for (const s of [-1, 1]) { const i = s > 0 ? 1 : 0, T = dyn('thigh' + i, W), a = G(), x = (S) => X(s, S); T.position.set(s * 0.88, -1.4, 0); T.rotation.order = 'ZXY';
    a.add(limb([{ z: -0.25, w: 0.28, h: 0.34 }, { z: 0.35, w: 0.37, h: 0.44 }, { z: 1.27, w: 0.3, h: 0.33 }], HULL, K)); a.add(limb(x([{ z: -0.42, w: 0.3, h: 0.42, x: 0.1 }, { z: 0.35, w: 0.38, h: 0.52, x: 0.1 }, { z: 0.75, w: 0.3, h: 0.48, x: 0.12 }]), HULL, K)); at(box(0.42, 0.42, 0.06, BLK, 0.02, KK), s * 0.1, -0.1, -0.5, -0.12, 0, 0, a); for (let j = 0; j < 3; j++) at(box(0.42, 0.04, 0.08, GUN, 0.01, 0.005), s * 0.1, 0.02 - j * 0.12, -0.51 + j * 0.006, -0.12, 0, 0, a); at(box(0.07, 0.5, 0.44, MB, 0.02, KK), s * 0.48, -0.15, 0, 0, 0, 0, a); at(cyl(0.28, 0.28, 0.72, MD, 16, K), 0, -THIGH, 0, 0, 0, PI / 2, a); put(a, T);
    { const d = G(); d.add(limb(x([{ z: 0.1, w: 0.56, h: 0.3, x: 0.06 }, { z: 1.0, w: 0.6, h: 0.3, x: 0.1 }, { z: THIGH, w: 0.6, h: 0.26, x: 0.1 }]), HUL2, KK)); put(d, dyn('doorT' + i, T)); }
    const S = dyn('shank' + i, T), b = G(); S.position.set(0, -THIGH, 0); b.scale.y = SHANK / 2.6;
    b.add(limb(x([{ z: 0.06, w: 0.3, h: 0.32, y: 0.03 }, { z: 0.6, w: 0.42, h: 0.5, x: 0.03, y: 0.12 }, { z: 1.75, w: 0.56, h: 0.68, x: 0.06, y: 0.14 }, { z: 2.35, w: 0.5, h: 0.58, x: 0.04, y: 0.05 }]), HULL, K)); b.add(limb([{ z: -0.42, w: 0.17, h: 0.08, y: -0.33 }, { z: 0.05, w: 0.29, h: 0.13, y: -0.35 }, { z: 0.8, w: 0.2, h: 0.08, y: -0.45 }], MB, KK));
    b.add(limb(x([{ z: 0.7, w: 0.06, h: 0.3, x: 0.46, y: 0.2, c: 0.03 }, { z: 1.7, w: 0.07, h: 0.5, x: 0.62, y: 0.22, c: 0.03 }, { z: 2.25, w: 0.06, h: 0.36, x: 0.56, y: 0.12, c: 0.03 }]), MB, KK)); b.add(limb(x([{ z: 1.95, w: 0.565, h: 0.66, x: 0.055, y: 0.115 }, { z: 2.08, w: 0.55, h: 0.64, x: 0.05, y: 0.1 }]), MR, KK));
    for (let j = 0; j < 3; j++) at(box(0.3, 0.05, 0.06, BLK, 0.012, KK), 0, -1.15 - j * 0.13, -0.46 - j * 0.02, 0.14, 0, 0, b); { const f = plate([[0, 0], [0.75, 0.6], [0.8, 1.0], [0, 1.15]], 0.07, MB, KK, 0.015), r = plate([[0.5, 0.42], [0.77, 0.62], [0.82, 1.0], [0.55, 1.05]], 0.09, MR, KK, 0.015); at(f, s * 0.3, -1.75, 0.68, 0, -PI / 2 + s * 0.4, 0, b); at(r, s * 0.3, -1.75, 0.68, 0, -PI / 2 + s * 0.4, 0, b); r.translateZ(-0.01); }
    { const d = G(); d.add(limb(x([{ z: -0.05, w: 0.6, h: 0.26, x: 0.1 }, { z: 1.0, w: 0.6, h: 0.34, x: 0.1, y: 0.08 }, { z: 2.1, w: 0.56, h: 0.4, x: 0.06, y: 0.1 }]), HUL2, KK)); put(d, dyn('doorS' + i, S)); }
    at(cyl(0.42, 0.36, 0.3, GUN3, 16, K), 0, -2.44, 0.03, 0, 0, 0, b); put(b, S); const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.27, 0.02, 16), basic(0x9fe8ff)); at(glow, 0, -SHANK, 0.03, 0, 0, 0, S); N['glow' + i] = glow;
    const F = dyn('foot' + i, S), an = G(); F.position.set(0, -SHANK, 0); at(box(0.4, 0.4, 0.42, MD, 0.06, K), 0, -0.24, 0, 0, 0, 0, an); at(cyl(0.2, 0.2, 0.62, GUN, 12, KK), 0, -0.3, 0, 0, 0, PI / 2, an); put(an, dyn('ankle' + i, F));
    for (const [n, x, z, y, l, w] of [['toeA', -0.25, -0.14, 0.24, 0.85, 0.17], ['toeC', 0, -0.2, 0, 1.0, 0.17], ['toeB', 0.25, -0.14, -0.24, 0.85, 0.17], ['spur', 0, 0.2, PI, 0.5, 0.17]]) { const h = G(); at(h, x, -0.38, z, 0, y, 0, F); put(toeGeo(l, w), dyn(n + i, h)); } }

  // ---- posing. m: 0 jet, 1 waddle, 2 brawler, anything between is mid-change. aim: 0 rifle low, 1 on target
  const v = (q, a) => q.set(...a), p0 = new V(), p1 = new V(), hand = new V(), S = new V(), H = new V(), E = new V(), dir = new V(), pole = new V(), q0 = new Q(), q1 = new Q(), eu = new THREE.Euler(), m4 = new THREE.Matrix4(), UP = new V(0, 1, 0), HR = new V(0, -0.52, 0.45).multiplyScalar(GUNK), HL = new V(0, -0.62, -0.57).multiplyScalar(GUNK), FLIP = new Q().setFromAxisAngle(UP, PI);
  const seg = (o, a, b) => { o.position.copy(a); if (Math.abs(b.y - a.y) > 0.98 * a.distanceTo(b)) UP.set(0, 0, -1); m4.lookAt(b, a, UP); UP.set(0, 1, 0); o.quaternion.setFromRotationMatrix(m4); };
  const wingQ = [-1, 1].map((s) => { const d = new V(s * 0.4, -0.9, 0.14).normalize(), l = new V(s * 0.9, 0.4, 0); l.addScaledVector(d, -l.dot(d)).normalize(); const x = d.clone().multiplyScalar(s), z = l.clone().negate(), y = z.clone().cross(x); return [new Q(), new Q().setFromEuler(new THREE.Euler(0, s * -0.38, s * 0.14, 'YXZ')), new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z))]; });
  // act: a pose from moves.js on top of the plain one, felt from WADDLE (not at all) to Brawler (fully). act.tilt is for whoever holds the machine
  function set(m, aim = 0, act = null) {
    m = Math.min(2, Math.max(0, m)); const i = Math.min(1, Math.floor(m)), f = m - i, P = POSE, T = (c) => ease(clamp((f - c.when[0]) / (c.when[1] - c.when[0]))), num = (c, a = c.r) => mix(a[i], a[i + 1], T(c)), pos = (c, o) => o.lerpVectors(v(p0, c.p[i]), v(p1, c.p[i + 1]), T(c)), ak = aim * clamp(m - 1), A = act, b = act ? ease(clamp(m - 1)) : 0;
    tub.rotation.x = num(P.tub) * rad; N.tip.position.z = num(P.tub, P.tub.tip); pos(P.torso, torso.position); torso.rotation.x = num(P.torso) * rad; N.head.position.set(0, num(P.head, P.head.y), num(P.head, P.head.z)); N.head.rotation.x = num(P.head) * rad; pos(P.spine, N.spine.position); N.spine.rotation.x = num(P.spine) * rad;
    N.head.rotation.y = 0; if (b) { N.head.rotation.x += (A.head[1] - A.tilt[0] * 0.8) * b * rad; N.head.rotation.y = (A.head[0] - A.tilt[1]) * b * rad; }
    for (const j of [0, 1]) { N['fin' + j].scale.setScalar(Math.max(0.01, i ? 1 : T(P.head))); } N.head.visible = m > 0.12; const back = num(P.tub, P.tub.back); root.position.z = -back; if (cockpit) { cockpit.set(num(P.tub, [0, 0.25, 1])); cockpit.rig.position.z = back; }
    pos(P.waist, W.position); W.rotation.x = num(P.waist) * rad; W.rotation.y = b ? A.waist[0] * b * rad : 0; W.rotation.z = b ? A.waist[1] * b * rad : 0; const hip0 = num(P.hip), kn0 = num(P.knee), sp0 = num(P.splay); for (let j = 0; j < 5; j++) N['tail' + j].rotation.z = (j - 2) * num(P.tail) * rad;
    for (const s of [-1, 1]) { const j = s > 0 ? 1 : 0, hip = hip0 + (b && A.hip[j] * b), kn = kn0 + (b && A.knee[j] * b), sp = sp0 + (b && A.splay[j] * b), ls = b && A.loose[j] * b; N['thigh' + j].position.x = s * num(P.hip, P.hip.x); { const o = i ? 0 : 1 - T(P.hip); for (const n of ['doorT', 'doorS']) { N[n + j].visible = o > 0.02; N[n + j].scale.x = mix(0.4, 1, o); } } N['thigh' + j].rotation.set(hip * rad, 0, s * sp * rad); N['shank' + j].rotation.x = kn * rad;
      const jt = i ? 0 : 1 - T(P.toe); N['foot' + j].rotation.set(mix(-(num(P.waist) + hip + kn) * rad * (1 - jt), -0.6, ls), 0, -s * sp * rad * (1 - jt) * (1 - ls)); N['ankle' + j].visible = jt < 0.6; N['glow' + j].visible = m < 1.6; for (const t of ['toeA', 'toeB', 'toeC']) N[t + j].rotation.x = num(P.toe) * rad; N['toeC' + j].visible = jt < 0.9; N['spur' + j].rotation.x = -num(P.spur) * rad;
      N['sh' + j].position.set(s * num(P.sh, P.sh.x), num(P.sh, P.sh.y), num(P.sh, P.sh.z)).applyEuler(torso.rotation).add(torso.position); N['sh' + j].position.z -= ak * P.aim.sh; N['sh' + j].rotation.z = b ? s * A.shrug[j] * b * rad : 0; const w = N['wing' + j]; pos(P.wing, w.position); w.position.x *= s; w.quaternion.slerpQuaternions(wingQ[j][i], wingQ[j][i + 1], T(P.wing)); if (b) w.quaternion.slerp(wingQ[j][1], A.flare[0] * b * 0.62); }
    const gun = P.gun, ge = (a, q) => q.setFromEuler(eu.set(a[0] * rad, a[1] * rad, a[2] * rad, 'YXZ')); pos(gun, rifle.position); rifle.quaternion.slerpQuaternions(ge(gun.e[i], q0), ge(gun.e[i + 1], q1), T(gun)); const one = b && A.one[0] * b; if (ak) { v(p0, P.aim.p); if (one) p0.lerp(p1.set(2.1, -0.35, -1.75), one); rifle.position.lerp(p0, ak); rifle.quaternion.slerp(b ? ge([-A.tilt[0] * b, -A.tilt[1] * b, 0], q0) : ge(P.aim.e, q0), ak); }
    const two = ak * (1 - one);
    for (const s of [-1, 1]) { const j = s > 0 ? 1 : 0, a = arm[j], t = ease(f), jet = i ? 0 : 1 - t; S.copy(N['sh' + j].position); hand.set(S.x + s * 0.13, S.y - 0.1, S.z + L + L2); // stowed straight back in the jet
      if (j) H.copy(HR).applyQuaternion(rifle.quaternion).add(rifle.position); else H.lerpVectors(v(p0, P.left.p[Math.max(1, i)]), v(p1, P.left.p[i + 1]), t); if (!j && b) H.lerp(p0.set(A.left[0], A.left[1], A.left[2]), b); if (jet) { H.lerp(hand, jet); H.x += s * Math.sin(t * PI) * 0.8; H.y -= Math.sin(t * PI) * 0.7; } if (!j && two) H.lerp(p0.copy(HL).applyQuaternion(rifle.quaternion).add(rifle.position), two);
      dir.copy(H).sub(S); const want = dir.length(), d = Math.min(want, (L + L2) * mix(0.995, 0.99995, jet)), u = (d * d + L * L - L2 * L2) / (2 * d); dir.divideScalar(want); H.copy(S).addScaledVector(dir, d); const h = Math.sqrt(Math.max(0, L * L - u * u)); pole.set(s * 0.45, -0.5, 1); if (!j) pole.lerp(p0.set(-0.3, -1, -0.8), two); pole.addScaledVector(dir, -pole.dot(dir)).normalize(); E.copy(S).addScaledVector(dir, u).addScaledVector(pole, h); seg(a.up, S, E); seg(a.fo, E, H);
      q0.copy(a.fo.quaternion).multiply(FLIP); a.fist.quaternion.copy(q0); if (j) a.fist.quaternion.slerp(rifle.quaternion, 1 - jet); else if (two) a.fist.quaternion.slerp(rifle.quaternion, two); if (!j) a.miss = want - d; a.fist.position.copy(H).addScaledVector(p0.set(0, 0, 1).applyQuaternion(a.fo.quaternion), -0.7 * jet); a.fist.visible = jet < 0.8; a.noz.visible = jet > 0.4; a.noz.position.z = mix(1.4, 2.0, clamp(jet * 2.5 - 1.5)); }
  }
  const footY = () => { outer.updateMatrixWorld(true); return Math.min(...[0, 1].map((j) => N['foot' + j].getWorldPosition(p0).y)) - 0.62 * outer.scale.y; }; // height of the soles, waddle and brawler
  const inside = (on) => { N.canopy.visible = N.torso.visible = N.spine.visible = !on; if (cockpit) cockpit.pilot.visible = !on; };
  set(2); const arm1 = (on) => { arm[1].up.visible = arm[1].fo.visible = on; if (!on) arm[1].fist.visible = false; }; // hide the right arm for a cutaway
  return { root: outer, set, arm, footY, inside, arm1, nodes: N, size: { upper: L, fore: L2, thigh: THIGH, shank: SHANK, rifle: GUNK, gripR: HR, gripL: HL } }; // size: for a game that moves arms and legs itself
}
