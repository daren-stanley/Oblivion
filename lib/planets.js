// Everything big in the sky: Earth, which can be broken open; other planets with air and rings; rubble, a sun, a black hole, a dead gate.
// Each body is a unit sphere scaled up. The viewer never leaves the origin of the sky, so shaders get the eye once per frame, in the body's own space.
import * as THREE from 'three';

const V = THREE.Vector3, DEG = Math.PI / 180;
export function seeded(n) { let a = n >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const toward = (az, el) => new V(Math.sin(az * DEG) * Math.cos(el * DEG), Math.sin(el * DEG), -Math.cos(az * DEG) * Math.cos(el * DEG)); // degrees right of straight ahead, degrees up
export const onEarth = (lon, lat) => new V(Math.sin(lon * DEG) * Math.cos(lat * DEG), Math.sin(lat * DEG), Math.cos(lon * DEG) * Math.cos(lat * DEG));
export const WOUND = onEarth(-33, 14); // the middle of the Atlantic
const REACH = 33 * DEG, SKIN = 0.925;   // how far round the shell is broken, and how deep it goes
const ROW = 96;                        // sides of the hole

// Light shared by every body: how much day there is, seen through some air
const LIT = /* glsl */`
uniform vec3 sun, eye, airDay, airDusk, amb; uniform float air;
float daylight(float l) { return smoothstep(-.10, .32, l); }
vec3 haze(vec3 c, vec3 n, vec3 v, float l) { float f = pow(1. - max(dot(n, v), 0.), 3.2); vec3 a = mix(airDusk, airDay, smoothstep(-.02, .45, l)); return mix(c, a * smoothstep(-.28, .3, l), clamp((f * .95 + .07) * air, 0., 1.)); }`;
const common = (sun, day, dusk, air) => ({ sun: { value: sun.clone() }, eye: { value: new V(0, 0, 3) }, airDay: { value: new THREE.Color().setHex(day, '') }, airDusk: { value: new THREE.Color().setHex(dusk, '') }, air: { value: air }, amb: { value: new THREE.Color(0.1, 0.12, 0.16) } });
const hex = (h) => { const c = new THREE.Color(); c.r = (h >> 16 & 255) / 255; c.g = (h >> 8 & 255) / 255; c.b = (h & 255) / 255; return c; }; // as painted: these shaders write straight to the screen
export { hex };
const dimmed = new THREE.Quaternion();
// Keeps a body's light and eye right, whichever way it is turned
export function face(mesh, u, sun) {
  dimmed.copy(mesh.quaternion).invert();
  u.sun.value.copy(sun).applyQuaternion(dimmed); u.eye.value.copy(mesh.position).multiplyScalar(-1 / mesh.scale.x).applyQuaternion(dimmed);
}
// The glow of air round the edge
export function airShell(u, thick = 0.05) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1 + thick * 4, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...u, thick: { value: thick } },
    vertexShader: 'varying vec3 p; void main() { p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `precision highp float; varying vec3 p; uniform float thick;\n${LIT}
    void main() { vec3 r = normalize(p - eye), b = eye - r * dot(eye, r); float d = length(b), h = max(d - 1., 0.) / thick; vec3 n = b / d; float l = dot(n, sun), s = max(dot(r, sun), 0.);
      float g = exp(-h * 1.7) * (1. - smoothstep(2.6, 4., h)); vec3 c = mix(airDusk * 1.15, airDay, smoothstep(-.05, .5, l)) * smoothstep(-.42, .25, l + .28 * pow(s, 6.));
      gl_FragColor = vec4(c * g * air * (1. + 1.6 * pow(s, 9.)), 1.); }` }));
  m.renderOrder = 7; return m;
}

// ---------- Earth ----------
// Its shell round the wound is cut into pieces that fit together exactly, so the same model is the whole Earth and the broken one.
function shellGeometry() {
  const rnd = seeded(7), W = WOUND, T = new V(0, 1, 0).cross(W).normalize(), B = W.clone().cross(T), R0 = Math.tan(REACH), P = [], N = [], C = [], M = [], A = [], K = [], idx = [];
  const lift = (x, y) => new V().copy(W).addScaledVector(T, x).addScaledVector(B, y).normalize();
  // Wobbles straight cuts into broken ones; the same point always moves the same way, and the rim stays put
  const wob = (x, y) => { const e = Math.max(0, 1 - Math.pow(Math.hypot(x, y) / R0, 6)) * 0.022; return [x + e * (Math.sin(y * 31 + 1) + Math.sin(x * 47 + y * 23) + 0.7 * Math.sin(y * 91 + x * 40)), y + e * (Math.sin(x * 29 + 2) + Math.sin(y * 43 - x * 27) + 0.7 * Math.sin(x * 83 - y * 37))]; };
  const none = { c: new V(), m: new V(), a: new V(), k: [9, 1] };
  const put = (p, n, side, q) => { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z, side); C.push(q.c.x, q.c.y, q.c.z); M.push(q.m.x, q.m.y, q.m.z); A.push(q.a.x, q.a.y, q.a.z); K.push(...q.k); return P.length / 3 - 1; };
  // The rest of the planet: rings from the hole to the far side
  const RINGS = 42; let first = P.length / 3;
  for (let i = 0; i <= RINGS; i++) { const th = REACH + (Math.PI - REACH) * Math.pow(i / RINGS, 1.15); for (let j = 0; j <= ROW; j++) { const f = j / ROW * Math.PI * 2, p = new V().copy(W).multiplyScalar(Math.cos(th)).addScaledVector(T, Math.sin(th) * Math.cos(f)).addScaledVector(B, Math.sin(th) * Math.sin(f)); put(p, p, 0, none); } }
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < ROW; j++) { const a = first + i * (ROW + 1) + j, b = a + ROW + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  first = P.length / 3; // the wall of the hole
  for (let j = 0; j <= ROW; j++) { const f = j / ROW * Math.PI * 2, p = lift(R0 * Math.cos(f), R0 * Math.sin(f)), n = W.clone().addScaledVector(p, -W.dot(p)).normalize(); put(p, n, 0.02, none); put(p.clone().multiplyScalar(SKIN), n, 1, none); }
  for (let j = 0; j < ROW; j++) { const a = first + j * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  // Cut the disc into cells: each keeps the ground nearest to its own seed. On this flat map great circles are straight lines, so half-planes do it
  const seeds = []; for (let i = 0; i < 96; i++) { const r = R0 * Math.sqrt((i + 0.5) / 96) * (0.9 + rnd() * 0.12), f = i * 2.39996 + rnd() * 1.5; seeds.push([r * Math.cos(f), r * Math.sin(f)]); }
  for (const [i, [sx, sy]] of seeds.entries()) {
    let poly = Array.from({ length: ROW }, (_, j) => [R0 * Math.cos(j / ROW * Math.PI * 2), R0 * Math.sin(j / ROW * Math.PI * 2)]); const me = lift(sx, sy);
    for (const [j, [ox, oy]] of seeds.entries()) {
      if (j === i || Math.hypot(ox - sx, oy - sy) > R0) continue; const D = me.clone().sub(lift(ox, oy)), side = (p) => D.dot(new V().copy(W).addScaledVector(T, p[0]).addScaledVector(B, p[1])), out = [];
      for (let k = 0; k < poly.length; k++) { const a = poly[k], b = poly[(k + 1) % poly.length], p = side(a), q = side(b); if (p >= 0) out.push(a); if (p * q < 0) { const t = p / (p - q); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
      poly = out; if (!poly.length) break;
    }
    if (poly.length < 3) continue;
    const edge = []; poly.forEach((a, k) => { const b = poly[(k + 1) % poly.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.05)); for (let t = 0; t < n; t++) edge.push([a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n]); });
    // How it flies: the middle goes far and tumbles, the edge barely tilts
    const q = Math.min(1, Math.hypot(sx, sy) / R0), go = Math.pow(1 - q, 1.15), big = 0.2 + Math.pow(rnd(), 1.5) * 1.25, out = me.clone().addScaledVector(W, -W.dot(me)), spin = new V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize();
    const m = me.clone().multiplyScalar(0.012 + go * big * 0.62).addScaledVector(out, go * (0.3 + rnd() * 0.9)).addScaledVector(T, go * (0.12 + rnd() * 0.5)).addScaledVector(B, go * (rnd() - 0.25) * 0.4);
    const how = { c: me.clone().multiplyScalar((1 + SKIN) / 2), m, a: spin.multiplyScalar(0.05 + go * (0.5 + rnd() * 1.5)), k: [q * 0.5 + rnd() * 0.12, q < 0.3 ? 0.62 + rnd() * 0.3 : 1] };
    const RI = 3, base = P.length / 3; // top: rings from the edge in to the seed, bent to the globe
    for (let r = 0; r < RI; r++) for (const [x, y] of edge) { const t = r / RI, [a, b] = wob(x + (sx - x) * t, y + (sy - y) * t), p = lift(a, b); put(p, p, 0, how); }
    const mid = put(lift(...wob(sx, sy)), me, 0, how), n = edge.length;
    for (let r = 0; r < RI; r++) for (let k = 0; k < n; k++) { const a = base + r * n + k, b = base + r * n + (k + 1) % n; if (r === RI - 1) idx.push(a, b, mid); else idx.push(a, b, a + n, b, b + n, a + n); }
    const wall = P.length / 3, low = me.clone().multiplyScalar(SKIN - 0.05 - 0.05 * rnd());
    for (let k = 0; k <= n; k++) { const e = edge[k % n], f = edge[(k + 1) % n], p = lift(...wob(...e)), z = lift(...wob(...f)), nn = z.sub(p).cross(p).normalize(); const jag = SKIN - 0.03 + 0.05 * rnd(); put(p, nn, 0.02, how); put(p.clone().multiplyScalar(k % n ? jag : SKIN), nn, 1, how); }
    for (let k = 0; k < n; k++) { const a = wall + k * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    const under = put(low, me.clone().negate(), 1, how); for (let k = 0; k < n; k++) idx.push(wall + k * 2 + 1, under, wall + k * 2 + 3);
  }
  const g = new THREE.BufferGeometry(), f = (a, s) => new THREE.Float32BufferAttribute(a, s);
  g.setAttribute('position', f(P, 3)); g.setAttribute('nside', f(N, 4)); g.setAttribute('ctr', f(C, 3)); g.setAttribute('mov', f(M, 3)); g.setAttribute('rot', f(A, 3)); g.setAttribute('how', f(K, 2)); g.setIndex(idx); return g;
}
export function makeEarth(map) {
  const u = { ...common(new V(0, 0, 1), 0x79b4ff, 0xff7a3c, 1), map: { value: map }, open: { value: 0 }, ash: { value: 0 }, time: { value: 0 }, wound: { value: WOUND.clone() }, cities: { value: 1 } };
  const VERT = /* glsl */`attribute vec4 nside; attribute vec3 ctr, mov, rot; attribute vec2 how; uniform float open, time; varying vec3 d, n, w; varying float side, far;
  void main() { d = position; n = nside.xyz; side = nside.w; float k = clamp((open * 1.65 - how.x) / 1., 0., 1.); k = 1. - pow(1. - k, 2.4); vec3 p = position - ctr;
    float an = length(rot), a = an * k * (1. + time * .012); if (an > 0.) { vec3 x = rot / an; float c = cos(a), s = sin(a); p = p * c + cross(x, p) * s + x * dot(x, p) * (1. - c); n = n * c + cross(x, n) * s + x * dot(x, n) * (1. - c); }
    p = p * mix(1., how.y, k) + ctr + mov * k * (1. + .02 * sin(time * .05 + ctr.x * 9.)); far = clamp(length(mov) * k * 1.3, 0., 1.); w = p; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`;
  const FRAG = /* glsl */`precision highp float; uniform samplerCube map; uniform float open, ash, time, cities; uniform vec3 wound; varying vec3 d, n, w; varying float side, far;\n${LIT}
  vec3 fire(float h) { return mix(mix(vec3(.16, .02, .01), vec3(.95, .22, .03), smoothstep(0., .5, h)), vec3(1., .84, .45), smoothstep(.45, 1., h)); }
  void main() { vec3 g = normalize(d), N = open > .001 ? normalize(n) : normalize(d), v = normalize(eye - w); float near = smoothstep(.5, 1., dot(g, wound)); vec4 s = textureCube(map, g);
    if (side > .01 && open > .001) { // broken rock: cold crust on top, melt below
      vec4 z = textureCube(map, sin(d * vec3(33., 29., 31.))), y = textureCube(map, sin(d.zxy * vec3(97., 89., 101.)));
      float l = dot(N, sun), t = clamp(side + (z.g - .5) * .6 + (y.g - .5) * .3, 0., 1.), lines = .45 + .75 * z.a + .5 * (y.a - .3) - .4 * z.b; vec3 rock = mix(vec3(.42, .33, .29), vec3(.17, .11, .11), t) * lines * (.16 + .95 * daylight(l));
      gl_FragColor = vec4(rock + fire(z.b * .35 * t + smoothstep(.2, 1.15, t) * (1. - far * .62)) * smoothstep(.3, 1., t) * open * (1. - far * .45), 1.); return; }
    float l = dot(N, sun), day = daylight(l); vec3 along = normalize(sun - N * l + 1e-4); float up = textureCube(map, g + along * .007).r, bump = clamp((s.r - up) * 5.5, -.7, .7) * smoothstep(1., .3, l);
    float shore = smoothstep(.492, .506, s.r), high = smoothstep(.6, .82, s.r), ice = smoothstep(.86, .93, abs(g.y) + (s.g - .5) * .08 + high * .05);
    vec3 green = mix(vec3(.74, .60, .38), vec3(.17, .33, .15), smoothstep(.28, .62, s.g)); green = mix(green, vec3(.48, .42, .36), high); vec3 sea = mix(vec3(.03, .13, .32), vec3(.07, .34, .50), smoothstep(.40, .495, s.r));
    vec3 alive = mix(mix(sea, green, shore), vec3(.93, .96, 1.), ice);
    vec3 dead = mix(mix(vec3(.08, .12, .17), vec3(.16, .20, .23), smoothstep(.38, .5, s.r)), mix(vec3(.52, .42, .34), vec3(.27, .21, .19), s.g), shore); dead = mix(dead, vec3(.46, .42, .40), high * .6 + ice * .7);
    vec3 c = mix(alive, dead, ash); float spec = pow(max(dot(reflect(-v, N), sun), 0.), 26.) * (1. - shore) * (1. - s.a) * mix(.75, .22, ash);
    float a = time * .0035; mat2 r = mat2(cos(a), -sin(a), sin(a), cos(a)); vec3 q = g; q.xz = r * q.xz; float cl = textureCube(map, q).a, shade = textureCube(map, q + along * .012).a; // clouds drift, and are thicker away from the light
    float cover = cl * mix(.95, .72, ash); vec3 cloud = mix(vec3(1.), vec3(.62, .47, .38), ash) * (1. - clamp((shade - cl) * 1.1 + .06, 0., .45));
    c *= day * (1. + bump); c += vec3(1., .86, .62) * spec * day; c = mix(c, cloud * smoothstep(-.12, .42, l) * mix(vec3(1., .62, .42), vec3(1.), smoothstep(0., .4, l)), cover); c += (mix(alive, dead, ash) * .16 + cloud * cover * .035) * vec3(.42, .60, 1.) * (1. - day) + vec3(.006, .010, .020);
    vec3 e = g * 105., ci = floor(e), r3 = fract(sin(vec3(dot(ci, vec3(127.1, 311.7, 74.7)), dot(ci, vec3(269.5, 183.3, 246.1)), dot(ci, vec3(113.5, 271.9, 124.6)))) * 43758.5453); float lamps = (smoothstep(.34, .0, length(fract(e) - .25 - r3 * .5)) * step(.3, r3.x)) * smoothstep(.18, .5, s.a * .6 + s.b * .8 + .12) * smoothstep(.15, .4, s.g) * 1.7 * shore * (1. - day) * (1. - cover * .8) * cities; c += vec3(1., .70, .34) * lamps * .9;
    float edge = smoothstep(.77, .835, dot(g, wound)) * (1. - far), heat = open * (s.b * s.b * (near * near * .75 + .34 * smoothstep(-.5, .5, dot(g, wound))) * (1. - far * .75) + edge * .12); float beat = .85 + .15 * sin(time * .7 + s.g * 14.);
    c += fire(clamp(heat * 1.25, 0., 1.)) * clamp(heat * 2.2, 0., 1.) * beat * (1. - cover * .45) * mix(1.15, .8, day);
    c = haze(c, N, v, l); gl_FragColor = vec4(c, 1.); }`;
  const mesh = new THREE.Mesh(shellGeometry(), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide })); mesh.renderOrder = 5;
  // What was inside: a bowl of melt, hottest in the middle
  const P = [], idx = [], T = new V(0, 1, 0).cross(WOUND).normalize(), B = WOUND.clone().cross(T);
  for (let i = 0; i <= 16; i++) { const q = i / 16, th = (REACH + 0.09) * q, r = 0.62 + 0.26 * Math.pow(q, 1.7); for (let j = 0; j <= 64; j++) { const f = j / 64 * Math.PI * 2, p = new V().copy(WOUND).multiplyScalar(Math.cos(th)).addScaledVector(T, Math.sin(th) * Math.cos(f)).addScaledVector(B, Math.sin(th) * Math.sin(f)).multiplyScalar(r); P.push(p.x, p.y, p.z); if (i < 16 && j < 64) { const a = i * 65 + j; idx.push(a, a + 65, a + 1, a + 1, a + 65, a + 66); } } }
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); mg.setIndex(idx);
  const melt = new THREE.Mesh(mg, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: u, vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `precision highp float; uniform samplerCube map; uniform float time, open; uniform vec3 wound; varying vec3 d;
    void main() { vec3 g = normalize(d); float a = time * .006; mat2 r = mat2(cos(a), -sin(a), sin(a), cos(a)); vec3 q = g; q.xy = r * q.xy; vec4 s = textureCube(map, q * vec3(1., -1., 1.)), t = textureCube(map, vec3(-q.y, q.z, q.x)); float hot = smoothstep(.86, 1., dot(g, wound));
      float veins = max(s.b, t.b * .8), h = clamp(.20 + hot * .62 + veins * .55 - (t.g - .4) * .55 * (1. - hot * .6), 0., 1.); vec3 c = mix(vec3(.10, .015, .01), vec3(.92, .20, .03), smoothstep(.12, .52, h)); c = mix(c, vec3(1., .68, .22), smoothstep(.48, .82, h)); c = mix(c, vec3(1., .96, .80), smoothstep(.82, 1., h)); gl_FragColor = vec4(c, 1.); }` }));
  melt.renderOrder = 6; mesh.add(melt); mesh.add(airShell(u, 0.032));
  // Sparks and dust still climbing out of it
  const rnd = seeded(3), n = 420, sp = new Float32Array(n * 3), sr = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const f = rnd() * 6.283, q = Math.sqrt(rnd()) * 0.36; WOUND.clone().addScaledVector(T, q * Math.cos(f)).addScaledVector(B, q * Math.sin(f)).normalize().multiplyScalar(0.8).toArray(sp, i * 3); sr.set([rnd(), 0.4 + rnd(), rnd()], i * 3); }
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); eg.setAttribute('r', new THREE.BufferAttribute(sr, 3)); u.px = { value: 1 };
  const embers = new THREE.Points(eg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: `attribute vec3 r; uniform float time, open, px; uniform vec3 wound; varying float a; void main() { float t = fract(r.x + time * .011 * r.y); vec3 p = position * (1. + t * 1.25 * r.y) + (position - wound * .8) * t * 1.6; a = open * smoothstep(0., .08, t) * pow(1. - t, 1.6); gl_PointSize = (1.6 + 2.6 * r.z) * px; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: 'precision mediump float; varying float a; void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(1., .55, .2) * a * smoothstep(1., .1, d), 1.); }' })); embers.renderOrder = 9; mesh.add(embers);
  mesh.traverse((o) => { o.frustumCulled = false; });
  return { mesh, u, shell: mesh.geometry.index.count / 3,
    // lon, lat: the place that faces the viewer; roll: degrees
    aim(lon, lat, roll) { const f = onEarth(lon, lat), up = new V(0, 1, 0).addScaledVector(f, -f.y).normalize(), F = mesh.position.clone().negate().normalize(), U = new V(0, 1, 0).addScaledVector(F, -F.y).normalize().applyAxisAngle(F, roll * DEG);
      const a = new THREE.Matrix4().makeBasis(up.clone().cross(f), up, f), b = new THREE.Matrix4().makeBasis(U.clone().cross(F), U, F); mesh.quaternion.setFromRotationMatrix(b.multiply(a.transpose())); } };
}

// ---------- other planets ----------
export function makePlanet(map, { sun, day = 0xffffff, dusk = 0xff8844, air = 0, bump = 5, glow = 0, thick = 0.03 }) {
  const u = { ...common(sun, day, dusk, air), map: { value: map }, bump: { value: bump }, glow: { value: hex(glow) }, ringN: { value: new V() }, ringR: { value: new THREE.Vector2(0, 0) } };
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 80, 56), new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 n; void main() { n = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `precision highp float; uniform samplerCube map; uniform float bump; uniform vec3 glow, ringN; uniform vec2 ringR; varying vec3 n;\n${LIT}
    void main() { vec3 g = normalize(n), v = normalize(eye - g); vec4 s = textureCube(map, g); float l = dot(g, sun); vec3 along = normalize(sun - g * l + 1e-4); float up = textureCube(map, g + along * .006).a;
      float rel = clamp((s.a - up) * bump, -.85, .9) * smoothstep(1.1, .1, l), day = mix(smoothstep(-.02, .22, l), daylight(l), min(1., air)); vec3 c = s.rgb * day * (1. + rel) + s.rgb * amb * (1. - day * .7) * (.55 + s.a);
      if (ringR.y > 0.) { float t = -dot(g, ringN) / dot(sun, ringN); float q = length(g + sun * t); if (t > 0.) c *= 1. - .62 * smoothstep(ringR.x, ringR.x + .06, q) * smoothstep(ringR.y, ringR.y - .1, q) * (.75 + .25 * sin(q * 60.)); } // the rings' shadow
      c += glow * smoothstep(.42, .12, s.a) * 1.3; c = haze(c, g, v, l); gl_FragColor = vec4(c, 1.); }` })); mesh.renderOrder = 5; mesh.frustumCulled = false;
  if (air > 0) { const a = airShell(u, thick); a.frustumCulled = false; mesh.add(a); }
  return { mesh, u };
}

// Rings of ice or rubble, shaded by their planet. Lies in the parent's xz plane, in planet radii
const lanes = (() => { const rnd = seeded(11), d = new Uint8Array(1024); let a = 0.6, b = 0.5; for (let i = 0; i < 1024; i++) { if (rnd() < 0.05) a = rnd(); b += (a - b) * 0.25; const gap = i > 690 && i < 735 ? 0.06 : 1; d[i] = 255 * gap * Math.min(1, b * (0.75 + rnd() * 0.35)); } const t = new THREE.DataTexture(d, 1024, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
export function makeRing({ inner, outer, color, color2, opacity = 0.8, sun }) {
  const g = new THREE.RingGeometry(inner, outer, 160, 1).rotateX(-Math.PI / 2), u = { lanes: { value: lanes }, sun: { value: sun.clone() }, c0: { value: hex(color) }, c1: { value: hex(color2) }, size: { value: new THREE.Vector2(inner, outer) }, opacity: { value: opacity }, eye: { value: new V() } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec3 p; void main() { p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `precision highp float; uniform sampler2D lanes; uniform vec3 sun, c0, c1, eye; uniform vec2 size; uniform float opacity; varying vec3 p;
    void main() { float r = length(p), t = (r - size.x) / (size.y - size.x), d = texture2D(lanes, vec2(t, .5)).r, fine = texture2D(lanes, vec2(fract(t * 5.3), .5)).r; float a = d * (.7 + .3 * fine) * smoothstep(0., .04, t) * smoothstep(1., .93, t);
      float k = dot(p, sun), q = length(p - sun * k), lit = k > 0. ? 1. : smoothstep(.97, 1.03, q), f = pow(max(dot(normalize(p - eye), sun), 0.), 5.); vec3 c = mix(c0, c1, fine * .6 + t * .4) * (.06 + lit * (.8 + 1.1 * f)); gl_FragColor = vec4(c, a * opacity * (.35 + .65 * lit)); }` }));
  m.renderOrder = 8; m.frustumCulled = false; return { mesh: m, u };
}

// Rubble as points that are lit like little stones. at(i) gives a position
export function makeDust(n, at, { sun, color = 0x8d7f76, size = 1, seed = 5 }) {
  const rnd = seeded(seed), p = new Float32Array(n * 3), r = new Float32Array(n * 2); for (let i = 0; i < n; i++) { at(rnd, i).toArray(p, i * 3); r.set([Math.pow(rnd(), 4), rnd()], i * 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('r', new THREE.BufferAttribute(r, 2)); const u = { sun: { value: sun.clone() }, c: { value: hex(color) }, px: { value: 1 }, size: { value: size }, planet: { value: 1 } };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: `attribute vec2 r; uniform vec3 sun; uniform float px, size, planet; varying vec3 s; varying float k, a; void main() { vec4 v = modelViewMatrix * vec4(position, 1.); s = normalize((modelViewMatrix * vec4(sun, 0.)).xyz); float d = dot(position, sun); k = (d > 0. || length(position - sun * d) > planet ? 1. : .12) * (.55 + .45 * r.y); float z = (1.3 + 6.5 * r.x) * px * size; a = min(1., z / 1.8); gl_PointSize = max(z, 1.8); gl_Position = projectionMatrix * v; }`,
    fragmentShader: `precision mediump float; uniform vec3 c; varying vec3 s; varying float k, a; void main() { vec2 q = gl_PointCoord * 2. - 1.; q.y = -q.y; float d = dot(q, q); if (d > 1.) discard; float l = max(dot(vec3(q, sqrt(1. - d)), s), 0.); gl_FragColor = vec4(c * (.24 + 1.2 * l) * k, a * smoothstep(1., .7, d)); }` }));
  m.renderOrder = 8; m.frustumCulled = false; return { mesh: m, u };
}
// Real stones, big enough to see their faces
export function makeRocks(n, at, { map, sun, color = 0x7a6c64, seed = 9, fine = 1 }) {
  const rnd = seeded(seed), g = new THREE.IcosahedronGeometry(1, fine), a = g.attributes.position, v = new V(), key = new Map(), nn = [];
  for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); const k = 0.80 + 0.16 * Math.sin(v.x * 3.1 + 1) * Math.sin(v.y * 2.7 + 2) + 0.12 * Math.sin(v.z * 4.3 + v.x * 2) - 0.10 * Math.max(0, Math.sin(v.y * 5 + v.z * 4)); v.multiplyScalar(k).multiply(new V(1.3, 0.85, 1)); a.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals();
  const N = g.attributes.normal, id = (i) => [a.getX(i), a.getY(i), a.getZ(i)].map((x) => x.toFixed(3)).join(); for (let i = 0; i < a.count; i++) { const k = id(i); if (!key.has(k)) key.set(k, new V()); key.get(k).add(new V().fromBufferAttribute(N, i)); } for (let i = 0; i < a.count; i++) nn.push(...key.get(id(i)).clone().normalize().lerp(new V().fromBufferAttribute(N, i), 0.45).normalize()); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); // half way between round and chipped
  const u = { map: { value: map }, sun: { value: sun.clone() }, amb: { value: new THREE.Color(0.1, 0.12, 0.16) } }, m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 n, d, c; varying float s; void main() { d = position; mat3 m = mat3(instanceMatrix); n = normalize(m * normal); c = instanceColor; vec4 p = instanceMatrix * vec4(position, 1.); s = instanceMatrix[3][0]; gl_Position = projectionMatrix * modelViewMatrix * p; }',
    fragmentShader: 'precision highp float; uniform samplerCube map; uniform vec3 sun, amb; varying vec3 n, d, c; varying float s; void main() { vec4 t = textureCube(map, normalize(d + s)); vec3 k = c * (.35 + 1.3 * t.a) * (.6 + .5 * t.r); float l = dot(normalize(n), sun) + (t.a - .5) * .5; gl_FragColor = vec4(k * (smoothstep(-.05, .75, l) * 1.35 + amb * 1.6), 1.); }' }), n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { const { p, s } = at(rnd, i); m.setMatrixAt(i, M.compose(p, Q.setFromEuler(new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6)), v.set(s, s * (0.7 + rnd() * 0.6), s))); m.setColorAt(i, c.copy(hex(color)).multiplyScalar(0.75 + rnd() * 0.5)); }
  m.frustumCulled = false; m.renderOrder = 4; return { mesh: m, u };
}

// ---------- suns ----------
const disc = (n, fn) => { const c = document.createElement('canvas'); c.width = c.height = n; fn(c.getContext('2d'), n / 2); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const fade = (g, h, stops) => { const r = g.createRadialGradient(h, h, 0, h, h, h); for (const [t, c] of stops) r.addColorStop(t, c); g.fillStyle = r; g.fillRect(0, 0, h * 2, h * 2); };
const sprite = (map, order, depthTest = true) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest, fog: false })); s.renderOrder = order; s.frustumCulled = false; return s; };
const soft = (n) => Array.from({ length: 9 }, (_, i) => [i / 8, `rgba(255,255,255,${(Math.pow(1 - i / 8, n)).toFixed(3)})`]);
export function makeSun() {
  const g = new THREE.Group(), ball = sprite(disc(256, (c, h) => { fade(c, h, [[0, '#fff'], [0.13, '#fff'], [0.17, 'rgba(255,255,255,.55)'], [0.34, 'rgba(255,255,255,.17)'], [0.65, 'rgba(255,255,255,.04)'], [1, 'rgba(255,255,255,0)']]); }), 6), halo = sprite(disc(128, (c, h) => fade(c, h, soft(3))), 6);
  // Rays like an airbrushed star on an old cel: they lie over whatever the sun shines past
  const rays = sprite(disc(512, (c, h) => { c.translate(h, h); for (let i = 0; i < 16; i++) { const l = h * (i % 4 === 0 ? 1 : i % 2 ? 0.34 : 0.55), w = i % 4 === 0 ? 3.4 : 2.2, r = c.createLinearGradient(0, 0, l, 0); r.addColorStop(0, 'rgba(255,255,255,.8)'); r.addColorStop(0.3, 'rgba(255,255,255,.22)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.beginPath(); c.moveTo(0, -w); c.lineTo(l, 0); c.lineTo(0, w); c.fill(); c.rotate(Math.PI / 8); } }), 11);
  g.add(ball, halo, rays); let size = 10;
  return { group: g, set(dir, s, col) { size = s; g.position.copy(dir).multiplyScalar(240); const c = new THREE.Color(col); ball.scale.setScalar(s * 6); halo.scale.setScalar(s * 17); halo.material.color.copy(c).multiplyScalar(0.6); ball.material.color.copy(c).lerp(new THREE.Color(1, 1, 1), 0.65); rays.material.color.copy(c); }, see(k) { rays.scale.setScalar(size * 13 * (0.5 + k * 0.5)); rays.material.opacity = k * 0.75; rays.visible = k > 0.01; } };
}
export const makeGlow = (color) => { const s = sprite(disc(128, (c, h) => fade(c, h, soft(2.4))), 9); s.material.color.set(color); return s; };

// A black hole: a hot disc, bent up over the top and round below by the hole itself. Drawn on one square that faces the viewer
export function makeHole() {
  const u = { time: { value: 0 }, lanes: { value: lanes } }; lanes.wrapS = THREE.RepeatWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 q; void main() { q = position.xy * 7.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `precision highp float; uniform float time; uniform sampler2D lanes; varying vec2 q;
    float gas(float r, float a) { return (.42 + .62 * texture2D(lanes, vec2(r * .045 + .30 + .004 * sin(a * 2. - time * .1), .5)).r) * (.55 + .45 * texture2D(lanes, vec2(a * .1592 * 2. + 3. / r + time * .02 / r, .5)).r); }
    vec3 heat(float r) { return mix(vec3(1., .93, .80), mix(vec3(1., .52, .16), vec3(.55, .10, .05), smoothstep(2.6, 5.6, r)), smoothstep(1.4, 3., r)); }
    void main() { float R = length(q), hole = smoothstep(1.02, .98, R); vec3 c = vec3(0.);
      vec2 b = vec2(q.x, q.y * 1.02); float r2 = R, arch = smoothstep(1.02, 1.14, r2) * smoothstep(2.35, 1.2, r2) * (q.y > 0. ? 1. : .55); c += heat(1.2 + (r2 - 1.) * 2.6) * arch * (.35 + .75 * gas(1.3 + (r2 - 1.) * 2.4, atan(q.y, q.x))) * 1.15; // light from behind, bent round
      c += vec3(1., .9, .72) * exp(-pow((R - 1.05) * 30., 2.)) * .9;
      float y = q.y / .115, rd = length(vec2(q.x, y)), dk = smoothstep(1.45, 1.75, rd) * smoothstep(6.4, 3.2, rd); vec3 d = heat(rd) * gas(rd, atan(y, q.x)) * 1.7; bool front = q.y < 0.; float beam = 1. - .42 * q.x / max(rd, 1.); d *= beam; c *= 1. - .3 * q.x / max(R, 1.);
      float A = hole; if (front) { c = mix(c * (1. - hole), d, dk); A = max(A, dk); } else { c = c + d * dk * (1. - hole); c *= 1. - hole; }
      c += vec3(1., .45, .15) * .10 / (1. + pow(R * .75, 4.)) * (1. - hole); c *= smoothstep(6.9, 5., R); A = max(A, clamp(max(c.r, c.b) * 1.1, 0., 1.)); gl_FragColor = vec4(c, A); }` })); m.renderOrder = 7; m.frustumCulled = false; return { mesh: m, u };
}

// The Warp Gate the Brakk came through: a broken ring, dark since the war. `lamps` 0 to 1 wakes it
export function makeGate() {
  const g = new THREE.Group(), rnd = seeded(21), P = [], N = [], C = [], c = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), add = (w, h, d, x, y, z, rz, col, tilt = 0) => { const b = new THREE.BoxGeometry(w, h, d).toNonIndexed().applyMatrix4(M.compose(new V(x, y, z), Q.setFromEuler(new THREE.Euler(tilt, tilt * 0.6, rz)), new V(1, 1, 1))); P.push(...b.attributes.position.array); N.push(...b.attributes.normal.array); c.setHex(col); for (let i = 0; i < 36; i++) C.push(c.r, c.g, c.b); };
  const n = 36; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, hurt = i > 4 && i < 9, off = hurt ? 0.06 + rnd() * 0.16 : 0, x = Math.cos(a) * (1 + off), y = Math.sin(a) * (1 + off), t = hurt ? rnd() * 0.9 : 0; if (i === 6 || i === 7) continue;
    add(0.13, 0.165, 0.17, x, y, 0, a, i % 3 ? 0x59606c : 0x6d6f72, t); add(0.05, 0.15, 0.24, x * 1.02, y * 1.02, 0, a, 0x3b4049, t); add(0.03, 0.17, 0.06, x * 0.925, y * 0.925, 0, a, 0x2c3038, t); for (let k = 0; k < 5; k++) { const e = a + (rnd() - 0.5) * 0.13, q = (0.95 + rnd() * 0.1) * (1 + off); add(0.02 + rnd() * 0.05, 0.02 + rnd() * 0.05, 0.03, Math.cos(e) * q, Math.sin(e) * q, 0.088, e, [0x7f868f, 0x4a5059, 0x8a5a3c, 0xa8a294][k % 4], t); } if (i % 4 === 1) for (const z of [-0.11, 0.11]) add(0.02, 0.5, 0.02, x * 1.075, y * 1.075, z, a, 0x8b8f94, t); if (i % 6 === 0) { add(0.34, 0.07, 0.10, x * 1.17, y * 1.17, 0, a, 0x7a5140, t); add(0.09, 0.05, 0.30, x * 0.9, y * 0.9, 0, a, 0x454b55, t); } }
  const f = (a) => new THREE.Float32BufferAttribute(a, 3), b = new THREE.BufferGeometry(); b.setAttribute('position', f(P)); b.setAttribute('normal', f(N)); b.setAttribute('color', f(C)); const body = new THREE.Mesh(b, new THREE.MeshLambertMaterial({ vertexColors: true, fog: false })); body.renderOrder = 4; g.add(body);
  const u = { on: { value: 0 }, time: { value: 0 } }, door = new THREE.Mesh(new THREE.CircleGeometry(0.93, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: 'varying vec2 q; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'precision highp float; uniform float on, time; varying vec2 q; void main() { float r = length(q) / .93, a = atan(q.y, q.x), s = .5 + .5 * sin(a * 3. + 9. * log(r + .05) - time * 3.), t = .5 + .5 * sin(a * 5. - 13. * r + time * 2.); vec3 c = mix(vec3(.35, .10, .75), vec3(.75, .85, 1.), pow(1. - r, 1.5) + s * t * .4); gl_FragColor = vec4(c * on * (.35 + .5 * s * t + pow(r, 8.) * .8 + pow(1. - r, 3.)) * smoothstep(1., .96, r), 1.); }' })); door.renderOrder = 8; g.add(door);
  g.traverse((o) => { o.frustumCulled = false; }); return { group: g, u, door };
}

// The clever fleet, switched off: long dark hulls that nobody has moved for eleven years
export function makeHulks(list) {
  const rnd = seeded(33), P = [], N = [], C = [], c = new THREE.Color(), M = new THREE.Matrix4(), T = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  for (const { p, s, r } of list) { T.compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new V(s, s, s));
    const add = (w, h, d, x, y, z, col, a = 0, taper = 1) => { const b = new THREE.CylinderGeometry(Math.SQRT1_2 * taper, Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4).rotateX(Math.PI / 2).toNonIndexed().applyMatrix4(M.compose(new V(x, y, z), Q.setFromEuler(E.set(0, a, a * 0.6)), new V(w, h, d)).premultiply(T)); b.computeVertexNormals(); P.push(...b.attributes.position.array); N.push(...b.attributes.normal.array); c.setHex(col).multiplyScalar(0.8 + rnd() * 0.35); for (let i = 0; i < b.attributes.position.count; i++) C.push(c.r, c.g, c.b); };
    add(0.30, 0.20, 1.3, 0, 0, 0.5, 0x8f959c, 0, 0.45); add(0.36, 0.24, 0.9, 0, 0, -0.55, 0x787e87); add(0.10, 0.22, 0.42, 0, 0.2, -0.5, 0x6b7078, 0, 0.7); add(0.62, 0.05, 0.5, 0, -0.03, -0.35, 0x5d626b); for (const x of [-0.34, 0.34]) { add(0.13, 0.13, 0.75, x, -0.03, -0.75, 0x858b93, 0, 0.8); add(0.09, 0.09, 0.1, x, -0.03, -1.17, 0x33363c); }
    for (let i = 0; i < 9; i++) add(0.05 + rnd() * 0.09, 0.03 + rnd() * 0.04, 0.08 + rnd() * 0.2, (rnd() - 0.5) * 0.22, 0.11, -0.9 + rnd() * 1.1, 0x666b73); if (rnd() < 0.7) add(0.16, 0.12, 0.35, 0.35 + rnd() * 0.3, 0.25, 0.9 + rnd() * 0.5, 0x777c84, rnd() * 2); }
  const f = (a) => new THREE.Float32BufferAttribute(a, 3), g = new THREE.BufferGeometry(); g.setAttribute('position', f(P)); g.setAttribute('normal', f(N)); g.setAttribute('color', f(C)); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, fog: false })); m.frustumCulled = false; m.renderOrder = 4; return m;
}
