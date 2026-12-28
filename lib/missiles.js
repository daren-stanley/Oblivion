// The Spaghetti Salvo: swarms of small missiles that curl towards their target on fading smoke trails.
// Moves and draws them; what a hit does is up to index.html (onHit). How many, how hard and how often: SALVO in lib/units.js.
// Two draws while anything is flying or fading, none otherwise. Everything is pooled: a trail is written once and then fades by itself in the shader.
import * as THREE from 'three';

const MOST = 110, SEGMENTS = 4200, STEP = 0.42;  // missiles in the air, pieces of trail, and the length of a piece
const FADE = 2.8, LIFE = 5.5;                   // seconds a trail lasts, and a missile flies
const SPEED = [4.5, 17], CURL = 3.4;            // from launch to full speed; how wide they swing
const TORPEDO = { speed: [3, 9.5], curl: 0.5, life: 9, size: 2.2 }; // one big slow one
const V3 = THREE.Vector3;

function body() {
  const g = new THREE.LatheGeometry([[0.001, -0.3], [0.075, -0.3], [0.06, 0.12], [0.06, 0.12], [0.001, 0.34]].map(([x, y]) => new THREE.Vector2(x, y)), 6).rotateX(Math.PI / 2);
  const p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) c.set(p.getZ(i) > 0.1 ? [1, 0.2, 0.08] : p.getZ(i) < -0.29 && Math.hypot(p.getX(i), p.getY(i)) < 0.02 ? [1, 0.9, 0.4] : [0.95, 0.93, 0.86], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}
const VERT = `
  attribute vec4 a, b; attribute float foe;
  uniform float now, fade;
  varying float vAge, vSide, vFoe;
  vec3 drift(vec4 p, float age) { return p.xyz + vec3(sin(p.y * 1.7 + p.w * 3.1), 0.6 + sin(p.z * 1.9 + p.w * 2.3), sin(p.x * 1.6 + p.w * 2.7)) * age * age * 0.05; }
  void main() {
    vec4 e = position.x < 0.5 ? a : b;
    float age = now - e.w, k = age / fade;
    vAge = k; vSide = position.y; vFoe = foe;
    if (now - a.w > fade) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }  // gone: nothing to draw
    vec3 p = (modelViewMatrix * vec4(drift(e, age), 1.0)).xyz;
    vec3 along = (modelViewMatrix * vec4(drift(b, now - b.w), 1.0)).xyz - (modelViewMatrix * vec4(drift(a, now - a.w), 1.0)).xyz;
    vec3 side = cross(along, p); float l = length(side);
    float width = (0.055 + 0.24 * sqrt(max(k, 0.0))) * length(modelViewMatrix[0].xyz);
    if (l > 1e-6) p += side / l * position.y * width;
    gl_Position = projectionMatrix * vec4(p, 1.0);
  }`;
const FRAG = `
  uniform float fade;
  varying float vAge, vSide, vFoe;
  void main() {
    float s = vAge * fade, edge = abs(vSide);
    vec3 smoke = mix(mix(vec3(0.86, 0.92, 1.0), vec3(0.42, 0.5, 0.68), step(0.55, edge)), mix(vec3(1.0, 0.72, 0.5), vec3(0.55, 0.26, 0.24), step(0.55, edge)), vFoe);
    vec3 c = mix(mix(vec3(1.0, 0.95, 0.75), vec3(1.0, 0.5, 0.12), smoothstep(0.02, 0.1, s)), smoke, smoothstep(0.1, 0.24, s)); // flame, then smoke in two flat tones
    float alpha = (1.0 - smoothstep(0.1, 1.0, vAge)) * mix(0.95, 0.62, smoothstep(0.1, 0.3, s)) * (1.0 - smoothstep(0.8, 1.0, edge));
    gl_FragColor = vec4(c, alpha);
    #include <colorspace_fragment>
  }`;

export function createMissiles(parent, onHit) {
  const bodies = new THREE.InstancedMesh(body(), new THREE.MeshBasicMaterial({ vertexColors: true }), MOST);
  bodies.count = 0; bodies.visible = false; bodies.frustumCulled = false; parent.add(bodies);
  const g = new THREE.InstancedBufferGeometry(), A = new Float32Array(SEGMENTS * 4), B = new Float32Array(SEGMENTS * 4), F = new Float32Array(SEGMENTS);
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = SEGMENTS;
  const at = [A, B].map((x) => new THREE.InstancedBufferAttribute(x, 4).setUsage(THREE.DynamicDrawUsage)), af = new THREE.InstancedBufferAttribute(F, 1);
  g.setAttribute('a', at[0]); g.setAttribute('b', at[1]); g.setAttribute('foe', af);
  const uniforms = { now: { value: 0 }, fade: { value: FADE } };
  const smoke = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  smoke.frustumCulled = false; smoke.visible = false; smoke.renderOrder = 3; parent.add(smoke);

  const live = [];
  let now = 0, head = 0, until = 0;             // until: when the last smoke has gone
  const to = new V3(), want = new V3(), right = new V3(), up = new V3(), UP = new V3(0, 1, 0), ONE = new V3(1, 1, 1), BIG = new V3().setScalar(TORPEDO.size), M = new THREE.Matrix4(), O = new V3(), Q = new THREE.Quaternion();
  const rnd = (x, y) => x + Math.random() * (y - x);
  // A new piece of trail, from here
  function piece(m) {
    m.seg = head; head = (head + 1) % SEGMENTS;
    A.set([m.p.x, m.p.y, m.p.z, now], m.seg * 4); B.set([m.p.x, m.p.y, m.p.z, now], m.seg * 4); F[m.seg] = m.foe ? 1 : 0; af.needsUpdate = true;
  }
  function clear() { for (const m of live) m.gone = true; live.length = 0; now = head = until = 0; A.fill(-1e3); B.fill(-1e3); at[0].needsUpdate = at[1].needsUpdate = true; bodies.visible = smoke.visible = false; }
  clear();
  return {
    clear, get count() { return live.length; },
    // One missile. from: the ship that fires. hits: whether it will find its target. wait: seconds until it leaves the tube. shot: handed back to onHit
    // torpedo: how many hits it takes to shoot it down
    launch({ from, target, hits, wait, side, shot, onLaunch, torpedo = 0 }) {
      if (live.length >= MOST) return false;
      live.push({ from, target, hits, wait, side, shot, onLaunch, foe: from.team === 'enemy', p: new V3(), dir: new V3(), t: 0, phase: rnd(0, 6.3), spin: rnd(3.2, 5.5) * (Math.random() < 0.5 ? -1 : 1), curl: rnd(0.5, 1) * (torpedo ? TORPEDO.curl : CURL), torpedo, hp: torpedo || 1, gone: false,
        off: hits ? null : new V3().randomDirection().multiplyScalar(target.radius * rnd(1.5, 2.6)), lost: false, seg: 0, end: torpedo ? TORPEDO.life : LIFE });
      return true;
    },
    // The closest missile that is out to get this team, for flak: torpedoes before anything else
    nearest(team, pos, range) {
      let best = null, score = Infinity;
      for (const m of live) {
        if (m.wait > 0 || m.lost || m.from.team === team) continue;
        const d = m.p.distanceTo(pos); if (d > range) continue;
        const v = m.torpedo ? d - 100 : d; if (v < score) { best = m; score = v; }
      }
      return best;
    },
    // Hit by flak
    hurt(m) { if (m.gone || --m.hp > 0) return; live.splice(live.indexOf(m), 1); m.gone = true; onHit(null, { pos: m.p, torpedo: m.torpedo }); },
    tick(dt) {
      now += dt; uniforms.now.value = now;
      let n = 0;
      for (let i = live.length - 1; i >= 0; i--) {
        const m = live[i];
        if (m.wait > 0) { // still in its tube
          if (!m.from.alive || m.from.docked) { m.gone = true; live.splice(i, 1); continue; }
          if ((m.wait -= dt) > 0) continue;
          const f = m.from; right.crossVectors(f.forward, UP).normalize();
          m.p.copy(f.pos).addScaledVector(right, m.side * f.radius * 0.6).addScaledVector(UP, f.radius * 0.25);
          m.dir.copy(f.forward).multiplyScalar(0.7).addScaledVector(right, m.side * rnd(0.5, 1.1)).addScaledVector(UP, rnd(-0.1, 1)).normalize();
          piece(m); m.onLaunch?.(m.p);
        }
        m.t += dt;
        if (!m.lost && !(m.target.alive && !m.target.docked)) { m.lost = true; m.end = Math.min(m.end, m.t + rnd(0.3, 0.9)); } // nothing left to chase
        let d = Infinity;
        if (!m.lost) {
          to.copy(m.target.pos); if (m.off) to.add(m.off);
          to.sub(m.p); d = to.length();
          if (m.hits && d <= m.target.radius) { m.gone = true; live.splice(i, 1); m.shot.pos = m.p; m.shot.dir = m.dir; onHit(m.target, m.shot); continue; }
          if (!m.hits && d < 1.3) { m.lost = true; m.end = m.t + rnd(0.5, 1.1); }
          // Swings round the line to its target, less and less as it gets there
          const near = Math.min(1, d / 9) * Math.max(0, 1 - m.t / 4), a = m.phase + m.spin * m.t;
          right.crossVectors(to, UP).normalize(); up.crossVectors(right, to).normalize();
          want.copy(to).normalize().multiplyScalar(Math.min(d, 6)).addScaledVector(right, Math.cos(a) * m.curl * near).addScaledVector(up, Math.sin(a) * m.curl * near).normalize();
          m.dir.lerp(want, 1 - Math.exp(-dt * (1.5 + m.t * 5 + (d < 4 ? 8 : 0)))).normalize();
        }
        const v = m.torpedo ? TORPEDO.speed : SPEED;
        m.p.addScaledVector(m.dir, (v[0] + (v[1] - v[0]) * Math.min(1, m.t * m.t * 1.1)) * dt);
        const s = m.seg * 4; B[s] = m.p.x; B[s + 1] = m.p.y; B[s + 2] = m.p.z; B[s + 3] = now;
        if (Math.hypot(B[s] - A[s], B[s + 1] - A[s + 1], B[s + 2] - A[s + 2]) > STEP) piece(m);
        until = now + FADE;
        if (m.t > m.end) { m.gone = true; live.splice(i, 1); onHit(null, { pos: m.p, torpedo: m.torpedo }); continue; }
        bodies.setMatrixAt(n++, M.compose(m.p, Q.setFromRotationMatrix(M.lookAt(m.dir, O, UP)), m.torpedo ? BIG : ONE));
      }
      bodies.count = n; bodies.visible = n > 0; smoke.visible = now < until;
      if (n) bodies.instanceMatrix.needsUpdate = true;
      if (live.length || until - now > FADE - 0.1) at[0].needsUpdate = at[1].needsUpdate = true;
    },
  };
}
