// Mk I look (1980s TV anime): palettes, and a builder that turns a whole ship into two draws, paint and ink.
// Restyle or recolour the fleets here; the shapes are in lib/ships.js.
import * as THREE from 'three';
import { loftGeo } from '../kestrel/kit.js';
import { paint, inkMaterial } from '../kestrel/pack.js';

export const PAL = {
  // Earth Orbital Remnant: the Kestrel's colours
  ally: { hull: 0xf1efe6, hull2: 0xcfc9b8, main: 0x2f4f96, red: 0xc93a2c, yellow: 0xe8ab2e, dark: 0x3a404c, steel: 0x8b939f, glass: 0xffb02e, glow: 0x9fe8ff, engine: 0x4cc9ff },
  // The Brakk: dark shells, bone claws, ember-lit joints
  brakk: { shell: 0x8c3d5b, shell2: 0xb3534c, under: 0x4a3148, bone: 0xe2c79c, ember: 0xff7a22, eye: 0xffd24a, engine: 0xff5a36 },
  // Pirates: rust, primer and whatever paint fell off a truck
  pirate: { hull: 0x9a5a34, hull2: 0x6d6a4e, main: 0x33383a, bone: 0xe8dfc4, yellow: 0xd9a21e, dark: 0x26282b, steel: 0x7d8287, lamp: 0xd8ff6a, engine: 0x9dff4a },
};

const ink = inkMaterial(0.004, 0.028);   // battle units; steady on screen between these limits
const done = new Map();                  // every ship of a kind shares one geometry

const V = THREE.Vector3, M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), ONE = new V(1, 1, 1);

function shipyard() {
  const p = [], n = [], c = [], col = new THREE.Color(), v = new V(), stack = [new THREE.Matrix4()];
  const Y = {
    // x, y, z and turns in radians; lit false = glows
    add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, lit = true) {
      const g = geo.index ? geo.toNonIndexed() : geo;
      if (!g.attributes.normal) g.computeVertexNormals();
      M.compose(v.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), ONE).premultiply(stack[stack.length - 1]);
      g.applyMatrix4(M);
      p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array);
      col.set(color); if (!lit) col.multiplyScalar(1.5);
      for (let i = 0; i < g.attributes.position.count; i++) c.push(col.r, col.g, col.b);
      return Y;
    },
    box: (w, h, d, color, ...at) => Y.add(new THREE.BoxGeometry(w, h, d), color, ...at),
    lamp: (w, h, d, color, x, y, z, rx = 0, ry = 0, rz = 0) => Y.add(new THREE.BoxGeometry(w, h, d), color, x, y, z, rx, ry, rz, false),
    // Upright drum; drumZ lies along the ship
    drum: (r0, r1, h, color, seg = 14, ...at) => Y.add(new THREE.CylinderGeometry(r0, r1, h, seg), color, ...at),
    drumZ: (r0, r1, len, color, x = 0, y = 0, z = 0, seg = 14, lit = true) => Y.add(new THREE.CylinderGeometry(r0, r1, len, seg).rotateX(Math.PI / 2), color, x, y, z, 0, 0, 0, lit),
    // Chamfered hull through cross-sections { z, w, h, x, y, c }: half width, half height, offsets, chamfer
    loft: (sections, color, ...at) => Y.add(loftGeo(sections), color, ...at),
    // Everything built inside `fn` is moved and turned together
    group(x, y, z, rx, ry, rz, fn) {
      const m = new THREE.Matrix4().compose(new V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), ONE);
      stack.push(m.premultiply(stack[stack.length - 1])); fn(); stack.pop();
      return Y;
    },
    // Stencilled number lying flat on top of something, readable from behind the ship
    digits(s, h, color, x, y, z) {
      const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' }, w = h * 0.55, t = h * 0.17, T = 0.012;
      [...s].forEach((d, i) => { const X = x - (i - (s.length - 1) / 2) * w * 1.5; // ships face +z, so left to right is towards -x
        for (const k of SEG[d]) ({
          a: () => Y.box(w, T, t, color, X, y, z + h / 2), g: () => Y.box(w, T, t, color, X, y, z), d: () => Y.box(w, T, t, color, X, y, z - h / 2),
          f: () => Y.box(t, T, h / 2, color, X + w / 2, y, z + h / 4), b: () => Y.box(t, T, h / 2, color, X - w / 2, y, z + h / 4),
          e: () => Y.box(t, T, h / 2, color, X + w / 2, y, z - h / 4), c: () => Y.box(t, T, h / 2, color, X - w / 2, y, z - h / 4),
        })[k](); });
      return Y;
    },
    geometry() {
      // Smooth normals for the ink, so outlines don't split at hard edges
      const N = p.length / 3, sum = new Map(), sn = new Float32Array(p.length), key = (i) => [0, 1, 2].map((a) => Math.round(p[i * 3 + a] * 5e3)).join();
      for (let i = 0; i < N; i++) { const k = key(i); if (!sum.has(k)) sum.set(k, new V()); sum.get(k).add(v.fromArray(n, i * 3)); }
      for (let i = 0; i < N; i++) v.copy(sum.get(key(i))).normalize().toArray(sn, i * 3);
      const g = new THREE.BufferGeometry(), f = (a) => new THREE.Float32BufferAttribute(a, 3);
      g.setAttribute('position', f(p)); g.setAttribute('normal', f(n)); g.setAttribute('color', f(c)); g.setAttribute('sn', f(sn));
      return g;
    },
  };
  return Y;
}

// Two meshes for the shape called `name`, built by fn(yard) the first time it is asked for
export function build(name, fn) {
  if (!done.has(name)) { const Y = shipyard(); fn(Y); done.set(name, Y.geometry()); }
  const g = new THREE.Group();
  for (const m of [ink, paint]) { const o = new THREE.Mesh(done.get(name), m); o.userData.shared = true; g.add(o); }
  return g;
}
