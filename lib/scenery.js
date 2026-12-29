// The sky: where the fleet is, seen from there. It follows the viewer, so nothing in it can ever be reached.
// Places are data in lib/places.js; how things look is in lib/planets.js; skies and planets are painted once by lib/bake.js.
import * as THREE from 'three';
const v = new URL(import.meta.url).search;
const [{ createBaker }, P, { PLACES }] = await Promise.all([import('./bake.js' + v), import('./planets.js' + v), import('./places.js' + v)]);
const { toward, face, hex, seeded } = P, V = THREE.Vector3, DEG = Math.PI / 180;

export const SKY_SCALE = 20;             // sky units to world units: far beyond the battle
const FAR = 80, FACE = { sky: 1024, earth: 1024 }; // FAR: how far away bodies hang. FACE: sides of the painted cubes in pixels
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (t) => t * t * (3 - 2 * t);

// The opening, line by line (lib/story.js): how broken and how dead the Earth is, where the Sun stands, how close we are.
// rate: how fast it gets there, per second. sun: [right, up] as in places.js
const WHOLE = { open: 0, ash: 0, fleet: 1, gate: 0, near: 0.62, up: 1, sun: [-118, 34] };
const BEATS = [
  { gate: 1, near: 0.7 }, { fleet: 0, near: 0.74 }, { open: 1, near: 0.86, shock: true }, { ash: 1, gate: 0, near: 0.9 }, { sun: [-28, 30], near: 0.92 }, { sun: [0, 20] }, { sun: [14, 21] }, { near: 0.96, sun: [20, 17] }, {}, {}, { sun: [36, 14] }, { sun: [46, 13], near: 1 }, { sun: null },
];

export function buildSolarSystemScenery(scene, renderer, { lights = null, start = 'home', size = 1, near: field = null } = {}) {
  const group = new THREE.Group(), baker = createBaker(renderer), px = (n) => Math.max(16, Math.round(n * size)); group.scale.setScalar(SKY_SCALE); scene.add(group);
  const add = (o, to = group) => { to.add(o); return o; }, sunDir = new V(0, 0, 1);

  // ---------- backdrop and stars ----------
  const skyMap = baker.target(px(FACE.sky)), su = { map: { value: skyMap.texture } };
  const back = add(new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: su, // drawn last of all solid things, and only where nothing else is
    vertexShader: 'varying vec3 d; void main() { d = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; gl_Position.z = p.w * .999999; }', fragmentShader: 'precision highp float; uniform samplerCube map; varying vec3 d; void main() { gl_FragColor = vec4(textureCube(map, d).rgb, 1.); }' }))); back.renderOrder = 20; back.frustumCulled = false;
  const STARS = 5200, sp = new Float32Array(STARS * 3), sr = new Float32Array(STARS * 3), rnd0 = seeded(1); for (let i = 0; i < STARS; i++) { const z = rnd0() * 2 - 1, a = rnd0() * 6.2832, r = Math.sqrt(1 - z * z); sp.set([r * Math.cos(a) * 290, z * 290, r * Math.sin(a) * 290], i * 3); sr.set([Math.pow(rnd0(), 7), rnd0(), rnd0()], i * 3); }
  const stu = { px: { value: 1 }, band: { value: new V(0, 1, 0) }, tint: { value: new THREE.Color() } }, sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('r', new THREE.BufferAttribute(sr, 3));
  const stars = add(new THREE.Points(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: stu,
    vertexShader: `attribute vec3 r; uniform float px; uniform vec3 band, tint; varying vec3 c; varying float big; void main() { vec3 d = normalize(position); float b = exp(-pow(dot(d, band), 2.) / .05), m = r.x; if (r.z > .42 + .58 * b) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 0.; return; }
      float z = 1.9 + 3.2 * sqrt(m); big = step(.955, m); if (big > .5) z = 15. + 30. * (m - .955) / .045; c = mix(mix(vec3(1., .72, .46), vec3(1., .96, .9), smoothstep(0., .45, r.y)), vec3(.62, .78, 1.), smoothstep(.5, 1., r.y)); c = mix(c, tint, .18) * (big > .5 ? 1. : .16 + .95 * sqrt(m)); gl_PointSize = z * px; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `precision mediump float; varying vec3 c; varying float big; void main() { vec2 q = gl_PointCoord * 2. - 1.; float d = length(q), a; if (big > .5) { a = exp(-d * d * 60.) * 1.3 + .22 * exp(-d * 7.) + .6 * max(0., 1. - d) * (exp(-abs(q.x) * 42.) + exp(-abs(q.y) * 42.)) * exp(-d * 2.6); a *= smoothstep(1., .75, d); } else a = smoothstep(1., .15, d); gl_FragColor = vec4(c * a, 1.); }` }))); stars.renderOrder = 6; stars.frustumCulled = false;

  // ---------- Earth, the Moon and what is left lying about: painted once, then moved from place to place ----------
  const earthMap = baker.target(px(FACE.earth), true), moonMap = baker.target(px(FACE.earth), true), earth = P.makeEarth(earthMap.texture); add(earth.mesh);
  const moon = P.makePlanet(moonMap.texture, { sun: sunDir, bump: 6.5 }); add(moon.mesh);
  const sun = P.makeSun(), sun2 = P.makeSun(), glow = P.makeGlow(0xff6a24), gate = P.makeGate(); add(sun.group); add(sun2.group); add(glow); add(gate.group);
  // The ring of rubble: dust, stones that catch the light, and pieces large enough to have weather once
  const belt = add(new THREE.Group()), veil = P.makeRing({ inner: 1.32, outer: 2.05, color: 0x8a7566, color2: 0x5f4d45, opacity: 0.42, sun: sunDir }), inBelt = (rnd, w = 1) => { const a = rnd() * 6.2832, r = 1.34 + 0.68 * Math.pow(rnd(), 0.8); return new V(Math.cos(a) * r, (rnd() - 0.5) * 0.05 * w, Math.sin(a) * r); };
  const stones = P.makeDust(2600, (rnd) => inBelt(rnd, rnd() < 0.2 ? 5 : 1), { sun: sunDir, color: 0xb7a08e, size: 1 }), spin = new THREE.Group(); belt.add(veil.mesh, spin); spin.add(stones.mesh);
  const lumps = P.makeRocks(90, (rnd) => ({ p: inBelt(rnd, 4), s: 0.004 + 0.026 * Math.pow(rnd(), 3) }), { color: 0xa08876, map: moonMap.texture, sun: sunDir }); spin.add(lumps.mesh);
  let hulks = null, near = [], extras = [], hole = null;
  // The clever fleet's lamps, for the opening: they go out one after another
  const FL = 150, fp = new Float32Array(FL * 3), fr = new Float32Array(FL), rf = seeded(17); for (let i = 0; i < FL; i++) { const a = rf() * 6.2832, k = 1.12 + 0.35 * rf(), w = Math.floor(rf() * 6); fp.set([Math.cos(a) * k, Math.sin(w * 1.7) * 0.5 + Math.sin(a + w) * 0.25 + (rf() - 0.5) * 0.06, Math.sin(a) * k], i * 3); fr[i] = rf(); }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); fg.setAttribute('r', new THREE.BufferAttribute(fr, 1)); const fu = { on: { value: 0 }, px: { value: 1 }, time: { value: 0 } };
  const lamps = add(new THREE.Points(fg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: fu, vertexShader: 'attribute float r; uniform float on, px, time; varying float a; void main() { a = smoothstep(r - .06, r, on) * (.75 + .25 * sin(time * (1. + r * 2.) + r * 40.)); vec3 p = position; float t = time * .02; p.xz = mat2(cos(t), -sin(t), sin(t), cos(t)) * p.xz; gl_PointSize = (5. + 8. * r) * px; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }', fragmentShader: 'precision mediump float; varying float a; void main() { float d = length(gl_PointCoord * 2. - 1.); gl_FragColor = vec4(vec3(.75, .92, 1.) * a * (exp(-d * d * 14.) + .4 * smoothstep(1., 0., d)), 1.); }' }))); lamps.renderOrder = 8; lamps.frustumCulled = false; lamps.visible = false;
  // The blow itself: a bright ring running away over the planet
  const ku = { t: { value: 1 } }, shock = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: ku, vertexShader: 'varying vec2 q; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'precision highp float; uniform float t; varying vec2 q; void main() { float r = length(q), e = 1. - pow(1. - t, 3.), w = .012 + .05 * t; gl_FragColor = vec4((vec3(.62, .82, 1.) * exp(-pow((r - e * .92) / w, 2.)) * .8 + vec3(1., .9, .75) * exp(-r * r * (8. + 60. * t)) * 1.4) * pow(1. - t, 2.8) * smoothstep(1., .9, r), 1.); }' })); shock.renderOrder = 10; shock.frustumCulled = false; shock.visible = false; add(shock);
  let earthPainted = false; const paintEarth = (land) => { baker.all(earthMap, 'earth', { land }); earthPainted = true; };
  baker.all(moonMap, 'world', { c0: hex(0x6a6a6e), c1: hex(0x9a9894), c2: hex(0xd8d4cc), c3: hex(0), seed: new V(3, 3, 8), kind: 0 });
  const landMap = new THREE.TextureLoader().load(new URL('./land.webp', import.meta.url).href, (t) => { t.wrapS = THREE.RepeatWrapping; paintEarth(t); }, undefined, () => paintEarth(blank)); landMap.colorSpace = THREE.NoColorSpace; landMap.generateMipmaps = false; landMap.minFilter = THREE.LinearFilter;
  const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true;

  // ---------- hyperspace: a shell close round the battle that hides the sky while the next one is painted ----------
  const hu = { on: { value: 0 }, time: { value: 0 }, a: { value: new THREE.Color() }, b: { value: new THREE.Color() } }, tunnel = add(new THREE.Mesh(new THREE.SphereGeometry(9, 32, 20).rotateX(Math.PI / 2), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, uniforms: hu, vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `precision highp float; uniform float on, time; uniform vec3 a, b; varying vec3 d; float h(float x) { return fract(sin(x * 91.7) * 43758.5); } void main() { vec3 n = normalize(d); float an = atan(n.y, n.x) / 6.28318 + .5, z = n.z, s = 0.; for (int i = 0; i < 3; i++) { float k = 70. + float(i) * 57., c = floor(an * k), f = fract(an * k), r = h(c + float(i) * 13.), t = fract(z * (.28 + .2 * r) + time * (.35 + .5 * r) + r * 7.); s += smoothstep(.5, .1, abs(f - .5)) * smoothstep(0., .7, t) * smoothstep(1., .92, t) * step(.55, r); }
      float side = 1. - z * z; vec3 c = mix(a * .35, b, .10 + .28 * pow(max(-z, 0.), 5.)) + mix(a, vec3(1.), .55) * s * side * .55 + vec3(.9, .96, 1.) * pow(max(-z, 0.), 60.) * .9; gl_FragColor = vec4(c, on); }` }))); tunnel.renderOrder = 30; tunnel.visible = false; tunnel.frustumCulled = false;

  // ---------- setting a place ----------
  let place = null, id = null, goal = null, job = null, story = null, now = { open: 1, ash: 1, fleet: 0, gate: 0, near: 1, up: 0 }, sunAt = [0, 0], time = 0, blow = 1, stand = -4;
  const put = (o, at, size, dist = FAR) => { o.position.copy(toward(...at)).multiplyScalar(dist); o.scale.setScalar(dist * Math.sin(size * DEG)); };
  const skySet = (s) => ({ deep: hex(s.deep), mid: hex(s.mid), hot: hex(s.hot), accent: hex(s.accent), seed: new V(...s.seed), band: toward(...s.band), core: toward(...s.core), mixr: new THREE.Vector4(...s.mix) });
  const drop = (o) => { group.remove(o); o.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); }); };
  // Everything that has to be painted for a place, as a list of small steps, so a headset never waits long for one frame
  function chores(p) {
    const list = [], set = skySet(p.sky); for (let f = 0; f < 6; f++) list.push(() => baker.face(skyMap, 'sky', set, f));
    const maps = (p.planets || []).map((q) => { const rt = baker.target(px(q.size > 8 ? 1024 : 256), true), s = { c0: hex(q.colors[0]), c1: hex(q.colors[1]), c2: hex(q.colors[2]), c3: hex(q.colors[3] || 0), seed: new V(...q.seed), kind: q.kind }; for (let f = 0; f < 6; f++) list.push(() => baker.face(rt, 'world', s, f)); return rt; });
    list.push(() => arrange(p, maps)); return list;
  }
  function arrange(p, maps) {
    for (const e of extras) { drop(e.mesh); e.rt?.dispose(); } extras = []; if (hulks) drop(hulks); for (const n of near) drop(n.mesh); near = []; if (hole) drop(hole.mesh); hulks = hole = null;
    place = p; sunAt = p.sun ? [...p.sun.at] : p.hole ? [...p.hole.at] : [0, 90];
    sun.group.visible = !!p.sun; sun2.group.visible = !!p.sun2; if (p.sun2) { sun2.set(toward(...p.sun2.at), p.sun2.size, p.sun2.color); sun2.see(1); }
    stu.band.value.copy(toward(...p.sky.band)); stu.tint.value.copy(hex(p.sky.hot)); hu.a.value.copy(hex(p.sky.mid)); hu.b.value.copy(hex(p.sky.accent)).lerp(hex(0x3a78d8), 0.6); hu.a.value.lerp(hex(0x2456b0), 0.5);
    const E = p.earth; earth.mesh.visible = belt.visible = glow.visible = !!E; moon.mesh.visible = !!p.moon; if (p.moon) { put(moon.mesh, p.moon.at, p.moon.size, 110); moon.mesh.rotation.set(0.3, 2.2, 0.1); }
    if (E) placeEarth(1);
    gate.group.visible = !!p.gate; if (p.gate) { put(gate.group, p.gate.at, p.gate.size, 130); gate.group.rotation.set(...p.gate.turn); }
    for (const [i, q] of (p.planets || []).entries()) {
      const b = P.makePlanet(maps[i].texture, { sun: sunDir, day: q.day, dusk: q.dusk, air: q.air || 0, bump: q.bump, glow: q.glow || 0, thick: 0.03 }); put(b.mesh, q.at, q.size, i ? 120 : FAR); if (q.lean) b.mesh.rotation.set(...q.lean); add(b.mesh);
      if (q.ring) { const r = P.makeRing({ ...q.ring, sun: sunDir }); b.mesh.add(r.mesh); b.ring = r; b.u.ringN.value.set(0, 1, 0); b.u.ringR.value.set(q.ring.inner, q.ring.outer); }
      extras.push({ ...b, rt: maps[i], turn: q.kind === 1 ? 0.004 : 0.002 });
    }
    if (p.hole) { hole = P.makeHole(); put(hole.mesh, p.hole.at, p.hole.size, 200); hole.mesh.lookAt(group.position); hole.mesh.rotateZ(p.hole.turn); add(hole.mesh); }
    const rnd = seeded(40 + (p.hulks || 0)); // dead ships, drifting where they were switched off
    if (p.hulks) hulks = add(P.makeHulks(Array.from({ length: p.hulks }, (_, i) => { const side = i % 2 ? 1 : -1; return { p: toward(side * (24 + 58 * rnd()), 2 + 26 * rnd()).multiplyScalar(34 + 40 * rnd()), s: i ? 1.8 + 3.2 * rnd() : 7, r: [(rnd() - 0.5) * 1.4, rnd() * 6, (rnd() - 0.5) * 1.6] }; })));
    if (p.rocks) { const lot = p.rocks > 1, tone = { color: lot ? 0xa89c88 : 0xa8876f, map: moonMap.texture, sun: sunDir }, spot = (r, a, b) => { const f = r() * 6.2832, d = a + b * r(); return new V(Math.cos(f) * d, (r() - 0.62) * (lot ? 44 : 26) * d / 50, Math.sin(f) * d); }; // a few great ones with craters, and gravel
      near = [P.makeRocks(lot ? 26 : 14, (r) => ({ p: spot(r, 34, 44), s: (lot ? 2 : 1) + (lot ? 5 : 2.4) * Math.pow(r(), 2.5) }), { ...tone, fine: 4, seed: 77 }), P.makeRocks(lot ? 170 : 120, (r) => ({ p: spot(r, 20, 50), s: 0.1 + 0.9 * Math.pow(r(), 4) }), { ...tone, seed: 78 })]; for (const n of near) add(n.mesh); }
    group.updateMatrixWorld(true); for (const u of [moon.u, lumps.u, ...near.map((n) => n.u), ...extras.map((x) => x.u)]) u.amb.value.copy(hex(p.sky.mid)).multiplyScalar(0.34); light(true);
  }
  // For the opening it stands straight ahead (api.stand: how high), afterwards it sinks away below
  function placeEarth(k) { const E = place.earth, u = ease(now.up), at = [E.at[0] * (1 - u), E.at[1] + (stand - E.at[1]) * u]; put(earth.mesh, at, E.size * k); earth.aim(...E.face); for (const o of [belt, lamps]) { o.position.copy(earth.mesh.position); o.scale.copy(earth.mesh.scale); o.rotation.set(E.tilt[0] * DEG, 0, E.tilt[1] * DEG); } }
  const col = new THREE.Color(), WHITE = new THREE.Color(1, 1, 1), q = new THREE.Quaternion(), tmp = new V();
  // Points every shader and every lamp at the Sun
  function light(all) {
    if (!place) return; sunDir.copy(toward(...sunAt)); const p = place, L = p.light || {}; if (p.sun) sun.set(sunDir, p.sun.size, p.sun.color);
    for (const b of [earth, moon, ...extras]) if (b.mesh.visible) { face(b.mesh, b.u, sunDir); if (b.ring) { b.ring.u.sun.value.copy(b.u.sun.value); b.ring.u.eye.value.copy(b.u.eye.value); } }
    q.copy(belt.quaternion).invert(); tmp.copy(sunDir).applyQuaternion(q); veil.u.sun.value.copy(tmp); veil.u.eye.value.copy(belt.position).multiplyScalar(-1 / belt.scale.x).applyQuaternion(q); beltSun.copy(tmp);
    // Nothing shines through a planet: the rays go when the Sun does
    let see = 1; for (const b of [earth, moon, ...extras]) if (b.mesh.visible) { const d = b.mesh.position.length(), a = sunDir.angleTo(tmp.copy(b.mesh.position)) / DEG, s = Math.asin(clamp(b.mesh.scale.x / d)) / DEG; see = Math.min(see, clamp((a - s + 1.2) / 2.6)); } sun.see(p.sun ? see : 0);
    if (lights && all) { // the ships stand in the same light, from a little in front so that they are never black
      const k = toward(...(L.from || [clamp(p.sun.at[0] * 1.5, -100, 100), Math.max(34, p.sun.at[1])])); if (!L.from) k.z += 1.15; k.y += 0.25; lights.key.position.copy(k).multiplyScalar(40); lights.key.color.setHex(L.key || p.sun.color).lerp(WHITE, 0.35); lights.rim.position.copy(k).multiplyScalar(-30).setY(-14);
      const flat = (h, s, l) => { col.setHex(h); const o = {}; col.getHSL(o); return col.setHSL(o.h, Math.min(o.s, s), l).clone(); }; lights.rim.color.copy(p.earth ? new THREE.Color(0xff8a4a) : flat(p.sky.accent, 0.8, 0.6)); lights.air.color.copy(flat(p.sky.mid, 0.55, 0.74)); lights.air.groundColor.copy(flat(p.sky.deep, 0.35, 0.13));
      if (scene.fog) { scene.fog.color.setHex(p.sky.deep).multiplyScalar(0.8); }
    }
  }
  const beltSun = new V(), stoneSun = new V();
  const aim = (n) => { const h = { open: 1, ash: 1, fleet: 0, gate: 0, near: 1, up: 0, sun: null }; if (n === null) return h; Object.assign(h, WHOLE); for (let i = 0; i <= n && i < BEATS.length; i++) Object.assign(h, BEATS[i]); return h; };
  const def = (p) => (typeof p === 'string' ? PLACES[p] || PLACES.home : p);
  // Motes near the battle: nearly nothing to look at, but they show how fast and how far things move
  const MOTES = 260, mp = new Float32Array(MOTES * 3), rm = seeded(5); for (let i = 0; i < mp.length; i++) mp[i] = rm() * 64; const mg = new THREE.BufferGeometry(), mu = { cam: { value: new V() }, px: { value: 1 }, c: { value: new THREE.Color() } }; mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  const motes = new THREE.Points(mg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: mu, vertexShader: 'uniform vec3 cam; uniform float px; varying float a; void main() { vec3 p = mod(position - cam, 64.) - 32.; float d = length(p); a = smoothstep(32., 20., d) * smoothstep(1.5, 5., d) * .5; gl_PointSize = clamp(26. / d, 1.4, 4.) * px; gl_Position = projectionMatrix * modelViewMatrix * vec4(p + cam, 1.); }', fragmentShader: 'precision mediump float; uniform vec3 c; varying float a; void main() { gl_FragColor = vec4(c * a * smoothstep(1., .2, length(gl_PointCoord * 2. - 1.)), 1.); }' })); motes.frustumCulled = false; motes.renderOrder = 12; if (field) field.add(motes);
  for (const f of chores(def(start))) f(); id = start;

  const api = {
    group, tilt: 0, set stand(v) { stand = v; }, lite: false, motes, get place() { return place; }, get id() { return id; }, get busy() { return !!job; }, state: now,
    // Goes somewhere else through hyperspace; { cut: true } is there at once. `there` is called when the new sky is up
    go(p, { cut = false, there = null } = {}) {
      if (story) api.story(null, true); if (p === id) { there && there(); return; } id = p; const list = chores(def(p));
      if (cut) { for (const f of list) f(); job = null; tunnel.visible = false; there && there(); return; }
      job = { list, t: 0, out: -1, there };
    },
    // Line n of the opening (0 is the first); null ends it. cut: no waiting
    story(n, cut = false) {
      const was = goal; if (n !== null && !story) { story = true; if (id !== 'home') api.go('home', { cut: true }); Object.assign(now, aim(-1)); sunAt = [...WHOLE.sun]; blow = 1; cut = false; }
      if (n === null && !story) return false; goal = aim(n); if (n === null) story = null;
      if (cut) { Object.assign(now, { open: goal.open, ash: goal.ash, fleet: goal.fleet, gate: goal.gate, near: goal.near, up: goal.up }); if (place.sun) sunAt = [...(goal.sun || place.sun.at)]; }
      if (goal.shock && !(was && was.shock) && n !== null && !cut) { blow = 0; return true; } return false;
    },
    follow(camera, yaw) { group.position.copy(camera.position); if (motes.visible && motes.parent) motes.parent.worldToLocal(mu.cam.value.copy(camera.position)); mu.c.value.copy(hex(place.sky.hot)); if (hole) hole.mesh.lookAt(camera.position), hole.mesh.rotateZ(place.hole.turn); group.rotation.set(api.tilt, yaw, 0, 'YXZ'); }, // Recenter turns the battle, so the sky turns with it. tilt: looking down on a battle, the page would only see what is below
    // view: height of the picture in pixels, and how many degrees that covers
    update(dt, view) {
      time += dt; const pix = clamp((view ? view[0] / view[1] : 16) / 16, 0.7, 2.6); for (const u of [stu, stones.u, fu, earth.u, mu]) if (u.px) u.px.value = pix;
      if (goal) { // the opening, or settling into the present after it
        const slow = story ? 1 : 2.5, to = (k, r) => { const d = goal[k] - now[k]; now[k] += clamp(d, -r * slow * dt, r * slow * dt); }; to('open', 0.105); to('ash', 0.14); to('fleet', 0.24); to('gate', 0.6); to('up', 0.12); now.near += (goal.near - now.near) * (1 - Math.exp(-dt * 0.35 * slow));
        const s = goal.sun || (place.sun ? place.sun.at : sunAt), k = 1 - Math.exp(-dt * 0.32 * slow); sunAt[0] += (s[0] - sunAt[0]) * k; sunAt[1] += (s[1] - sunAt[1]) * k; if (place.earth) placeEarth(now.near);
        if (!story && Math.abs(now.near - 1) < 0.002 && now.open === 1 && now.ash === 1 && now.up === 0 && Math.abs(s[0] - sunAt[0]) < 0.05) { goal = null; sunAt = [...place.sun.at]; placeEarth(1); }
      }
      if (blow < 1) blow = Math.min(1, blow + dt / 4); shock.visible = blow < 1;
      const e = earth.u; e.time.value = time; if (earth.mesh.visible) {
        e.open.value = ease(now.open); e.ash.value = now.ash; e.cities.value = 1 - 0.92 * now.ash; e.airDay.value.copy(hex(0x79b4ff)).lerp(hex(0xc99b7c), now.ash); e.airDusk.value.copy(hex(0xff7a3c)).lerp(hex(0xe0552a), now.ash); e.air.value = 1 - 0.22 * now.ash; earth.mesh.children[0].visible = earth.mesh.children[2].visible = now.open > 0.001;
        tmp.copy(P.WOUND).applyQuaternion(earth.mesh.quaternion); const R = earth.mesh.scale.x; glow.position.copy(earth.mesh.position).addScaledVector(tmp, R * 0.98); const seen = clamp(0.35 - tmp.dot(q0.copy(earth.mesh.position).normalize()) * 0.9); glow.position.multiplyScalar(0.9); glow.scale.setScalar(R * 1.75); glow.material.opacity = ease(now.open) * seen * (0.40 + 0.03 * Math.sin(time * 0.6)); glow.visible = now.open > 0.001;
        if (shock.visible) { shock.position.copy(earth.mesh.position).addScaledVector(tmp, R * 1.02); shock.scale.setScalar(R * 2.2); shock.quaternion.setFromUnitVectors(Z, tmp); ku.t.value = blow; }
        const r = ease(clamp(now.open * 1.6 - 0.6)); veil.u.opacity.value = 0.42 * r * now.ash; spin.visible = r > 0.01; spin.scale.setScalar(0.75 + 0.25 * r); spin.rotation.y = time * 0.004; stoneSun.copy(beltSun).applyAxisAngle(Y, -spin.rotation.y); stones.u.sun.value.copy(stoneSun); lumps.u.sun.value.copy(stoneSun); if (hulks) hulks.visible = now.ash > 0.5;
      }
      if (api.lite) { veil.mesh.visible = stones.mesh.visible = false; earth.mesh.children[2].visible = false; if (hulks) hulks.visible = false; if (near[1]) near[1].mesh.visible = false; } else { veil.mesh.visible = stones.mesh.visible = true; if (near[1]) near[1].mesh.visible = true; }
      lamps.visible = earth.mesh.visible && now.fleet > 0; fu.on.value = now.fleet * 1.06; fu.time.value = time; gate.u.on.value = now.gate; gate.u.time.value = time; gate.door.visible = now.gate > 0.01;
      for (const x of extras) x.mesh.rotateY(dt * x.turn); if (hole) hole.u.time.value = time; if (goal || extras.length) light(false); // turning planets need their light turned back
      if (job) { // in: the shell closes. Then a step per frame. out: it opens on the new place
        const j = job; j.t += dt; if (j.out < 0) { hu.on.value = ease(clamp(j.t / 0.45)); if (j.t > 0.5) { const f = j.list.shift(); if (f) f(); else if (j.t > 1.1) { j.out = 0; const { there } = j; j.there = null; if (there) there(); } } } else { j.out += dt; hu.on.value = 1 - ease(clamp(j.out / 0.7)); if (j.out > 0.7) job = null; }
        tunnel.visible = !!job; hu.time.value = time;
      }
    },
    get painted() { return earthPainted; },
  };
  return api;
}
const Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), q0 = new THREE.Vector3();
