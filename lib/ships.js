// Oblivion ships, Mk I look: Reluctant, corvettes, the Brakk, Last Orders Station, shields and turrets.
// Ships face +z. Every hull is one shared shape in two draws (lib/style.js), so sizes here are looks only: hits use `radius`.
import * as THREE from 'three';
import { packKestrel } from '../kestrel/pack.js';
import { createMover } from '../kestrel/moves.js';
import { PAL, build } from './style.js';
const { buildBase } = await import('./station.js' + new URL(import.meta.url).search);

let glowTex = null;
export function makeGlow(col, scale) {
  if (!glowTex) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.3, 'rgba(255,255,255,0.55)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
    glowTex = new THREE.CanvasTexture(c);
  }
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: col,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sp.scale.setScalar(scale);
  return sp;
}

function makeSelectionRing(radius, color) {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.88, radius, 32).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.visible = false;
  return ring;
}

function makeShieldBubble(radius, color) {
  const mat = new THREE.MeshBasicMaterial({
    color,
    wireframe: true,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, 2), mat);
  return mesh;
}

function makeBars(width, yOffset) {
  const group = new THREE.Group();
  group.position.y = yOffset;

  const w = width * 0.94;
  const bg = new THREE.Mesh(
    new THREE.PlaneGeometry(width, width * 0.24),
    new THREE.MeshBasicMaterial({ color: 0x070c14, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
  );
  group.add(bg);

  const shFill = new THREE.Mesh(
    new THREE.PlaneGeometry(w, width * 0.075),
    new THREE.MeshBasicMaterial({ color: 0x38d6ff, side: THREE.DoubleSide })
  );
  shFill.position.set(0, width * 0.045, 0.003);
  group.add(shFill);

  const hpFill = new THREE.Mesh(
    new THREE.PlaneGeometry(w, width * 0.075),
    new THREE.MeshBasicMaterial({ color: 0x52e088, side: THREE.DoubleSide })
  );
  hpFill.position.set(0, -width * 0.045, 0.003);
  group.add(hpFill);

  return { group, shFill, hpFill, width: w };
}

const A = PAL.ally, B = PAL.brakk, R = PAL.pirate;

// look: 'ally', 'brakk' or 'pirate'
function makeTurret(look, x, y, z) {
  const t = build('turret' + look, look === 'pirate' ? (Y) => {
    Y.drum(0.15, 0.17, 0.1, R.dark, 8).box(0.24, 0.12, 0.26, R.hull, 0, 0.1, 0);
    Y.drumZ(0.045, 0.045, 0.36, R.steel, 0.03, 0.1, 0.28, 7).drumZ(0.06, 0.06, 0.06, R.yellow, 0.03, 0.1, 0.44, 7);
  } : look === 'ally' ? (Y) => {
    Y.drum(0.13, 0.17, 0.1, A.dark, 10).loft([{ z: -0.13, w: 0.09, h: 0.06, y: 0.09 }, { z: 0.06, w: 0.12, h: 0.08, y: 0.1 }, { z: 0.16, w: 0.08, h: 0.05, y: 0.08 }], A.hull);
    for (const s of [-1, 1]) Y.drumZ(0.022, 0.026, 0.34, A.steel, s * 0.055, 0.09, 0.3, 6).drumZ(0.034, 0.034, 0.07, A.red, s * 0.055, 0.09, 0.45, 6);
  } : (Y) => {
    Y.drum(0.1, 0.17, 0.1, B.under, 7).loft([{ z: -0.15, w: 0.05, h: 0.03, y: 0.08 }, { z: 0.02, w: 0.13, h: 0.1, y: 0.1 }, { z: 0.16, w: 0.06, h: 0.05, y: 0.08 }], B.shell2);
    Y.drumZ(0.015, 0.045, 0.4, B.bone, 0, 0.09, 0.32, 6);
  });
  t.position.set(x, y, z);
  return t;
}

// The parts every ship shares. size: shield, ring and bar dimensions
function finish(root, look, { shield, ring, bars, engines = [], turrets = [], radius }) {
  const ally = look === 'ally', glow = { ally: A, brakk: B, pirate: R }[look].engine;
  const plumes = engines.map(([x, y, z, s]) => { const p = makeGlow(glow, s); p.position.set(x, y, z); root.add(p); return p; });
  const T = turrets.map((at) => makeTurret(look, ...at));
  for (const t of T) root.add(t);
  const bubble = makeShieldBubble(shield, ally ? 0x38d6ff : 0xff7b47), loop = makeSelectionRing(ring, ally ? 0x4cc9ff : 0xff5a36), hp = makeBars(...bars);
  root.add(bubble, loop, hp.group);
  return { root, ring: loop, bars: hp, plumes, shield: bubble, turrets: T, radius };
}

// EOS Reluctant: a container freighter with far too many guns bolted on
function reluctant(Y) {
  Y.loft([{ z: -1.5, w: 0.42, h: 0.26 }, { z: 1.45, w: 0.42, h: 0.26 }], A.hull2);                       // spine
  Y.loft([{ z: 1.3, w: 0.5, h: 0.3 }, { z: 1.75, w: 0.74, h: 0.42 }, { z: 2.3, w: 0.68, h: 0.36, y: -0.02 }, { z: 2.62, w: 0.42, h: 0.2, y: -0.06 }], A.hull); // blunt bow
  Y.loft([{ z: 1.66, w: 0.72, h: 0.41 }, { z: 1.78, w: 0.765, h: 0.445 }, { z: 1.98, w: 0.75, h: 0.43 }], A.main); // stripe
  Y.loft([{ z: 2.1, w: 0.4, h: 0.12, y: -0.34 }, { z: 2.5, w: 0.3, h: 0.1, y: -0.24 }, { z: 2.68, w: 0.16, h: 0.05, y: -0.17 }], A.red); // chin
  for (const s of [-1, 1]) Y.lamp(0.14, 0.05, 0.03, A.glass, s * 0.24, 0.05, 2.6);                        // sleepy headlamps
  // cargo: two stacks a side, mismatched like any freighter's
  const paintJob = [A.yellow, A.main, A.hull2, A.red, A.steel, A.yellow, A.red, A.main, A.steel, A.main, A.yellow, A.hull2];
  let i = 0;
  for (const z of [-0.62, 0.02, 0.66]) for (const s of [-1, 1]) for (const [x, y] of [[0.6, 0.12], [0.6, -0.18]]) Y.box(0.36, 0.26, 0.56, paintJob[i++ % 12], s * x, y, z);
  for (const s of [-1, 1]) {
    for (const z of [-0.94, -0.3, 0.34, 0.98]) Y.box(0.44, 0.66, 0.05, A.dark, s * 0.6, -0.03, z);        // racks
    // outrigger engine with a stripe, and a gun nest in front that was never in the plans
    Y.loft([{ z: -1.45, w: 0.2, h: 0.2 }, { z: -0.5, w: 0.22, h: 0.22 }, { z: 0.45, w: 0.17, h: 0.17 }, { z: 0.8, w: 0.07, h: 0.07 }], A.hull, s * 1.08, 0, 0);
    Y.loft([{ z: -0.2, w: 0.225, h: 0.225 }, { z: 0.05, w: 0.215, h: 0.215 }], A.red, s * 1.08, 0, 0);
    Y.drumZ(0.15, 0.23, 0.26, A.dark, s * 1.08, 0, -1.55).drumZ(0.19, 0.19, 0.02, A.glow, s * 1.08, 0, -1.68, 14, false);
    Y.box(0.2, 0.18, 0.4, A.dark, s * 0.82, 0.02, 1.62);
    for (const y of [-0.05, 0.08]) Y.drumZ(0.03, 0.035, 0.6, A.steel, s * 0.86, y, 2.05, 7);
  }
  // deck, number and hazard edge
  Y.box(0.62, 0.05, 1.9, A.hull, 0, 0.28, 0.35).box(0.64, 0.055, 0.12, A.yellow, 0, 0.28, 1.24);
  Y.digits('07', 0.42, A.main, 0, 0.312, 0.86);
  // bridge tower, aft
  Y.loft([{ z: -1.5, w: 0.34, h: 0.2, y: 0.42 }, { z: -0.72, w: 0.3, h: 0.2, y: 0.42 }, { z: -0.52, w: 0.22, h: 0.1, y: 0.34 }], A.hull);
  Y.loft([{ z: -1.36, w: 0.2, h: 0.16, y: 0.74 }, { z: -0.86, w: 0.24, h: 0.16, y: 0.76 }, { z: -0.76, w: 0.2, h: 0.1, y: 0.74 }], A.hull);
  Y.lamp(0.36, 0.08, 0.05, A.glass, 0, 0.76, -0.75).box(0.56, 0.05, 0.4, A.main, 0, 0.94, -1.08);
  Y.drum(0.02, 0.03, 0.3, A.dark, 6, 0.12, 1.08, -1.2).box(0.42, 0.1, 0.04, A.yellow, 0.12, 1.2, -1.2, 0, 0.5, 0);
  Y.drum(0.015, 0.02, 0.44, A.dark, 6, -0.16, 1.14, -1.24).box(0.05, 0.05, 0.05, A.red, -0.16, 1.37, -1.24);
  // main engines
  for (const x of [-0.34, 0, 0.34]) Y.drumZ(0.12, 0.18, 0.34, A.dark, x, 0, -1.62).drumZ(0.145, 0.145, 0.02, A.glow, x, 0, -1.785, 14, false);
}

// One armoured claw, reaching along +z from its shoulder. s: side
function claw(Y, s, k) {
  Y.loft([{ z: 0, w: 0.1 * k, h: 0.1 * k }, { z: 0.34 * k, w: 0.15 * k, h: 0.13 * k }, { z: 0.5 * k, w: 0.09 * k, h: 0.08 * k }], B.shell);
  Y.add(new THREE.IcosahedronGeometry(0.1 * k, 0), B.ember, 0, 0, 0.55 * k, 0, 0, 0, false);
  Y.group(0, 0, 0.56 * k, 0, s * -0.55, 0, () => {
    Y.loft([{ z: 0, w: 0.1 * k, h: 0.09 * k }, { z: 0.3 * k, w: 0.24 * k, h: 0.15 * k }, { z: 0.56 * k, w: 0.2 * k, h: 0.13 * k }, { z: 0.66 * k, w: 0.14 * k, h: 0.08 * k }], B.shell2);
    Y.loft([{ z: 0.56 * k, w: 0.09 * k, h: 0.08 * k, x: s * 0.12 * k }, { z: 0.86 * k, w: 0.06 * k, h: 0.06 * k, x: s * 0.13 * k }, { z: 1.12 * k, w: 0.012 * k, h: 0.012 * k, x: s * -0.02 * k }], B.bone);
    Y.loft([{ z: 0.54 * k, w: 0.06 * k, h: 0.07 * k, x: s * -0.13 * k }, { z: 0.78 * k, w: 0.045 * k, h: 0.05 * k, x: s * -0.15 * k }, { z: 0.96 * k, w: 0.01 * k, h: 0.01 * k, x: s * -0.06 * k }], B.bone);
  });
}
// Overlapping back plates, front to back: [z front, length, half width, half height, y]
function plates(Y, rows) {
  rows.forEach(([z, len, w, h, y = 0], i) => {
    Y.loft([{ z: z - len, w, h, y: y + h * 0.15 }, { z: z - len * 0.45, w: w * 0.96, h: h * 0.96, y }, { z, w: w * 0.74, h: h * 0.7, y: y - h * 0.1 }], i % 2 ? B.shell2 : B.shell);
    Y.add(new THREE.BoxGeometry(w * 1.5, h * 1.3, 0.05), B.ember, 0, y + h * 0.1, z - len - 0.012, 0, 0, 0, false); // ember light in the joint
    for (const s of [-1, 1]) for (const k of [0.62, 0.8]) Y.add(new THREE.BoxGeometry(0.03, h * 0.5, len * 0.07), B.ember, s * w * 0.985, y + h * 0.1, z - len * k, 0.3, 0, 0, false); // gills
  });
}
// Brakk mothership: a deep-sea crab the size of a town
function brakkMothership(Y) {
  plates(Y, [[2.05, 0.95, 0.86, 0.36, 0.02], [1.2, 0.9, 1.04, 0.46, 0.06], [0.4, 0.8, 0.94, 0.44, 0.06], [-0.32, 0.7, 0.74, 0.36, 0.03], [-0.94, 0.6, 0.52, 0.28]]);
  Y.loft([{ z: -1.4, w: 0.4, h: 0.16, y: -0.22 }, { z: 0.6, w: 0.78, h: 0.24, y: -0.3 }, { z: 1.9, w: 0.5, h: 0.16, y: -0.2 }], B.under);
  for (const s of [-1, 1]) {
    // brow, eyes and jaw feelers
    Y.loft([{ z: 1.7, w: 0.14, h: 0.1 }, { z: 2.2, w: 0.09, h: 0.07 }, { z: 2.42, w: 0.02, h: 0.02 }], B.bone, s * 0.52, 0.16, 0, 0, 0, 0);
    Y.add(new THREE.IcosahedronGeometry(0.085, 1), B.eye, s * 0.3, 0.12, 2.06, 0, 0, 0, false);
    Y.loft([{ z: 0, w: 0.07, h: 0.05 }, { z: 0.36, w: 0.05, h: 0.04 }, { z: 0.6, w: 0.01, h: 0.01 }], B.bone, s * 0.18, -0.16, 1.95, 0.35, s * 0.15, 0);
    Y.group(s * 0.92, -0.06, 0.98, 0, s * 0.62, 0, () => claw(Y, s, 1.15));
    // swept legs
    for (const [z, l] of [[0.35, 0.95], [-0.2, 0.85], [-0.7, 0.68]]) Y.group(s * 0.72, -0.18, z, 0, s * (Math.PI / 2 + 0.75), 0, () => {
      Y.loft([{ z: 0, w: 0.08, h: 0.07 }, { z: l * 0.5, w: 0.07, h: 0.06, y: 0.09 }], B.shell2).loft([{ z: l * 0.46, w: 0.06, h: 0.05, y: 0.09 }, { z: l, w: 0.01, h: 0.01, y: -0.2 }], B.bone);
    });
    // back spines and tail fan
    for (const [z, y] of [[0.75, 0.5], [0.05, 0.48], [-0.6, 0.38]]) Y.loft([{ z: -0.34, w: 0.01, h: 0.01, y: 0.2 }, { z: 0, w: 0.06, h: 0.06 }], B.bone, s * 0.36, y, z);
    Y.loft([{ z: -0.62, w: 0.2, h: 0.03 }, { z: 0, w: 0.1, h: 0.07 }], B.shell2, s * 0.22, 0.02, -1.42, 0, s * 0.55, 0);
    Y.drumZ(0.12, 0.17, 0.2, B.under, s * 0.24, -0.08, -1.56, 9).drumZ(0.13, 0.13, 0.02, B.ember, s * 0.24, -0.08, -1.67, 9, false);
  }
}


// Pirates: human ships stolen, sawn in half and welded to other stolen ships. Nothing matches, on purpose
function teeth(Y, n, w, x, y, z, k) { // painted-on grin along a bow
  for (let i = 0; i < n; i++) Y.box(w / n * 0.6, k * (i % 2 ? 0.7 : 1), 0.03, R.bone, x + (i - (n - 1) / 2) * w / n, y, z);
}
// Fighter: a cargo pod with a big engine on one side, a gun on the other, and a ram
function pirateFighter(Y) {
  Y.loft([{ z: -0.4, w: 0.13, h: 0.12 }, { z: 0.1, w: 0.17, h: 0.15 }, { z: 0.36, w: 0.11, h: 0.08, y: -0.02 }], R.hull);
  Y.loft([{ z: -0.12, w: 0.175, h: 0.152 }, { z: 0.0, w: 0.178, h: 0.155 }], R.yellow).lamp(0.17, 0.06, 0.05, R.lamp, 0, 0.1, 0.27);
  Y.drumZ(0.006, 0.05, 0.36, R.bone, 0, -0.03, 0.52, 6);
  Y.box(0.36, 0.05, 0.12, R.steel, -0.26, 0, -0.1).box(0.3, 0.05, 0.1, R.steel, 0.24, 0.02, -0.02, 0, 0, 0.15);
  Y.drumZ(0.12, 0.15, 0.66, R.main, -0.42, 0, -0.12, 10).drumZ(0.155, 0.155, 0.08, R.yellow, -0.42, 0, 0.12, 10).drumZ(0.1, 0.1, 0.02, R.lamp, -0.42, 0, -0.46, 10, false);
  Y.box(0.16, 0.16, 0.36, R.hull2, 0.38, 0.05, -0.02).drumZ(0.03, 0.035, 0.5, R.steel, 0.38, 0.05, 0.36, 6).drumZ(0.05, 0.05, 0.08, R.dark, 0.38, 0.05, 0.6, 6);
  Y.box(0.03, 0.3, 0.2, R.main, 0.03, 0.24, -0.3, -0.25).box(0.034, 0.08, 0.08, R.bone, 0.03, 0.28, -0.31, -0.25);
}
// Corvette: a tug with a ripsaw bow and a crane, for cargo that isn't theirs
function pirateCorvette(Y) {
  Y.loft([{ z: -0.8, w: 0.3, h: 0.2 }, { z: 0.3, w: 0.34, h: 0.24 }, { z: 0.72, w: 0.26, h: 0.2 }], R.hull);
  Y.loft([{ z: -0.5, w: 0.345, h: 0.225 }, { z: -0.2, w: 0.35, h: 0.235 }], R.hull2);
  for (const s of [-1, 1]) { // bow jaws
    Y.loft([{ z: 0.6, w: 0.09, h: 0.13 }, { z: 1.0, w: 0.07, h: 0.1, x: s * 0.06 }, { z: 1.25, w: 0.02, h: 0.04, x: s * -0.05 }], R.main, s * 0.26, 0, 0);
    for (let i = 0; i < 4; i++) Y.box(0.06, 0.08, 0.05, R.bone, s * (0.2 + i * 0.012), 0, 0.74 + i * 0.12, 0, 0.78, 0);
  }
  Y.loft([{ z: -0.62, w: 0.2, h: 0.13, y: 0.32 }, { z: -0.2, w: 0.18, h: 0.13, y: 0.32 }], R.hull2).lamp(0.26, 0.06, 0.04, R.lamp, 0, 0.36, -0.18);
  Y.box(0.07, 0.07, 0.95, R.yellow, 0.24, 0.44, 0.1, -0.22).box(0.03, 0.3, 0.03, R.steel, 0.24, 0.38, 0.54).box(0.12, 0.05, 0.12, R.dark, 0.24, 0.22, 0.54); // crane
  Y.drumZ(0.17, 0.21, 0.8, R.main, -0.58, 0, -0.42, 10).drumZ(0.215, 0.215, 0.1, R.hull, -0.58, 0, -0.2, 10).drumZ(0.15, 0.15, 0.02, R.lamp, -0.58, 0, -0.83, 10, false);
  for (const y of [-0.11, 0.13]) Y.drumZ(0.1, 0.12, 0.56, R.hull2, 0.52, y, -0.5, 8).drumZ(0.085, 0.085, 0.02, R.lamp, 0.52, y, -0.79, 8, false);
  Y.box(1.05, 0.06, 0.16, R.steel, 0, 0, -0.42);
}
// Mothership, the Final Demand: a debt collector's tanker that changed careers without changing methods
function finalDemand(Y) {
  Y.drumZ(0.62, 0.62, 2.4, R.hull, -0.25, 0, -0.1, 12).drumZ(0.4, 0.62, 0.35, R.hull2, -0.25, 0, 1.27, 12);          // stolen tank
  for (const z of [-1.0, -0.2, 0.6]) Y.drumZ(0.65, 0.65, 0.12, z === -0.2 ? R.yellow : R.main, -0.25, 0, z, 12);
  Y.box(1.0, 0.7, 0.5, R.main, -0.25, -0.12, 1.56).loft([{ z: 1.75, w: 0.52, h: 0.3, y: -0.14 }, { z: 2.35, w: 0.3, h: 0.16, y: -0.2 }], R.main, -0.25, 0, 0); // ram
  teeth(Y, 7, 0.95, -0.25, 0.1, 1.83, 0.22); teeth(Y, 5, 0.5, -0.25, -0.2, 2.37, 0.16);
  for (const s of [-1, 1]) Y.lamp(0.16, 0.08, 0.04, R.lamp, -0.25 + s * 0.28, 0.32, 1.44, 0, 0, s * 0.35);           // angry eyes
  // half of somebody's frigate, welded on
  Y.loft([{ z: -1.2, w: 0.32, h: 0.34 }, { z: 0.5, w: 0.36, h: 0.38 }, { z: 1.35, w: 0.18, h: 0.16 }], R.hull2, 0.82, -0.05, 0);
  Y.loft([{ z: 0.1, w: 0.355, h: 0.38 }, { z: 0.3, w: 0.365, h: 0.385 }], R.bone, 0.82, -0.05, 0);
  for (const z of [-0.8, 0.2, 0.9]) Y.box(0.7, 0.1, 0.14, R.steel, 0.35, 0.08, z);
  for (const y of [-0.12, 0.08]) Y.drumZ(0.05, 0.06, 0.8, R.steel, 0.82, y, 1.6, 7);
  // wheelhouse, mast and flag: ours is a bill, stamped in red ink they never paid for
  Y.box(0.6, 0.34, 0.6, R.hull2, -0.25, 0.76, -0.7).lamp(0.46, 0.09, 0.04, R.lamp, -0.25, 0.8, -0.38).box(0.7, 0.06, 0.7, R.main, -0.25, 0.95, -0.7);
  Y.drum(0.02, 0.03, 0.6, R.dark, 6, -0.1, 1.24, -0.85).box(0.02, 0.26, 0.36, R.bone, -0.1, 1.38, -1.04).box(0.03, 0.05, 0.24, R.hull, -0.1, 1.4, -1.04);
  // salvage lashed to the deck, and three engines from three ships
  Y.box(0.36, 0.26, 0.5, R.yellow, 0.8, 0.44, -0.5, 0, 0.12).box(0.3, 0.2, 0.36, R.main, 0.86, 0.42, 0.1, 0, -0.2);
  Y.drumZ(0.26, 0.36, 0.5, R.main, -0.55, 0, -1.5, 10).drumZ(0.28, 0.28, 0.02, R.lamp, -0.55, 0, -1.76, 10, false);
  Y.drumZ(0.15, 0.22, 0.4, R.steel, 0.12, -0.1, -1.45, 8).drumZ(0.17, 0.17, 0.02, R.lamp, 0.12, -0.1, -1.66, 8, false);
  Y.drumZ(0.2, 0.26, 0.4, R.main, 0.82, -0.05, -1.35, 9).drumZ(0.2, 0.2, 0.02, R.lamp, 0.82, -0.05, -1.56, 9, false);
}

export function buildMothership(look) {
  if (look === 'pirate') return finish(build('mothershippirate', finalDemand), look, {
    shield: 2.15, ring: 2.35, bars: [1.9, 1.75], radius: 1.95,
    engines: [[-0.55, 0, -1.9, 1.1], [0.12, -0.1, -1.8, 0.6], [0.82, -0.05, -1.7, 0.8]],
    turrets: [[-0.25, 0.64, 0.2], [0.82, 0.32, 0.75], [-0.86, 0.12, -0.3], [-0.25, -0.66, 0.4]],
  });
  const root = build('mothership' + look, look === 'ally' ? reluctant : brakkMothership);
  return finish(root, look, {
    shield: 2.15, ring: 2.35, bars: [1.9, 1.45], radius: 1.95,
    engines: look === 'ally' ? [[-1.08, 0, -1.8, 0.9], [1.08, 0, -1.8, 0.9], [-0.34, 0, -1.9, 0.65], [0, 0, -1.9, 0.75], [0.34, 0, -1.9, 0.65]]
      : [[-0.24, -0.08, -1.78, 0.95], [0.24, -0.08, -1.78, 0.95]],
    turrets: look === 'ally' ? [[0, 0.44, 1.9], [-1.08, 0.24, -0.62], [1.08, 0.24, -0.62], [0, -0.34, 0.4]]
      : [[0, 0.52, 0.72], [-0.68, 0.36, 0.1], [0.68, 0.36, 0.1], [0, -0.55, 0.5]],
  });
}

const KESTREL_SCALE = 0.125;         // 12 m machine to battle units
// Your fighters. `craft` holds the machine: set(mode, aim) changes its shape, turn() faces it away from its course.
// Heroes fly in Magpie Squadron's own black and gold, with a star over their bars.
const HERO_LIVERY = { blue: 0xffb01f, red: 0x23252c };
function heroStar() {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.075 : 0.18; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: 0xffd24a, side: THREE.DoubleSide }));
  m.position.y = 0.32;
  return m;
}
const LIVERY = { kf2: { blue: 0x4a6b62, red: 0xe07a1f } };  // later Kestrels wear the next decade's colours
function buildKestrelFighter(hero, model) {
  const mover = createMover(0); let odd = Math.random() < 0.5, late = 0;
  const root = new THREE.Group(), k = packKestrel({ lite: true, livery: hero ? HERO_LIVERY : LIVERY[model] || null }), hull = k.root;
  hull.scale.setScalar(KESTREL_SCALE);
  hull.rotation.y = Math.PI;         // it is built facing -z, ships here face +z
  root.add(hull);
  const plumes = k.glow.map(() => { const p = makeGlow(0x4cc9ff, 2.4); hull.add(p); return p; });
  const craft = {
    set tier(n) { mover.tier = n; }, get tier() { return mover.tier; }, mover,
    // dt, bank and kick move a Brawler (kestrel/moves.js). Every other frame is enough at this size, and half the work
    set(m, aim, dt = 0, bank = 0, kick = false) {
      if (m > 1 && dt) { late += dt; craft.kick ||= kick; if ((odd = !odd)) return; mover.tick(late, { bank, kick: craft.kick }); late = 0; craft.kick = false; }
      k.set(m, aim, m > 1 ? mover.act : null);
      plumes.forEach((p, i) => { p.position.copy(k.glow[i]); p.scale.setScalar(m < 1 ? 2.6 - m : 1.6 * Math.max(0, 2 - m)); p.visible = m < 1.9; });
    },
    turn(a) { hull.rotation.y = Math.PI + a; },
    dispose: k.dispose,
  };
  craft.set(0, 0);
  const built = finish(root, 'ally', { shield: 0.85, ring: 0.98, bars: [0.72, 0.85], radius: 0.62 });
  if (hero) built.bars.group.add(heroStar());
  return { ...built, plumes, craft };
}

// Brakk fighter: one shell, one eye, two hooks held forward
function brakkFighter(Y) {
  Y.loft([{ z: -0.42, w: 0.1, h: 0.07 }, { z: -0.16, w: 0.25, h: 0.14, y: 0.02 }, { z: 0.12, w: 0.24, h: 0.13, y: 0.01 }, { z: 0.36, w: 0.1, h: 0.06, y: -0.02 }], B.shell);
  Y.loft([{ z: -0.3, w: 0.12, h: 0.05, y: 0.12 }, { z: -0.05, w: 0.16, h: 0.06, y: 0.14 }, { z: 0.16, w: 0.08, h: 0.04, y: 0.12 }], B.shell2);
  Y.lamp(0.13, 0.05, 0.05, B.eye, 0, 0.03, 0.35).lamp(0.3, 0.05, 0.04, B.ember, 0, 0.0, -0.33);
  Y.loft([{ z: -0.5, w: 0.01, h: 0.01, y: 0.16 }, { z: -0.2, w: 0.03, h: 0.05 }], B.bone, 0, 0.18, 0);
  for (const s of [-1, 1]) {
    Y.loft([{ z: -0.24, w: 0.11, h: 0.05 }, { z: 0.06, w: 0.13, h: 0.06 }, { z: 0.2, w: 0.07, h: 0.045 }], B.shell2, s * 0.33, -0.02, 0, 0, 0, s * -0.3);
    Y.loft([{ z: 0.14, w: 0.05, h: 0.045 }, { z: 0.4, w: 0.05, h: 0.04, x: s * 0.05 }, { z: 0.66, w: 0.008, h: 0.008, x: s * -0.1 }], B.bone, s * 0.35, -0.05, 0);
    Y.loft([{ z: -0.56, w: 0.01, h: 0.01, x: s * 0.12 }, { z: -0.18, w: 0.05, h: 0.03 }], B.bone, s * 0.36, -0.05, 0);
  }
  Y.drumZ(0.07, 0.1, 0.1, B.under, 0, 0, -0.44, 8).drumZ(0.075, 0.075, 0.02, B.ember, 0, 0, -0.5, 8, false);
}
export function buildFighter(look, hero = null, model = null) {
  if (look === 'ally') return buildKestrelFighter(hero, model);
  if (look === 'pirate') return finish(build('fighterpirate', pirateFighter), look, { shield: 0.72, ring: 0.82, bars: [0.72, 0.62], engines: [[-0.42, 0, -0.56, 0.5]], radius: 0.62 });
  return finish(build('fighterbrakk', brakkFighter), look, { shield: 0.72, ring: 0.82, bars: [0.72, 0.62], engines: [[0, 0, -0.58, 0.42]], radius: 0.62 });
}

// Flak escort, counters fighters. Yours is a stubby hammerhead gunboat; theirs is a shrimp with a grudge
function gunboat(Y) {
  Y.loft([{ z: -0.85, w: 0.2, h: 0.17 }, { z: -0.3, w: 0.26, h: 0.2 }, { z: 0.6, w: 0.19, h: 0.15 }, { z: 0.95, w: 0.14, h: 0.1 }], A.hull);
  Y.loft([{ z: -0.02, w: 0.25, h: 0.195 }, { z: 0.16, w: 0.235, h: 0.185 }], A.main);
  Y.loft([{ z: 0.7, w: 0.42, h: 0.1 }, { z: 0.92, w: 0.5, h: 0.12 }, { z: 1.1, w: 0.4, h: 0.07 }], A.hull).loft([{ z: 0.86, w: 0.503, h: 0.12 }, { z: 0.96, w: 0.5, h: 0.122 }], A.red); // hammerhead
  for (const s of [-1, 1]) {
    Y.lamp(0.1, 0.05, 0.03, A.glass, s * 0.26, 0.0, 1.09);
    Y.loft([{ z: -0.62, w: 0.2, h: 0.035 }, { z: -0.2, w: 0.2, h: 0.035 }], A.main, s * 0.42, 0, 0);
    Y.loft([{ z: -0.86, w: 0.15, h: 0.15 }, { z: -0.35, w: 0.17, h: 0.17 }, { z: 0.02, w: 0.08, h: 0.08 }], A.hull, s * 0.68, 0, 0);
    Y.loft([{ z: -0.55, w: 0.172, h: 0.17 }, { z: -0.42, w: 0.176, h: 0.174 }], A.yellow, s * 0.68, 0, 0);
    Y.drumZ(0.1, 0.15, 0.14, A.dark, s * 0.68, 0, -0.9, 10).drumZ(0.115, 0.115, 0.02, A.glow, s * 0.68, 0, -0.975, 10, false);
    Y.drumZ(0.022, 0.025, 0.36, A.steel, s * 0.44, -0.06, 1.2, 6);
  }
  Y.loft([{ z: -0.72, w: 0.13, h: 0.09, y: 0.24 }, { z: -0.38, w: 0.12, h: 0.09, y: 0.25 }, { z: -0.26, w: 0.08, h: 0.04, y: 0.22 }], A.hull).lamp(0.18, 0.045, 0.03, A.glass, 0, 0.27, -0.31);
  Y.box(0.03, 0.2, 0.2, A.red, 0, 0.4, -0.66);
}
function brakkCorvette(Y) {
  plates(Y, [[1.0, 0.5, 0.28, 0.2, 0.02], [0.56, 0.5, 0.34, 0.24, 0.04], [0.1, 0.46, 0.3, 0.22, 0.03], [-0.32, 0.4, 0.22, 0.17]]);
  for (const s of [-1, 1]) {
    Y.add(new THREE.IcosahedronGeometry(0.055, 1), B.eye, s * 0.16, 0.12, 1.0, 0, 0, 0, false);
    Y.loft([{ z: 0, w: 0.025, h: 0.025 }, { z: 0.5, w: 0.006, h: 0.006, y: 0.1 }], B.bone, s * 0.1, 0.08, 1.0, -0.2, s * 0.3, 0);
    Y.group(s * 0.3, -0.04, 0.42, 0, s * 0.75, 0, () => claw(Y, s, 0.62));
    for (const z of [0.1, -0.2]) Y.loft([{ z: 0, w: 0.04, h: 0.035 }, { z: 0.44, w: 0.008, h: 0.008, y: -0.14 }], B.bone, s * 0.22, -0.12, z, 0, s * 2.3, 0);
    Y.loft([{ z: -0.42, w: 0.14, h: 0.02 }, { z: 0, w: 0.06, h: 0.05 }], B.shell2, s * 0.12, 0, -0.66, 0, s * 0.6, 0);
  }
  Y.drumZ(0.09, 0.13, 0.14, B.under, 0, -0.02, -0.82, 9).drumZ(0.1, 0.1, 0.02, B.ember, 0, -0.02, -0.9, 9, false);
}
export function buildCorvette(look) {
  if (look === 'pirate') return finish(build('corvettepirate', pirateCorvette), look, {
    shield: 1.25, ring: 1.4, bars: [1.15, 0.95], radius: 1.05,
    engines: [[-0.58, 0, -0.95, 0.6], [0.52, 0.01, -0.9, 0.45]], turrets: [[0, 0.24, 0.35], [0, -0.26, 0.1]],
  });
  const ally = look === 'ally';
  return finish(build('corvette' + look, ally ? gunboat : brakkCorvette), look, {
    shield: 1.25, ring: 1.4, bars: [1.15, 0.95], radius: 1.05,
    engines: ally ? [[-0.68, 0, -1.06, 0.5], [0.68, 0, -1.06, 0.5]] : [[0, -0.02, -1.0, 0.6]],
    turrets: ally ? [[0, 0.2, 0.42], [0, -0.2, 0.1]] : [[0, 0.28, 0.3], [0, -0.24, 0.1]],
  });
}

// Last Orders Station: one of the last bases in orbit, and the last bar. Patched drums, girders and hazard stripes
const DOCKS = [[0, -3.4], [0, 3.4], [-3.4, 0], [3.4, 0]]; // where modules will snap on
function lastOrders(Y) {
  Y.drum(1.32, 1.32, 0.95, A.hull, 16, 0, 0.42, 0).drum(1.48, 1.48, 0.3, A.main, 16, 0, 0, 0).drum(1.32, 1.05, 0.8, A.hull2, 16, 0, -0.5, 0);
  Y.drum(1.05, 1.36, 0.2, A.hull, 16, 0, 0.98, 0).drum(0.5, 0.62, 0.2, A.dark, 12, 0, 1.15, 0);
  Y.drum(0.7, 0.35, 0.5, A.dark, 12, 0, -1.12, 0).drum(0.09, 0.05, 0.6, A.steel, 8, 0, -1.6, 0);
  // hazard stripes round the top edge, lit windows, and repair patches nobody painted over
  for (let i = 0; i < 16; i++) {
    const a = (i + 0.5) / 16 * Math.PI * 2, c = Math.sin(a), d = Math.cos(a);
    Y.box(0.3, 0.12, 0.05, i % 2 ? A.yellow : A.dark, c * 1.3, 0.82, d * 1.3, 0, a, 0);
    if (i % 4 !== 1) Y.lamp(0.2, 0.09, 0.04, A.glass, c * 1.29, 0.5, d * 1.29, 0, a, 0);
    if ([2, 6, 11].includes(i)) Y.box(0.42, 0.34, 0.06, [A.red, A.steel, A.yellow][i % 3], c * 1.2, -0.42, d * 1.2, 0, a, 0);
  }
  DOCKS.forEach(([x, z], i) => Y.group(0, 0, 0, 0, Math.atan2(x, z), 0, () => { // each arm runs along +z
    for (const s of [-1, 1]) for (const y of [-0.16, 0.16]) Y.box(0.06, 0.06, 1.7, A.steel, s * 0.2, y, 2.15);
    for (let k = 0; k < 5; k++) { const q = 1.45 + k * 0.34, t = k % 2 ? 0.75 : -0.75; for (const s of [-1, 1]) Y.box(0.035, 0.42, 0.035, A.steel, s * 0.2, 0, q + 0.15, t, 0, 0); }
    if (i < 2) Y.drumZ(0.36, 0.36, 0.8, A.hull, 0, 0, 2.12, 12).drumZ(0.375, 0.375, 0.14, A.red, 0, 0, 2.3, 12);        // cabins
    else for (const s of [-1, 1]) Y.box(1.0, 0.03, 0.62, A.main, s * 0.78, 0, 2.2).box(1.02, 0.035, 0.04, A.hull, s * 0.78, 0, 2.2); // solar panels
    Y.drum(0.5, 0.5, 0.12, A.dark, 12, 0, -0.08, 3.4).drum(0.36, 0.36, 0.03, A.yellow, 12, 0, -0.01, 3.4);
  }));
  Y.group(0, 0, 0, 0, Math.PI, 0, () => Y.digits('86', 0.5, A.main, 0, 1.085, 0.82)); // last orders at the bar
  // the bar sign: a pint, lit all night
  for (const z of [-1, 1]) Y.group(0, 0, 0, 0, z > 0 ? 0 : Math.PI, 0, () => {
    Y.box(0.62, 0.66, 0.05, A.dark, 0, 0.36, 1.42).lamp(0.26, 0.32, 0.05, A.glass, -0.03, 0.3, 1.46).lamp(0.32, 0.1, 0.06, 0xfff6e0, -0.03, 0.5, 1.46);
    Y.lamp(0.035, 0.2, 0.05, 0xfff6e0, 0.2, 0.3, 1.46).lamp(0.08, 0.035, 0.05, 0xfff6e0, 0.15, 0.39, 1.46).lamp(0.08, 0.035, 0.05, 0xfff6e0, 0.15, 0.21, 1.46);
  });
  Y.drum(0.02, 0.03, 0.55, A.dark, 6, 0.95, 1.3, 0.3).box(0.08, 0.08, 0.08, A.red, 0.95, 1.6, 0.3);
  Y.drum(0.3, 0.06, 0.12, A.hull, 10, -0.8, 1.32, 0.35, 0.7, 0, 0.3).drum(0.025, 0.04, 0.3, A.dark, 6, -0.8, 1.16, 0.35);
}
// The other colonies. Each is a different idea of how to stay alive up here, all about the size of Last Orders
const COLONY = {
  // Greenhouse domes round a hub
  farm(Y) {
    Y.drum(0.9, 1.1, 1.3, A.hull2, 14).drum(1.14, 1.14, 0.22, A.yellow, 14, 0, -0.2, 0).drum(0.4, 0.8, 0.4, A.dark, 12, 0, 0.84, 0);
    for (let i = 0; i < 5; i++) Y.group(0, 0, 0, 0, i / 5 * Math.PI * 2, 0, () => {
      Y.box(0.26, 0.2, 1.3, A.steel, 0, 0, 1.5).drum(0.8, 0.66, 0.36, A.hull, 14, 0, -0.06, 2.3);
      Y.add(new THREE.SphereGeometry(0.72, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), i % 2 ? 0x5fa55a : 0x86bf5e, 0, 0.12, 2.3);
      for (const r of [0, Math.PI / 2]) Y.box(0.05, 0.05, 1.5, A.hull, 0, 0.8, 2.3, 0, r, 0);
      Y.lamp(0.3, 0.08, 0.04, A.glass, 0, -0.04, 3.05);
    });
    Y.drum(0.02, 0.04, 0.9, A.dark, 6, 0, 1.4, 0).box(0.09, 0.09, 0.09, A.red, 0, 1.88, 0);
  },
  // An open frame with a furnace in the middle and a crane over it
  yard(Y) {
    for (const x of [-1.5, 1.5]) for (const y of [-0.7, 0.7]) Y.box(0.16, 0.16, 5.4, A.steel, x, y, 0);
    for (const z of [-2.6, -0.9, 0.9, 2.6]) { for (const y of [-0.7, 0.7]) Y.box(3.2, 0.14, 0.14, A.dark, 0, y, z); for (const x of [-1.5, 1.5]) Y.box(0.14, 1.5, 0.14, A.dark, x, 0, z); }
    Y.drumZ(0.85, 0.85, 1.7, A.red, 0, 0, -1.4, 14).drumZ(0.9, 0.9, 0.16, A.yellow, 0, 0, -0.8, 14).drumZ(0.6, 0.6, 0.06, A.glass, 0, 0, -0.52, 14, false);
    Y.box(1.5, 0.8, 1.1, A.hull, 0, 0.1, 2.0).lamp(1.1, 0.14, 0.05, A.glass, 0, 0.25, 1.43).box(1.1, 0.3, 0.7, A.main, 0, 0.65, 2.0);
    Y.box(3.5, 0.22, 0.34, A.yellow, 0, 1.0, 0.3).box(0.5, 0.3, 0.5, A.dark, 0.7, 0.86, 0.3).box(0.05, 0.7, 0.05, A.steel, 0.7, 0.4, 0.3);
    for (const [x, c] of [[-0.8, A.hull2], [0.1, A.main], [0.8, A.yellow]]) Y.box(0.6, 0.4, 0.6, c, x, -0.42, 0.5, 0, x, 0);
    for (const x of [-0.4, 0.4]) Y.drum(0.14, 0.18, 0.9, A.dark, 8, x, 1.1, -1.7);
  },
  // Mars: pressure domes on a slab of red ground that came up with them, chimneys and a landing pad
  domes(Y) {
    Y.drum(3.0, 2.5, 0.5, 0x9c4f2c, 11, 0, -0.55, 0).drum(2.5, 1.1, 1.0, 0x7a3a24, 9, 0, -1.3, 0).drum(1.1, 0.3, 0.7, 0x5e2c1e, 7, 0.2, -2.1, 0);
    for (const [x, z, r, c] of [[0, 0.3, 1.15, A.hull], [-1.6, -0.9, 0.7, A.hull2], [1.65, -0.7, 0.75, A.yellow], [-1.5, 1.4, 0.6, A.hull]]) {
      Y.drum(r + 0.08, r + 0.14, 0.24, A.dark, 14, x, -0.2, z).add(new THREE.SphereGeometry(r, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), c, x, -0.1, z).drum(r * 0.9, r * 0.97, 0.14, A.red, 14, x, -0.1 + r * 0.42, z);
      for (let k = 0; k < 6; k++) { const a = (k + 0.5) / 6 * Math.PI * 2; Y.lamp(0.2, 0.11, 0.05, A.glass, x + Math.sin(a) * r * 0.985, 0.08, z + Math.cos(a) * r * 0.985, 0, a, 0); }
    }
    Y.box(0.3, 0.26, 1.5, A.steel, -0.9, -0.12, -0.2, 0, 0.9, 0).box(0.3, 0.26, 1.5, A.steel, 0.9, -0.12, -0.2, 0, -0.9, 0);
    Y.drum(0.62, 0.62, 0.1, A.dark, 14, 1.5, -0.24, 1.5).drum(0.42, 0.42, 0.03, A.yellow, 14, 1.5, -0.18, 1.5);
    for (const [x, h] of [[-0.35, 1.5], [0.05, 1.9], [0.45, 1.3]]) Y.drum(0.13, 0.18, h, A.hull2, 8, x, h / 2 - 0.2, -1.7).drum(0.16, 0.16, 0.14, A.red, 8, x, h - 0.32, -1.7);
  },
  // The Belt: a rock with a town bolted to it, a drill below and lamps all over
  rock(Y) {
    const lump = (r, c, x, y, z, a, b) => Y.group(x, y, z, a, b, 0.3, () => Y.add(new THREE.DodecahedronGeometry(r, 0).scale(1.25, 0.85, 1), c));
    lump(1.9, 0x77695c, 0, -0.5, 0, 0.3, 0.5); lump(1.15, 0x63574c, -1.7, -0.3, 0.7, 1.1, 0.2); lump(1.05, 0x877868, 1.6, -0.8, -0.8, 0.4, 1.3); lump(0.8, 0x6d6054, 0.7, -0.4, 1.7, 0.9, 0.7);
    Y.box(1.7, 0.6, 1.2, A.hull, 0.1, 1.15, -0.1).box(1.74, 0.14, 1.24, A.main, 0.1, 1.0, -0.1).box(0.9, 0.5, 0.8, A.yellow, -0.2, 1.65, -0.2).lamp(1.3, 0.13, 0.05, A.glass, 0.1, 1.25, 0.52).lamp(0.6, 0.13, 0.05, A.glass, -0.2, 1.72, 0.22);
    Y.box(0.8, 0.5, 0.8, A.red, 1.7, 0.35, -0.7).lamp(0.5, 0.12, 0.05, A.glass, 1.7, 0.4, -0.28).box(0.7, 0.5, 0.7, A.hull2, -1.8, 0.75, 0.6).lamp(0.4, 0.12, 0.05, A.glass, -1.8, 0.8, 0.97);
    for (const s of [-1, 1]) Y.box(0.12, 0.12, 2.2, A.steel, 0.1 + s * 0.35, 0.95, 1.5); for (let k = 0; k < 5; k++) Y.box(0.82, 0.08, 0.08, A.dark, 0.1, 0.95, 0.7 + k * 0.42); Y.box(0.9, 0.5, 0.5, A.yellow, 0.1, 0.75, 2.5).lamp(0.5, 0.1, 0.05, A.glass, 0.1, 0.85, 2.77);
    Y.drum(0.42, 0.42, 1.0, A.steel, 10, -0.2, -2.2, 0).drum(0.48, 0.05, 0.9, A.dark, 8, -0.2, -3.1, 0).drum(0.5, 0.5, 0.14, A.yellow, 10, -0.2, -1.9, 0);
  },
  // Jupiter and Neptune: a platform slung under gas bags, with scoops hanging into the weather
  skimmer(Y) {
    for (const s of [-1, 1]) {
      Y.loft([{ z: -2.7, w: 0.2, h: 0.2 }, { z: -1.7, w: 0.75, h: 0.72, c: 0.3 }, { z: 1.5, w: 0.75, h: 0.72, c: 0.3 }, { z: 2.7, w: 0.2, h: 0.2 }], A.hull, s * 1.35, 0.75, 0).loft([{ z: -0.5, w: 0.775, h: 0.745, c: 0.31 }, { z: 0.3, w: 0.775, h: 0.745, c: 0.31 }], s > 0 ? A.red : A.main, s * 1.35, 0.75, 0);
      for (const z of [-1.3, 0, 1.3]) Y.box(0.1, 0.9, 0.1, A.steel, s * 1.1, -0.15, z, 0, 0, s * 0.35); Y.box(0.06, 0.6, 0.8, A.yellow, s * 1.35, 1.3, -2.1);
      Y.drum(0.1, 0.1, 1.5, A.steel, 8, s * 0.7, -1.4, 0.9).drum(0.2, 0.55, 0.6, A.dark, 12, s * 0.7, -2.35, 0.9).drum(0.57, 0.57, 0.1, A.yellow, 12, s * 0.7, -2.65, 0.9);
    }
    Y.box(2.2, 0.3, 3.4, A.dark, 0, -0.6, 0).box(1.5, 0.6, 1.3, A.hull2, 0, -0.2, 0.7).lamp(1.1, 0.14, 0.05, A.glass, 0, -0.12, 1.37).box(0.9, 0.5, 0.9, A.hull, 0, 0.3, 0.4).lamp(0.6, 0.14, 0.05, A.glass, 0, 0.36, 0.87);
    for (const [x, c] of [[-0.6, A.red], [0, A.yellow], [0.6, A.main]]) Y.drumZ(0.27, 0.27, 1.1, c, x, -0.2, -0.9, 12);
    Y.drumZ(0.4, 0.55, 0.5, A.dark, 0, -0.55, -1.95, 12).drumZ(0.42, 0.42, 0.05, A.glow, 0, -0.55, -2.22, 12, false);
  },
  // A wheel that turned once, with a tower through it
  ring(Y) {
    const N = 14;
    for (let i = 0; i < N; i++) Y.group(0, 0, 0, 0, i / N * Math.PI * 2, 0, () => {
      Y.box(1.26, 0.5, 0.6, i % 3 ? A.hull : A.main, 0, 0, 2.55).box(1.3, 0.1, 0.64, A.dark, 0, -0.26, 2.55);
      if (i % 3) Y.lamp(0.7, 0.1, 0.04, A.glass, 0, 0.05, 2.87);
    });
    for (const a of [0, 1, 2, 3]) Y.box(0.2, 0.2, 2.2, A.steel, Math.sin(a * Math.PI / 2) * 1.3, 0, Math.cos(a * Math.PI / 2) * 1.3, 0, a * Math.PI / 2, 0);
    Y.drum(0.62, 0.62, 1.6, A.hull2, 14).drum(0.66, 0.66, 0.24, A.red, 14, 0, 0.35, 0).drum(0.34, 0.6, 0.4, A.hull, 14, 0, 0.98, 0).drum(0.5, 0.2, 0.6, A.dark, 12, 0, -1.05, 0);
    Y.drum(0.55, 0.1, 0.2, A.hull, 14, 0, 1.4, 0, 0.6).drum(0.03, 0.03, 0.4, A.dark, 6, 0, 1.55, 0.1, 0.6);
  },
};
export function buildColony(look) {
  const root = build('colony' + look, COLONY[look]), beacon = makeGlow(0xffb02e, 1.2);
  beacon.position.set(0, 1.9, 0);
  root.add(beacon);
  return { ...finish(root, 'ally', { shield: 3.6, ring: 4.2, bars: [2.8, 2.6], turrets: [{ yard: [0, 1.12, 1.4], domes: [0, 1.02, 0.3], rock: [0.6, 1.45, -0.1], skimmer: [0, 0.55, 0.4] }[look] || [0, 1.15, 0.35]], radius: 2.8 }), plumes: [beacon] };
}
// Your own base under attack. Once it has grown (cls 2 and up) it is the same model as at home, only smaller and lying side on
export function buildStationCore(cls = 1, solar = 1) {
  if (cls > 1) {
    const root = new THREE.Group(), base = buildBase(), row = cls < 5, k = row ? 0.3 : 0.19, top = row ? 0.75 : 2.05; base.grow(cls, solar);
    for (const r of Object.values(base.rooms)) { r.lit = true; r.tick(9, 0); }
    base.root.scale.setScalar(k); base.root.rotation.y = -Math.PI / 2; root.add(base.root);
    const beacon = makeGlow(0x38f2c2, 1.2); beacon.position.set(0, top + 0.5, 0); root.add(beacon);
    return { ...finish(root, 'ally', { shield: 5.4, ring: 5.8, bars: [2.8, 3.2], turrets: [[1.6, row ? 0.3 : 0.95, 0]], radius: 2.8 }), plumes: [beacon] };
  }
  const root = build('station', lastOrders);
  const hardpoints = DOCKS.map(([x, z]) => {
    const pad = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.78, 20).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x4cc9ff, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
    );
    pad.position.set(x, 0, z);
    root.add(pad);
    return pad.position;
  });
  const beacon = makeGlow(0x38f2c2, 1.2);
  beacon.position.set(0.95, 1.6, 0.3);
  root.add(beacon);
  return { ...finish(root, 'ally', { shield: 3.6, ring: 4.2, bars: [2.8, 2.6], turrets: [[0, 1.3, 0]], radius: 2.8 }), plumes: [beacon], hardpoints };
}
