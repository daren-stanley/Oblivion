// Oblivion PoC: procedural 3D ships baked down for Quest 3S draw-call efficiency.
// Units: arbitrary tactical scale (1 unit ≈ 10m in command-deck view). Forward is +Z.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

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

// Merge static geometry per material to keep draw calls minimal on Quest 3S.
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
    o.parent.remove(o);
    o.geometry.dispose();
  }
  for (const { m, list } of groups.values()) {
    const g = mergeGeometries(list);
    for (const x of list) x.dispose();
    root.add(new THREE.Mesh(g, m));
  }
  return root;
}

function makeSelectionRing(radius, color) {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.88, radius, 32).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.userData.live = true;
  ring.visible = false;
  return ring;
}

function makeHealthBar(width, yOffset) {
  const bg = new THREE.Mesh(
    new THREE.PlaneGeometry(width, width * 0.14),
    new THREE.MeshBasicMaterial({ color: 0x0a0f14, transparent: true, opacity: 0.75, side: THREE.DoubleSide })
  );
  const fg = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.94, width * 0.09),
    new THREE.MeshBasicMaterial({ color: 0x52e088, side: THREE.DoubleSide })
  );
  fg.position.z = 0.002;
  const g = new THREE.Group();
  g.position.y = yOffset;
  g.userData.live = true;
  g.add(bg, fg);
  return { group: g, fill: fg, width: width * 0.94 };
}

export function buildMothership(team) {
  const isAlly = team === 'ally';
  const root = new THREE.Group();
  const hull = flat(isAlly ? 0x6b8299 : 0x5a4548);
  const trim = lam(isAlly ? 0x2c4a6b : 0x7a2222);
  const dark = lam(0x1f252b);
  const engCol = isAlly ? 0x4cc9ff : 0xff5a36;
  const engMat = new THREE.MeshBasicMaterial({ color: engCol });

  // Central spine & broad hangar deck
  root.add(box(1.1, 0.42, 3.2, hull, 0, 0, -0.1));
  root.add(box(1.8, 0.24, 2.0, trim, 0, -0.05, -0.25));
  root.add(cone(0.65, 1.3, hull, 4, 0, 0.02, 2.05));
  // Side nacelles
  for (const s of [-1, 1]) {
    root.add(box(0.42, 0.34, 2.1, hull, s * 1.05, 0.0, -0.35));
    root.add(box(0.18, 0.14, 1.4, dark, s * 1.05, 0.19, -0.2));
    root.add(cylZ(0.17, 0.17, 0.2, engMat, 12, s * 1.05, 0, -1.45));
  }
  // Command bridge tower
  root.add(box(0.55, 0.45, 0.85, dark, 0, 0.36, -0.55));
  root.add(box(0.42, 0.12, 0.12, new THREE.MeshBasicMaterial({ color: isAlly ? 0xaee8ff : 0xffb38a }), 0, 0.44, -0.12));
  // Center thrusters
  for (const x of [-0.32, 0, 0.32]) {
    root.add(cylZ(0.13, 0.13, 0.2, engMat, 10, x, 0, -1.72));
  }
  // Dorsal turrets (visual silhouette)
  for (const z of [0.4, -0.95]) {
    root.add(cylZ(0.08, 0.08, 0.32, dark, 8, 0, 0.28, z));
  }

  bake(root);

  // Live additive engine plumes
  const plumes = [];
  for (const [x, s] of [[-1.05, 0.9], [1.05, 0.9], [-0.32, 0.65], [0, 0.75], [0.32, 0.65]]) {
    const p = makeGlow(engCol, s);
    p.position.set(x, 0, Math.abs(x) > 0.6 ? -1.6 : -1.86);
    p.userData.live = true;
    root.add(p);
    plumes.push(p);
  }

  const ring = makeSelectionRing(2.15, isAlly ? 0x4cc9ff : 0xff5a36);
  root.add(ring);
  const hpBar = makeHealthBar(1.8, 1.15);
  root.add(hpBar.group);

  return { root, ring, hpBar, plumes, radius: 1.85 };
}

export function buildFighter(team) {
  const isAlly = team === 'ally';
  const root = new THREE.Group();
  const hull = flat(isAlly ? 0x99b3cc : 0x735252);
  const wing = lam(isAlly ? 0x2d68a8 : 0xb3302a);
  const glass = lam(0x16222c);
  const engCol = isAlly ? 0x4cc9ff : 0xff6238;
  const engMat = new THREE.MeshBasicMaterial({ color: engCol });

  // Sleek dart fuselage
  root.add(cone(0.18, 0.85, hull, 6, 0, 0, 0.15));
  root.add(box(0.24, 0.14, 0.45, hull, 0, 0, -0.22));
  // Cockpit
  root.add(box(0.12, 0.1, 0.24, glass, 0, 0.08, 0.0));
  // Swept wings
  for (const s of [-1, 1]) {
    const w = box(0.48, 0.04, 0.34, wing, s * 0.28, -0.02, -0.18);
    w.rotation.y = s * -0.35;
    root.add(w);
    // Wingtip gun pod
    root.add(cylZ(0.03, 0.025, 0.32, glass, 6, s * 0.48, -0.02, -0.08));
  }
  // Engine nozzle
  root.add(cylZ(0.09, 0.11, 0.14, engMat, 10, 0, 0, -0.46));

  bake(root);

  const plume = makeGlow(engCol, 0.42);
  plume.position.set(0, 0, -0.56);
  plume.userData.live = true;
  root.add(plume);

  const ring = makeSelectionRing(0.68, isAlly ? 0x4cc9ff : 0xff5a36);
  root.add(ring);
  const hpBar = makeHealthBar(0.62, 0.45);
  root.add(hpBar.group);

  return { root, ring, hpBar, plumes: [plume], radius: 0.58 };
}
