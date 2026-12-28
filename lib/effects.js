// Mk I explosions: round two-tone fireballs, star-shaped flashes and puffs of dark smoke, like hand-painted cels.
// Wrecks leave tumbling debris that is hauled in after the battle.
// Everything is pooled: four draws at most, and none while nothing is exploding or floating.
import * as THREE from 'three';

const BALLS = 110, STARS = 14, BITS = 90;
// Colour through a fireball's life: white, yellow, orange, then smoke. [inner, rim]
const RAMP = [[0, 0xffffff, 0xffd24a], [0.16, 0xfff0a0, 0xff9a2a], [0.42, 0xffb02e, 0xd8431f], [0.62, 0x6b5560, 0x2b2430], [1, 0x3a3442, 0x1c1a24]]
  .map(([t, a, b]) => [t, new THREE.Color(a), new THREE.Color(b)]);

export function createEffects(parent) {
  const pool = (geo, side, n) => {
    const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, side }), n);
    m.setColorAt(0, new THREE.Color());        // creates the colour buffer
    m.count = 0; m.visible = false; m.frustumCulled = false;
    parent.add(m);
    return m;
  };
  const ball = new THREE.IcosahedronGeometry(1, 2), star = new THREE.Shape();
  for (let i = 0; i < 16; i++) {               // eight points, long and short
    const r = i % 2 ? 0.2 : i % 4 ? 0.55 : 1, a = i / 16 * Math.PI * 2;
    star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  const core = pool(ball, THREE.FrontSide, BALLS), rim = pool(ball, THREE.BackSide, BALLS), flash = pool(new THREE.ShapeGeometry(star), THREE.DoubleSide, STARS);
  const scrap = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1), new THREE.MeshLambertMaterial({ flatShading: true }), BITS), bits = [];
  scrap.setColorAt(0, new THREE.Color()); scrap.count = 0; scrap.visible = false; scrap.frustumCulled = false; parent.add(scrap);
  let haul = null;
  const live = [], stars = [];
  const rnd = (a, b) => a + Math.random() * (b - a), M = new THREE.Matrix4(), S = new THREE.Vector3(), P = new THREE.Vector3(), Q0 = new THREE.Quaternion(), Q = new THREE.Quaternion(), Qr = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), A = new THREE.Color(), C = new THREE.Color();

  function puff(p, spread, size, life, wait) {
    if (live.length >= BALLS) return;
    const d = new THREE.Vector3().randomDirection();
    live.push({ p: d.clone().multiplyScalar(spread * Math.random()).add(p), v: d.multiplyScalar(spread * 0.5), size, life, t: -wait });
  }
  function twinkle(p, size, life = 0.22, wait = 0) { if (stars.length < STARS) stars.push({ p: p.clone(), size, life, t: -wait, a: rnd(0, 1.5) }); }

  return {
    twinkle,
    // size: roughly the radius of what blew up
    boom(p, size, big) {
      twinkle(p, size * 2.6, big ? 0.4 : 0.28);
      for (let i = 0; i < (big ? 26 : 9); i++) puff(p, size * 0.9, size * rnd(0.3, 0.62), rnd(0.8, 1.3) * (big ? 1.5 : 1), big ? rnd(0, 0.7) : rnd(0, 0.12));
      if (big) for (let i = 1; i < 4; i++) twinkle(new THREE.Vector3().randomDirection().multiplyScalar(size * 0.8).add(p), size * 1.2, 0.3, i * 0.2);
    },
    // A missile going off: small, and it leaves room in the pool for ships that blow up
    pop(p, size) { twinkle(p, size * 2, 0.2); if (live.length < BALLS - 45) for (let i = 0; i < 2; i++) puff(p, size * 0.5, size * rnd(0.5, 0.8), rnd(0.35, 0.6), 0); },
    // Debris left where a ship died. colors: what it was painted
    wreck(p, size, count, colors) {
      for (let i = 0; i < count; i++) {
        if (bits.length >= BITS) bits.shift();
        const v = new THREE.Vector3().randomDirection();
        bits.push({ p: v.clone().multiplyScalar(size * 0.4).add(p), v: v.multiplyScalar(size * rnd(0.25, 0.9)), axis: new THREE.Vector3().randomDirection(), a: rnd(0, 6), spin: rnd(0.6, 2.6),
          size: size * rnd(0.09, 0.2), color: new THREE.Color(colors[i % colors.length]), wait: rnd(0, 0.9) });
      }
    },
    // Everything afloat flies to `to` and is taken aboard
    collect(to) { haul = to.clone(); },
    clear() { live.length = stars.length = bits.length = 0; haul = null; scrap.visible = false; core.visible = rim.visible = flash.visible = false; },
    tick(dt, camera) {
      let n = 0;
      for (let i = live.length - 1; i >= 0; i--) {
        const b = live[i]; b.t += dt;
        if (b.t >= b.life) { live.splice(i, 1); continue; }
        if (b.t < 0) continue;
        const k = b.t / b.life;
        b.p.addScaledVector(b.v, dt * (1 - k));
        const r = b.size * (1 - Math.pow(1 - Math.min(1, k * 4), 3)) * (k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1); // pops up, then shrinks away
        let j = 1; while (RAMP[j][0] < k) j++;
        const [t0, a0, c0] = RAMP[j - 1], [t1, a1, c1] = RAMP[j], q = (k - t0) / (t1 - t0) > 0.5; // stepped, not blended: painted frames
        core.setMatrixAt(n, M.compose(b.p, Q0, S.setScalar(r))); core.setColorAt(n, A.copy(q ? a1 : a0));
        rim.setMatrixAt(n, M.compose(b.p, Q0, S.setScalar(r * 1.16))); rim.setColorAt(n, C.copy(q ? c1 : c0));
        n++;
      }
      core.count = rim.count = n; core.visible = rim.visible = n > 0;
      if (n) for (const m of [core, rim]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }

      n = 0;
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i];
        b.v.multiplyScalar(Math.max(0, 1 - dt * 0.8)); b.p.addScaledVector(b.v, dt); b.a += b.spin * dt;
        if (haul && (b.wait -= dt) <= 0) {
          const d = P.copy(haul).sub(b.p).length(), step = (b.pull = (b.pull || 4) + 40 * dt) * dt;
          if (d <= step + 0.5) { bits.splice(i, 1); continue; }
          b.p.addScaledVector(P, step / d);
        }
        scrap.setMatrixAt(n, M.compose(b.p, Qr.setFromAxisAngle(b.axis, b.a), S.set(b.size, b.size * 0.5, b.size * 1.3))); scrap.setColorAt(n++, b.color);
      }
      scrap.count = n; scrap.visible = n > 0;
      if (n) { scrap.instanceMatrix.needsUpdate = true; scrap.instanceColor.needsUpdate = true; }

      n = 0;
      parent.getWorldQuaternion(Q).invert().multiply(camera.quaternion);  // face the player
      for (let i = stars.length - 1; i >= 0; i--) {
        const s = stars[i]; s.t += dt;
        if (s.t >= s.life) { stars.splice(i, 1); continue; }
        if (s.t < 0) continue;
        const k = s.t / s.life;
        flash.setMatrixAt(n, M.compose(P.copy(s.p), Qr.copy(Q).multiply(Q0.setFromAxisAngle(Z, s.a)), S.setScalar(s.size * Math.sin(Math.PI * Math.min(1, k * 0.85 + 0.15)))));
        flash.setColorAt(n++, A.setHex(k < 0.5 ? 0xffffff : 0xfff0a0));
      }
      Q0.identity();
      flash.count = n; flash.visible = n > 0;
      if (n) { flash.instanceMatrix.needsUpdate = true; flash.instanceColor.needsUpdate = true; }
    },
  };
}
