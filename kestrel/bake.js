// Merges a model made of many small meshes into one mesh per material kind. Colours and ink outlines go into the vertices.
// Anything with userData.dyn stays a separate child, itself merged, so it can still move.
import * as THREE from 'three';
const G3 = new THREE.DataTexture(new Uint8Array([96, 150, 205, 255]), 4, 1, THREE.RedFormat); G3.minFilter = G3.magFilter = THREE.NearestFilter; G3.needsUpdate = true;
const shared = {
  toon0: new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: G3 }), toon2: new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: G3, side: THREE.DoubleSide }),
  basic: new THREE.MeshBasicMaterial({ vertexColors: true }), ink: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }),
};
export function bake(src, order = 0) {
  const out = new THREE.Group(); out.position.copy(src.position); out.quaternion.copy(src.quaternion); out.rotation.order = src.rotation.order; out.scale.copy(src.scale);
  const B = new Map(), map = new Map([[src, out]]);
  const walk = (o, M) => {
    if (o.isMesh) add(o, M);
    for (const c of o.children) { c.updateMatrix(); const N = M.clone().multiply(c.matrix);
      if (c.userData.dyn) { let d; if (c.isMesh) { d = c.clone(); d.renderOrder = order; d.frustumCulled = false; map.set(c, d); } else { const r = bake(c, order); d = r.out; r.map.forEach((v, k) => map.set(k, v)); } N.decompose(d.position, d.quaternion, d.scale); out.add(d); }
      else walk(c, N); }
  };
  const add = (o, M) => {
    const m = o.material, w = o.userData.ink, tex = m.map || m.transparent, k = w ? 'ink' : tex ? m.uuid : m.isMeshToonMaterial ? 'toon' + (m.side ? 2 : 0) : 'basic';
    if (!B.has(k)) B.set(k, { p: [], n: [], c: [], u: [], mat: tex && !w ? m : shared[k], tex }); const b = B.get(k);
    const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, S = g.attributes.sn, U = g.attributes.uv, I = g.index, cnt = I ? I.count : P.count, nm = new THREE.Matrix3().getNormalMatrix(M), v = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = 0; i < cnt; i++) { const j = I ? I.getX(i) : i; v.fromBufferAttribute(P, j); if (w) v.addScaledVector(n.fromBufferAttribute(S, j), w); v.applyMatrix4(M); b.p.push(v.x, v.y, v.z);
      n.fromBufferAttribute(N, j).applyMatrix3(nm).normalize(); b.n.push(n.x, n.y, n.z); b.c.push(m.color.r, m.color.g, m.color.b); if (tex) b.u.push(U ? U.getX(j) : 0, U ? U.getY(j) : 0); }
  };
  walk(src, new THREE.Matrix4());
  for (const [k, b] of B) { const lit = k.startsWith('toon') || b.mat.isMeshToonMaterial, g = weld(b, lit, b.tex); const m = new THREE.Mesh(g, b.mat); m.renderOrder = order + (b.mat.transparent ? 1 : 0); m.frustumCulled = false; out.add(m); }
  return { out, map };
}
// identical corners share a vertex again: about a third of the vertex work
function weld(b, lit, tex) {
  const H = new Map(), I = [], p = [], n = [], c = [], u = [], N = b.p.length / 3, r = (x, k) => Math.round(x * k);
  for (let i = 0; i < N; i++) { const a = i * 3, key = [r(b.p[a], 2e4), r(b.p[a + 1], 2e4), r(b.p[a + 2], 2e4), lit ? [r(b.n[a], 50), r(b.n[a + 1], 50), r(b.n[a + 2], 50)] : 0, r(b.c[a], 500), r(b.c[a + 1], 500), r(b.c[a + 2], 500), tex ? [r(b.u[i * 2], 4e3), r(b.u[i * 2 + 1], 4e3)] : 0].join();
    let q = H.get(key); if (q === undefined) { q = p.length / 3; H.set(key, q); p.push(b.p[a], b.p[a + 1], b.p[a + 2]); n.push(b.n[a], b.n[a + 1], b.n[a + 2]); c.push(b.c[a], b.c[a + 1], b.c[a + 2]); if (tex) u.push(b.u[i * 2], b.u[i * 2 + 1]); } I.push(q); }
  const J = []; for (let i = 0; i < I.length; i += 3) if (I[i] !== I[i + 1] && I[i + 1] !== I[i + 2] && I[i] !== I[i + 2]) J.push(I[i], I[i + 1], I[i + 2]);
  const g = new THREE.BufferGeometry(), f = (a, s) => new THREE.Float32BufferAttribute(a, s); g.setAttribute('position', f(p, 3)); if (lit) g.setAttribute('normal', f(n, 3)); if (!tex) g.setAttribute('color', f(c, 3)); else g.setAttribute('uv', f(u, 2)); g.setIndex(J); return g;
}
