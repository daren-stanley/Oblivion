// Packs the Kestrel for the game: the whole machine in two draws (paint and ink) however it moves.
// Every moving part becomes one "bone". A hidden master machine is posed, then its part positions are copied, so any
// number of Kestrels share one geometry. lite: the fleet version, without small details, lettering or glass.
//   const k = packKestrel({ lite: true });  k.set(m, aim, act)   m: 0 jet, 1 WADDLE, 2 Brawler, aim: 0 to 1, act: a pose from moves.js
// k.root is in metres, forward -z, centred on the machine. k.glow holds both foot nozzle positions.
// design: 'kf1' to 'kf4' (designs.js).
// livery: { blue, red } repaints the blue and red panels, for heroes. The shape is still shared.
//   const k = packKestrel({ own: true });   a machine with a master of its own, for a game that moves the parts itself (gold-enigma):
//   pose with k.K.set(), change anything in k.K.nodes or k.K.arm, then k.sync(). Its origin stays the pilot's eye. No glass or lettering.
import * as THREE from 'three';
import { buildKestrel } from './kestrel.js';
import { simple, G3 } from './kit.js';

const V = THREE.Vector3, CENTRE = [[0, -0.7, 2.0], [0, -1.9, 0.9], [0, -2.6, 0.4]];
const DROP = 0.42;          // lite: loose pieces smaller than this (metres, corner to corner) are left out
const masters = {};

export const paint = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: G3 });
// Ink keeps a steady width on screen: thin up close, thicker far away, within limits, so distant ships stay readable
export function inkMaterial(min, max) {
  const m = new THREE.MeshBasicMaterial({ color: 0x14151b, side: THREE.BackSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = 'attribute vec3 sn;\n' + s.vertexShader
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = sn;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        {
          #ifdef USE_SKINNING
            vec3 q = normalMatrix * objectNormal;
          #else
            vec3 q = normalMatrix * sn;   // plain ships (lib/style.js)
          #endif
          float k = length(modelMatrix[0].xyz);
          mvPosition.xyz += q / max(length(q), 1e-5) * clamp(-mvPosition.z * 0.0011, ${min.toFixed(4)} * k, ${max.toFixed(4)} * k);
          gl_Position = projectionMatrix * mvPosition; }`);
  };
  m.customProgramCacheKey = () => `ink${min}_${max}`;
  return m;
}

// Splits a mesh into loose pieces and returns the triangles of those at least `least` across
function bigPieces(P, I, least) {
  const id = new Map(), at = [], up = [];
  for (let i = 0; i < P.count; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map((x) => Math.round(x * 2e4)).join(); if (!id.has(k)) { id.set(k, up.length); up.push(up.length); } at[i] = id.get(k); }
  const top = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let i = 0; i < I.length; i += 3) { const a = top(at[I[i]]); up[top(at[I[i + 1]])] = a; up[top(at[I[i + 2]])] = a; }
  const B = new Map(), v = new V();
  for (let i = 0; i < P.count; i++) { const k = top(at[i]); if (!B.has(k)) B.set(k, new THREE.Box3()); B.get(k).expandByPoint(v.fromBufferAttribute(P, i)); }
  return I.filter((_, i) => { const b = B.get(top(at[I[i - i % 3]])); return b.max.distanceTo(b.min) >= least; });
}

function master(lite, own, design) {
  const id = lite + design; if (!own && masters[id]) return masters[id];
  simple(lite);
  let K; try { K = buildKestrel({ design }); } finally { simple(false); }
  const parts = [], extras = [], p = [], n = [], c = [], w = [], index = [], solo = new Set([K.nodes.glow0, K.nodes.glow1]);
  const boneOf = (o) => { let i = parts.indexOf(o); if (i < 0) i = parts.push(o) - 1; return i; };
  const boost = lite ? 1.5 : 1.35, v = new V();   // unlit parts (eyes, nozzles) are painted brighter than white paint instead
  K.root.updateMatrixWorld(true);
  K.root.traverse((o) => {
    if (!o.isMesh || o.material.side === THREE.BackSide) return;   // old ink: drawn again from the paint mesh below
    if (o.material.transparent) { if (!lite) extras.push(o); else if (!o.material.map) o.material = new THREE.MeshBasicMaterial({ color: 0xc98a2b }); if (!lite || o.material.map) return; }
    const alone = solo.has(o), bone = boneOf(alone ? o : o.parent), g = o.geometry.clone(); if (!alone) { o.updateMatrix(); g.applyMatrix4(o.matrix); }
    const unlit = !o.material.isMeshToonMaterial, P = g.attributes.position; if (unlit || !g.attributes.normal) g.computeVertexNormals();
    const N = g.attributes.normal, C = o.material.vertexColors ? g.attributes.color : null, first = p.length / 3, k = unlit ? boost : 1, col = o.material.color;
    let I = g.index ? [...g.index.array] : [...Array(P.count).keys()]; if (lite) I = bigPieces(P, I, unlit ? 0.1 : DROP);
    const seen = new Map();
    for (const i of I) { let j = seen.get(i); if (j === undefined) { j = first + seen.size; seen.set(i, j); v.fromBufferAttribute(P, i); p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i); n.push(v.x, v.y, v.z);
      c.push(...(C ? [C.getX(i), C.getY(i), C.getZ(i)] : [col.r, col.g, col.b]).map((x) => x * k)); w.push(bone); } index.push(j); }
  });
  // smooth normals for the ink, so outlines don't split at hard edges
  const sum = new Map(), key = (i) => w[i] + ',' + [0, 1, 2].map((a) => Math.round(p[i * 3 + a] * 2e3)).join(), sn = new Float32Array(p.length);
  for (let i = 0; i < w.length; i++) { const k = key(i); if (!sum.has(k)) sum.set(k, new V()); sum.get(k).add(v.fromArray(n, i * 3)); }
  for (let i = 0; i < w.length; i++) v.copy(sum.get(key(i))).normalize().toArray(sn, i * 3);
  const g = new THREE.BufferGeometry(), f = (a, s) => new THREE.Float32BufferAttribute(a, s), one = new Float32Array(w.length * 4), si = new Uint16Array(w.length * 4);
  w.forEach((b, i) => { one[i * 4] = 1; si[i * 4] = b; });
  g.setAttribute('position', f(p, 3)); g.setAttribute('normal', f(n, 3)); g.setAttribute('sn', f(sn, 3)); g.setAttribute('color', f(c, 3));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(one, 4)); g.setIndex(index);
  const hidden = (o) => { for (; o && o !== K.root; o = o.parent) if (!o.visible) return true; return false; };
  const M = { K, parts, extras: own ? [] : extras, hidden, geometry: g, ink: lite ? inkMaterial(0.014, 0.09) : inkMaterial(0.008, 0.03) };
  if (!own) masters[id] = M;
  return M;
}

// The same shape with other colours: only the colour buffer is new
function repaint(M, { blue, red }) {
  const id = blue + ',' + red, L = M.liveries ||= {};
  if (L[id]) return L[id];
  const g = new THREE.BufferGeometry(), c = M.geometry.attributes.color.clone(), B = new THREE.Color(blue), R = new THREE.Color(red);
  for (const [k, a] of Object.entries(M.geometry.attributes)) g.setAttribute(k, k === 'color' ? c : a);
  g.setIndex(M.geometry.index);
  for (let i = 0; i < c.count; i++) {
    const r = c.getX(i), n = c.getY(i), b = c.getZ(i);
    if (b > 0.05 && b > 2 * n && b > 2 * r) c.setXYZ(i, B.r, B.g, B.b); else if (r > 0.2 && r > 4 * n) c.setXYZ(i, R.r, R.g, R.b);
  }
  return (L[id] = g);
}

export function packKestrel({ lite = false, own = false, livery = null, design = 'kf1' } = {}) {
  const M = master(lite, own, design), shape = livery ? repaint(M, livery) : M.geometry, root = new THREE.Group(), lean = new THREE.Group(), body = new THREE.Group(); root.add(lean); lean.add(body); lean.rotation.order = 'YXZ';
  const bones = M.parts.map(() => new THREE.Bone()), sk = new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4()));
  sk.computeBoneTexture(); sk.update = () => {};   // set() writes the part positions itself, only when the pose changes
  const ident = new THREE.Matrix4();
  for (const m of [M.ink, paint]) { const s = new THREE.SkinnedMesh(shape, m); s.bindMode = 'detached'; s.bind(sk, ident); s.boundingSphere = new THREE.Sphere(new V(0, -1, 1), 11); s.userData.shared = true; body.add(s); }
  const extras = M.extras.map((o) => { const e = new THREE.Mesh(o.geometry, o.material); e.matrixAutoUpdate = false; e.renderOrder = 3; e.frustumCulled = false; e.userData.shared = true; body.add(e); return e; });
  const glow = [new V(), new V()], zero = new THREE.Matrix4().multiplyScalar(0), a = new V(), b = new V();
  let was = '', low = 0; const RAD = Math.PI / 180;
  function sync() {
    M.K.root.updateMatrixWorld(true);
    M.parts.forEach((o, i) => (M.hidden(o) ? zero : o.matrixWorld).toArray(sk.boneMatrices, i * 16)); sk.boneTexture.needsUpdate = true;
  }
  if (own) { M.K.set(2); sync(); return { root, K: M.K, sync, dispose: () => { sk.dispose(); M.geometry.dispose(); }, info: { triangles: M.geometry.index.count / 3, parts: M.parts.length } }; }
  function set(m, aim = 0, act = null) {
    const now = m.toFixed(3) + aim.toFixed(3) + (act && m > 1 ? act.n : ''), w = act ? Math.min(1, Math.max(0, m - 1)) : 0; if (now === was) return; was = now;
    M.K.set(m, aim, act); sync();
    if (w) lean.rotation.set(act.tilt[0] * w * RAD, act.tilt[1] * w * RAD, act.tilt[2] * w * RAD); else lean.rotation.set(0, 0, 0);
    M.extras.forEach((o, i) => { extras[i].visible = !M.hidden(o); extras[i].matrix.copy(o.matrixWorld); extras[i].matrixWorldNeedsUpdate = true; });
    const i = Math.min(1, Math.floor(m)); body.position.lerpVectors(a.set(...CENTRE[i]), b.set(...CENTRE[i + 1]), m - i).negate();
    for (const j of [0, 1]) M.K.nodes['glow' + j].getWorldPosition(glow[j]).add(body.position).applyEuler(lean.rotation);
    low = Math.min(...[0, 1].map((j) => a.setFromMatrixPosition(M.K.nodes['foot' + j].matrixWorld).add(body.position).applyEuler(lean.rotation).y)) - 0.62;
  }
  set(0);
  return { root, set, glow, get low() { return low; }, soles: () => { M.K.set(1); const w = M.K.footY() - CENTRE[1][1]; M.K.set(2); return [w, M.K.footY() - CENTRE[2][1]]; }, dispose: () => sk.dispose(), info: { triangles: M.geometry.index.count / 3, parts: M.parts.length } };
}
