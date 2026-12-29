// The Kestrel family. Every mark is the same skeleton (kestrel.js) with other colours, proportions and parts, so all of them change shape and pose alike.
// colors: swaps for the Mk I's paint. size: [x, y, z] stretch of a part. skip: Mk I parts left out. add: extra pieces, in the part's own space.
// Spaces, jet attitude unless said: wing: x out along the span, -z forward. sh: -z forward, y up. head, thigh, shank: y up, -z forward. fore: +z to the hand, y up. spine: z back
// Own designs in the spirit of the time, never a copy: beak, feathers, talons and cheek stripes are the family's; no real or Macross markings (docs/SCOPE.md)
import { at, box, cyl, plate, loft, limb, basic, outlined } from './kit.js';
import { HULL, HUL2, MB, MR, MD, GUN2, GUN3, BLK } from './parts.js';
import * as THREE from 'three';
const YEL = 0xe2a22b, WHITE = 0xf1efe6, PI = Math.PI, K = 0.014, KK = 0.008;
const glow = (g, w, h, d, c, x, y, z, rx = 0, ry = 0, rz = 0) => at(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), basic(c)), x, y, z, rx, ry, rz, g);
// A blade lying flat in a wing: points are [out, forward]
const blade = (g, s, pts, c, y = 0, d = 0.06, k = KK) => { const m = plate(pts.map(([x, z]) => [x * s, z]), d, c, k, 0.012); m.rotation.x = -PI / 2; m.position.y = y; g.add(m); return m; };
// A fin standing on its base: points are [forward, up]
const fin = (g, pts, d, c, x, y, z, ry = 0, rz = 0) => { const f = plate(pts.map(([a, b]) => [a, b]), d, c, KK, 0.012), o = new THREE.Group(); f.rotation.y = PI / 2; f.position.x = -d / 2; o.add(f); at(o, x, y, z, 0, ry, rz, g); return o; };
const nozzle = (g, x, y, z, r, l, c = GUN3, rx = PI / 2) => { const o = new THREE.Group(); o.add(cyl(r, r * 0.8, l, c, 16, KK)); at(cyl(r * 1.06, r * 1.06, l * 0.16, MD, 16, KK), 0, l * 0.32, 0, 0, 0, 0, o); at(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.72, r * 0.72, 0.02, 14), basic(0x9fe8ff)), 0, l / 2 + 0.012, 0, 0, 0, 0, o); at(o, x, y, z, rx, 0, 0, g); };

const CY = 0x38d6e8, GOLD = 0xc99a3d;
export const DESIGNS = {
  kf1: { code: 'KF-1', name: 'Kestrel', era: 'Mk I', line: 'The one that was in the museum. Brave, simple, held together by paint.' },

  // Bigger engines and bigger shoulders: a bruiser. First new Kestrel built since the war
  kf2: {
    code: 'KF-2', name: 'Hobby', era: 'Mk I and a half', line: 'More engine, more shoulder, less finesse. Two boosters over the back and a box of missiles on each arm.',
    colors: { [MB]: 0x3f6659, [MR]: 0xe07a1f, [YEL]: 0xd9d2bd },
    size: { sh: [1.16, 1.14, 1.08], shank: [1.14, 1, 1.16], fore: [1.1, 1.1, 1], thigh: [1.08, 1, 1.05] },
    add: {
      spine(g) { for (const s of [-1, 1]) { // twin boosters: tail pipes in the jet, a yoke over the shoulders of the Brawler
        g.add(loft([{ z: -0.7, w: 0.17, h: 0.15, x: s * 0.78, y: 0.02 }, { z: -0.2, w: 0.29, h: 0.27, x: s * 0.8, y: 0.03 }, { z: 1.25, w: 0.31, h: 0.29, x: s * 0.8, y: 0.03 }, { z: 1.7, w: 0.23, h: 0.21, x: s * 0.8, y: 0.03 }], HULL, K));
        g.add(loft([{ z: 0.75, w: 0.315, h: 0.295, x: s * 0.8, y: 0.03 }, { z: 0.98, w: 0.32, h: 0.3, x: s * 0.8, y: 0.03 }], MR, KK)); nozzle(g, s * 0.8, 0.03, 1.9, 0.25, 0.42); at(box(0.5, 0.16, 0.5, GUN2, 0.04, KK), s * 0.5, 0, 0.4, 0, 0, 0, g);
        fin(g, [[0.15, 0], [-0.75, 0], [-1.0, 0.66], [-0.72, 0.66]], 0.05, MB, s * 0.88, 0.28, 0.75, 0, s * -0.35); } },
      sh(g, s) { // missile box on the shoulder, doors to the front
        g.add(loft([{ z: -0.5, w: 0.36, h: 0.25, x: s * 0.12, y: 0.84 }, { z: 0.55, w: 0.36, h: 0.25, x: s * 0.12, y: 0.84 }], HULL, K)); at(box(0.62, 0.4, 0.05, BLK, 0.02, KK), s * 0.12, 0.84, -0.52, 0, 0, 0, g);
        for (const x of [-0.15, 0.15]) for (const y of [-0.1, 0.1]) at(cyl(0.075, 0.075, 0.06, MR, 10, KK), s * 0.12 + x, 0.84 + y, -0.55, PI / 2, 0, 0, g); at(box(0.75, 0.07, 0.3, MB, 0.02, KK), s * 0.12, 1.1, 0.1, 0, 0, 0, g); },
      wing(g, s) { blade(g, s, [[0, 1.2], [0, 1.95], [0.35, 1.65], [1.5, 0.75], [1.5, 0.5]], MB, 0.03, 0.09); at(cyl(0.09, 0.09, 1.5, HULL, 10, KK), s * 2.75, 0.02, -0.15, PI / 2, 0, s * -0.1, g); at(cyl(0.004, 0.09, 0.3, MR, 10, KK), s * 2.75, 0.02, -1.04, -PI / 2, 0, 0, g); },
      shank(g, s) { for (const x of [-0.34, 0.34]) { g.add(limb([{ z: 0.9, w: 0.1, h: 0.12, x: x * 1.5, y: 0.62 }, { z: 1.5, w: 0.15, h: 0.2, x: x * 1.5, y: 0.72 }, { z: 2.4, w: 0.12, h: 0.14, x: x * 1.4, y: 0.62 }], HUL2, KK)); at(cyl(0.12, 0.1, 0.2, GUN3, 12, KK), x * 1.4, -2.5, 0.62, 0, 0, 0, g); } },
      head(g) { for (const s of [-1, 1]) at(box(0.09, 0.2, 0.5, MB, 0.02, 0.006), s * 0.42, 0.34, 0.08, 0, s * 0.1, 0, g); g.add(loft([{ z: -0.62, w: 0.13, h: 0.035, y: 0.95, c: 0.015 }, { z: 0.35, w: 0.17, h: 0.06, y: 1.08 }], MR, KK)); },
    },
  },

  // Everything thinned out for speed: long blades, narrow waist, a tail that streams
  kf3: {
    code: 'KF-3', name: 'Merlin', era: 'Mk II', line: 'All blade and nerve. The hardest Kestrel to hit, and the easiest to break.',
    colors: { [HULL]: 0x8ba1bd, [HUL2]: 0x62779a, [WHITE]: 0xc6d3e4, [MB]: 0xf4f0e4, [MR]: 0xff6a4d, [YEL]: 0xff6a4d },
    size: { sh: [0.72, 0.86, 0.95], shank: [0.78, 1, 0.8], thigh: [0.82, 1, 0.84], up: [0.84, 0.84, 1], fore: [0.78, 0.8, 1], waist: [0.8, 1, 0.9], block: [0.92, 0.9, 1], fin: [1, 1.5, 1.1], tail: [0.8, 1.45, 1], wing: [0.92, 1, 0.72] },
    add: {
      wing(g, s) { // three long blades swept well past the tail
        blade(g, s, [[0.5, 0.5], [2.6, -1.2], [4.5, -3.5], [3.9, -3.25], [2.1, -1.7], [0.5, -0.4]], HULL, 0.1, 0.07); blade(g, s, [[2.9, -1.55], [4.5, -3.5], [4.15, -3.35], [2.6, -1.62]], MR, 0.13, 0.07);
        blade(g, s, [[0.6, -0.4], [2.3, -1.9], [3.5, -4.0], [2.9, -3.6], [1.6, -2.1], [0.5, -1.0]], MB, 0.02, 0.06); blade(g, s, [[0.4, -0.8], [1.5, -2.1], [2.3, -4.0], [1.8, -3.6], [0.9, -2.2], [0.2, -1.3]], HUL2, -0.06, 0.05); },
      sh(g, s) { // one tall swept pauldron
        fin(g, [[0.75, 0], [-0.55, 0], [-1.35, 0.95], [-0.95, 1.15], [-0.1, 0.72]], 0.1, HULL, s * 0.3, 0.42, 0, 0, s * -0.42); fin(g, [[0.25, 0.3], [-0.35, 0.3], [-1.2, 0.98], [-0.98, 1.08], [-0.2, 0.7]], 0.12, MR, s * 0.31, 0.42, 0, 0, s * -0.42); },
      fore(g, s) { const f = plate([[-0.35, 0.3], [0.05, 0.3], [-0.2, -1.55], [-0.45, -0.6]].map(([a, b]) => [a, b]), 0.05, MB, KK, 0.01); at(f, s * 0.3, 0.02, 0.95, PI / 2, s * PI / 2, 0, g); },
      shank(g, s) { fin(g, [[0.1, 0], [-0.4, 0.15], [-1.25, 1.5], [-0.75, 1.3], [0.0, 0.8]], 0.06, MB, s * 0.36, -1.75, 0.5, s * 0.25, 0); },
      head(g) { glow(g, 0.5, 0.055, 0.05, 0xffd9a0, 0, 0.665, -0.475, 0.1); g.add(loft([{ z: -0.45, w: 0.03, h: 0.05, y: 1.02, c: 0.012 }, { z: 0.2, w: 0.05, h: 0.2, y: 1.2 }, { z: 1.25, w: 0.015, h: 0.05, y: 1.42, c: 0.006 }], MR, KK)); },
      spine(g) { for (const s of [-1, 1]) { fin(g, [[0.2, 0], [-0.8, 0], [-1.6, 0.8], [-1.2, 0.85]], 0.05, MB, s * 0.34, 0.2, 0.3, 0, s * -0.3); } glow(g, 0.1, 0.05, 1.0, 0xffd9a0, 0, 0.36, 0.1); },
      waist(g) { glow(g, 0.3, 0.05, 0.05, 0xffd9a0, 0, -1.0, -0.62); },
    },
  },

  // Clean modern lines, light seams, and a second pair of wings
  kf4: {
    code: 'KF-4', name: 'Peregrine', era: 'Mk III', line: 'What the engineers drew when nobody told them to stop. Four wings, light in every seam.',
    colors: { [HULL]: 0xf6f7f9, [HUL2]: 0x6d7686, [WHITE]: 0xffffff, [MB]: 0x1c2333, [MR]: GOLD, [YEL]: 0x39435a, [MD]: 0x2a2f3b },
    size: { sh: [1.0, 1.1, 1.12], shank: [0.96, 1, 0.98], fin: [1.1, 1.75, 1], tail: [1.15, 1.2, 1], fore: [0.95, 1, 1] },
    add: {
      wing(g, s) { for (let i = 0; i < 5; i++) { // loose feather blades with light between them
        const x = 0.75 + i * 0.52, l = 2.1 - Math.abs(i - 3) * 0.24; blade(g, s, [[x, -0.55], [x + 0.36, -0.6], [x + 0.56 + i * 0.1, -0.85 - l], [x + 0.28 + i * 0.09, -0.6 - l * 0.85]], i % 2 ? MB : HULL, 0.1 - i * 0.012, 0.07); blade(g, s, [[x + 0.39, -0.65], [x + 0.45, -0.65], [x + 0.6 + i * 0.1, -0.7 - l * 0.8], [x + 0.55 + i * 0.1, -0.7 - l * 0.8]], CY, 0.08, 0.02).children[0].material = basic(CY); }
        blade(g, s, [[0.2, 0.85], [2.0, 0.32], [3.3, -0.5], [3.1, -0.62], [1.9, 0.12], [0.2, 0.6]], MR, 0.16, 0.05); },
      spine(g) { for (const s of [-1, 1]) { // the second pair: small in the jet, a high collar on the Brawler
        const w = new THREE.Group(); blade(w, s, [[0, 0.55], [0.5, 0.5], [2.1, -1.0], [2.5, -2.1], [1.7, -1.4], [0, -0.45]], HULL, 0, 0.08); blade(w, s, [[0.9, -0.1], [2.1, -1.0], [2.5, -2.1], [2.0, -1.35], [0.8, -0.35]], MB, 0.03, 0.08); blade(w, s, [[0.1, 0.12], [0.65, 0.05], [1.9, -1.3], [1.75, -1.32], [0.6, -0.08], [0.1, 0]], CY, 0.09, 0.03).children[0].material = basic(CY);
        at(w, s * 0.42, 0.12, 0.35, -0.16, s * -0.2, s * 0.62, g); nozzle(g, s * 0.42, 0.0, 1.45, 0.2, 0.36); } glow(g, 0.09, 0.05, 1.3, CY, 0, 0.41, 0.0); },
      sh(g, s) { // layered shoulder with a lit edge
        g.add(loft([{ z: -0.75, w: 0.2, h: 0.09, x: s * 0.25, y: 0.62 }, { z: 0.1, w: 0.44, h: 0.14, x: s * 0.22, y: 0.74 }, { z: 0.95, w: 0.2, h: 0.07, x: s * 0.36, y: 0.92 }], HULL, K)); g.add(loft([{ z: -0.4, w: 0.15, h: 0.05, x: s * 0.24, y: 0.82 }, { z: 0.1, w: 0.3, h: 0.07, x: s * 0.22, y: 0.9 }, { z: 1.25, w: 0.08, h: 0.03, x: s * 0.44, y: 1.1 }], MB, KK)); glow(g, 0.6, 0.035, 0.04, CY, s * 0.1, 0.42, -0.63); },
      shank(g, s) { glow(g, 0.05, 1.1, 0.05, CY, s * 0.5, -1.35, -0.36, 0.05); fin(g, [[0, 0], [-0.55, 0.2], [-0.95, 1.25], [0, 0.95]], 0.08, HULL, 0, -2.0, 0.72); },
      thigh(g, s) { glow(g, 0.05, 0.55, 0.05, CY, s * 0.34, -0.95, -0.44); },
      fore(g, s) { glow(g, 0.05, 0.05, 0.9, CY, s * 0.36, 0.2, 0.95); g.add(loft([{ z: 0.35, w: 0.06, h: 0.2, x: s * 0.42, y: 0.02, c: 0.03 }, { z: 1.5, w: 0.05, h: 0.13, x: s * 0.44, y: 0.02, c: 0.02 }, { z: 2.3, w: 0.012, h: 0.012, x: s * 0.42, c: 0.004 }], MB, KK)); },
      head(g) { g.add(loft([{ z: -0.62, w: 0.03, h: 0.03, y: 0.86, c: 0.01 }, { z: -0.1, w: 0.09, h: 0.1, y: 1.08 }, { z: 0.8, w: 0.03, h: 0.12, y: 1.28, c: 0.01 }], MR, KK)); for (const s of [-1, 1]) glow(g, 0.03, 0.2, 0.04, CY, s * 0.3, 0.42, -0.3); },
    },
  },
};
