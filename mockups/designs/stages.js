// Version 4 of how the base grows, for Daren to judge. Each stage adds to the one before; the six rooms in the middle never change.
// The idea: an outpost gets a ring, then armour, then a warship's hull, then a fleet's worth of city. Bird shapes are for the Kestrels only (Daren, 29 Dec 2026).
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
const citadel = (Y) => { // eight armour plates round a keel, and guns between them
  Y.drum(4.0, 3.4, 0.5, A.dark, 24, 0, -2.0, 0).drum(3.5, 2.5, 1.3, A.hull, 24, 0, -2.9, 0).drum(2.6, 2.6, 0.24, A.yellow, 24, 0, -3.6, 0).drum(2.4, 1.4, 1.5, A.main, 20, 0, -4.4, 0).drum(1.5, 1.5, 0.2, A.red, 20, 0, -5.2, 0).drum(1.3, 0.5, 1.4, A.hull2, 16, 0, -6.0, 0).drum(0.4, 0.04, 2.2, A.dark, 10, 0, -7.7, 0);
  round(Y, 24, (i) => Y.lamp(0.42, 0.12, 0.05, A.glass, 0, -2.75, 3.1, -0.65));
  round(Y, 8, (i) => { // a plate: thick at the root, a sharp lip, an inlaid stripe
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
// The last two are warships in the usual mecha way: straight armour in layers, turrets, launch bays, a block of engines. No animal shapes; those belong to the Kestrels.
// The station is not perched on top: its keel is sunk into the deck, so it becomes the bridge island.
const both = (fn) => { fn(-1); fn(1); };
const turret = (Y, x, y, z, k, turn = 0, n = 3) => Y.group(x, y, z, 0, turn, 0, () => { // built along +z
  Y.drum(1.25 * k, 1.4 * k, 0.5 * k, A.dark, 14, 0, 0.2 * k, 0).loft([{ z: -1.5 * k, w: 0.9 * k, h: 0.42 * k }, { z: 0.3 * k, w: 1.15 * k, h: 0.5 * k }, { z: 1.4 * k, w: 0.85 * k, h: 0.26 * k, y: -0.12 * k }], A.hull, 0, 0.95 * k, 0).loft([{ z: -1.0 * k, w: 1.0 * k, h: 0.47 * k }, { z: -0.5 * k, w: 1.07 * k, h: 0.49 * k }], A.red, 0, 0.96 * k, 0);
  for (let i = 0; i < n; i++) { const X = (i - (n - 1) / 2) * 0.55 * k; Y.drumZ(0.13 * k, 0.17 * k, 2.6 * k, A.steel, X, 0.85 * k, 2.5 * k, 8).drumZ(0.2 * k, 0.2 * k, 0.4 * k, A.dark, X, 0.85 * k, 3.7 * k, 8); }
});
const flak = (Y, x, y, z, turn) => Y.group(x, y, z, 0, turn, 0, () => { Y.drum(0.34, 0.42, 0.3, A.dark, 8, 0, 0.1, 0).box(0.5, 0.34, 0.6, A.hull2, 0, 0.38, 0); both((s) => Y.box(0.08, 0.08, 0.9, A.steel, s * 0.13, 0.44, 0.65)); });
const nozzle = (Y, x, y, z, r, ring = A.yellow) => Y.drumZ(r * 0.72, r, r * 1.5, A.dark, x, y, z, 18).drumZ(r * 0.8, r * 0.8, r * 0.3, ring, x, y, z + r * 0.6, 18).drumZ(r * 1.06, r * 1.06, r * 0.16, A.steel, x, y, z - r * 0.7, 18).drumZ(r * 0.86, r * 0.86, 0.06, CY, x, y, z - r * 0.8, 18, false).drumZ(r * 0.4, r * 0.4, 0.08, 0xffffff, x, y, z - r * 0.82, 12, false);
const windows = (Y, x, y, z0, n, step) => { for (let k = 0; k < n; k++) if (k % 5 !== 3) Y.lamp(0.07, 0.15, step * 0.55, k % 7 === 5 ? CY : A.glass, x, y, z0 - k * step); };

const ark = (Y) => { // an armoured carrier, 60 long, the station amidships
  const H = -5.7;
  // three layers: a dark inner hull that shows in the gaps, armour over it, a navy keel under it
  Y.loft([{ z: -21, w: 5.2, h: 2.5, c: 0.8 }, { z: 14, w: 5.6, h: 2.6, c: 0.8 }, { z: 25, w: 3.6, h: 1.8, c: 0.6 }], A.dark, 0, H, 0);
  Y.loft([{ z: -19, w: 3.4, h: 0.9, c: 0.5 }, { z: 12, w: 3.8, h: 1.0, c: 0.5 }, { z: 24, w: 2.0, h: 0.6, y: 0.5, c: 0.4 }], A.main, 0, H - 3.0, 0);
  for (const [a, b, c] of [[-18, -10.4, A.hull], [-9.8, 0.6, A.hull], [1.2, 11.6, A.hull]]) { // deck armour
    Y.loft([{ z: a, w: 5.0, h: 0.4, c: 0.25 }, { z: b, w: 5.2, h: 0.4, c: 0.25 }], c, 0, H + 2.75, 0);
  }
  Y.loft([{ z: 12.2, w: 5.2, h: 0.4, c: 0.25 }, { z: 19, w: 4.2, h: 0.4, y: -0.25, c: 0.25 }, { z: 26, w: 2.9, h: 0.35, y: -0.95, c: 0.2 }], A.hull, 0, H + 2.75, 0); // foredeck
  // the bow: a blunt armoured block with sensor slits, and a chin
  Y.loft([{ z: 24.4, w: 3.9, h: 1.7, c: 0.7 }, { z: 28.6, w: 2.7, h: 1.2, y: -0.3, c: 0.5 }, { z: 33.5, w: 0.9, h: 0.55, y: -0.75, c: 0.25 }], A.hull, 0, H, 0).loft([{ z: 25.3, w: 3.68, h: 1.64, y: -0.05, c: 0.68 }, { z: 26.2, w: 3.44, h: 1.53, y: -0.12, c: 0.64 }], A.red, 0, H, 0);
  Y.loft([{ z: 24, w: 1.7, h: 0.5, c: 0.2 }, { z: 28.4, w: 1.1, h: 0.4, y: -0.75, c: 0.2 }, { z: 29.4, w: 0.7, h: 0.2, y: -1.0, c: 0.1 }], A.hull2, 0, H + 1.8, 0).lamp(1.3, 0.12, 0.1, CY, 0, H + 0.95, 29.0); both((s) => { for (const z of [27.4, 28.6, 29.8]) Y.box(0.3, 0.34, 0.7, A.dark, s * (3.05 - (z - 27.4) * 0.36), H - 0.3 - (z - 27.4) * 0.09, z, 0, s * -0.35, 0); }); // sensor hood, gun ports
  Y.loft([{ z: 22, w: 2.4, h: 0.7, c: 0.3 }, { z: 31, w: 1.0, h: 0.35, y: 0.55, c: 0.2 }], A.main, 0, H - 1.95, 0);
  both((s) => {
    // side armour in slabs, with the dark hull between them
    [[-19.6, 6.6], [-12.4, 6.6], [-5.2, 6.6], [2.0, 6.6]].forEach(([z, l], i) => {
      Y.loft([{ z, w: 0.45, h: 1.75, c: 0.3 }, { z: z + l, w: 0.45, h: 1.75, c: 0.3 }], i % 2 ? A.hull2 : A.hull, s * 5.75, H + 0.45, 0);
      Y.box(0.1, 0.12, l * 0.86, A.dark, s * 6.2, H + 0.1, z + l / 2).box(0.1, 1.5, 0.1, A.dark, s * 6.2, H + 0.6, z + l * 0.68); windows(Y, s * 6.22, H + 1.1, z + l * 0.6, 6, 0.62);
      Y.box(0.2, 0.5, 1.4, i === 1 ? A.red : A.steel, s * 6.18, H - 0.55, z + l * 0.3);
    });
    // launch bays: a long box on each flank, open to the front, with its own runway
    Y.loft([{ z: -9, w: 1.5, h: 1.0, c: 0.4 }, { z: 14.5, w: 1.7, h: 1.15, c: 0.3 }], A.hull, s * 7.7, H - 0.9, 0).loft([{ z: 6, w: 1.66, h: 1.12, c: 0.3 }, { z: 8.2, w: 1.7, h: 1.15, c: 0.3 }], A.main, s * 7.7, H - 0.9, 0);
    Y.box(2.7, 1.6, 0.12, A.dark, s * 7.7, H - 0.9, 14.5).lamp(2.1, 0.1, 0.1, 0xfff0c0, s * 7.7, H - 0.3, 14.6).lamp(0.08, 1.0, 0.1, 0xfff0c0, s * 6.65, H - 0.95, 14.6).lamp(0.08, 1.0, 0.1, 0xfff0c0, s * 8.75, H - 0.95, 14.6);
    for (let k = 0; k < 8; k++) Y.box(0.36, 0.2, 0.14, k % 2 ? A.dark : A.yellow, s * 7.7 - 1.26 + k * 0.36, H - 0.02, 14.6);
    Y.box(2.9, 0.22, 9, A.hull2, s * 7.7, H - 1.85, 18.6).box(2.3, 0.06, 8.8, A.dark, s * 7.7, H - 1.72, 18.7); for (let k = 0; k < 8; k++) Y.lamp(0.14, 0.05, 0.6, CY, s * 7.7, H - 1.67, 15.4 + k * 1.05); both((e) => Y.box(0.12, 0.08, 8.8, A.yellow, s * 7.7 + e * 1.28, H - 1.7, 18.7));
    windows(Y, s * 9.28, H - 0.6, 4.6, 16, 0.8);
    // bow armour, stepped, with an anchor block
    Y.loft([{ z: 12.6, w: 0.4, h: 1.5, c: 0.25 }, { z: 23.6, w: 0.35, h: 1.1, x: s * -1.75, c: 0.2 }], A.hull, s * 5.5, H + 0.4, 0).box(0.5, 0.7, 1.2, A.steel, s * 4.75, H + 0.2, 20.2, 0, s * -0.16, 0);
    // engine block: heavy shoulders, vents, square radiator plates
    Y.loft([{ z: -26, w: 2.1, h: 2.1, c: 0.6 }, { z: -19.5, w: 2.5, h: 2.5, c: 0.6 }, { z: -15.5, w: 1.6, h: 1.7, c: 0.5 }], A.hull, s * 5.6, H + 0.2, 0).loft([{ z: -24.6, w: 2.24, h: 2.24, c: 0.6 }, { z: -23.2, w: 2.32, h: 2.32, c: 0.6 }], A.main, s * 5.6, H + 0.2, 0);
    for (let k = 0; k < 5; k++) Y.box(0.12, 1.6, 0.36, A.dark, s * 8.05, H + 0.2, -18.4 - k * 0.8);
    for (let k = 0; k < 3; k++) Y.box(1.9, 0.14, 1.3, k % 2 ? A.hull2 : A.red, s * 8.9, H + 1.2 - k * 1.0, -20.6).lamp(0.08, 0.05, 1.1, 0xff8a2c, s * 9.86, H + 1.2 - k * 1.0, -20.6);
    nozzle(Y, s * 5.6, H + 0.2, -27.2, 1.75);
    for (const z of [17.5, 21]) flak(Y, s * (z > 20 ? 2.6 : 3.4), H + (z > 20 ? 2.45 : 2.85), z, s * 0.7); for (const z of [-3, 3, 9]) flak(Y, s * 8.0, H + 0.2, z, s * 1.4);
    Y.box(0.9, 0.5, 2.6, A.steel, s * 3.6, H + 3.35, -14.6).box(0.7, 0.3, 1.4, A.hull2, s * 3.6, H + 3.7, -14.8);
  });
  // stern
  Y.loft([{ z: -25, w: 3.4, h: 2.3, c: 0.6 }, { z: -20, w: 3.8, h: 2.7, c: 0.6 }], A.hull2, 0, H, 0); both((s) => nozzle(Y, s * 1.6, H + 1.1, -26.0, 1.25, A.red)); nozzle(Y, 0, H - 1.2, -26.0, 1.15, A.red);
  Y.loft([{ z: -23.5, w: 2.0, h: 0.6, c: 0.3 }, { z: -16.5, w: 2.4, h: 0.9, c: 0.3 }], A.hull, 0, H + 3.6, 0).box(3.2, 0.12, 0.5, A.dark, 0, H + 4.45, -18).box(3.2, 0.12, 0.5, A.dark, 0, H + 4.4, -19.2);
  // greenhouse between armour rails: food for a long way
  Y.box(3.4, 0.3, 4.6, A.dark, 0, H + 3.2, -13.4); for (let k = 0; k < 4; k++) Y.add(new THREE.CylinderGeometry(1.2, 1.2, 0.95, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), k % 2 ? LEAF : LEAF2, 0, H + 3.3, -11.8 - k * 1.1); for (let k = 0; k < 5; k++) Y.box(2.7, 0.5, 0.12, A.hull, 0, H + 3.45, -11.25 - k * 1.1);
  // the main battery, one firing over the other
  Y.drum(1.9, 2.1, 1.3, A.hull2, 16, 0, H + 3.5, 13.2); turret(Y, 0, H + 4.1, 13.2, 1.25); turret(Y, 0, H + 2.75, 18.6, 1.15);
  Y.group(0, H + 2.56, 22.4, 0.1, 0, 0, () => Y.digits('04', 1.6, A.main, 0, 0, 0));
  // deck plating: seams, hatches, a lift each side
  for (const z of [-16.5, -12.6, 9.5, 15.4]) Y.box(z > 12 ? 8.6 : 9.4, 0.05, 0.1, A.dark, 0, H + (z > 12 ? 3.05 : 3.15), z);
  both((s) => { Y.box(0.1, 0.05, 6.5, A.dark, s * 3.0, H + 3.16, -14); for (const [x, z, w, d, c] of [[4.0, -11.7, 1.1, 1.0, A.steel], [3.9, 10.4, 1.3, 1.3, A.hull2], [2.9, 8.6, 0.7, 0.5, A.steel], [3.6, 16.1, 1.0, 0.8, A.steel], [4.1, -17.3, 0.8, 0.9, A.red]]) Y.box(w, 0.14, d, c, s * x, H + (z > 12 ? 2.95 : 3.18), z);
    Y.box(1.7, 0.05, 2.6, A.dark, s * 3.7, H + 3.17, -8.8).box(1.4, 0.06, 0.12, A.yellow, s * 3.7, H + 3.18, -8.0).box(1.4, 0.06, 0.12, A.yellow, s * 3.7, H + 3.18, -9.6);
    for (const [z0, z1] of [[-8, -2], [0, 6], [9.5, 14]]) Y.box(1.5, 0.12, 0.12, A.dark, s * 7.7, H + 0.28, z0).box(0.7, 0.16, z1 - z0 - 3.4, A.hull2, s * 7.4, H + 0.24, (z0 + z1) / 2); });
  // the after tower: engine control, radar and masts
  Y.loft([{ z: -22.6, w: 1.5, h: 1.6, c: 0.4 }, { z: -18.6, w: 1.2, h: 1.6, c: 0.4 }], A.hull2, 0, H + 5.6, 0).loft([{ z: -22.9, w: 2.2, h: 0.6, c: 0.25 }, { z: -17.6, w: 1.7, h: 0.6, c: 0.25 }], A.hull, 0, H + 7.6, 0).lamp(2.7, 0.24, 0.1, A.glass, 0, H + 7.7, -17.56).loft([{ z: -22.95, w: 2.25, h: 0.62, c: 0.25 }, { z: -21.6, w: 2.14, h: 0.62, c: 0.25 }], A.red, 0, H + 7.6, 0);
  both((s) => { Y.lamp(0.08, 0.2, 3.0, A.glass, s * 1.9, H + 7.7, -19.6, 0, s * -0.095, 0).box(2.4, 0.16, 0.9, A.main, s * 2.9, H + 6.2, -21).box(0.14, 1.5, 0.9, A.hull, s * 4.1, H + 6.2, -21).drum(0.04, 0.07, 2.8, A.steel, 6, s * 1.2, H + 9.5, -21.6).lamp(0.16, 0.16, 0.16, 0xff6a4a, s * 1.2, H + 10.9, -21.6); });
  Y.drum(0.3, 0.4, 0.8, A.dark, 8, 0, H + 8.5, -19.6).box(3.0, 0.7, 0.2, A.steel, 0, H + 9.1, -19.6);
};
const fortress = (Y) => { // two city hulls on heavy pylons, and one great gun down the middle
  const H = -5.7, X = 17;
  both((s) => {
    for (const [z, l] of [[-13, 5], [5, 6]]) { Y.loft([{ z: z - l / 2, w: 4.4, h: 0.95, c: 0.35 }, { z: z + l / 2, w: 4.4, h: 0.95, c: 0.35 }], A.hull2, s * 11.6, H + 0.6, 0).box(6.4, 0.16, l * 0.5, A.main, s * 11.8, H + 1.6, z).box(6.6, 0.5, 0.3, A.dark, s * 11.8, H + 0.6, z + l / 2 + 0.1); windows(Y, s * 9.6, H + 1.72, z + l * 0.36, 5, 0.9); }
    Y.group(s * X, H, 0, 0, 0, 0, () => { // a city hull; o is its outer side
      const o = s;
      Y.loft([{ z: -27, w: 3.2, h: 2.4, c: 0.8 }, { z: 12, w: 3.6, h: 2.6, c: 0.8 }, { z: 22, w: 2.4, h: 1.7, c: 0.6 }], A.dark, 0, 0, 0).loft([{ z: -25, w: 2.4, h: 0.8, c: 0.4 }, { z: 16, w: 2.4, h: 0.8, c: 0.4 }], A.main, 0, -2.9, 0);
      Y.loft([{ z: 13, w: 3.9, h: 2.8, c: 0.9 }, { z: 21, w: 2.9, h: 2.0, y: -0.2, c: 0.7 }, { z: 25, w: 1.6, h: 1.0, y: -0.6, c: 0.5 }], A.hull, 0, 0, 0).loft([{ z: 15.4, w: 3.68, h: 2.64, y: -0.06, c: 0.9 }, { z: 17, w: 3.48, h: 2.48, y: -0.1, c: 0.9 }], A.yellow, 0, 0, 0).box(2.0, 0.24, 0.3, A.dark, 0, -0.6, 25).lamp(1.7, 0.1, 0.1, CY, 0, -0.6, 25.2);
      // great shields of armour outside, open rails at the top
      [[-25, 11.6], [-12.6, 11.6], [-0.2, 12]].forEach(([z, l], i) => { Y.loft([{ z, w: 0.5, h: 2.6, c: 0.35 }, { z: z + l, w: 0.5, h: 2.6, c: 0.35 }], i % 2 ? A.hull2 : A.hull, o * 3.9, 0.3, 0).box(0.12, 0.14, l * 0.9, A.dark, o * 4.42, -0.4, z + l / 2).box(0.12, 2.6, 0.12, A.dark, o * 4.42, 0.7, z + l * 0.3).box(0.14, 0.9, l * 0.34, i === 1 ? A.red : A.main, o * 4.4, -1.2, z + l * 0.7); windows(Y, o * 4.44, 0.5, z + l * 0.9, 13, 0.72); windows(Y, o * 4.44, 1.2, z + l * 0.9, 13, 0.72); });
      Y.box(0.6, 1.6, 37, A.hull2, -o * 3.4, 1.4, -6.5);
      // the town in its trench: streets, blocks, parks
      Y.box(6.2, 0.2, 36, A.steel, 0, 2.55, -6.5).box(0.5, 0.06, 35.6, A.dark, 0, 2.68, -6.5);
      for (let k = 0; k < 14; k++) both((e) => { const z = 9.6 - k * 2.45, n = (k * 5 + (e > 0 ? 3 : 0)) % 7; if (n === 2 || n === 5) { Y.box(1.9, 0.14, 1.9, n === 2 ? LEAF : LEAF2, e * 1.6, 2.7, z); for (const d of [-0.5, 0.5]) Y.add(new THREE.IcosahedronGeometry(0.36, 1), n === 2 ? LEAF2 : LEAF, e * 1.6 + d, 3.05, z + d * 0.7); } else { const mid = 1 - Math.abs(k - 6.5) / 9; block(Y, e * 1.55, 2.65, z, 1.35, (1.3 + n * 0.42) * mid + 0.7, [A.hull, A.hull2, A.main, A.hull, A.hull2, A.hull, A.red][n], n % 2 ? A.glass : CY); } });
      for (let k = 0; k < 7; k++) { const z = 10.8 - k * 5.8; Y.box(0.4, 3.4, 0.5, A.hull, o * 3.4, 3.8, z).box(0.4, 3.4, 0.5, A.hull, -o * 3.4, 3.8, z).box(7.2, 0.35, 0.5, A.hull, 0, 5.55, z).lamp(0.3, 0.12, 0.54, 0xff6a4a, 0, 5.8, z); } // ribs of the shutter that closes over it
      Y.loft([{ z: -32, w: 3.2, h: 2.6, c: 0.8 }, { z: -26, w: 3.8, h: 3.1, c: 0.8 }], A.hull, 0, 0.2, 0).loft([{ z: -30.4, w: 3.4, h: 2.76, c: 0.8 }, { z: -29, w: 3.56, h: 2.88, c: 0.8 }], A.red, 0, 0.2, 0); nozzle(Y, 0, 0.2, -33.4, 2.3); turret(Y, 0, 2.55, 15.4, 0.95, 0, 2); turret(Y, 0, 3.2, -28.6, 0.95, Math.PI, 2);
      for (const z of [-20, -8, 6]) flak(Y, o * 3.9, 2.85, z, o * 1.4);
    });
  });
  // the great gun: slung under the keel, collars and coils, its muzzle ahead of the bow
  const G = H - 5.2;
  Y.loft([{ z: -16, w: 2.0, h: 1.4, c: 0.6 }, { z: -8, w: 2.8, h: 2.0, c: 0.8 }, { z: 8, w: 2.8, h: 2.0, c: 0.8 }, { z: 13, w: 2.1, h: 1.7, c: 0.7 }], A.hull, 0, G, 0).loft([{ z: 2, w: 2.84, h: 2.04, c: 0.8 }, { z: 4.4, w: 2.84, h: 2.04, c: 0.8 }], A.red, 0, G, 0).box(2.4, 2.2, 14, A.hull2, 0, G + 2.2, -1).box(1.6, 2.0, 2.4, A.hull2, 0, G + 2.0, 19);
  Y.drumZ(1.25, 1.45, 22, A.steel, 0, G, 23, 16); for (let k = 0; k < 5; k++) Y.drumZ(1.75, 1.75, 1.1, k % 2 ? A.main : A.hull, 0, G, 15 + k * 3.2, 16).drumZ(1.5, 1.5, 0.3, CY, 0, G, 16.6 + k * 3.2, 16, false);
  Y.drumZ(2.3, 1.7, 3.0, A.hull, 0, G, 34.2, 16).drumZ(2.4, 2.4, 0.6, A.yellow, 0, G, 35.6, 16).drumZ(1.9, 1.9, 0.08, A.dark, 0, G, 35.92, 16).drumZ(1.35, 1.35, 0.1, CY, 0, G, 35.96, 16, false).drumZ(0.6, 0.6, 0.12, 0xffffff, 0, G, 35.99, 12, false);
  both((s) => Y.box(0.5, 0.7, 5, A.dark, s * 2.2, G, 33.2).box(0.3, 1.2, 5, A.hull2, s * 2.9, G - 0.2, 0)); for (let k = 0; k < 5; k++) both((s) => Y.box(0.12, 1.4, 0.5, A.dark, s * 2.85, G, -5.6 + k * 1.1));
};

export const STAGES = [
  { name: 'Outpost', what: 'Six rooms, one bar, no plan. This is what you have now.' },
  { name: 'Starport', what: 'A double ring with eight landing pads. Traders and couriers start to call.', fn: starport },
  { name: 'Citadel', what: 'Eight plates of armour round a deep keel, with heavy guns between them.', fn: citadel },
  { name: 'Ark', what: 'An armoured carrier. The station becomes its bridge, with gun turrets ahead, launch bays on both sides and engines behind. Home can leave.', fn: ark },
  { name: 'Wandering Fortress', what: 'Two city hulls join on, with streets and parks behind their armour, and one great gun runs down the middle.', fn: fortress },
];
// How far to stand back, the height of the middle, and the size of a stage in battle units
export const VIEW = [{ d: 19, y: -0.4 }, { d: 33, y: -0.6 }, { d: 36, y: -2.4 }, { d: 92, y: -4, z: 1 }, { d: 122, y: -4.5, z: 2 }];
export function buildStages() { return STAGES.map((s, i) => (s.fn ? build('v3stage' + i, s.fn) : new THREE.Group())); }
