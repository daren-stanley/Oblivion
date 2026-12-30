// Last Orders as a base with six rooms. Each room is its own model, so it can be lit, dark or glowing by itself.
// At first four rooms sit on the docks, two in the core; later they move into the ship that is built round them (lib/keel.js). Stores and Living Quarters have three sizes. Shapes use lib/style.js, as the game's do.
import * as THREE from 'three';
import { PAL, build } from './style.js';
import { paint } from '../kestrel/pack.js';
const { buildKeel, spots } = await import('./keel.js' + new URL(import.meta.url).search);

const A = PAL.ally, TAU = Math.PI * 2;
const round = (Y, n, fn, off = 0) => { for (let i = 0; i < n; i++) { const a = (i + off) / n * TAU; Y.group(0, 0, 0, 0, a, 0, () => fn(i)); } }; // fn builds along +z

function frame(Y) {
  Y.drum(1.05, 0.8, 0.5, A.hull2, 16, 0, -1.02, 0).drum(0.7, 0.35, 0.5, A.dark, 12, 0, -1.5, 0).drum(0.09, 0.05, 0.7, A.steel, 8, 0, -2.0, 0);
  Y.drum(1.5, 1.5, 0.24, A.main, 16, 0, 0.34, 0);
  round(Y, 4, () => { // an arm to each dock
    for (const s of [-1, 1]) for (const y of [-0.16, 0.16]) Y.box(0.06, 0.06, 1.9, A.steel, s * 0.22, y, 2.2);
    for (let k = 0; k < 5; k++) for (const s of [-1, 1]) Y.box(0.035, 0.42, 0.035, A.steel, s * 0.22, 0, 1.55 + k * 0.36, k % 2 ? 0.75 : -0.75);
    Y.box(0.7, 0.62, 0.14, A.dark, 0, 0, 3.12).box(0.74, 0.1, 0.16, A.yellow, 0, 0.3, 3.12);
  });
  round(Y, 4, (i) => { // solar panels in between
    Y.box(0.07, 0.07, 2.1, A.steel, 0, -0.62, 2.0);
    for (const s of [-1, 1]) for (const z of [2.0, 2.8]) Y.box(0.86, 0.03, 0.7, A.main, s * 0.5, -0.62, z).box(0.88, 0.035, 0.04, A.hull, s * 0.5, -0.62, z);
  }, 0.5);
}
function deck(Y) { // Command Deck: the top of the core, windows all round
  Y.drum(1.3, 1.36, 0.42, A.hull, 16, 0, 0.68, 0).drum(1.0, 1.3, 0.2, A.hull, 16, 0, 1.0, 0);
  round(Y, 16, (i) => Y.box(0.3, 0.12, 0.05, i % 2 ? A.yellow : A.dark, 0, 0.8, 1.31).lamp(0.36, 0.1, 0.04, A.glass, 0, 0.6, 1.34), 0.5);
  Y.drum(0.62, 0.72, 0.42, A.hull2, 12, 0, 1.28, 0).drum(0.76, 0.7, 0.12, A.main, 12, 0, 1.54, 0);
  round(Y, 12, () => Y.lamp(0.24, 0.16, 0.04, A.glass, 0, 1.32, 0.67), 0.5);
  Y.drum(0.02, 0.03, 0.7, A.dark, 6, 0.3, 1.9, 0).box(0.09, 0.09, 0.09, A.red, 0.3, 2.28, 0);
  Y.drum(0.3, 0.06, 0.12, A.hull, 10, -0.24, 1.82, 0.1, 0.7, 0, 0.3).drum(0.025, 0.04, 0.3, A.dark, 6, -0.24, 1.7, 0.05);
}
const quarters = (size) => (Y) => { // Living Quarters: cabins round the waist, and the bar sign
  Y.drum(1.26, 1.26, 0.9, A.hull, 16, 0, -0.26, 0);
  const cabins = (n, y, r, w) => round(Y, n, (i) => {
    Y.box(w, 0.36, 0.42, [A.hull, A.hull2, A.hull, A.yellow, A.hull, A.red, A.hull2][i % 7], 0, y, r).box(w + 0.03, 0.05, 0.45, A.dark, 0, y - 0.2, r);
    if (i % 4 !== 2) Y.lamp(w * 0.5, 0.12, 0.03, A.glass, 0, y + 0.02, r + 0.22);
  });
  round(Y, 16, (i) => { if (i % 3) Y.lamp(0.2, 0.1, 0.04, A.glass, 0, 0.02, 1.26); }, 0.5);
  cabins([8, 12, 12][size - 1], -0.42, 1.36, 0.52);
  if (size > 1) cabins([0, 0, 14][size - 1] || 7, -0.84, size > 2 ? 1.42 : 1.3, 0.5);
  round(Y, 4, () => { // a pint, lit all night
    Y.box(0.56, 0.6, 0.05, A.dark, 0, 0.0, 1.64).lamp(0.24, 0.3, 0.05, A.glass, -0.03, -0.04, 1.68).lamp(0.3, 0.09, 0.06, 0xfff6e0, -0.03, 0.15, 1.68);
    Y.lamp(0.035, 0.2, 0.05, 0xfff6e0, 0.18, -0.04, 1.68).lamp(0.07, 0.035, 0.05, 0xfff6e0, 0.14, 0.05, 1.68).lamp(0.07, 0.035, 0.05, 0xfff6e0, 0.14, -0.13, 1.68);
  }, 0.5);
};
function hangar(Y) { // an open bay, doors to space
  const Z = 4.1;
  Y.box(2.5, 0.12, 1.9, A.steel, 0, -0.62, Z).box(2.5, 0.14, 1.9, A.hull, 0, 0.66, Z).box(2.5, 1.3, 0.12, A.dark, 0, 0, 3.24);
  for (const s of [-1, 1]) {
    Y.box(0.14, 1.3, 1.9, A.hull, s * 1.24, 0, Z).box(0.03, 0.34, 1.3, A.main, s * 1.33, 0.1, Z);
    Y.lamp(0.05, 0.08, 1.4, 0xfff0c0, s * 0.9, 0.55, Z);
    for (let i = 0; i < 4; i++) Y.box(0.17, 0.28, 0.08, i % 2 ? A.dark : A.yellow, s * 1.24, -0.42 + i * 0.3, 5.05);
  }
  for (let i = 0; i < 8; i++) Y.box(0.31, 0.17, 0.08, i % 2 ? A.dark : A.yellow, -1.09 + i * 0.311, 0.66, 5.05);
  Y.box(0.08, 0.02, 1.6, A.yellow, 0, -0.55, Z).box(1.5, 0.12, 0.7, A.red, 0, 0.78, 3.9);
  Y.box(0.6, 0.3, 0.5, A.hull2, 0.7, 0.88, 3.7).lamp(0.4, 0.1, 0.03, A.glass, 0.7, 0.92, 3.96);
}
function workshop(Y) { // a frame with a furnace, a crane, and something half built
  const Z = 4.2;
  for (const x of [-1.05, 1.05]) for (const y of [-0.75, 0.75]) Y.box(0.12, 0.12, 2.2, A.steel, x, y, Z);
  for (const z of [3.2, 4.2, 5.24]) { for (const y of [-0.75, 0.75]) Y.box(2.2, 0.1, 0.1, A.dark, 0, y, z); for (const x of [-1.05, 1.05]) Y.box(0.1, 1.6, 0.1, A.dark, x, 0, z); }
  Y.drumZ(0.58, 0.58, 0.8, A.red, -0.3, -0.05, 3.62, 14).drumZ(0.63, 0.63, 0.13, A.yellow, -0.3, -0.05, 3.95, 14).drumZ(0.44, 0.44, 0.05, 0xff8a2c, -0.3, -0.05, 4.05, 14, false);
  Y.box(0.6, 0.9, 0.7, A.hull, 0.66, -0.2, 3.6).lamp(0.36, 0.14, 0.03, A.glass, 0.66, 0.02, 3.96);
  Y.box(2.4, 0.18, 0.28, A.yellow, 0, 0.92, 4.7).box(0.4, 0.26, 0.4, A.dark, 0.3, 0.8, 4.7).box(0.04, 0.6, 0.04, A.steel, 0.3, 0.46, 4.7);
  Y.loft([{ z: -0.45, w: 0.3, h: 0.2 }, { z: 0.1, w: 0.34, h: 0.22 }, { z: 0.5, w: 0.14, h: 0.1 }], A.steel, 0.3, -0.05, 4.75).box(0.72, 0.03, 0.2, A.hull, 0.3, -0.05, 4.6);
  for (const x of [-0.6, -0.2]) Y.drum(0.1, 0.13, 0.7, A.dark, 8, x, 1.05, 3.5);
  Y.lamp(0.06, 0.06, 0.06, 0xfff6c8, 0.05, 0.08, 5.2);
}
function labs(Y) { // glass domes, a dish and too many aerials
  Y.drum(0.95, 1.05, 0.5, A.hull, 14, 0, -0.15, 4.1).drum(1.08, 1.08, 0.12, A.main, 14, 0, 0.05, 4.1).drum(0.8, 0.4, 0.4, A.dark, 12, 0, -0.58, 4.1);
  Y.add(new THREE.SphereGeometry(0.74, 16, 7, 0, TAU, 0, Math.PI / 2), 0x3fae9a, 0, 0.12, 4.1);
  for (const r of [0, Math.PI / 2]) Y.add(new THREE.TorusGeometry(0.76, 0.035, 6, 20, Math.PI), A.hull, 0, 0.12, 4.1, 0, r, 0);
  for (const s of [-1, 1]) {
    Y.drum(0.42, 0.42, 0.56, A.hull2, 12, s * 1.1, -0.1, 4.62).drum(0.45, 0.45, 0.1, A.red, 12, s * 1.1, 0.06, 4.62);
    Y.add(new THREE.SphereGeometry(0.36, 12, 6, 0, TAU, 0, Math.PI / 2), s > 0 ? 0x7fd6ff : 0x9be27a, s * 1.1, 0.18, 4.62, 0, 0, 0, false);
  }
  round(Y, 1, () => { for (const x of [-0.5, 0, 0.5]) Y.lamp(0.24, 0.12, 0.04, A.glass, x, -0.2, 5.1 - Math.abs(x) * 0.28, 0, x * 0.9, 0); });
  Y.drum(0.025, 0.03, 0.8, A.dark, 6, 0, 1.2, 4.1).drum(0.42, 0.06, 0.16, A.hull, 12, 0, 1.6, 4.16, 0.7).drum(0.02, 0.02, 0.6, A.steel, 6, 0.36, 0.95, 3.7).drum(0.02, 0.02, 0.4, A.steel, 6, 0.5, 0.85, 3.8);
}
const stores = (size) => (Y) => { // tanks and drums; every size adds more
  const tank = (x, y, z, r, l, c) => Y.drumZ(r, r, l, c, x, y, z, 12).drumZ(r * 1.05, r * 1.05, 0.08, A.dark, x, y, z - l * 0.3, 12).drumZ(r * 1.05, r * 1.05, 0.08, A.dark, x, y, z + l * 0.3, 12).drumZ(r * 0.5, r * 0.8, 0.12, A.steel, x, y, z + l / 2 + 0.05, 12);
  Y.box(1.3, 0.12, 1.5, A.steel, 0, -0.5, 3.95).box(0.8, 0.5, 0.4, A.hull, 0, -0.16, 3.36).lamp(0.4, 0.12, 0.03, A.glass, 0, -0.06, 3.57);
  tank(-0.34, -0.14, 4.1, 0.29, 1.0, A.yellow); tank(0.34, -0.14, 4.1, 0.29, 1.0, A.main);
  if (size > 1) { tank(0, 0.4, 4.1, 0.3, 1.0, A.red); for (const s of [-1, 1]) { tank(s * 1.02, -0.05, 4.05, 0.36, 1.2, s > 0 ? A.hull : A.steel); Y.box(0.3, 0.1, 1.2, A.dark, s * 0.75, -0.42, 4.05); } }
  if (size > 2) {
    for (const s of [-1, 1]) { Y.add(new THREE.IcosahedronGeometry(0.56, 2), s > 0 ? A.yellow : A.hull, s * 0.72, 0.98, 4.05).drum(0.6, 0.6, 0.08, A.dark, 14, s * 0.72, 0.98, 4.05); tank(s * 0.6, -0.95, 4.1, 0.4, 1.5, s > 0 ? A.red : A.hull2); }
    Y.box(1.9, 0.08, 0.1, A.steel, 0, 0.46, 3.5);
  }
};

// Solar arrays the player adds while it is an Outpost: a longer wing on each diagonal. Later steps have their own (lib/keel.js)
const wings = (k) => (Y) => round(Y, 4, () => { const z = 3.9 + k * 1.05; Y.box(0.07, 0.07, 1.2, A.steel, 0, -0.62, z - 0.3); for (const s of [-1, 1]) Y.box(1.1, 0.03, 0.92, A.main, s * 0.62, -0.62, z).box(1.12, 0.035, 0.04, A.hull, s * 0.62, -0.62, z); }, 0.5);

// Where each room is: turn (radians) of its dock, the point its name hangs on, and the box that catches a pointer
const DOCK = { hangar: 0, workshop: Math.PI / 2, stores: Math.PI, labs: -Math.PI / 2 };
export function buildBase() {
  const root = new THREE.Group(), rooms = {};
  const old = build('baseframe', frame), keel = buildKeel(), OUT = 4.1; // OUT: how far from the middle the four docks were built
  root.add(old, keel.root);
  const sun = [0, 1, 2].map((k) => { const o = build('basewing' + k, wings(k)); o.visible = false; root.add(o); return o; });
  const make = (id, shapes, turn, tag, hit) => {
    const g = new THREE.Group(), mat = paint.clone(), sizes = shapes.map((fn, i) => { const o = build(`base${id}${i}`, fn); o.children[1].material = mat; o.visible = !i; g.add(o); return o; });
    const h = new THREE.Mesh(hit, new THREE.MeshBasicMaterial({ visible: false })); h.userData.room = id; g.add(h);
    const spot = new THREE.Object3D(); spot.position.set(...tag); g.add(spot);
    g.rotation.y = turn; root.add(g);
    let glow = 0, power = 0; const on = new THREE.Color(0x2f8f5c), off = new THREE.Color(0x3a4152), full = new THREE.Color(0xffffff);
    rooms[id] = { id, turn, hit: h, spot, lit: false, hot: 0, pulse: false,
      size(n) { sizes.forEach((o, i) => { o.visible = i === n - 1; }); },
      tick(dt, t) {
        const k = 1 - Math.exp(-dt * 7); power += ((this.lit ? 1 : 0) - power) * k; glow += (Math.max(this.hot, this.pulse && this.lit ? 0.35 + 0.35 * Math.sin(t * 4) : 0) - glow) * k;
        mat.color.lerpColors(off, full, power); mat.emissive.copy(on).multiplyScalar(glow * 0.75);
      } };
  };
  const cyl = (r, h, y) => new THREE.CylinderGeometry(r, r, h, 12).translate(0, y, 0), box = (w, h, d, y, z) => new THREE.BoxGeometry(w, h, d).translate(0, y, z);
  make('deck', [deck], 0, [0, 2.3, 0], cyl(1.45, 1.8, 1.4));
  make('quarters', [1, 2, 3].map(quarters), 0, [0, -0.3, 0], cyl(1.7, 1.4, -0.35));
  make('hangar', [hangar], DOCK.hangar, [0, 1.15, 4.1], box(2.7, 1.8, 2.1, 0.1, 4.1));
  make('workshop', [workshop], DOCK.workshop, [0, 1.45, 4.2], box(2.4, 2.1, 2.3, 0.1, 4.2));
  make('labs', [labs], DOCK.labs, [0, 1.75, 4.1], box(3.0, 2.2, 2.2, 0.4, 4.2));
  make('stores', [1, 2, 3].map(stores), DOCK.stores, [0, 1.1, 4.1], box(2.8, 2.4, 2.0, 0.1, 4.1));
  // Step 1 to 10, solar 1 to 4. From step 2 the rooms leave their docks, and the ship is built round them
  let at = 0;
  const grow = (cls, solar) => {
    keel.show(cls, solar); old.visible = cls < 2; sun.forEach((o, i) => { o.visible = cls < 2 && solar >= i + 2; });
    if (at === cls) return; at = cls; const S = spots(cls);
    for (const id in rooms) { const core = id === 'deck' || id === 'quarters', [x, y, z, turn, k] = S[core ? 'core' : id], g = rooms[id].hit.parent, out = core ? 0 : OUT * k; g.scale.setScalar(k); g.rotation.y = turn; g.position.set(x - Math.sin(turn) * out, y, z - Math.cos(turn) * out); }
  };
  return { root, rooms, grow };
}
