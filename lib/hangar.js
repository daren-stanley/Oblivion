// The hangar: one detailed, life-size Kestrel on a turntable, to look at from close by.
import * as THREE from 'three';
import { packKestrel } from '../kestrel/pack.js';
import { createMover } from '../kestrel/moves.js';

const STEPS = [
  { m: 0, aim: 0, say: 'Jet: fastest, for travel and dogfights.' },
  { m: 1, aim: 0, say: 'WADDLE: hovers on its legs, for corvettes.' },
  { m: 2, aim: 1, tier: 0, say: 'Brawler, with a rookie inside: full mecha, for motherships.' },
  { m: 2, aim: 1, tier: 1, say: 'Brawler, with a trained pilot.' },
  { m: 2, aim: 1, tier: 2, say: 'Brawler, with an ace.' },
];
const CHANGE_TIME = 1.3, JET_HEIGHT = 4.6;

export function createHangar(scene) {
  const group = new THREE.Group(), table = new THREE.Group(), k = packKestrel(), mover = createMover(0);
  scene.add(group); group.add(table); table.add(k.root);
  const flat = (r0, r1, c, y) => {
    const m = new THREE.Mesh(r0 ? new THREE.RingGeometry(r0, r1, 72) : new THREE.CircleGeometry(r1, 72), new THREE.MeshBasicMaterial({ color: c }));
    m.rotation.x = -Math.PI / 2; m.position.y = y; group.add(m);
  };
  flat(0, 8, 0x26355c, -0.04); flat(7.4, 7.7, 0xf1efe6, -0.02);
  table.rotation.y = 2.5;
  const [hover, stand] = k.soles();
  let step = 2, m = 2, aim = 1, lift = 0;
  const pose = () => {
    k.set(m, aim, mover.act);
    // lowest foot on the floor, and off it when neither sole is flat
    lift += (mover.act.loose[0] * mover.act.loose[1] * 1.6 - lift) * 0.06;
    k.root.position.y = m < 1 ? JET_HEIGHT + (-hover - JET_HEIGHT) * m : m < 1.98 ? -hover + (hover - stand) * (m - 1) + lift * (m - 1) : -(k.low ?? stand) + lift;
  };
  pose();
  return {
    group, info: k.info,
    get changing() { return m !== STEPS[step].m; },
    next() { step = (step + 1) % STEPS.length; return STEPS[step].say + ' Pick it again for the next shape.'; },
    update(dt) {
      const to = STEPS[step], r = dt / CHANGE_TIME * (to.m === 0 ? 2 : 1), clamp = (x, l) => Math.max(-l, Math.min(l, x));
      if (to.tier !== undefined && mover.tier !== to.tier) mover.tier = to.tier;
      mover.tick(dt);
      m += clamp(to.m - m, r); aim += clamp(to.aim - aim, dt * 2.5);
      table.rotation.y += dt * 0.12;
      pose();
    },
  };
}
