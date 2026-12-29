// Version 3 of how the base grows, for Daren to judge. Each stage adds to the one before; the six rooms in the middle never change.
// The idea: Last Orders slowly hatches. A ring, an armoured nest, a hull with a beak, and at last a great bird with cities on its feathers.
// If approved, these four take the place of `starport` to `fortress` in lib/station.js. Front (the Hangar) is +z.
import * as THREE from 'three';
import { PAL, build } from '../../lib/style.js';
const A = PAL.ally, TAU = Math.PI * 2, CY = 0x9fe8ff, LEAF = 0x5fa55a, LEAF2 = 0x86bf5e;
const round = (Y, n, fn, off = 0) => { for (let i = 0; i < n; i++) Y.group(0, 0, 0, 0, (i + off) / n * TAU, 0, () => fn(i)); };
const dome = (Y, r, c, x, y, z, seg = 14) => Y.add(new THREE.SphereGeometry(r, seg, 6, 0, TAU, 0, Math.PI / 2), c, x, y, z);
const block = (Y, x, y, z, w, h, c, lamp = A.glass) => { // a building with lit floors on two sides
  Y.box(w, h, w, c, x, y + h / 2, z).box(w * 0.7, 0.16, w * 0.7, A.dark, x, y + h + 0.08, z);
  for (let k = 0.4; k < h - 0.15; k += 0.42) Y.lamp(w * 0.72, 0.13, w + 0.04, lamp, x, y + k, z);
};
const engine = (Y, x, y, z, r, ring) => Y.drumZ(r * 0.8, r, r * 1.9, A.dark, x, y, z, 14).drumZ(r * 1.05, r * 1.05, r * 0.3, ring, x, y, z - r * 0.7, 14).drumZ(r * 0.8, r * 0.8, 0.06, CY, x, y, z - r * 0.97, 14, false);

const starport = (Y) => { // a double ring with eight landing pads, half of them taken
  round(Y, 32, (i) => {
    Y.box(1.5, 0.34, 0.5, i % 8 === 0 ? A.main : i % 8 === 4 ? A.red : A.hull, 0, -1.1, 7.35).box(1.54, 0.08, 0.6, A.dark, 0, -1.32, 7.35).box(1.3, 0.1, 0.12, A.steel, 0, -1.15, 6.55);
    if (i % 2) Y.lamp(0.9, 0.09, 0.04, A.glass, 0, -1.08, 7.62); else Y.box(0.12, 0.1, 0.8, A.steel, 0, -1.2, 6.9);
  });
  round(Y, 4, () => { Y.box(0.5, 0.3, 4.6, A.hull2, 0, -1.18, 4.4).box(0.2, 0.08, 4.6, A.dark, 0, -1.0, 4.4); for (let k = 0; k < 5; k++) Y.lamp(0.09, 0.05, 0.3, A.glass, 0.18, -1.01, 2.8 + k * 0.85); }, 0.5);
  round(Y, 8, (i) => {
    Y.box(0.5, 0.16, 1.3, A.steel, 0, -1.2, 8.1).drum(1.35, 1.2, 0.22, A.dark, 16, 0, -1.2, 9.6).drum(1.22, 1.22, 0.05, A.hull2, 16, 0, -1.07, 9.6).box(0.12, 0.03, 1.5, A.yellow, 0, -1.03, 9.6).box(0.9, 0.03, 0.12, A.yellow, 0, -1.03, 9.6);
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; Y.lamp(0.1, 0.08, 0.1, k % 2 ? 0xff6a4a : CY, Math.sin(a) * 1.3, -1.04, 9.6 + Math.cos(a) * 1.3); }
    if (i % 2) { // a visiting freighter or courier
      Y.loft([{ z: -0.8, w: 0.3, h: 0.22 }, { z: 0.1, w: 0.36, h: 0.26 }, { z: 0.85, w: 0.1, h: 0.08, y: -0.05 }], [A.red, A.main, A.yellow, A.hull][i >> 1], 0, -0.62, 9.6).box(1.3, 0.05, 0.5, A.hull, 0, -0.66, 9.4).lamp(0.26, 0.08, 0.05, A.glass, 0, -0.5, 10.1).drumZ(0.12, 0.16, 0.2, A.dark, 0, -0.62, 8.75, 8);
    } else { Y.drum(0.05, 0.07, 1.5, A.steel, 6, 1.0, -0.4, 8.6).box(0.9, 0.07, 0.07, A.yellow, 0.62, 0.3, 8.6).lamp(0.12, 0.12, 0.12, 0xff6a4a, 1.0, 0.42, 8.6); for (let k = 0; k < 4; k++) Y.box(0.34, 0.24, 0.5, [A.red, A.main, A.yellow, A.hull][(i + k) % 4], -0.55 + (k % 2) * 0.38, -0.93 + (k >> 1) * 0.25, 9.4); }
  });
  for (const a of [0.5, 2.5]) Y.group(0, 0, 0, 0, a / 4 * TAU, 0, () => Y.drum(0.42, 0.55, 2.2, A.hull, 12, 0, 0, 7.3).drum(0.72, 0.6, 0.4, A.main, 12, 0, 1.2, 7.3).drum(0.66, 0.66, 0.2, A.glass, 12, 0, 1.45, 7.3, 0, 0, 0, false).drum(0.5, 0.72, 0.18, A.hull, 12, 0, 1.64, 7.3).drum(0.02, 0.03, 0.9, A.dark, 6, 0, 2.1, 7.3).lamp(0.1, 0.1, 0.1, 0xff6a4a, 0, 2.58, 7.3));
};
const citadel = (Y) => { // eight armoured petals closing round a keel, and guns between them
  Y.drum(4.0, 3.4, 0.5, A.dark, 24, 0, -2.0, 0).drum(3.5, 2.5, 1.3, A.hull, 24, 0, -2.9, 0).drum(2.6, 2.6, 0.24, A.yellow, 24, 0, -3.6, 0).drum(2.4, 1.4, 1.5, A.main, 20, 0, -4.4, 0).drum(1.5, 1.5, 0.2, A.red, 20, 0, -5.2, 0).drum(1.3, 0.5, 1.4, A.hull2, 16, 0, -6.0, 0).drum(0.4, 0.04, 2.2, A.dark, 10, 0, -7.7, 0);
  round(Y, 24, (i) => Y.lamp(0.42, 0.12, 0.05, A.glass, 0, -2.75, 3.1, -0.65));
  round(Y, 8, (i) => { // a petal: thick at the root, a sharp lip, an inlaid stripe
    Y.group(0, -2.15, 3.2, -0.16, 0, 0, () => {
      Y.loft([{ z: 0, w: 1.0, h: 0.34 }, { z: 2.4, w: 1.95, h: 0.4 }, { z: 4.6, w: 1.9, h: 0.26, y: 0.1 }, { z: 6.6, w: 0.5, h: 0.1, y: 0.45 }], i % 2 ? A.hull : A.hull2).loft([{ z: 2.6, w: 1.98, h: 0.42 }, { z: 3.1, w: 1.98, h: 0.4, y: 0.02 }], i % 2 ? A.main : A.red);
      for (const s of [-1, 1]) Y.box(0.1, 0.1, 2.6, A.dark, s * 0.9, 0.36, 3.3, 0, s * -0.06, 0).lamp(0.08, 0.06, 1.3, A.glass, s * 0.5, 0.38, 4.0, 0, s * -0.1, 0);
      Y.lamp(0.5, 0.08, 0.06, 0xff6a4a, 0, 0.45, 6.55);
    });
  }, 0.5);
  round(Y, 4, (i) => { // twin guns on a turning base
    Y.drum(0.75, 0.95, 0.5, A.dark, 12, 0, -0.75, 7.3).loft([{ z: -0.8, w: 0.55, h: 0.3 }, { z: 0.2, w: 0.7, h: 0.4 }, { z: 0.95, w: 0.45, h: 0.22 }], A.hull, 0, -0.2, 7.3).loft([{ z: -0.2, w: 0.71, h: 0.4 }, { z: 0.1, w: 0.72, h: 0.41 }], A.red, 0, -0.2, 7.3);
    for (const s of [-1, 1]) Y.drumZ(0.1, 0.13, 2.4, A.steel, s * 0.27, -0.12, 9.2, 8).drumZ(0.16, 0.16, 0.4, A.dark, s * 0.27, -0.12, 10.3, 8).drumZ(0.1, 0.1, 0.03, 0xff8a2c, s * 0.27, -0.12, 10.52, 8, false);
  }, 0.0);
};
const ark = (Y) => { // it has a beak, eyes, engines and a garden, and it leaves
  const H = -8.4;
  Y.loft([{ z: -14, w: 2.4, h: 1.5 }, { z: -9, w: 3.9, h: 2.3 }, { z: 3, w: 4.1, h: 2.4 }, { z: 10, w: 3.0, h: 1.9, y: 0.2 }, { z: 15, w: 1.9, h: 1.35, y: 0.5 }], A.hull, 0, H, 0); // body
  Y.loft([{ z: -12, w: 2.2, h: 0.6 }, { z: -2, w: 3.5, h: 0.8 }, { z: 9, w: 2.2, h: 0.6 }], A.main, 0, H - 2.3, 0); // belly
  Y.loft([{ z: 14.9, w: 1.75, h: 1.2, y: 0.5 }, { z: 17.4, w: 1.1, h: 0.85, y: 0.35 }, { z: 19.6, w: 0.4, h: 0.42, y: -0.3 }, { z: 20.5, w: 0.06, h: 0.08, y: -1.1, c: 0.02 }], A.yellow, 0, H, 0); // beak
  Y.loft([{ z: 14.7, w: 1.4, h: 0.3, y: -1.0 }, { z: 18.4, w: 0.4, h: 0.16, y: -0.95 }], A.dark, 0, H, 0);
  Y.loft([{ z: 6, w: 2.5, h: 0.3, y: 2.1 }, { z: 11, w: 2.0, h: 0.5, y: 2.05 }, { z: 14.6, w: 1.0, h: 0.3, y: 1.8 }], A.main, 0, H, 0); // brow
  for (const s of [-1, 1]) {
    Y.box(0.16, 0.75, 1.8, A.dark, s * 2.32, H + 0.95, 13.1, 0, s * -0.2, 0).lamp(0.12, 0.42, 1.2, A.glass, s * 2.4, H + 0.98, 13.2, 0, s * -0.2, 0); // eye: the bridge windows
    Y.loft([{ z: 11.4, w: 0.12, h: 0.24 }, { z: 14.4, w: 0.1, h: 0.4, y: -0.5, x: s * -0.75 }], A.red, s * 2.95, H + 0.1, 0); // cheek stripe
    for (let k = 0; k < 11; k++) { Y.lamp(0.06, 0.18, 0.8, k % 3 ? A.glass : CY, s * 4.05, H + 0.75, 6.4 - k * 1.4); if (k % 2) Y.lamp(0.06, 0.12, 0.5, A.glass, s * 4.02, H + 0.1, 6.4 - k * 1.4); }
    Y.box(2.6, 0.3, 11, A.hull2, s * 5.2, H + 1.0, -2).box(2.2, 0.06, 10.6, A.dark, s * 5.3, H + 1.18, -2).loft([{ z: 3.4, w: 1.3, h: 0.15 }, { z: 6.4, w: 0.4, h: 0.1, x: s * -0.9 }], A.hull2, s * 5.2, H + 1.0, 0); // flight decks
    for (let k = 0; k < 9; k++) Y.lamp(0.12, 0.05, 0.5, CY, s * 5.3, H + 1.23, 2.6 - k * 1.15); for (const z of [-6.4, -2, 2.4]) Y.box(1.6, 0.8, 0.5, A.steel, s * 4.6, H + 0.5, z);
    Y.loft([{ z: -15.5, w: 0.1, h: 0.3, y: 3.2 }, { z: -12, w: 0.18, h: 1.6, y: 1.4 }, { z: -8, w: 0.12, h: 0.3 }], A.red, s * 3.2, H + 1.7, 0); // tail fins
    engine(Y, s * 1.35, H + 0.7, -15.2, 1.15, A.yellow); engine(Y, s * 1.35, H - 1.2, -14.9, 0.95, A.yellow); engine(Y, s * 5.2, H + 0.6, -8.6, 0.75, A.red);
  }
  for (let k = 0; k < 3; k++) { const z = -7.4 - k * 2.3; Y.drum(1.15, 1.3, 0.4, A.hull2, 16, 0, H + 2.35, z); dome(Y, 1.05, k % 2 ? LEAF2 : LEAF, 0, H + 2.5, z); Y.add(new THREE.TorusGeometry(1.08, 0.05, 5, 16, Math.PI), A.hull, 0, H + 2.5, z, 0, Math.PI / 2, 0); } // gardens
  Y.drum(1.6, 2.2, 1.6, A.dark, 16, 0, H + 2.6, 0);
};
const fortress = (Y) => { // wings: seven feathers a side, a town on every one, and a tail of light
  const H = -8.4;
  for (const s of [-1, 1]) {
    Y.loft([{ z: -5, w: 1.6, h: 0.9 }, { z: 1, w: 2.2, h: 1.2 }, { z: 6.5, w: 1.0, h: 0.6 }], A.hull, s * 7.4, H + 0.7, 0).loft([{ z: 0.8, w: 2.24, h: 1.23 }, { z: 1.9, w: 2.05, h: 1.13 }], A.red, s * 7.4, H + 0.7, 0); // shoulder
    for (let i = 0; i < 7; i++) {
      const turn = 0.14 + i * 0.21, L = 15.5 + Math.sin((i + 1) / 7 * 2.6) * 6.5, far = [A.hull, A.hull2, A.main][i % 3];
      Y.group(s * (7.6 - i * 0.15), H + 1.2 - i * 0.34, 4.6 - i * 1.35, 0, s * (Math.PI / 2 + turn), s * 0.06, () => { // built along +z, outwards
        Y.loft([{ z: 0, w: 1.0, h: 0.32 }, { z: L * 0.45, w: 1.35, h: 0.34 }, { z: L * 0.82, w: 1.1, h: 0.24 }, { z: L, w: 0.12, h: 0.06, x: s * 0.5 }], far).loft([{ z: L * 0.72, w: 1.24, h: 0.3 }, { z: L * 0.79, w: 1.16, h: 0.28 }], i % 2 ? A.yellow : A.red).loft([{ z: L * 0.82, w: 1.11, h: 0.245 }, { z: L * 1.005, w: 0.13, h: 0.07, x: s * 0.5 }], A.dark);
        for (const e of [-1, 1]) for (let k = 0; k < 6; k++) Y.lamp(0.05, 0.12, 0.9, k % 2 ? CY : A.glass, e * (1.13 + 0.2 * Math.sin(k / 5 * 3)), 0.02, L * 0.1 + k * L * 0.115);
        if (i < 6) for (let k = 0; k < 3; k++) { const z = L * (0.24 + k * 0.15), h = 0.9 + ((i * 5 + k * 3) % 5) * 0.42; if ((i + k) % 4 === 3) { Y.drum(0.78, 0.86, 0.2, A.hull, 14, 0, 0.42, z); dome(Y, 0.72, (i + k) % 2 ? LEAF : LEAF2, 0, 0.5, z, 12); } else { block(Y, s * 0.35, 0.3, z, 0.75, h, [A.hull, A.main, A.red, A.hull2][(i + k) % 4], k % 2 ? A.glass : CY); block(Y, s * -0.45, 0.3, z + 0.45, 0.5, h * 0.55, A.hull2); } }
      });
    }
  }
  for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.24, L = 11 - Math.abs(i - 2) * 1.2; // tail fan, engines between the feathers
    Y.group((i - 2) * 0.9, H + 0.4 - Math.abs(i - 2) * 0.1, -13.5, 0, Math.PI + a, 0, () => { Y.loft([{ z: 0, w: 0.7, h: 0.24 }, { z: L * 0.7, w: 1.05, h: 0.22 }, { z: L, w: 0.3, h: 0.08 }], i % 2 ? A.main : A.hull).loft([{ z: L * 0.76, w: 0.96, h: 0.22 }, { z: L * 1.003, w: 0.31, h: 0.09 }], A.dark).lamp(0.1, 0.05, L * 0.6, CY, 0, 0.26, L * 0.4); }); }
  for (const [x, z, h, c] of [[-0.9, 5.6, 2.4, A.main], [0.9, 6.4, 3.0, A.red], [0, 8.6, 1.9, A.hull], [-0.8, 10.4, 1.2, A.hull2], [0.9, 10.2, 1.5, A.main]]) block(Y, x, H + 2.3, z, 1.05, h, c, CY); // the old town, behind the brow
};

export const STAGES = [
  { name: 'Outpost', what: 'Six rooms, one bar, no plan. This is what you have now.' },
  { name: 'Starport', what: 'A double ring with eight landing pads. Traders and couriers start to call.', fn: starport },
  { name: 'Citadel', what: 'Eight armoured petals close round the keel, with heavy guns between them.', fn: citadel },
  { name: 'Ark', what: 'A hull with a beak and engines underneath, flight decks and a garden. Home can leave.', fn: ark },
  { name: 'Wandering Fortress', what: 'The wings open: fourteen feathers with a town on each. A bird the size of a city.', fn: fortress },
];
// How far to stand back, the height of the middle, and the size of a stage in battle units
export const VIEW = [{ d: 19, y: -0.4 }, { d: 33, y: -0.6 }, { d: 36, y: -2.4 }, { d: 56, y: -5, z: 2 }, { d: 86, y: -6, z: -3 }];
export function buildStages() { return STAGES.map((s, i) => (s.fn ? build('v3stage' + i, s.fn) : new THREE.Group())); }
