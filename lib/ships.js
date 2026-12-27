// Oblivion Phase 1.5: procedural 3D ships, station core, hardpoints, shields & turrets.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { packKestrel } from '../kestrel/pack.js';

const lam = (c, emissive = 0x000000, ei = 0) =>
  new THREE.MeshLambertMaterial({ color: c, emissive, emissiveIntensity: ei });
const flat = (c, emissive = 0x000000, ei = 0) =>
  new THREE.MeshLambertMaterial({ color: c, flatShading: true, emissive, emissiveIntensity: ei });

function box(w, h, d, m, x = 0, y = 0, z = 0) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  b.position.set(x, y, z);
  return b;
}

function cone(r, h, m, seg = 6, x = 0, y = 0, z = 0, rx = Math.PI / 2) {
  const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), m);
  c.rotation.x = rx;
  c.position.set(x, y, z);
  return c;
}

function cylZ(r0, r1, len, m, seg = 10, x = 0, y = 0, z = 0) {
  const g = new THREE.CylinderGeometry(r0, r1, len, seg);
  g.rotateX(Math.PI / 2);
  const mesh = new THREE.Mesh(g, m);
  mesh.position.set(x, y, z);
  return mesh;
}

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

function bake(root) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert();
  const groups = new Map();
  const drop = [];
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return;
    for (let p = o; p && p !== root; p = p.parent) if (p.userData.live) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    for (const k of Object.keys(g.attributes)) {
      if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    }
    if (!g.attributes.normal) g.computeVertexNormals();
    const key = o.material.uuid;
    if (!groups.has(key)) groups.set(key, { m: o.material, list: [] });
    groups.get(key).list.push(g);
    drop.push(o);
  });
  for (const o of drop) {
    if (o.parent) o.parent.remove(o);
    o.geometry.dispose();
  }
  for (const { m, list } of groups.values()) {
    const merged = mergeGeometries(list, false);
    for (const x of list) x.dispose();
    if (merged) root.add(new THREE.Mesh(merged, m));
  }
  return root;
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
  ring.userData.live = true;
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
  mesh.userData.live = true;
  return mesh;
}

function makeBars(width, yOffset) {
  const group = new THREE.Group();
  group.position.y = yOffset;
  group.userData.live = true;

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

function makeTurret(localPos, color) {
  const pivot = new THREE.Group();
  pivot.position.copy(localPos);
  pivot.userData.live = true;
  pivot.add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.14, 8), lam(0x28323d)));
  const barrelMat = lam(color);
  for (const x of [-0.045, 0.045]) {
    pivot.add(cylZ(0.025, 0.02, 0.42, barrelMat, 6, x, 0.05, 0.18));
  }
  return pivot;
}

export function buildMothership(team) {
  const isAlly = team === 'ally';
  const root = new THREE.Group();
  const hull = flat(isAlly ? 0x6b8299 : 0x5a4548);
  const trim = lam(isAlly ? 0x2c4a6b : 0x7a2222);
  const dark = lam(0x1f252b);
  const engCol = isAlly ? 0x4cc9ff : 0xff5a36;
  const engMat = new THREE.MeshBasicMaterial({ color: engCol });

  root.add(box(1.1, 0.42, 3.2, hull, 0, 0, -0.1));
  root.add(box(1.8, 0.24, 2.0, trim, 0, -0.05, -0.25));
  root.add(cone(0.65, 1.3, hull, 4, 0, 0.02, 2.05));
  for (const s of [-1, 1]) {
    root.add(box(0.42, 0.34, 2.1, hull, s * 1.05, 0.0, -0.35));
    root.add(box(0.18, 0.14, 1.4, dark, s * 1.05, 0.19, -0.2));
    root.add(cylZ(0.17, 0.17, 0.2, engMat, 12, s * 1.05, 0, -1.45));
  }
  root.add(box(0.55, 0.45, 0.85, dark, 0, 0.36, -0.55));
  root.add(box(0.42, 0.12, 0.12, new THREE.MeshBasicMaterial({ color: isAlly ? 0xaee8ff : 0xffb38a }), 0, 0.44, -0.12));
  for (const x of [-0.32, 0, 0.32]) {
    root.add(cylZ(0.13, 0.13, 0.2, engMat, 10, x, 0, -1.72));
  }

  bake(root);

  const turrets = [
    makeTurret(new THREE.Vector3(0, 0.28, 0.85), engCol),
    makeTurret(new THREE.Vector3(-1.05, 0.24, 0.25), engCol),
    makeTurret(new THREE.Vector3(1.05, 0.24, 0.25), engCol),
    makeTurret(new THREE.Vector3(0, -0.28, 0.4), engCol),
  ];
  for (const t of turrets) root.add(t);

  const plumes = [];
  for (const [x, s] of [[-1.05, 0.9], [1.05, 0.9], [-0.32, 0.65], [0, 0.75], [0.32, 0.65]]) {
    const p = makeGlow(engCol, s);
    p.position.set(x, 0, Math.abs(x) > 0.6 ? -1.6 : -1.86);
    p.userData.live = true;
    root.add(p);
    plumes.push(p);
  }

  const shield = makeShieldBubble(2.15, isAlly ? 0x38d6ff : 0xff7b47);
  root.add(shield);
  const ring = makeSelectionRing(2.35, isAlly ? 0x4cc9ff : 0xff5a36);
  root.add(ring);
  const bars = makeBars(1.9, 1.45);
  root.add(bars.group);

  return { root, ring, bars, plumes, shield, turrets, radius: 1.95 };
}

const KESTREL_SCALE = 0.125;         // 12 m machine to battle units
// Your fighters. `craft` holds the machine: set(mode, aim) changes its shape, turn() faces it away from its course.
function buildKestrelFighter() {
  const root = new THREE.Group(), k = packKestrel({ lite: true }), hull = k.root;
  hull.scale.setScalar(KESTREL_SCALE);
  hull.rotation.y = Math.PI;         // it is built facing -z, ships here face +z
  root.add(hull);
  const plumes = k.glow.map(() => { const p = makeGlow(0x4cc9ff, 2.4); hull.add(p); return p; });
  const craft = {
    set(m, aim) {
      k.set(m, aim);
      plumes.forEach((p, i) => { p.position.copy(k.glow[i]); p.scale.setScalar(m < 1 ? 2.6 - m : 1.6 * Math.max(0, 2 - m)); p.visible = m < 1.9; });
    },
    turn(a) { hull.rotation.y = Math.PI + a; },
    dispose: k.dispose,
  };
  craft.set(0, 0);
  const shield = makeShieldBubble(0.85, 0x38d6ff);
  root.add(shield);
  const ring = makeSelectionRing(0.98, 0x4cc9ff);
  root.add(ring);
  const bars = makeBars(0.72, 0.85);
  root.add(bars.group);
  return { root, ring, bars, plumes, shield, turrets: [], radius: 0.62, craft };
}

export function buildFighter(team) {
  const isAlly = team === 'ally';
  if (isAlly) return buildKestrelFighter();
  const root = new THREE.Group();
  const hull = flat(isAlly ? 0x99b3cc : 0x735252);
  const wing = lam(isAlly ? 0x2d68a8 : 0xb3302a);
  const glass = lam(0x16222c);
  const engCol = isAlly ? 0x4cc9ff : 0xff6238;
  const engMat = new THREE.MeshBasicMaterial({ color: engCol });

  root.add(cone(0.18, 0.85, hull, 6, 0, 0, 0.15));
  root.add(box(0.24, 0.14, 0.45, hull, 0, 0, -0.22));
  root.add(box(0.12, 0.1, 0.24, glass, 0, 0.08, 0.0));
  for (const s of [-1, 1]) {
    const w = box(0.48, 0.04, 0.34, wing, s * 0.28, -0.02, -0.18);
    w.rotation.y = s * -0.35;
    root.add(w);
    root.add(cylZ(0.03, 0.025, 0.32, glass, 6, s * 0.48, -0.02, -0.08));
  }
  root.add(cylZ(0.09, 0.11, 0.14, engMat, 10, 0, 0, -0.46));

  bake(root);

  const plume = makeGlow(engCol, 0.42);
  plume.position.set(0, 0, -0.56);
  plume.userData.live = true;
  root.add(plume);

  const shield = makeShieldBubble(0.72, isAlly ? 0x38d6ff : 0xff7b47);
  root.add(shield);
  const ring = makeSelectionRing(0.82, isAlly ? 0x4cc9ff : 0xff5a36);
  root.add(ring);
  const bars = makeBars(0.72, 0.62);
  root.add(bars.group);

  return { root, ring, bars, plumes: [plume], shield, turrets: [], radius: 0.62 };
}

// Flak escort: a long hammerhead with side pods and two turrets. Counters fighters.
export function buildCorvette(team) {
  const isAlly = team === 'ally';
  const root = new THREE.Group();
  const hull = flat(isAlly ? 0x7f98ad : 0x674a4a);
  const trim = lam(isAlly ? 0x2b6f86 : 0x94401f);
  const dark = lam(0x1f252b);
  const engCol = isAlly ? 0x4cc9ff : 0xff5a36;
  const engMat = new THREE.MeshBasicMaterial({ color: engCol });

  root.add(box(0.42, 0.3, 1.7, hull, 0, 0, 0));
  root.add(box(0.95, 0.2, 0.36, trim, 0, 0, 0.92));
  root.add(box(0.26, 0.2, 0.42, dark, 0, 0.22, -0.45));
  for (const s of [-1, 1]) {
    root.add(box(0.5, 0.07, 0.3, trim, s * 0.4, 0, -0.42));
    root.add(cylZ(0.13, 0.16, 0.85, hull, 8, s * 0.68, 0, -0.45));
    root.add(cylZ(0.11, 0.11, 0.1, engMat, 10, s * 0.68, 0, -0.92));
  }
  bake(root);

  const turrets = [
    makeTurret(new THREE.Vector3(0, 0.2, 0.35), engCol),
    makeTurret(new THREE.Vector3(0, -0.2, 0.1), engCol),
  ];
  for (const t of turrets) root.add(t);

  const plumes = [];
  for (const s of [-1, 1]) {
    const p = makeGlow(engCol, 0.5);
    p.position.set(s * 0.68, 0, -1.02);
    p.userData.live = true;
    root.add(p);
    plumes.push(p);
  }
  const shield = makeShieldBubble(1.25, isAlly ? 0x38d6ff : 0xff7b47);
  root.add(shield);
  const ring = makeSelectionRing(1.4, isAlly ? 0x4cc9ff : 0xff5a36);
  root.add(ring);
  const bars = makeBars(1.15, 0.95);
  root.add(bars.group);

  return { root, ring, bars, plumes, shield, turrets, radius: 1.05 };
}

export function buildStationCore() {
  const root = new THREE.Group();
  const hull = flat(0x5d6d7e);
  const dark = lam(0x202833);
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0x38f2c2 });

  // Central habitat hub & docking truss
  root.add(new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.5, 2.2, 8), hull));
  root.add(box(4.8, 0.38, 0.65, dark, 0, 0, 0));
  root.add(box(0.65, 0.38, 4.8, dark, 0, 0, 0));

  // Outer snap-point hardpoint pylons (N, S, E, W)
  const hardpoints = [];
  const slots = [
    new THREE.Vector3(0, 0, -3.4),
    new THREE.Vector3(0, 0, 3.4),
    new THREE.Vector3(-3.4, 0, 0),
    new THREE.Vector3(3.4, 0, 0),
  ];
  for (const p of slots) {
    const pad = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.78, 20).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x4cc9ff, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
    );
    pad.position.copy(p);
    pad.userData.live = true;
    root.add(pad);
    hardpoints.push(p);
  }

  bake(root);

  const beacon = makeGlow(0x38f2c2, 1.6);
  beacon.position.set(0, 1.45, 0);
  beacon.userData.live = true;
  root.add(beacon);

  const turrets = [
    makeTurret(new THREE.Vector3(0, 1.2, 0), 0x4cc9ff),
  ];
  for (const t of turrets) root.add(t);

  const shield = makeShieldBubble(3.6, 0x38d6ff);
  root.add(shield);
  const ring = makeSelectionRing(4.2, 0x38f2c2);
  root.add(ring);
  const bars = makeBars(2.8, 2.6);
  root.add(bars.group);

  return { root, ring, bars, plumes: [beacon], shield, turrets, hardpoints, radius: 2.8 };
}
