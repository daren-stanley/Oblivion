// Version 5 of how the base grows: three concepts of ten steps each, for Daren to pick from (29 Dec 2026).
// His brief: the old station must not sit on top like a cherry, the last step is a warship like version 4's Ark, and perhaps ten steps instead of five.
// So the six rooms move: every step says where they stand, and the ship is built round them. Bird shapes are for the Kestrels only. Front is +z.
import * as THREE from 'three';
import { PAL, build } from '../../lib/style.js';
const A = PAL.ally, TAU = Math.PI * 2, CY = 0x9fe8ff, LEAF = 0x5fa55a, LEAF2 = 0x86bf5e;
const round = (Y, n, fn, off = 0) => { for (let i = 0; i < n; i++) Y.group(0, 0, 0, 0, (i + off) / n * TAU, 0, () => fn(i)); };
const dome = (Y, r, c, x, y, z, seg = 14) => Y.add(new THREE.SphereGeometry(r, seg, 6, 0, TAU, 0, Math.PI / 2), c, x, y, z);
const block = (Y, x, y, z, w, h, c, lamp = A.glass) => { // a building with lit floors on two sides
  Y.box(w, h, w, c, x, y + h / 2, z).box(w * 0.7, 0.16, w * 0.7, A.dark, x, y + h + 0.08, z);
  for (let k = 0.4; k < h - 0.15; k += 0.42) Y.lamp(w * 0.72, 0.13, w + 0.04, lamp, x, y + k, z);
};

const both = (fn) => { fn(-1); fn(1); };
const turret = (Y, x, y, z, k, turn = 0, n = 3) => Y.group(x, y, z, 0, turn, 0, () => { // built along +z
  Y.drum(1.25 * k, 1.4 * k, 0.5 * k, A.dark, 14, 0, 0.2 * k, 0).loft([{ z: -1.5 * k, w: 0.9 * k, h: 0.42 * k }, { z: 0.3 * k, w: 1.15 * k, h: 0.5 * k }, { z: 1.4 * k, w: 0.85 * k, h: 0.26 * k, y: -0.12 * k }], A.hull, 0, 0.95 * k, 0).loft([{ z: -1.0 * k, w: 1.0 * k, h: 0.47 * k }, { z: -0.5 * k, w: 1.07 * k, h: 0.49 * k }], A.red, 0, 0.96 * k, 0);
  for (let i = 0; i < n; i++) { const X = (i - (n - 1) / 2) * 0.55 * k; Y.drumZ(0.13 * k, 0.17 * k, 2.6 * k, A.steel, X, 0.85 * k, 2.5 * k, 8).drumZ(0.2 * k, 0.2 * k, 0.4 * k, A.dark, X, 0.85 * k, 3.7 * k, 8); }
});
const flak = (Y, x, y, z, turn) => Y.group(x, y, z, 0, turn, 0, () => { Y.drum(0.34, 0.42, 0.3, A.dark, 8, 0, 0.1, 0).box(0.5, 0.34, 0.6, A.hull2, 0, 0.38, 0); both((s) => Y.box(0.08, 0.08, 0.9, A.steel, s * 0.13, 0.44, 0.65)); });
const nozzle = (Y, x, y, z, r, ring = A.yellow) => Y.drumZ(r * 0.72, r, r * 1.5, A.dark, x, y, z, 18).drumZ(r * 0.8, r * 0.8, r * 0.3, ring, x, y, z + r * 0.6, 18).drumZ(r * 1.06, r * 1.06, r * 0.16, A.steel, x, y, z - r * 0.7, 18).drumZ(r * 0.86, r * 0.86, 0.06, CY, x, y, z - r * 0.8, 18, false).drumZ(r * 0.4, r * 0.4, 0.08, 0xffffff, x, y, z - r * 0.82, 12, false);
const windows = (Y, x, y, z0, n, step) => { for (let k = 0; k < n; k++) if (k % 5 !== 3) Y.lamp(0.07, 0.15, step * 0.55, k % 7 === 5 ? CY : A.glass, x, y, z0 - k * step); };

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

// ---------- pieces of the long hull, 60 long; its middle is y 0, its deck 3.15 ----------
const D = 3.15;
const ribs = (Y) => { // the skeleton
  Y.box(1.0, 1.0, 46, A.steel, 0, -2.6, 1).box(0.5, 0.5, 42, A.steel, 0, 2.4, -1); both((s) => Y.box(0.4, 0.4, 42, A.steel, s * 4.9, 0, -1));
  for (let k = 0; k < 11; k++) { const z = -20 + k * 4.1; both((s) => Y.box(0.36, 4.6, 0.36, k % 2 ? A.yellow : A.steel, s * 5.0, 0, z)); Y.box(10.3, 0.36, 0.36, k % 2 ? A.yellow : A.steel, 0, 2.4, z).box(10.3, 0.36, 0.36, A.steel, 0, -2.4, z); }
};
const inner = (Y) => Y.loft([{ z: -21, w: 5.0, h: 2.4, c: 0.8 }, { z: 14, w: 5.3, h: 2.5, c: 0.8 }, { z: 25, w: 3.5, h: 1.7, c: 0.6 }], A.dark, 0, 0, 0);
const keel = (Y) => Y.loft([{ z: -19, w: 3.4, h: 0.9, c: 0.5 }, { z: 12, w: 3.8, h: 1.0, c: 0.5 }, { z: 24, w: 2.0, h: 0.6, y: 0.5, c: 0.4 }], A.main, 0, -3.0, 0);
const deckPlates = (Y) => { for (const [a, b] of [[-19, -10.4], [-9.8, 0.6], [1.2, 11.6]]) Y.loft([{ z: a, w: 5.1, h: 0.4, c: 0.25 }, { z: b, w: 5.3, h: 0.4, c: 0.25 }], A.hull, 0, 2.75, 0); Y.loft([{ z: 12.2, w: 5.3, h: 0.4, c: 0.25 }, { z: 19, w: 4.3, h: 0.4, c: 0.25 }, { z: 26, w: 3.0, h: 0.35, y: -0.6, c: 0.2 }], A.hull, 0, 2.75, 0); };
const flanks = (Y) => both((s) => {
  [[-19.6, 6.6], [-12.4, 6.6], [-5.2, 6.6], [2.0, 6.6]].forEach(([z, l], i) => {
    Y.loft([{ z, w: 0.45, h: 1.75, c: 0.3 }, { z: z + l, w: 0.45, h: 1.75, c: 0.3 }], i % 2 ? A.hull2 : A.hull, s * 5.75, 0.45, 0).box(0.1, 0.12, l * 0.86, A.dark, s * 6.2, 0.1, z + l / 2).box(0.1, 1.5, 0.1, A.dark, s * 6.2, 0.6, z + l * 0.68); windows(Y, s * 6.22, 1.1, z + l * 0.6, 6, 0.62);
    Y.box(0.2, 0.5, 1.4, i === 1 ? A.red : A.steel, s * 6.18, -0.55, z + l * 0.3);
  });
  Y.loft([{ z: 9.2, w: 0.45, h: 1.7, c: 0.25 }, { z: 23.6, w: 0.35, h: 1.1, x: s * -1.95, c: 0.2 }], A.hull, s * 5.6, 0.4, 0);
});
const bow = (Y) => {
  Y.loft([{ z: 24.4, w: 3.9, h: 1.8, c: 0.7 }, { z: 28.6, w: 2.7, h: 1.2, y: -0.3, c: 0.5 }, { z: 33.5, w: 0.9, h: 0.55, y: -0.75, c: 0.25 }], A.hull, 0, 0, 0).loft([{ z: 25.3, w: 3.68, h: 1.74, y: -0.05, c: 0.68 }, { z: 26.2, w: 3.44, h: 1.6, y: -0.12, c: 0.64 }], A.red, 0, 0, 0);
  Y.loft([{ z: 22, w: 2.4, h: 0.7, c: 0.3 }, { z: 31, w: 1.0, h: 0.35, y: 0.55, c: 0.2 }], A.main, 0, -1.95, 0).lamp(1.3, 0.12, 0.1, CY, 0, 0.95, 29.1); both((s) => { for (const z of [27.4, 28.6, 29.8]) Y.box(0.3, 0.34, 0.7, A.dark, s * (3.05 - (z - 27.4) * 0.36), -0.3 - (z - 27.4) * 0.09, z, 0, s * -0.35, 0); });
};
const bays = (Y) => both((s) => {
  Y.loft([{ z: -9, w: 1.5, h: 1.0, c: 0.4 }, { z: 14.5, w: 1.7, h: 1.15, c: 0.3 }], A.hull, s * 7.7, -0.9, 0).loft([{ z: 6, w: 1.66, h: 1.12, c: 0.3 }, { z: 8.2, w: 1.7, h: 1.15, c: 0.3 }], A.main, s * 7.7, -0.9, 0);
  Y.box(2.7, 1.6, 0.12, A.dark, s * 7.7, -0.9, 14.5).lamp(2.1, 0.1, 0.1, 0xfff0c0, s * 7.7, -0.3, 14.6); for (let k = 0; k < 8; k++) Y.box(0.36, 0.2, 0.14, k % 2 ? A.dark : A.yellow, s * 7.7 - 1.26 + k * 0.36, -0.02, 14.6);
  Y.box(2.9, 0.22, 9, A.hull2, s * 7.7, -1.85, 18.6).box(2.3, 0.06, 8.8, A.dark, s * 7.7, -1.72, 18.7); for (let k = 0; k < 8; k++) Y.lamp(0.14, 0.05, 0.6, CY, s * 7.7, -1.67, 15.4 + k * 1.05); windows(Y, s * 9.28, -0.6, 4.6, 16, 0.8);
});
const frameEngines = (Y) => { Y.box(9, 0.5, 0.6, A.steel, 0, 0, -21.6); both((s) => { nozzle(Y, s * 1.6, 1.1, -23.6, 1.25, A.red); Y.drumZ(1.0, 1.0, 2.4, A.steel, s * 1.6, 1.1, -21.6, 12); }); nozzle(Y, 0, -1.2, -23.6, 1.15, A.red); };
const engines = (Y) => {
  Y.loft([{ z: -23, w: 3.4, h: 2.3, c: 0.6 }, { z: -19.5, w: 3.8, h: 2.7, c: 0.6 }], A.hull2, 0, 0, 0);
  both((s) => {
    Y.loft([{ z: -26, w: 2.1, h: 2.1, c: 0.6 }, { z: -19.5, w: 2.5, h: 2.5, c: 0.6 }, { z: -15.5, w: 1.6, h: 1.7, c: 0.5 }], A.hull, s * 5.6, 0.2, 0).loft([{ z: -24.6, w: 2.24, h: 2.24, c: 0.6 }, { z: -23.2, w: 2.32, h: 2.32, c: 0.6 }], A.main, s * 5.6, 0.2, 0);
    for (let k = 0; k < 5; k++) Y.box(0.12, 1.6, 0.36, A.dark, s * 8.05, 0.2, -18.4 - k * 0.8); for (let k = 0; k < 3; k++) Y.box(1.9, 0.14, 1.3, k % 2 ? A.hull2 : A.red, s * 8.9, 1.2 - k, -20.6); nozzle(Y, s * 5.6, 0.2, -27.2, 1.75);
  });
};
const runway = (Y, x, y, z0, z1, w) => { Y.box(w, 0.08, z1 - z0, A.dark, x, y, (z0 + z1) / 2); both((s) => Y.box(0.14, 0.1, z1 - z0, A.yellow, x + s * w * 0.46, y + 0.01, (z0 + z1) / 2)); for (let z = z0 + 0.8; z < z1 - 0.3; z += 1.3) Y.lamp(0.14, 0.06, 0.6, CY, x, y + 0.04, z); };
const mast = (Y, x, y, z, k = 1) => { both((s) => Y.drum(0.05 * k, 0.09 * k, 3.2 * k, A.steel, 6, x + s * 0.8 * k, y + 1.6 * k, z).lamp(0.18 * k, 0.18 * k, 0.18 * k, 0xff6a4a, x + s * 0.8 * k, y + 3.2 * k, z)); Y.box(2.4 * k, 0.6 * k, 0.2 * k, A.steel, x, y + 1.5 * k, z + 0.4 * k).drum(0.2 * k, 0.3 * k, 1.4 * k, A.dark, 8, x, y + 0.6 * k, z); };
const glasshouse = (Y, x, y, z, n) => { Y.box(3.0, 0.3, n * 1.1 + 0.3, A.dark, x, y, z); for (let k = 0; k < n; k++) Y.add(new THREE.CylinderGeometry(1.1, 1.1, 0.95, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), k % 2 ? LEAF : LEAF2, x, y + 0.1, z + (k - (n - 1) / 2) * 1.1); };

// ---------- A: the keel. The rooms are strung along a spine, and the ship is plated over them ----------
const spine = (Y) => { // small: the first five rooms in a row
  both((s) => { for (const y of [-1.1, -1.9]) Y.box(0.14, 0.14, 30, A.steel, s * 0.7, y, 0); }); for (let k = 0; k < 20; k++) { Y.box(1.5, 0.1, 0.1, A.steel, 0, -1.1, -14.2 + k * 1.5).box(1.5, 0.1, 0.1, A.steel, 0, -1.9, -14.2 + k * 1.5); both((s) => Y.box(0.08, 1.1, 0.08, A.steel, s * 0.7, -1.5, -13.5 + k * 1.5, k % 2 ? 0.95 : -0.95)); }
  for (const z of [-9.5, -4.6, 0, 4.6, 9.5]) Y.box(2.2, 0.36, 2.0, A.hull2, 0, -0.95, z).box(2.25, 0.12, 2.05, A.yellow, 0, -0.78, z);
};
const spinePower = (Y) => { for (const z of [-7, 7]) both((s) => { Y.box(6.6, 0.1, 0.1, A.steel, s * 4, -1.5, z); for (let k = 0; k < 4; k++) Y.box(1.4, 0.04, 2.6, A.main, s * (2.2 + k * 1.5), -1.5, z).box(1.42, 0.05, 0.05, A.hull, s * (2.2 + k * 1.5), -1.5, z); }); for (const z of [-3, 0, 3]) both((s) => Y.drumZ(0.55, 0.55, 2.4, s > 0 ? A.hull : A.red, s * 1.4, -2.4, z, 12).drumZ(0.58, 0.58, 0.2, A.dark, s * 1.4, -2.4, z, 12)); };
const spineEngines = (Y) => { Y.loft([{ z: -17.6, w: 1.7, h: 1.2, c: 0.4 }, { z: -14.4, w: 1.1, h: 0.8, c: 0.3 }], A.hull, 0, -1.5, 0).loft([{ z: -16.6, w: 1.6, h: 1.14, c: 0.4 }, { z: -15.9, w: 1.48, h: 1.04, c: 0.4 }], A.red, 0, -1.5, 0); both((s) => nozzle(Y, s * 0.95, -1.5, -18.4, 0.85)); Y.loft([{ z: 13.8, w: 1.1, h: 0.7, c: 0.3 }, { z: 17, w: 0.4, h: 0.3, y: -0.2, c: 0.1 }], A.hull, 0, -1.5, 0); };
const longhouse = (Y) => { // the deckhouse, with the rooms set into its front, its sides and its back
  Y.loft([{ z: -12.6, w: 2.7, h: 1.3, c: 0.3 }, { z: 11.0, w: 2.7, h: 1.3, c: 0.3 }], A.hull, 0, D + 1.2, 0).loft([{ z: 9.4, w: 3.0, h: 1.55, c: 0.35 }, { z: 12.4, w: 2.75, h: 1.45, c: 0.3 }], A.hull, 0, D + 1.35, 0).loft([{ z: 11.4, w: 2.9, h: 1.55, c: 0.35 }, { z: 12.0, w: 2.84, h: 1.52, c: 0.35 }], A.red, 0, D + 1.35, 0);
  for (const z of [1.2, 9.4]) Y.loft([{ z: z - 0.8, w: 1.1, h: 1.1, c: 0.3 }, { z: z + 0.8, w: 1.1, h: 1.1, c: 0.3 }], A.hull2, 3.7, D + 1.0, 0); for (const z of [-11.2, -2.6]) Y.loft([{ z: z - 0.8, w: 1.1, h: 1.1, c: 0.3 }, { z: z + 0.8, w: 1.1, h: 1.1, c: 0.3 }], A.hull2, -3.7, D + 1.0, 0);
  windows(Y, 2.72, D + 1.6, -1.6, 13, 0.75); windows(Y, -2.72, D + 1.6, 8.8, 13, 0.75);
};
const bridgeA = (Y) => { // armour cheeks close round the Command Deck, so only its windows look out
  both((s) => Y.loft([{ z: -8.4, w: 0.45, h: 2.5, c: 0.25 }, { z: -4.0, w: 0.5, h: 2.7, c: 0.3 }, { z: 2.6, w: 0.35, h: 1.1, y: -1.5, c: 0.2 }], A.hull, s * 2.65, D + 4.6, 0).box(0.12, 0.6, 2.2, A.main, s * 3.14, D + 5.4, -5.4).box(0.14, 0.12, 5, A.dark, s * 3.1, D + 4.0, -4.6));
  Y.loft([{ z: -9.6, w: 2.4, h: 3.0, c: 0.5 }, { z: -5.6, w: 2.4, h: 3.0, c: 0.5 }], A.hull2, 0, D + 4.8, 0).loft([{ z: -10.2, w: 2.6, h: 0.45, c: 0.2 }, { z: -3.6, w: 2.0, h: 0.35, y: 0.25, c: 0.15 }], A.hull, 0, D + 8.0, 0).lamp(3.4, 0.24, 0.1, A.glass, 0, D + 7.2, -5.56); mast(Y, 0, D + 8.4, -8.2, 1.1);
};
const gunsA = (Y) => { turret(Y, 0, D + 2.8, 7.2, 1.15); turret(Y, 0, D + 2.4, -11.2, 0.95, Math.PI); both((s) => { turret(Y, s * 3.6, D - 0.05, 16.6, 0.62, s * 0.12, 2); for (const z of [-3, 3, 9]) flak(Y, s * 7.7, 0.2, z, s * 1.4); }); };
const trimA = (Y) => { runway(Y, 0, D + 0.03, 15.2, 18.9, 3.4); Y.group(0, 0, 0, 0, 0, 0, () => { glasshouse(Y, 3.9, D + 0.1, -7, 5); }); Y.group(0, D - 0.22, 22.4, 0.1, 0, 0, () => Y.digits('10', 1.7, A.main, 0, 0, 0)); for (const z of [-16.5, 13.4]) Y.box(9.6, 0.05, 0.1, A.dark, 0, D + 0.01, z); };

// ---------- B: the shipyard. The station builds the ship next to it, then moves aboard ----------
const dock = (Y) => { // four gantries and a floor, open at both ends
  for (const z of [-19, -6.5, 6, 18.5]) { both((s) => Y.box(0.9, 16, 0.9, A.steel, s * 11, 0.6, z).box(1.2, 1.4, 1.2, A.yellow, s * 11, 8.4, z).box(1.0, 0.5, 2.6, A.hull2, s * 11, -7.2, z)); Y.box(23, 0.8, 0.9, A.steel, 0, 8.6, z).box(23, 0.6, 0.9, A.steel, 0, -7.2, z); for (let k = 0; k < 9; k++) Y.box(0.9, 0.86, 0.96, k % 2 ? A.dark : A.yellow, -8 + k * 2, 8.6, z); Y.lamp(3, 0.14, 0.3, 0xfff0c0, 0, 8.1, z); }
  both((s) => Y.box(1.6, 0.5, 42, A.hull, s * 11, 7.0, 0).box(1.8, 0.4, 42, A.hull2, s * 11, -5.4, 0).box(0.3, 0.3, 42, A.red, s * 11.9, 7.0, 0)); for (const [x, z] of [[-4, -12], [3, 1], [-2, 12]]) Y.box(1.6, 0.9, 1.6, A.red, x, 7.8, z).box(0.12, 3.0, 0.12, A.steel, x, 6.0, z).box(0.6, 0.4, 0.6, A.dark, x, 4.5, z);
};
const link = (Y) => { Y.box(5.4, 1.1, 1.6, A.hull, 10.4, -1.2, 0).box(5.5, 0.3, 1.7, A.main, 10.4, -1.2, 0); for (let k = 0; k < 6; k++) Y.lamp(0.4, 0.14, 1.66, A.glass, 8.6 + k * 0.7, -0.85, 0); };
const keepLow = (Y) => { // a stepped castle amidships, a room in each face
  Y.loft([{ z: -11.5, w: 3.9, h: 1.7, c: 0.5 }, { z: 3.2, w: 3.9, h: 1.7, c: 0.5 }], A.hull, 0, D + 1.5, 0).box(8.0, 0.16, 14.8, A.dark, 0, D + 3.2, -4.1).loft([{ z: -9.4, w: 2.9, h: 1.5, c: 0.4 }, { z: 1.4, w: 2.6, h: 1.4, c: 0.4 }], A.hull2, 0, D + 4.6, 0).loft([{ z: -9.5, w: 2.94, h: 0.3, c: 0.1 }, { z: 1.5, w: 2.64, h: 0.3, c: 0.1 }], A.main, 0, D + 5.4, 0);
  both((s) => { windows(Y, s * 2.86, D + 4.7, 0.6, 12, 0.75); for (const z of [-11, 2.4]) Y.loft([{ z: z - 1.2, w: 0.8, h: 1.9, c: 0.3 }, { z: z + 1.2, w: 0.8, h: 1.9, c: 0.3 }], A.hull2, s * 4.2, D + 1.6, 0); Y.loft([{ z: 2.6, w: 0.5, h: 1.8, c: 0.2 }, { z: 5.4, w: 0.4, h: 1.2, y: -0.5, c: 0.2 }], A.red, s * 2.9, D + 1.7, 0); });
};
const keepHigh = (Y) => { both((s) => { Y.loft([{ z: -7.4, w: 0.4, h: 1.9, c: 0.2 }, { z: -3.6, w: 0.4, h: 1.9, c: 0.2 }, { z: 0.2, w: 0.3, h: 0.6, y: -1.2, c: 0.15 }], A.hull, s * 2.4, D + 7.4, 0).box(2.6, 0.4, 1.4, A.hull, s * 4.0, D + 6.4, -4.4).box(0.3, 1.0, 1.8, A.red, s * 5.3, D + 6.5, -4.4).lamp(2.2, 0.16, 0.06, A.glass, s * 4.0, D + 6.44, -3.68); }); Y.loft([{ z: -9.4, w: 1.9, h: 3.0, c: 0.4 }, { z: -6.6, w: 2.0, h: 3.0, c: 0.4 }], A.hull, 0, D + 8.2, 0).lamp(2.6, 0.24, 0.1, A.glass, 0, D + 10.3, -6.56); mast(Y, 0, D + 11.2, -8, 1.3); };
const gunsB = (Y) => { Y.drum(1.9, 2.1, 1.1, A.hull2, 16, 0, D + 0.5, 12.4); turret(Y, 0, D + 1.0, 12.4, 1.25); turret(Y, 0, D - 0.1, 18.6, 1.15); turret(Y, 0, D, -15.4, 1.05, Math.PI); both((s) => { for (const z of [8, 5.6]) flak(Y, s * 4.4, D, z, s * 1.2); }); };
const dockDecks = (Y) => { // half the dock comes along, folded down as two flight decks
  both((s) => { Y.loft([{ z: -20, w: 2.9, h: 0.8, c: 0.3 }, { z: 17, w: 2.9, h: 0.8, c: 0.3 }, { z: 23, w: 1.9, h: 0.5, x: s * -0.9, y: 0.25, c: 0.2 }], A.hull, s * 11, 0.4, 0).loft([{ z: 9, w: 2.93, h: 0.83, c: 0.3 }, { z: 11.4, w: 2.93, h: 0.83, c: 0.3 }], A.yellow, s * 11, 0.4, 0); runway(Y, s * 11, 1.24, -18, 16.6, 3.8);
    for (const z of [-15, -5, 5, 14]) Y.box(3.0, 1.0, 1.6, A.steel, s * 7.2, 0.1, z).box(0.5, 1.8, 0.9, z % 2 ? A.yellow : A.hull2, s * 7.0, 0.3, z); for (let k = 0; k < 4; k++) Y.box(2.6, 0.9, 2.6, k % 2 ? A.main : A.hull2, s * 11, -0.8, -13 + k * 8); windows(Y, s * 13.92, 0.4, 14, 34, 0.9); nozzle(Y, s * 11, 0.2, -21.2, 1.0, A.red); flak(Y, s * 13.2, 1.2, -17, s * 1.5); });
  Y.group(0, D - 0.35, 23.0, 0.1, 0, 0, () => Y.digits('10', 1.5, A.main, 0, 0, 0));
};

// ---------- C: the walls. Nothing moves; armour closes round the station until it is the middle of a broad ship ----------
const E = -0.72; // its deck, level with the floors of the rooms
const tub = (Y) => { // an eight-sided armoured tub, and a solid block between each pair of rooms
  Y.add(new THREE.CylinderGeometry(6.5, 6.5, 0.5, 8).rotateY(Math.PI / 8), A.hull, 0, E - 0.25, 0).add(new THREE.CylinderGeometry(6.4, 4.6, 1.9, 8).rotateY(Math.PI / 8), A.main, 0, E - 1.45, 0).add(new THREE.CylinderGeometry(4.6, 3.0, 0.8, 8).rotateY(Math.PI / 8), A.dark, 0, E - 2.8, 0);
  round(Y, 4, (i) => { Y.loft([{ z: 1.7, w: 0.7, h: 0.8, c: 0.2 }, { z: 3.4, w: 1.7, h: 0.8, c: 0.3 }, { z: 5.2, w: 1.5, h: 0.75, c: 0.3 }], i % 2 ? A.hull : A.hull2, 0, E + 0.78, 0).loft([{ z: 4.4, w: 1.64, h: 0.82, c: 0.3 }, { z: 4.8, w: 1.58, h: 0.8, c: 0.3 }], A.red, 0, E + 0.78, 0); both((s) => Y.lamp(0.5, 0.12, 0.05, A.glass, s * 0.6, E + 0.9, 5.22)); }, 0.5);
};
const gunsC1 = (Y) => round(Y, 4, () => turret(Y, 0, E + 1.5, 3.9, 0.5, 0, 2), 0.5);
const blocks = (Y) => { // the hull squares up: shoulders, a fore part and an after part
  Y.loft([{ z: -14, w: 6.4, h: 1.5, c: 0.6 }, { z: -9, w: 8.0, h: 1.7, c: 0.6 }, { z: 9, w: 8.0, h: 1.7, c: 0.6 }, { z: 14, w: 6.6, h: 1.6, c: 0.6 }], A.dark, 0, E - 1.9, 0).loft([{ z: -12, w: 4.6, h: 0.6, c: 0.3 }, { z: 12, w: 4.6, h: 0.6, c: 0.3 }], A.main, 0, E - 3.8, 0);
  Y.loft([{ z: 5.6, w: 7.9, h: 0.35, c: 0.2 }, { z: 9, w: 7.9, h: 0.35, c: 0.2 }, { z: 14.2, w: 6.5, h: 0.35, c: 0.2 }], A.hull, 0, E - 0.35, 0).loft([{ z: -14.2, w: 6.3, h: 0.35, c: 0.2 }, { z: -9, w: 7.9, h: 0.35, c: 0.2 }, { z: -5.6, w: 7.9, h: 0.35, c: 0.2 }], A.hull, 0, E - 0.35, 0);
  both((s) => { Y.loft([{ z: -9, w: 0.45, h: 1.35, c: 0.3 }, { z: -0.3, w: 0.45, h: 1.35, c: 0.3 }], A.hull2, s * 8.2, E - 1.5, 0).loft([{ z: 0.3, w: 0.45, h: 1.35, c: 0.3 }, { z: 9, w: 0.45, h: 1.35, c: 0.3 }], A.hull, s * 8.2, E - 1.5, 0).box(1.6, 0.3, 11.2, A.hull2, s * 7.0, E - 0.2, 0); windows(Y, s * 8.67, E - 1.2, 8.2, 22, 0.74); for (const z of [-7.4, 7.4]) Y.loft([{ z: z - 1.6, w: 1.6, h: 0.75, c: 0.3 }, { z: z + 1.6, w: 1.6, h: 0.75, c: 0.3 }], A.hull2, s * 5.4, E + 0.7, 0).box(2.0, 0.12, 0.3, A.dark, s * 5.4, E + 1.46, z).box(2.0, 0.12, 0.3, A.dark, s * 5.4, E + 1.46, z + 0.7); });
};
const enginesC = (Y) => { Y.loft([{ z: -19, w: 6.0, h: 2.0, c: 0.6 }, { z: -13.6, w: 6.6, h: 2.2, c: 0.6 }], A.hull, 0, E - 1.4, 0).loft([{ z: -17.6, w: 6.2, h: 2.08, c: 0.6 }, { z: -16.4, w: 6.32, h: 2.12, c: 0.6 }], A.main, 0, E - 1.4, 0); for (const x of [-4, 0, 4]) nozzle(Y, x, E - 1.4, -20.2, 1.55); for (let k = 0; k < 5; k++) Y.box(7, 0.14, 0.4, A.dark, 0, E + 0.85, -14.6 - k * 0.8); };
const decksC = (Y) => both((s) => { Y.loft([{ z: -13, w: 2.3, h: 0.6, c: 0.25 }, { z: 15, w: 2.3, h: 0.6, c: 0.25 }, { z: 19, w: 1.6, h: 0.4, x: s * -0.6, y: 0.2, c: 0.2 }], A.hull, s * 11.4, E - 1.2, 0).loft([{ z: 8, w: 2.33, h: 0.63, c: 0.25 }, { z: 9.8, w: 2.33, h: 0.63, c: 0.25 }], A.yellow, s * 11.4, E - 1.2, 0); runway(Y, s * 11.4, E - 0.56, -11.6, 14.6, 3.0); for (const z of [-9, 0, 9]) Y.box(1.6, 0.9, 1.6, A.steel, s * 8.9, E - 1.4, z); windows(Y, s * 13.72, E - 1.2, 12.6, 27, 0.85); });
const bowC = (Y) => { Y.loft([{ z: 13.8, w: 6.7, h: 1.9, c: 0.6 }, { z: 20, w: 5.0, h: 1.6, y: -0.1, c: 0.6 }, { z: 27, w: 2.2, h: 0.9, y: -0.6, c: 0.4 }], A.hull, 0, E - 1.9, 0).loft([{ z: 15, w: 6.42, h: 1.86, c: 0.6 }, { z: 16.2, w: 6.1, h: 1.8, y: -0.03, c: 0.6 }], A.red, 0, E - 1.9, 0).box(3.0, 0.3, 0.2, A.dark, 0, E - 2.4, 27).lamp(2.6, 0.12, 0.1, CY, 0, E - 2.4, 27.1); both((s) => { for (const z of [18, 19.6, 21.2]) Y.box(0.3, 0.5, 0.9, A.dark, s * (5.55 - (z - 18) * 0.34), E - 2.0, z, 0, s * -0.28, 0); }); };
const gunsC2 = (Y) => { both((s) => { turret(Y, s * 4.6, E, 11.6, 0.95, s * 0.06); turret(Y, s * 4.6, E, -11, 0.8, Math.PI, 2); for (const z of [-4, 4]) flak(Y, s * 7.2, E, z, s * 1.5); flak(Y, s * 3, E - 0.2, 18, s * 0.6); }); runway(Y, 0, E + 0.05, 5.6, 14.6, 2.6); };
const cityC = (Y) => { // streets on both shoulders, a mast aft and the great gun in the keel
  both((s) => { for (let k = 0; k < 8; k++) { const z = 7.8 - k * 2.1, n = (k * 3 + (s > 0 ? 1 : 0)) % 7; if (n === 2) Y.box(1.1, 0.12, 1.3, LEAF, s * 7.1, E + 0.05, z).add(new THREE.IcosahedronGeometry(0.4, 1), LEAF2, s * 7.1, E + 0.4, z); else if (Math.abs(Math.abs(z) - 4) > 0.9) block(Y, s * 7.1, E, z, 1.1, 0.9 + n * 0.3, [A.hull, A.main, A.hull, A.hull2, A.red, A.hull2, A.hull][n], n % 2 ? CY : A.glass); }
    Y.loft([{ z: -17.6, w: 1.7, h: 1.9, c: 0.5 }, { z: -9, w: 1.9, h: 1.9, c: 0.5 }], A.hull2, s * 9.4, E - 1.4, 0); nozzle(Y, s * 9.4, E - 1.4, -18.8, 1.4, A.red); });
  Y.loft([{ z: -11.4, w: 1.7, h: 1.6, c: 0.4 }, { z: -8.0, w: 1.4, h: 1.5, c: 0.4 }], A.hull, 0, E + 1.6, 0).loft([{ z: -11.8, w: 2.3, h: 0.5, c: 0.2 }, { z: -7.4, w: 1.8, h: 0.5, c: 0.2 }], A.hull2, 0, E + 3.6, 0).lamp(2.8, 0.22, 0.1, A.glass, 0, E + 3.7, -7.36); mast(Y, 0, E + 4.0, -10, 1);
  Y.drumZ(1.3, 1.5, 24, A.steel, 0, E - 4.8, 9, 16).loft([{ z: -9, w: 1.6, h: 1.1, c: 0.5 }, { z: 6, w: 2.2, h: 1.5, c: 0.6 }, { z: 12, w: 1.8, h: 1.4, c: 0.5 }], A.hull, 0, E - 4.8, 0); for (let k = 0; k < 3; k++) Y.drumZ(1.75, 1.75, 1.1, k % 2 ? A.main : A.hull, 0, E - 4.8, 14 + k * 2.8, 16).drumZ(1.55, 1.55, 0.3, CY, 0, E - 4.8, 15.4 + k * 2.8, 16, false); Y.drumZ(2.0, 1.6, 1.8, A.yellow, 0, E - 4.8, 22, 16).drumZ(1.3, 1.3, 0.1, CY, 0, E - 4.8, 22.95, 16, false).box(1.8, 1.4, 14, A.hull2, 0, E - 3.6, 2);
};

// ---------- where the rooms stand: [x, y, z, turn, size] of the middle of each; the Command Deck and the Quarters share `core` ----------
const T = Math.PI / 2, OLD = { core: [0, 0, 0, 0, 1], hangar: [0, 0, 4.1, 0, 1], workshop: [4.1, 0, 0, T, 1], stores: [0, 0, -4.1, 2 * T, 1], labs: [-4.1, 0, 0, -T, 1] };
const ROW = { core: [0, 0.2, 0, 0, 1], hangar: [0, 0, 9.7, 0, 1], workshop: [0.3, 0.1, 4.6, T, 1], labs: [-0.3, 0, -4.6, -T, 1], stores: [0, -0.1, -9.5, 2 * T, 1] };
const LONG = { core: [0, D + 3.5, -1.4, 0, 1.7], hangar: [0, D + 1.2, 13.4, 0, 1.75], workshop: [4.2, D + 1.25, 5.3, T, 1.45], labs: [-4.2, D + 0.9, -6.9, -T, 1.5], stores: [0, D + 1.1, -14.2, 2 * T, 1.5] };
const KEEP = { core: [0, D + 6.5, -3.6, 0, 1.5], hangar: [0, D + 1.25, 4.4, 0, 1.6], workshop: [4.3, D + 1.4, -4.3, T, 1.6], labs: [-4.3, D + 1.0, -4.3, -T, 1.6], stores: [0, D + 1.0, -12.4, 2 * T, 1.4] };
const SHIP = (n) => (n < 10 ? 24 : 0); // the half-built ship lies beside the station until it sails

// Every layer: first step, last step, name, shape, and how far it is moved
export const CONCEPTS = [
  { key: 'A', name: 'The Keel', line: 'A spine grows into a ship, and the rooms are built into its deck.',
    layers: [[2, 4, 'spine', spine], [3, 4, 'spinePower', spinePower], [4, 4, 'spineEngines', spineEngines], [5, 5, 'ribs', ribs], [5, 7, 'frameEngines', frameEngines], [5, 10, 'longhouse', longhouse], [6, 10, 'inner', inner], [6, 10, 'keel', keel], [7, 10, 'deckPlates', deckPlates], [7, 10, 'flanks', flanks], [8, 10, 'bow', bow], [8, 10, 'engines', engines], [9, 10, 'bays', bays], [9, 10, 'gunsA', gunsA], [10, 10, 'bridgeA', bridgeA], [10, 10, 'trimA', trimA], [10, 10, 'engines2', (Y) => { both((s) => nozzle(Y, s * 1.6, 1.1, -24.2, 1.2, A.red)); nozzle(Y, 0, -1.2, -24.2, 1.1, A.red); }]],
    rooms: (n) => (n < 2 ? OLD : n < 5 ? ROW : LONG),
    view: (n) => (n < 2 ? [19] : n < 5 ? [44, 0, -0.8] : n < 8 ? [78, 0, 2] : [92, 0, 2, 2]),
    steps: [['Outpost', 'Six rooms round a core. What you have now.'], ['Spine', 'The rooms line up along a long truss.'], ['Lifeline', 'Solar wings and tanks along the spine.'], ['Tug', 'First engines. Slow, but home can move.'], ['Skeleton', 'Ribs for a real ship. The rooms get bigger and take their final places.'], ['Hull', 'The inner hull closes. Air from end to end.'], ['Armour', 'Deck and side plates go on.'], ['Ark', 'A bow and big engines. She leaves Earth.'], ['Warship', 'Launch bays and gun turrets.'], ['Wandering Fortress', 'An armoured bridge tower round the Command Deck, a garden and a number on the bow.']] },
  { key: 'B', name: 'The Shipyard', line: 'The station builds a ship beside it, then moves aboard.',
    layers: [[2, 9, 'starport', starport], [3, 9, 'dock', dock, SHIP], [3, 9, 'link', link], [4, 5, 'ribs', ribs, SHIP], [4, 10, 'keel', keel, SHIP], [5, 10, 'inner', inner, SHIP], [6, 10, 'engines', engines, SHIP], [7, 10, 'deckPlates', deckPlates, SHIP], [7, 10, 'flanks', flanks, SHIP], [7, 10, 'bow', bow, SHIP], [8, 10, 'keepLow', keepLow, SHIP], [9, 10, 'gunsB', gunsB, SHIP], [10, 10, 'keepHigh', keepHigh], [10, 10, 'dockDecks', dockDecks]],
    rooms: (n) => (n < 10 ? OLD : KEEP),
    view: (n) => (n < 2 ? [19] : n < 3 ? [33, 0, -0.6] : n < 10 ? [104, 13, 0] : [94, 0, 4, 2]),
    steps: [['Outpost', 'Six rooms round a core. What you have now.'], ['Starport', 'A ring with eight landing pads.'], ['Dry dock', 'Four gantries, a floor and nothing in it yet.'], ['Keel laid', 'The first bones of a ship.'], ['Hull', 'She starts to look like something.'], ['Engines', 'Two big ones, tested at night. Sorry, neighbours.'], ['Armour', 'Deck, sides and bow.'], ['Castle', 'A stepped tower with a place for every room.'], ['Ark', 'Guns in. She is ready, and waits for you.'], ['Wandering Fortress', 'Everyone moves aboard. Half the dock folds down as two flight decks, and she sails.']] },
  { key: 'C', name: 'The Walls', line: 'Rooms stay put. Armour closes round them until they are the middle of a broad ship.',
    layers: [[2, 4, 'starport', starport], [3, 10, 'tub', tub], [4, 10, 'gunsC1', gunsC1], [5, 10, 'blocks', blocks], [6, 10, 'enginesC', enginesC], [7, 10, 'decksC', decksC], [8, 10, 'bowC', bowC], [9, 10, 'gunsC2', gunsC2], [10, 10, 'cityC', cityC]],
    rooms: () => OLD,
    view: (n) => (n < 2 ? [19] : n < 5 ? [33, 0, -0.6] : n < 7 ? [48, 0, -1, -1] : n < 8 ? [60, 0, -1] : [74, 0, -1.5, 3]),
    steps: [['Outpost', 'Six rooms round a core. What you have now.'], ['Starport', 'A ring with eight landing pads.'], ['Bunker', 'An armoured tub, with solid blocks between the rooms.'], ['Citadel', 'Four gun turrets on the corners.'], ['Bastion', 'The ring goes. Broad shoulders, a fore part and an after part.'], ['Tug', 'Three engines. Home can move.'], ['Carrier', 'A flight deck on each side.'], ['Ark', 'A bow. She leaves Earth.'], ['Warship', 'Heavy turrets fore and aft, and a runway from the Hangar.'], ['Wandering Fortress', 'Streets on both shoulders, two more engines and one great gun under the keel.']] },
];
const at = (g, [x, y, z, turn, k], out) => { g.scale.setScalar(k); g.rotation.y = turn; g.position.set(x - Math.sin(turn) * out * k, y, z - Math.cos(turn) * out * k); };
// Shows step n (1 to 10) of a concept: `home` holds the layers, `base` is lib/station.js's model
export function show(home, base, c, n) {
  const C = CONCEPTS[c], seen = (home.userData.seen ||= {}); for (const o of Object.values(seen)) o.visible = false;
  for (const [a, b, name, fn, move] of C.layers) if (n >= a && n <= b) { const o = seen[name] ||= (() => { const m = build('v5' + name, fn); home.add(m); return m; })(); o.visible = true; o.position.x = move ? move(n) : 0; }
  const R = C.rooms(n); for (const q of Object.values(base.rooms)) { const id = q.id === 'deck' || q.id === 'quarters' ? 'core' : q.id; at(q.hit.parent, R[id], id === 'core' ? 0 : 4.1); q.size(1); }
  base.grow(1, 1); base.root.children[0].visible = R === OLD && !(c === 2 && n > 2);
}
