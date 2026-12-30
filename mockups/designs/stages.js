// Version 5 of how the base grows: three concepts of ten steps each, for Daren to pick from (29 Dec 2026).
// His brief: the old station must not sit on top like a cherry, the last step is a warship like version 4's Ark, and perhaps ten steps instead of five.
// So the six rooms move: every step says where they stand, and the ship is built round them. Bird shapes are for the Kestrels only. Front is +z.
import * as THREE from 'three';
import { build } from '../../lib/style.js';
import { A, TAU, CY, LEAF, LEAF2, round, dome, block, both, turret, flak, nozzle, windows, D, ribs, inner, keel, deckPlates, flanks, bow, bays, frameEngines, engines, runway, mast, glasshouse, spine, spinePower, spineEngines, longhouse, bridgeA, gunsA, trimA, LAYERS, SPOTS } from '../../lib/keel.js';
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

// The pieces of the long hull and of concept A are in lib/keel.js: the game uses them.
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
const T = Math.PI / 2, { old: OLD, row: ROW, long: LONG } = SPOTS;
const KEEP = { core: [0, D + 6.5, -3.6, 0, 1.5], hangar: [0, D + 1.25, 4.4, 0, 1.6], workshop: [4.3, D + 1.4, -4.3, T, 1.6], labs: [-4.3, D + 1.0, -4.3, -T, 1.6], stores: [0, D + 1.0, -12.4, 2 * T, 1.4] };
const SHIP = (n) => (n < 10 ? 24 : 0); // the half-built ship lies beside the station until it sails

// Every layer: first step, last step, name, shape, and how far it is moved
export const CONCEPTS = [
  { key: 'A', name: 'The Keel', line: 'A spine grows into a ship, and the rooms are built into its deck.',
    layers: LAYERS,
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
