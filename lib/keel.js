// The Keel: how the base grows in ten steps, from six rooms round a core to an armoured carrier (Daren's pick, 29 Dec 2026).
// Only shapes and places here: what each step costs and gives is CLASSES in lib/base.js. The rooms are in lib/station.js.
// Bird shapes are for the Kestrels only. Front is +z.
import * as THREE from 'three';
import { PAL, build } from './style.js';
export const A = PAL.ally, TAU = Math.PI * 2, CY = 0x9fe8ff, LEAF = 0x5fa55a, LEAF2 = 0x86bf5e;
export const round = (Y, n, fn, off = 0) => { for (let i = 0; i < n; i++) Y.group(0, 0, 0, 0, (i + off) / n * TAU, 0, () => fn(i)); };
export const dome = (Y, r, c, x, y, z, seg = 14) => Y.add(new THREE.SphereGeometry(r, seg, 6, 0, TAU, 0, Math.PI / 2), c, x, y, z);
export const block = (Y, x, y, z, w, h, c, lamp = A.glass) => { // a building with lit floors on two sides
  Y.box(w, h, w, c, x, y + h / 2, z).box(w * 0.7, 0.16, w * 0.7, A.dark, x, y + h + 0.08, z);
  for (let k = 0.4; k < h - 0.15; k += 0.42) Y.lamp(w * 0.72, 0.13, w + 0.04, lamp, x, y + k, z);
};

export const both = (fn) => { fn(-1); fn(1); };
export const turret = (Y, x, y, z, k, turn = 0, n = 3) => Y.group(x, y, z, 0, turn, 0, () => { // built along +z
  Y.drum(1.25 * k, 1.4 * k, 0.5 * k, A.dark, 14, 0, 0.2 * k, 0).loft([{ z: -1.5 * k, w: 0.9 * k, h: 0.42 * k }, { z: 0.3 * k, w: 1.15 * k, h: 0.5 * k }, { z: 1.4 * k, w: 0.85 * k, h: 0.26 * k, y: -0.12 * k }], A.hull, 0, 0.95 * k, 0).loft([{ z: -1.0 * k, w: 1.0 * k, h: 0.47 * k }, { z: -0.5 * k, w: 1.07 * k, h: 0.49 * k }], A.red, 0, 0.96 * k, 0);
  for (let i = 0; i < n; i++) { const X = (i - (n - 1) / 2) * 0.55 * k; Y.drumZ(0.13 * k, 0.17 * k, 2.6 * k, A.steel, X, 0.85 * k, 2.5 * k, 8).drumZ(0.2 * k, 0.2 * k, 0.4 * k, A.dark, X, 0.85 * k, 3.7 * k, 8); }
});
export const flak = (Y, x, y, z, turn) => Y.group(x, y, z, 0, turn, 0, () => { Y.drum(0.34, 0.42, 0.3, A.dark, 8, 0, 0.1, 0).box(0.5, 0.34, 0.6, A.hull2, 0, 0.38, 0); both((s) => Y.box(0.08, 0.08, 0.9, A.steel, s * 0.13, 0.44, 0.65)); });
export const nozzle = (Y, x, y, z, r, ring = A.yellow) => Y.drumZ(r * 0.72, r, r * 1.5, A.dark, x, y, z, 18).drumZ(r * 0.8, r * 0.8, r * 0.3, ring, x, y, z + r * 0.6, 18).drumZ(r * 1.06, r * 1.06, r * 0.16, A.steel, x, y, z - r * 0.7, 18).drumZ(r * 0.86, r * 0.86, 0.06, CY, x, y, z - r * 0.8, 18, false).drumZ(r * 0.4, r * 0.4, 0.08, 0xffffff, x, y, z - r * 0.82, 12, false);
export const windows = (Y, x, y, z0, n, step) => { for (let k = 0; k < n; k++) if (k % 5 !== 3) Y.lamp(0.07, 0.15, step * 0.55, k % 7 === 5 ? CY : A.glass, x, y, z0 - k * step); };

// ---------- pieces of the long hull, 60 long; its middle is y 0, its deck 3.15 ----------
export const D = 3.15;
export const ribs = (Y) => { // the skeleton
  Y.box(1.0, 1.0, 46, A.steel, 0, -2.6, 1).box(0.5, 0.5, 42, A.steel, 0, 2.4, -1); both((s) => Y.box(0.4, 0.4, 42, A.steel, s * 4.9, 0, -1));
  for (let k = 0; k < 11; k++) { const z = -20 + k * 4.1; both((s) => Y.box(0.36, 4.6, 0.36, k % 2 ? A.yellow : A.steel, s * 5.0, 0, z)); Y.box(10.3, 0.36, 0.36, k % 2 ? A.yellow : A.steel, 0, 2.4, z).box(10.3, 0.36, 0.36, A.steel, 0, -2.4, z); }
};
export const inner = (Y) => Y.loft([{ z: -21, w: 5.0, h: 2.4, c: 0.8 }, { z: 14, w: 5.3, h: 2.5, c: 0.8 }, { z: 25, w: 3.5, h: 1.7, c: 0.6 }], A.dark, 0, 0, 0);
export const keel = (Y) => Y.loft([{ z: -19, w: 3.4, h: 0.9, c: 0.5 }, { z: 12, w: 3.8, h: 1.0, c: 0.5 }, { z: 24, w: 2.0, h: 0.6, y: 0.5, c: 0.4 }], A.main, 0, -3.0, 0);
export const deckPlates = (Y) => { for (const [a, b] of [[-19, -10.4], [-9.8, 0.6], [1.2, 11.6]]) Y.loft([{ z: a, w: 5.1, h: 0.4, c: 0.25 }, { z: b, w: 5.3, h: 0.4, c: 0.25 }], A.hull, 0, 2.75, 0); Y.loft([{ z: 12.2, w: 5.3, h: 0.4, c: 0.25 }, { z: 19, w: 4.3, h: 0.4, c: 0.25 }, { z: 26, w: 3.0, h: 0.35, y: -0.6, c: 0.2 }], A.hull, 0, 2.75, 0); };
export const flanks = (Y) => both((s) => {
  [[-19.6, 6.6], [-12.4, 6.6], [-5.2, 6.6], [2.0, 6.6]].forEach(([z, l], i) => {
    Y.loft([{ z, w: 0.45, h: 1.75, c: 0.3 }, { z: z + l, w: 0.45, h: 1.75, c: 0.3 }], i % 2 ? A.hull2 : A.hull, s * 5.75, 0.45, 0).box(0.1, 0.12, l * 0.86, A.dark, s * 6.2, 0.1, z + l / 2).box(0.1, 1.5, 0.1, A.dark, s * 6.2, 0.6, z + l * 0.68); windows(Y, s * 6.22, 1.1, z + l * 0.6, 6, 0.62);
    Y.box(0.2, 0.5, 1.4, i === 1 ? A.red : A.steel, s * 6.18, -0.55, z + l * 0.3);
  });
  Y.loft([{ z: 9.2, w: 0.45, h: 1.7, c: 0.25 }, { z: 23.6, w: 0.35, h: 1.1, x: s * -1.95, c: 0.2 }], A.hull, s * 5.6, 0.4, 0);
});
export const bow = (Y) => {
  Y.loft([{ z: 24.4, w: 3.9, h: 1.8, c: 0.7 }, { z: 28.6, w: 2.7, h: 1.2, y: -0.3, c: 0.5 }, { z: 33.5, w: 0.9, h: 0.55, y: -0.75, c: 0.25 }], A.hull, 0, 0, 0).loft([{ z: 25.3, w: 3.68, h: 1.74, y: -0.05, c: 0.68 }, { z: 26.2, w: 3.44, h: 1.6, y: -0.12, c: 0.64 }], A.red, 0, 0, 0);
  Y.loft([{ z: 22, w: 2.4, h: 0.7, c: 0.3 }, { z: 31, w: 1.0, h: 0.35, y: 0.55, c: 0.2 }], A.main, 0, -1.95, 0).lamp(1.3, 0.12, 0.1, CY, 0, 0.95, 29.1); both((s) => { for (const z of [27.4, 28.6, 29.8]) Y.box(0.3, 0.34, 0.7, A.dark, s * (3.05 - (z - 27.4) * 0.36), -0.3 - (z - 27.4) * 0.09, z, 0, s * -0.35, 0); });
};
export const bays = (Y) => both((s) => {
  Y.loft([{ z: -9, w: 1.5, h: 1.0, c: 0.4 }, { z: 14.5, w: 1.7, h: 1.15, c: 0.3 }], A.hull, s * 7.7, -0.9, 0).loft([{ z: 6, w: 1.66, h: 1.12, c: 0.3 }, { z: 8.2, w: 1.7, h: 1.15, c: 0.3 }], A.main, s * 7.7, -0.9, 0);
  Y.box(2.7, 1.6, 0.12, A.dark, s * 7.7, -0.9, 14.5).lamp(2.1, 0.1, 0.1, 0xfff0c0, s * 7.7, -0.3, 14.6); for (let k = 0; k < 8; k++) Y.box(0.36, 0.2, 0.14, k % 2 ? A.dark : A.yellow, s * 7.7 - 1.26 + k * 0.36, -0.02, 14.6);
  Y.box(2.9, 0.22, 9, A.hull2, s * 7.7, -1.85, 18.6).box(2.3, 0.06, 8.8, A.dark, s * 7.7, -1.72, 18.7); for (let k = 0; k < 8; k++) Y.lamp(0.14, 0.05, 0.6, CY, s * 7.7, -1.67, 15.4 + k * 1.05); windows(Y, s * 9.28, -0.6, 4.6, 16, 0.8);
});
export const frameEngines = (Y) => { Y.box(9, 0.5, 0.6, A.steel, 0, 0, -21.6); both((s) => { nozzle(Y, s * 1.6, 1.1, -23.6, 1.25, A.red); Y.drumZ(1.0, 1.0, 2.4, A.steel, s * 1.6, 1.1, -21.6, 12); }); nozzle(Y, 0, -1.2, -23.6, 1.15, A.red); };
export const engines = (Y) => {
  Y.loft([{ z: -23, w: 3.4, h: 2.3, c: 0.6 }, { z: -19.5, w: 3.8, h: 2.7, c: 0.6 }], A.hull2, 0, 0, 0);
  both((s) => {
    Y.loft([{ z: -26, w: 2.1, h: 2.1, c: 0.6 }, { z: -19.5, w: 2.5, h: 2.5, c: 0.6 }, { z: -15.5, w: 1.6, h: 1.7, c: 0.5 }], A.hull, s * 5.6, 0.2, 0).loft([{ z: -24.6, w: 2.24, h: 2.24, c: 0.6 }, { z: -23.2, w: 2.32, h: 2.32, c: 0.6 }], A.main, s * 5.6, 0.2, 0);
    for (let k = 0; k < 5; k++) Y.box(0.12, 1.6, 0.36, A.dark, s * 8.05, 0.2, -18.4 - k * 0.8); for (let k = 0; k < 3; k++) Y.box(1.9, 0.14, 1.3, k % 2 ? A.hull2 : A.red, s * 8.9, 1.2 - k, -20.6); nozzle(Y, s * 5.6, 0.2, -27.2, 1.75);
  });
};
export const runway = (Y, x, y, z0, z1, w) => { Y.box(w, 0.08, z1 - z0, A.dark, x, y, (z0 + z1) / 2); both((s) => Y.box(0.14, 0.1, z1 - z0, A.yellow, x + s * w * 0.46, y + 0.01, (z0 + z1) / 2)); for (let z = z0 + 0.8; z < z1 - 0.3; z += 1.3) Y.lamp(0.14, 0.06, 0.6, CY, x, y + 0.04, z); };
export const mast = (Y, x, y, z, k = 1) => { both((s) => Y.drum(0.05 * k, 0.09 * k, 3.2 * k, A.steel, 6, x + s * 0.8 * k, y + 1.6 * k, z).lamp(0.18 * k, 0.18 * k, 0.18 * k, 0xff6a4a, x + s * 0.8 * k, y + 3.2 * k, z)); Y.box(2.4 * k, 0.6 * k, 0.2 * k, A.steel, x, y + 1.5 * k, z + 0.4 * k).drum(0.2 * k, 0.3 * k, 1.4 * k, A.dark, 8, x, y + 0.6 * k, z); };
export const glasshouse = (Y, x, y, z, n) => { Y.box(3.0, 0.3, n * 1.1 + 0.3, A.dark, x, y, z); for (let k = 0; k < n; k++) Y.add(new THREE.CylinderGeometry(1.1, 1.1, 0.95, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), k % 2 ? LEAF : LEAF2, x, y + 0.1, z + (k - (n - 1) / 2) * 1.1); };

// ---------- A: the keel. The rooms are strung along a spine, and the ship is plated over them ----------
export const spine = (Y) => { // small: the first five rooms in a row
  both((s) => { for (const y of [-1.1, -1.9]) Y.box(0.14, 0.14, 30, A.steel, s * 0.7, y, 0); }); for (let k = 0; k < 20; k++) { Y.box(1.5, 0.1, 0.1, A.steel, 0, -1.1, -14.2 + k * 1.5).box(1.5, 0.1, 0.1, A.steel, 0, -1.9, -14.2 + k * 1.5); both((s) => Y.box(0.08, 1.1, 0.08, A.steel, s * 0.7, -1.5, -13.5 + k * 1.5, k % 2 ? 0.95 : -0.95)); }
  for (const z of [-9.5, -4.6, 0, 4.6, 9.5]) Y.box(2.2, 0.36, 2.0, A.hull2, 0, -0.95, z).box(2.25, 0.12, 2.05, A.yellow, 0, -0.78, z);
};
export const spinePower = (Y) => { for (const z of [-7, 7]) both((s) => { Y.box(6.6, 0.1, 0.1, A.steel, s * 4, -1.5, z); for (let k = 0; k < 4; k++) Y.box(1.4, 0.04, 2.6, A.main, s * (2.2 + k * 1.5), -1.5, z).box(1.42, 0.05, 0.05, A.hull, s * (2.2 + k * 1.5), -1.5, z); }); for (const z of [-3, 0, 3]) both((s) => Y.drumZ(0.55, 0.55, 2.4, s > 0 ? A.hull : A.red, s * 1.4, -2.4, z, 12).drumZ(0.58, 0.58, 0.2, A.dark, s * 1.4, -2.4, z, 12)); };
export const spineEngines = (Y) => { Y.loft([{ z: -17.6, w: 1.7, h: 1.2, c: 0.4 }, { z: -14.4, w: 1.1, h: 0.8, c: 0.3 }], A.hull, 0, -1.5, 0).loft([{ z: -16.6, w: 1.6, h: 1.14, c: 0.4 }, { z: -15.9, w: 1.48, h: 1.04, c: 0.4 }], A.red, 0, -1.5, 0); both((s) => nozzle(Y, s * 0.95, -1.5, -18.4, 0.85)); Y.loft([{ z: 13.8, w: 1.1, h: 0.7, c: 0.3 }, { z: 17, w: 0.4, h: 0.3, y: -0.2, c: 0.1 }], A.hull, 0, -1.5, 0); };
export const longhouse = (Y) => { // the deckhouse, with the rooms set into its front, its sides and its back
  Y.loft([{ z: -12.6, w: 2.7, h: 1.3, c: 0.3 }, { z: 11.0, w: 2.7, h: 1.3, c: 0.3 }], A.hull, 0, D + 1.2, 0).loft([{ z: 9.4, w: 3.0, h: 1.55, c: 0.35 }, { z: 12.4, w: 2.75, h: 1.45, c: 0.3 }], A.hull, 0, D + 1.35, 0).loft([{ z: 11.4, w: 2.9, h: 1.55, c: 0.35 }, { z: 12.0, w: 2.84, h: 1.52, c: 0.35 }], A.red, 0, D + 1.35, 0);
  for (const z of [1.2, 9.4]) Y.loft([{ z: z - 0.8, w: 1.1, h: 1.1, c: 0.3 }, { z: z + 0.8, w: 1.1, h: 1.1, c: 0.3 }], A.hull2, 3.7, D + 1.0, 0); for (const z of [-11.2, -2.6]) Y.loft([{ z: z - 0.8, w: 1.1, h: 1.1, c: 0.3 }, { z: z + 0.8, w: 1.1, h: 1.1, c: 0.3 }], A.hull2, -3.7, D + 1.0, 0);
  windows(Y, 2.72, D + 1.6, -1.6, 13, 0.75); windows(Y, -2.72, D + 1.6, 8.8, 13, 0.75);
};
export const bridgeA = (Y) => { // armour cheeks close round the Command Deck, so only its windows look out
  both((s) => Y.loft([{ z: -8.4, w: 0.45, h: 2.5, c: 0.25 }, { z: -4.0, w: 0.5, h: 2.7, c: 0.3 }, { z: 2.6, w: 0.35, h: 1.1, y: -1.5, c: 0.2 }], A.hull, s * 2.65, D + 4.6, 0).box(0.12, 0.6, 2.2, A.main, s * 3.14, D + 5.4, -5.4).box(0.14, 0.12, 5, A.dark, s * 3.1, D + 4.0, -4.6));
  Y.loft([{ z: -9.6, w: 2.4, h: 3.0, c: 0.5 }, { z: -5.6, w: 2.4, h: 3.0, c: 0.5 }], A.hull2, 0, D + 4.8, 0).loft([{ z: -10.2, w: 2.6, h: 0.45, c: 0.2 }, { z: -3.6, w: 2.0, h: 0.35, y: 0.25, c: 0.15 }], A.hull, 0, D + 8.0, 0).lamp(3.4, 0.24, 0.1, A.glass, 0, D + 7.2, -5.56); mast(Y, 0, D + 8.4, -8.2, 1.1);
};
export const gunsA = (Y) => { turret(Y, 0, D + 2.8, 7.2, 1.15); turret(Y, 0, D + 2.4, -11.2, 0.95, Math.PI); both((s) => { turret(Y, s * 3.6, D - 0.05, 16.6, 0.62, s * 0.12, 2); for (const z of [-3, 3, 9]) flak(Y, s * 7.7, 0.2, z, s * 1.4); }); };
export const trimA = (Y) => { runway(Y, 0, D + 0.03, 15.2, 18.9, 3.4); Y.group(0, 0, 0, 0, 0, 0, () => { glasshouse(Y, 3.9, D + 0.1, -7, 5); }); Y.group(0, D - 0.22, 22.4, 0.1, 0, 0, () => Y.digits('10', 1.7, A.main, 0, 0, 0)); for (const z of [-16.5, 13.4]) Y.box(9.6, 0.05, 0.1, A.dark, 0, D + 0.01, z); };

// Solar panels, a pair of wings for every size the player has built
const wing = (Y, y, z, x0, n, d) => both((s) => { Y.box(n * 1.5 + 0.4, 0.12, 0.12, A.steel, s * (x0 + n * 0.75 - 0.2), y, z); for (let k = 0; k < n; k++) Y.box(1.4, 0.05, d, A.main, s * (x0 + 0.75 + k * 1.5), y, z).box(1.42, 0.06, 0.06, A.hull, s * (x0 + 0.75 + k * 1.5), y, z).box(0.06, 0.06, d, A.hull, s * (x0 + k * 1.5), y, z); });
const rowWing = (i) => (Y) => wing(Y, -1.5, [2.4, -2.4, -12, 12.4][i], 1.0, 4, 2.6);
const hullWing = (i) => (Y) => { const z = [-13.5, -6.5, 0.5, 7.5][i]; both((s) => Y.box(0.5, 1.4, 0.9, A.hull2, s * 2.4, -4.0, z)); Y.box(5.4, 0.3, 0.7, A.steel, 0, -4.5, z); wing(Y, -4.5, z, 2.7, 5, 4.6); };

// Every layer: first step, last step, name, shape
export const LAYERS = [[2, 4, 'spine', spine], [3, 4, 'spinePower', spinePower], [4, 4, 'spineEngines', spineEngines], [5, 5, 'ribs', ribs], [5, 7, 'frameEngines', frameEngines], [5, 10, 'longhouse', longhouse], [6, 10, 'inner', inner], [6, 10, 'keel', keel], [7, 10, 'deckPlates', deckPlates], [7, 10, 'flanks', flanks], [8, 10, 'bow', bow], [8, 10, 'engines', engines], [9, 10, 'bays', bays], [9, 10, 'gunsA', gunsA], [10, 10, 'bridgeA', bridgeA], [10, 10, 'trimA', trimA], [10, 10, 'engines2', (Y) => { both((s) => nozzle(Y, s * 1.6, 1.1, -24.2, 1.2, A.red)); nozzle(Y, 0, -1.2, -24.2, 1.1, A.red); }]];
// Where the rooms stand: [x, y, z, turn, size] of the middle of each; the Command Deck and the Quarters share `core`
const T = Math.PI / 2, OLD = { core: [0, 0, 0, 0, 1], hangar: [0, 0, 4.1, 0, 1], workshop: [4.1, 0, 0, T, 1], stores: [0, 0, -4.1, 2 * T, 1], labs: [-4.1, 0, 0, -T, 1] };
const ROW = { core: [0, 0.2, 0, 0, 1], hangar: [0, 0, 9.7, 0, 1], workshop: [0.3, 0.1, 4.6, T, 1], labs: [-0.3, 0, -4.6, -T, 1], stores: [0, -0.1, -9.5, 2 * T, 1] };
const LONG = { core: [0, D + 3.5, -1.4, 0, 1.7], hangar: [0, D + 1.2, 13.4, 0, 1.75], workshop: [4.2, D + 1.25, 5.3, T, 1.45], labs: [-4.2, D + 0.9, -6.9, -T, 1.5], stores: [0, D + 1.1, -14.2, 2 * T, 1.5] };
export const SPOTS = { old: OLD, row: ROW, long: LONG };
export const spots = (n) => (n < 2 ? OLD : n < 5 ? ROW : LONG);
// The hull of step n with `solar` sizes of panels, as a group whose layers are made when they are first needed
export function buildKeel() {
  const root = new THREE.Group(), made = {}; let was = '';
  const get = (name, fn) => made[name] ||= (() => { const o = build('keel' + name, fn); root.add(o); return o; })();
  return { root, show(n, solar) {
    const key = n + ',' + solar; if (key === was) return; was = key;
    for (const o of Object.values(made)) o.visible = false;
    for (const [a, b, name, fn] of LAYERS) if (n >= a && n <= b) get(name, fn).visible = true;
    if (n > 1) for (let i = 0; i < solar; i++) get((n < 5 ? 'row' : 'hull') + i, (n < 5 ? rowWing : hullWing)(i)).visible = true;
  } };
}
