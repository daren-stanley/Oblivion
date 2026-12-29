// Cel-shaded building kit, from gold-enigma js/cockpit.js: flat toon colour plus an ink outline on every solid.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const G3 = new THREE.DataTexture(new Uint8Array([96, 150, 205, 255]), 4, 1, THREE.RedFormat); G3.minFilter = G3.magFilter = THREE.NearestFilter; G3.needsUpdate = true;
let dye = null; const tint = (m) => { dye = m; }, dyed = (c) => (dye && dye[c] !== undefined ? dye[c] : c); // other colours while one of the later marks is built
const mats = {}; const toon = (c0, o = {}) => { const c = dyed(c0); return mats[c + JSON.stringify(o)] ||= new THREE.MeshToonMaterial({ color: c, gradientMap: G3, ...o }); };
const CREAM = 0xece4cf, CREAM2 = 0xcfc5ab, NAVY = 0x26355c, RED = 0xc93a2c, DARK = 0x2b2e36, DARK2 = 0x1c1e25, YEL = 0xf0b429, STEEL = 0x8f97a3, GLOVE = 0x3b4a3a, ORANGE = 0xd9682a;
const INK = new THREE.MeshBasicMaterial({ color: 0x14151b, side: THREE.BackSide });
function outlined(geo, mat, w = 0.0022) {
  const g = new THREE.Group(), m = new THREE.Mesh(geo, mat); g.add(m);
  const key = new Map(), p = geo.attributes.position, n = geo.attributes.normal, a = new Float32Array(p.count * 3), ks = [];
  for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(4)).join(); ks.push(k); if (!key.has(k)) key.set(k, new THREE.Vector3()); key.get(k).add(new THREE.Vector3().fromBufferAttribute(n, i)); }
  for (let i = 0; i < p.count; i++) key.get(ks[i]).clone().normalize().toArray(a, i * 3);
  geo.setAttribute('sn', new THREE.BufferAttribute(a, 3)); const im = new THREE.Mesh(geo, INK); im.userData.ink = w; g.add(im); return g;
}
let lite = false; const simple = (v) => { lite = v; }; // true while the fleet version is built: plain boxes, fewer sides, no bevels
const at = (o, x, y, z, rx = 0, ry = 0, rz = 0, par) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); par && par.add(o); return o; };
const slab = (w, h, d, r) => lite || Math.min(w, h, d) < 0.021 && Math.max(w, h, d) < 0.075 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const box = (w, h, d, c, r = 0.008, k = 0.0022) => outlined(slab(w, h, d, r), toon(c), k);
const cyl = (r0, r1, h, c, seg = 20, k = 0.0022) => outlined(new THREE.CylinderGeometry(r0, r1, h, Math.max(r0, r1) < 0.008 ? Math.min(seg, 7) : Math.min(seg, lite ? 8 : 14)), toon(c), k);
const caps = (r, l, c, k = 0.0018) => outlined(new THREE.CapsuleGeometry(r, l, 2, 8), toon(c), k);
const between = (mk, a, b) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), o = mk(A.distanceTo(B)); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); return o; };
const plate = (pts, d, c, k = 0.0016, bev = 0.004) => { const s = new THREE.Shape(); pts.forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](...p)); s.closePath(); return outlined(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: !lite, bevelSize: bev, bevelThickness: bev, bevelSegments: 1 }), toon(c), k); };
const basic = (c) => mats['b' + c] ||= new THREE.MeshBasicMaterial({ color: c });
// A chamfered hull through cross-sections, front (low z) to back. Section: { z, w, h, x, y, c } = half width, half height, offsets, chamfer.
function loftGeo(S) {
  const R = S.map(({ z, w, h, x = 0, y = 0, c = Math.min(w, h) * 0.45 }) => [[-w + c, -h], [w - c, -h], [w, -h + c], [w, h - c], [w - c, h], [-w + c, h], [-w, h - c], [-w, -h + c]].map(([a, b]) => new THREE.Vector3(a + x, b + y, z)));
  const P = [], tri = (...v) => v.forEach((p) => P.push(p.x, p.y, p.z));
  for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < 8; j++) { const a = R[i][j], b = R[i][(j + 1) % 8], c = R[i + 1][j], d = R[i + 1][(j + 1) % 8]; tri(a, b, c); tri(b, d, c); }
  const A = R[0], Z = R[R.length - 1]; for (let j = 1; j < 7; j++) { tri(A[0], A[j + 1], A[j]); tri(Z[0], Z[j], Z[j + 1]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return g;
}
const loft = (S, c, k = 0.016) => { const g = loftGeo(S); g.computeVertexNormals(); return outlined(g, toon(c), k); };
// Same, but running down a limb: z is the distance down, h is front to back, +y is towards the back.
const limb = (S, c, k = 0.016) => { const g = loftGeo(S); g.rotateX(Math.PI / 2); g.computeVertexNormals(); return outlined(g, toon(c), k); };
export { simple, tint, G3, toon, outlined, at, box, cyl, between, plate, basic, loft, loftGeo, limb };
