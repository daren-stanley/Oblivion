// The Kestrel Mk I: one machine, three modes. The pilot's eye is the origin, forward is -z, metres.
// The seat never moves or tips in any mode: the machine folds round the pilot. That keeps it comfortable in VR.
import * as THREE from 'three';
import { toon, outlined, at, box, cyl, between, plate, basic, loft, limb } from './kit.js';
import { bake } from './bake.js';
import { head, armParts, HULL, HUL2, MB, MD, MR, GUN, GUN2, GUN3, BLK } from './parts.js';
const V = THREE.Vector3, Q = THREE.Quaternion, G = () => new THREE.Group(), PI = Math.PI, YEL = 0xe2a22b, WHITE = 0xf1efe6, K = 0.02;
export const MODES = ['jet', 'waddle', 'brawler'];

// ---- one number set per mode. Angles in degrees; [x, y, z] in metres.
const POSE = {
  nose:   { p: [[0, -1.3, -2.2], [0, -1.3, -2.2], [0, -2.0, -2.0]], r: [0, 0, -97], tip: [-1.35, -1.35, -0.3], when: [0, 0.55] },
  head:   { p: [[0, -2.7, 3.0], [0, -1.75, 2.3], [0, -0.6, 0.3]], when: [0.3, 1] },
  mantle: { p: [[0, -1.3, 0.75], [0, -0.95, 0.5], [0, 0, 0]], when: [0.2, 0.9] },
  sh:     { p: [[0.65, -0.75, 0.25], [0.3, -0.35, 0.1], [0, 0.3, 0]], when: [0.1, 0.7] },   // shoulders: how far in, down and back
  wing:   { p: [[1.35, -0.32, 1.1], [1.35, -0.3, 1.1], [1.15, -0.25, 2.15]], when: [0, 0.8] },
  waist:  { r: [-90, -78, 0], when: [0, 0.75] },
  hip:    { r: [0, 128, 7], when: [0.1, 0.85] },
  knee:   { r: [0, -72, -11], when: [0.15, 0.9] },
  splay:  { r: [0, 9, 7], when: [0.2, 0.9] },
  toe:    { r: [-84, 0, 0], when: [0.4, 1] },
  spur:   { r: [82, 0, 0], when: [0.4, 1] },
  tail:   { r: [15, 17, 5], when: [0.1, 0.8] },
  arm:    { len: [2.35, 3.1, 3.5], when: [0, 1] },
  gun:    { p: [[0, -3.0, 1.0], [2.5, -2.55, -2.6], [0.75, -2.45, -3.0]], e: [[0, 0, 0], [-4, 3, 0], [-13, 34, 0]], when: [0.05, 0.95] },
  aim:    { p: [1.5, -1.45, -3.6], e: [0, 12, 0] },
};
const rad = PI / 180, clamp = (x) => Math.min(1, Math.max(0, x)), ease = (x) => x * x * (3 - 2 * x), mix = (a, b, t) => a + (b - a) * t;

function wingGeo(s) { // cranked, pointed falcon wing. x: out along the span, y: forward
  const g = G(), k = K, shape = (pts, d, c, z = 0) => { const m = plate(pts.map(([x, y]) => [x * s, y]), d, c, k, 0.03); m.rotation.x = -PI / 2; m.position.y = z; return m; };
  const inner = G(), outer = G(); g.add(inner); inner.rotation.z = s * 0.2; inner.add(shape([[0, -1.5], [2.5, -1.1], [2.5, 1.0], [0, 1.5]], 0.16, HULL), shape([[0.15, 0.95], [2.5, 0.62], [2.5, 1.02], [0.15, 1.46]], 0.18, MB, -0.01));
  at(outer, s * 2.5, 0, 0, 0, 0, s * -0.32, inner); outer.add(shape([[0, -1.1], [1.7, -1.35], [1.7, 0.45], [0, 1.0]], 0.13, HULL), shape([[0, 0.62], [1.7, 0.1], [1.7, 0.47], [0, 1.02]], 0.15, MB, -0.01), shape([[0.9, -1.25], [1.25, -1.32], [1.25, 0.6], [0.9, 0.72]], 0.19, MR, -0.03));
  [[1.72, 0.45, 3.7, -1.1], [1.72, 0.0, 3.35, -1.5], [1.72, -0.45, 2.9, -1.8], [1.72, -0.9, 2.4, -1.85]].forEach(([x, y, x1, y1], i) => outer.add(shape([[x - 0.1, y - 0.47], [x1 - 0.3, y1 - 0.3], [x1, y1], [x - 0.1, y]], 0.09, i % 2 ? GUN3 : BLK, 0.01))); // feather tips
  at(cyl(0.16, 0.2, 1.5, GUN2, 12, k), s * 2.5, -0.02, -0.1, PI / 2, 0, 0, inner); at(cyl(0.05, 0.05, 1.3, GUN, 8, 0.012), s * 2.5, -0.02, -1.4, PI / 2, 0, 0, inner);
  return g;
}
function toeGeo(len) { // yellow falcon toe with a dark claw, pointing to -z
  const g = G(); g.add(loft([{ z: -len, w: 0.15, h: 0.13, y: -0.12 }, { z: -len * 0.5, w: 0.22, h: 0.2, y: -0.06 }, { z: 0.16, w: 0.24, h: 0.25 }], YEL, 0.018));
  g.add(loft([{ z: -len - 0.42, w: 0.03, h: 0.03, y: -0.22 }, { z: -len + 0.06, w: 0.12, h: 0.11, y: -0.1 }], BLK, 0.012)); return g;
}

export function buildKestrel({ cockpit = null } = {}) {
  const root = G(), N = {}, dyn = (n, par) => { const g = G(); N[n] = g; (par || root).add(g); return g; }, model = (g, par) => { par.add(bake(g).out); };
  const k = K, kk = 0.011;
  // ---- torso: a tub round the seat, chest shelf ahead, back plate behind
  { const T = G(), B = G(); // B: the part that wraps the seat, hidden when you look out from inside
    B.add(loft([{ z: -2.5, w: 0.95, h: 0.42, y: -1.42 }, { z: -1.5, w: 1.35, h: 0.72, y: -1.35 }, { z: 0.6, w: 1.6, h: 0.86, y: -1.4 }, { z: 2.1, w: 1.35, h: 0.68, y: -1.3 }], HULL, k));
    B.add(loft([{ z: 0.95, w: 0.8, h: 0.3, y: -0.5 }, { z: 1.5, w: 0.85, h: 0.42, y: -0.55 }, { z: 2.2, w: 0.6, h: 0.3, y: -0.75 }], MB, k)); // spine behind the seat
    at(box(3.2, 0.5, 1.5, HULL, 0.12, k), 0, -1.55, -1.95, 0.18, 0, 0, T); at(box(1.0, 0.1, 1.2, MB, 0.03, k), 0, -1.27, -2.0, 0.18, 0, 0, T); // chest shelf, as seen over the dash
    for (const s of [-1, 1]) { at(box(0.8, 0.12, 0.7, BLK, 0.03, k), s * 1.05, -1.3, -2.05, 0.18, 0, 0, T); at(box(0.1, 0.5, 1.9, MR, 0.03, kk), s * 1.62, -1.35, 0.3, 0, 0, 0, B); at(box(0.5, 0.24, 0.1, GUN3, 0.02, kk), s * 1.15, -1.6, -2.72, 0.18, 0, 0, T); at(box(0.75, 0.75, 0.5, GUN2, 0.08, k), s * 0.95, -1.3, 2.2, 0, 0, 0, T); }
    model(T, root); model(B, dyn('body')); }
  // ---- canopy glass, frame and pilot (hidden when you sit inside)
  { const C = dyn('canopy'), f = G(), glassM = new THREE.MeshToonMaterial({ color: 0x5cc4e8, transparent: true, opacity: 0.38, depthWrite: false }), S = [{ z: -1.75, w: 0.5, h: 0.05, y: -0.72 }, { z: -0.95, w: 0.72, h: 0.45, y: -0.42, c: 0.22 }, { z: -0.1, w: 0.82, h: 0.72, y: -0.15, c: 0.34 }, { z: 0.65, w: 0.78, h: 0.62, y: -0.2, c: 0.3 }, { z: 1.25, w: 0.6, h: 0.3, y: -0.42, c: 0.16 }];
    const g = loft(S, 0xffffff).children[0].geometry, gl = new THREE.Mesh(g, glassM); gl.renderOrder = 3; C.add(gl);
    const pts = (i) => { const { z, w, h, y, c } = S[i]; return [[-w, -0.6, z], [-w, y + h - c, z], [-w + c, y + h, z], [w - c, y + h, z], [w, y + h - c, z], [w, -0.6, z]]; };
    for (const i of [1, 3]) { const p = pts(i); for (let j = 0; j < 5; j++) f.add(between((l) => box(0.07, l + 0.05, 0.09, GUN2, 0.02, kk), p[j], p[j + 1])); }
    const P = dyn('pilot', C), h = G(); at(outlined(new THREE.SphereGeometry(0.15, 14, 10), toon(WHITE), 0.008), 0, 0.02, 0.03, 0, 0, 0, h); at(box(0.2, 0.1, 0.12, 0x23404e, 0.03, 0.006), 0, 0.01, -0.1, 0, 0, 0, h); at(box(0.05, 0.05, 0.26, MR, 0.01, 0.005), 0, 0.17, 0.03, 0, 0, 0, h);
    at(box(0.44, 0.5, 0.26, 0x4c5b3d, 0.08, 0.008), 0, -0.4, 0.1, 0, 0, 0, h); for (const s of [-1, 1]) h.add(between((l) => box(0.12, l, 0.12, 0x4c5b3d, 0.04, 0.007), [s * 0.26, -0.25, 0.05], [s * 0.4, -0.45, -0.32])); at(box(0.5, 0.95, 0.14, GUN3, 0.05, 0.01), 0, -0.3, 0.32, 0, 0, 0, h);
    model(f, C); model(h, P); if (!cockpit) { const d = G(); at(box(1.2, 0.3, 0.3, GUN3, 0.08, kk), 0, -0.55, -0.85, 0, 0, 0, d); model(d, C); } }
  if (cockpit) { N.cockpit = cockpit; root.add(cockpit); }
  // ---- head on its neck, plus the collar that carries it
  { const H = dyn('head'), g = G(); g.add(head()); model(g, H);
    const M = dyn('mantle'), c = G(); // hunched falcon shoulders: closes the gap between head, back and shoulders
    c.add(limb([{ z: -1.45, w: 0.62, h: 0.42, y: 1.2 }, { z: -0.8, w: 1.15, h: 0.55, y: 1.45 }, { z: 0.1, w: 1.45, h: 0.55, y: 1.6 }, { z: 0.8, w: 1.2, h: 0.4, y: 1.7 }], HULL, k)); c.add(limb([{ z: -1.35, w: 0.3, h: 0.3, y: 1.42 }, { z: -0.7, w: 0.42, h: 0.42, y: 1.72 }, { z: 0.7, w: 0.36, h: 0.36, y: 1.95 }], MB, k));
    for (const s of [-1, 1]) { at(box(0.5, 0.12, 0.7, MR, 0.03, kk), s * 1.0, 0.62, 1.42, 0, 0, s * -0.75, c); at(cyl(0.2, 0.24, 0.5, GUN2, 12, kk), s * 0.8, -0.1, 2.2, PI / 2 + 0.2, 0, 0, c); } model(c, M); }
  // ---- nose: a wide falcon beak that hinges down over the belly; its tip slides back into it
  { const n = dyn('nose'), g = G(), t = dyn('tip', n), h = G();
    g.add(loft([{ z: -1.5, w: 0.68, h: 0.4, y: -0.06 }, { z: 0.1, w: 0.95, h: 0.5 }], HULL, k)); at(box(0.62, 0.08, 1.15, MB, 0.03, kk), 0, 0.42, -0.8, 0.07, 0, 0, g); for (const s of [-1, 1]) { at(box(0.09, 0.2, 0.7, MR, 0.03, kk), s * 0.8, 0, -0.75, 0, s * -0.16, 0, g); at(cyl(0.06, 0.06, 0.9, GUN, 10, kk), s * 0.45, -0.38, -1.3, PI / 2, 0, 0, g); }
    h.add(loft([{ z: -1.9, w: 0.1, h: 0.07, y: -0.36, c: 0.03 }, { z: -1.45, w: 0.32, h: 0.19, y: -0.2 }, { z: -0.6, w: 0.52, h: 0.31, y: -0.08 }, { z: 0.5, w: 0.62, h: 0.36, y: -0.03 }], GUN2, k)); at(box(0.3, 0.05, 0.7, WHITE, 0.02, kk), 0, 0.2, -0.55, 0.13, 0, 0, h); model(g, n); model(h, t); }
  // ---- shoulders, arms, wings
  const A = armParts(), arm = [];
  for (const s of [-1, 1]) { const i = s > 0 ? 1 : 0, S = dyn('sh' + i), g = G();
    at(box(1.7, 1.5, 2.1, HULL, 0.22, k), s * 2.95, -0.35, 0.2, 0, 0, s * -0.12, g); at(box(1.74, 0.3, 1.3, MB, 0.06, k), s * 2.98, 0.2, 0.2, 0, 0, s * -0.12, g); at(box(0.5, 0.34, 0.1, 0xffb42e, 0.03, k), s * 2.95, -0.2, -0.87, 0, 0, s * -0.12, g); at(box(0.9, 0.28, 0.1, BLK, 0.03, kk), s * 2.9, -0.68, -0.86, 0, 0, s * -0.12, g); at(cyl(0.45, 0.45, 1.5, MD, 14, k), s * 1.7, -0.6, 0.2, 0, 0, PI / 2, g); model(g, S);
    const a = { up: G(), fo: G(), fist: G() }; model(i ? A.upperR : A.upperL, a.up); const f = i ? A.foreR : A.foreL; model(f, a.fo); model(i ? A.fistR : A.fistL, a.fist); root.add(a.up, a.fo, a.fist); arm[i] = a;
    model(wingGeo(s), dyn('wing' + i)); }
  const rifle = dyn('rifle'); model(A.rifle, rifle);
  // ---- waist, tail fan, legs
  const W = dyn('waist'); { const g = G(); W.position.set(0, -1.9, 0.9); g.add(limb([{ z: 0, w: 0.72, h: 0.6 }, { z: 1.0, w: 0.6, h: 0.55 }, { z: 1.35, w: 0.8, h: 0.62 }], GUN2, k)); for (let i = 0; i < 3; i++) at(box(1.05, 0.12, 1.2, MD, 0.04, kk), 0, -0.45 - i * 0.24, 0, 0, 0, 0, g);
    g.add(limb([{ z: 1.2, w: 0.85, h: 0.68 }, { z: 1.7, w: 0.72, h: 0.7 }, { z: 2.35, w: 0.26, h: 0.42 }], HULL, k)); at(box(0.34, 0.5, 0.12, MR, 0.04, kk), 0, -1.6, -0.68, 0, 0, 0, g); at(cyl(0.36, 0.36, 2.4, MD, 14, k), 0, -1.7, 0, 0, 0, PI / 2, g); model(g, W); }
  for (let i = 0; i < 5; i++) { const f = dyn('tail' + i, W), g = G(), w = 0.27, L = 2.7 - Math.abs(i - 2) * 0.22, pl = (y0, y1, c, a = w) => { const m = plate([[-a, -y1], [a, -y1], [a, -y0], [-a, -y0]], 0.08, c, kk, 0.02); g.add(m); }; f.position.set((i - 2) * 0.1, -1.35, 0.86 + (2 - Math.abs(i - 2)) * 0.11); pl(0, L * 0.66, i % 2 ? MB : HUL2); pl(L * 0.66, L * 0.86, BLK); g.add(plate([[-w, -L * 0.86 - 0.01], [w, -L * 0.86 - 0.01], [w * 0.5, -L], [-w * 0.5, -L]].reverse(), 0.08, WHITE, kk, 0.02)); model(g, f); }
  for (const s of [-1, 1]) { const i = s > 0 ? 1 : 0, T = dyn('thigh' + i, W), a = G(); T.position.set(s * 1.18, -1.7, 0); T.rotation.order = 'ZXY';
    a.add(limb([{ z: -0.35, w: 0.42, h: 0.5 }, { z: 0.5, w: 0.5, h: 0.62 }, { z: 1.9, w: 0.42, h: 0.46 }], HUL2, k)); a.add(limb([{ z: -0.45, w: 0.3, h: 0.62, x: s * 0.3 }, { z: 1.1, w: 0.24, h: 0.7, x: s * 0.34 }], MB, k)); at(cyl(0.44, 0.44, 1.0, MD, 16, k), 0, -2.3, 0, 0, 0, PI / 2, a); model(a, T);
    const S = dyn('shank' + i, T), b = G(); S.position.set(0, -2.3, 0);
    b.add(limb([{ z: 0.05, w: 0.46, h: 0.48, y: 0.05 }, { z: 0.8, w: 0.62, h: 0.82, y: 0.22 }, { z: 1.7, w: 0.68, h: 0.8, y: 0.16 }, { z: 2.3, w: 0.52, h: 0.58, y: 0.03 }], HULL, k)); b.add(limb([{ z: -0.55, w: 0.26, h: 0.12, y: -0.5 }, { z: 0.1, w: 0.42, h: 0.18, y: -0.52 }, { z: 1.0, w: 0.3, h: 0.12, y: -0.64 }], MB, k));
    b.add(limb([{ z: 1.75, w: 0.7, h: 0.82, y: 0.16 }, { z: 1.93, w: 0.65, h: 0.77, y: 0.13 }], MR, kk)); for (let j = 0; j < 4; j++) at(box(0.06, 0.09, 0.7, GUN3, 0.02, 0.008), s * 0.64, -0.85 - j * 0.2, 0.25, 0, 0, 0, b);
    { const fin = plate([[0, 0], [0.95, 0.75], [0.95, 1.25], [0, 1.35]], 0.1, MB, k, 0.02); at(fin, s * 0.3, -1.85, 0.9, 0, -PI / 2 + s * 0.35, 0, b); } // calf fins, the jet's rudders
    at(cyl(0.5, 0.42, 0.35, GUN3, 16, k), 0, -2.42, 0.03, 0, 0, 0, b); model(b, S);
    const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.32, 0.03, 16), basic(0x9fe8ff)); at(glow, 0, -2.61, 0.03, 0, 0, 0, S); N['glow' + i] = glow;
    const F = dyn('foot' + i, S); F.position.set(0, -2.45, 0); const an = G(); at(box(0.5, 0.36, 0.5, MD, 0.08, k), 0, -0.3, 0, 0, 0, 0, an); const am = dyn('ankle' + i, F); model(an, am);
    for (const [n, x, z, y, L] of [['toeA', -0.3, -0.18, 0.2, 1.15], ['toeB', 0.3, -0.18, -0.2, 1.15], ['spur', 0, 0.28, PI, 0.72]]) { const h = G(); at(h, x, -0.38, z, 0, y, 0, F); model(toeGeo(L), dyn(n + i, h)); } }

  // ---- posing. m: 0 jet, 1 waddle, 2 brawler, anything between is mid-change. aim: 0 rifle at the ready, 1 on target
  const v = (q, a) => q.set(...a), p0 = new V(), p1 = new V(), gp = [new V(), new V()], q0 = new Q(), q1 = new Q(), qg = [new Q(), new Q()], eu = new THREE.Euler(), m4 = new THREE.Matrix4(), UP = new V(0, 1, 0), HR = new V(0, -0.52, 0.45), HL = new V(-0.05, -0.36, -1.5), FLIP = new Q().setFromAxisAngle(UP, PI);
  const seg = (o, a, b) => { o.position.copy(a); if (Math.abs(b.y - a.y) > 0.999 * a.distanceTo(b)) UP.set(0, 0, 1); m4.lookAt(b, a, UP); UP.set(0, 1, 0); o.quaternion.setFromRotationMatrix(m4); };
  const wingQ = [-1, 1].map((s) => { const jet = new Q(), wad = new Q().setFromEuler(new THREE.Euler(0, s * -0.42, s * 0.16, 'YXZ')), d = new V(s * 0.44, -0.87, 0.2).normalize(), l = new V(s * 0.87, 0.44, 0); l.addScaledVector(d, -l.dot(d)).normalize(); const x = d.clone().multiplyScalar(s), z = l.clone().negate(), y = z.clone().cross(x); return [jet, wad, new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z))]; });
  const S = new V(), H = new V(), E = new V(), dir = new V(), pole = new V();
  function set(m, aim = 0) {
    m = Math.min(2, Math.max(0, m)); const i = Math.min(1, Math.floor(m)), f = m - i, T = (c) => ease(clamp((f - c.when[0]) / (c.when[1] - c.when[0]))), num = (c, a = c.r) => mix(a[i], a[i + 1], T(c)), pos = (c, o) => o.lerpVectors(v(p0, c.p[i]), v(p1, c.p[i + 1]), T(c)), P = POSE;
    pos(P.nose, N.nose.position); N.nose.rotation.x = num(P.nose) * rad; N.tip.position.z = num(P.nose, P.nose.tip); pos(P.head, N.head.position); pos(P.mantle, N.mantle.position);
    W.rotation.x = num(P.waist) * rad; const hip = num(P.hip), kn = num(P.knee), sp = num(P.splay);
    for (let j = 0; j < 5; j++) N['tail' + j].rotation.z = (j - 2) * num(P.tail) * rad;
    for (const s of [-1, 1]) { const j = s > 0 ? 1 : 0;
      N['thigh' + j].rotation.set(hip * rad, 0, s * sp * rad); N['shank' + j].rotation.x = kn * rad;
      const jetty = i ? 0 : 1 - T(P.toe); N['foot' + j].rotation.set(-(num(P.waist) + hip + kn) * rad * (1 - jetty), 0, -s * sp * rad * (1 - jetty)); N['ankle' + j].visible = jetty < 0.6; N['glow' + j].visible = m < 1.6; for (const t of ['toeA', 'toeB']) N[t + j].rotation.x = num(P.toe) * rad; N['spur' + j].rotation.x = -num(P.spur) * rad;
      pos(P.sh, p0); const sx = -s * p0.x, sy = p0.y, sz = p0.z; N['sh' + j].position.set(sx, sy, sz);
      const w = N['wing' + j]; pos(P.wing, w.position); w.position.x *= s; w.quaternion.slerpQuaternions(wingQ[j][i], wingQ[j][i + 1], T(P.wing)); }
    // rifle
    const gun = P.gun, ge = (a, q) => q.setFromEuler(eu.set(a[0] * rad, a[1] * rad, a[2] * rad, 'YXZ')); pos(gun, rifle.position); rifle.quaternion.slerpQuaternions(ge(gun.e[i], q0), ge(gun.e[i + 1], q1), T(gun)); const ak = aim * clamp(m - 1); if (ak) { rifle.position.lerp(v(p0, P.aim.p), ak); rifle.quaternion.slerp(ge(P.aim.e, q0), ak); }
    // arms: stowed behind the shoulder in the jet, right hand on the rifle from waddle on, left hand joins it in brawler
    const L = num(P.arm, P.arm.len);
    for (const s of [-1, 1]) { const j = s > 0 ? 1 : 0, a = arm[j], sh = N['sh' + j].position; S.set(s * 2.55 + sh.x, -0.85 + sh.y, 0.1 + sh.z);
      gp[0].set(S.x, S.y - 0.05, S.z + 2 * L * 0.94); gp[1].copy(j ? HR : HL).applyQuaternion(rifle.quaternion).add(rifle.position);
      const t = T(P.arm); if (j) { if (i) H.copy(gp[1]); else { H.lerpVectors(gp[0], gp[1], t); H.x += Math.sin(t * PI) * 1.6; H.y -= Math.sin(t * PI) * 1.2; } } else { p1.set(-4.1, -2.9, -2.2); if (i) H.lerpVectors(p1, gp[1], t); else { H.lerpVectors(gp[0], p1, t); H.x -= Math.sin(t * PI) * 1.2; } }
      dir.copy(H).sub(S); const want = dir.length(), d = Math.min(want, 2 * L * 0.995); dir.divideScalar(want); H.copy(S).addScaledVector(dir, d); const h = Math.sqrt(Math.max(0, L * L - d * d / 4)); pole.set(s * 0.75, -1, 0.35); pole.addScaledVector(dir, -pole.dot(dir)).normalize(); E.copy(S).addScaledVector(dir, d / 2).addScaledVector(pole, h); seg(a.up, S, E); seg(a.fo, E, H);
      const fit = L / 3.5; a.up.scale.z = a.fo.scale.z = Math.max(0.72, fit); const grip = j ? (i ? 1 : t) : (i ? t : 0); q0.copy(a.fo.quaternion).multiply(FLIP); a.fist.quaternion.slerpQuaternions(q0, rifle.quaternion, ease(grip)); a.fist.position.copy(H); if (!i) a.fist.position.addScaledVector(p0.set(0, 0, 1).applyQuaternion(a.fo.quaternion), -0.9 * (1 - t)); if (!i && t < 0.25) a.fist.visible = false; else a.fist.visible = true; }
  }
  const footY = () => { root.updateMatrixWorld(true); return Math.min(...[0, 1].map((j) => N['foot' + j].getWorldPosition(p0).y)) - 0.65 * root.scale.y; }; // height of the soles, waddle and brawler
  const inside = (on) => { N.canopy.visible = N.body.visible = !on; if (cockpit) cockpit.visible = on; };
  set(2); return { root, set, footY, inside, nodes: N };
}
