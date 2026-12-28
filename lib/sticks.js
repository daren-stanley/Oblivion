// Thumbsticks (VR): move the battle or the base around in front of the player, who stays put.
// Left stick: up pushes it away, down pulls it closer, sideways slides it. Right stick: sideways turns it, up and down raise and lower it.
// The sky never moves with it, so there is a still horizon, which keeps motion sickness away.
import * as THREE from 'three';

const DEAD = 0.18, TURN = 1.3, PULL = 1.1, SLIDE = 0.55, LIFT = 0.45; // TURN in radians a second; the others are shares of the distance a second
export const REACH = {   // metres from the head: nearest, furthest, lowest and highest middle of the battle
  bridge: { near: 9, far: 85, low: -30, high: 14 },
  table: { near: 0.45, far: 2.6, low: -1.0, high: 0.15 },
};
const eased = (v) => { const a = Math.abs(v); return a < DEAD ? 0 : Math.sign(v) * ((a - DEAD) / (1 - DEAD)) ** 1.6; }; // gentle near the middle
const V = THREE.Vector3, UP = new V(0, 1, 0);

export function createSticks() {
  const now = { x: 0, y: 0, turn: 0, lift: 0 }, want = { x: 0, y: 0, turn: 0, lift: 0 }, mid = new V(), to = new V(), side = new V();
  let armed = true;
  function read(inputs) {
    want.x = want.y = want.turn = want.lift = 0;
    for (const { src } of inputs) {
      const a = src && src.gamepad && src.gamepad.axes; if (!a || a.length < 2) continue;
      const o = a.length >= 4 ? 2 : 0, x = eased(a[o] || 0), y = eased(a[o + 1] || 0);
      if (src.handedness === 'right') { if (Math.abs(x) > Math.abs(y)) want.turn = x; else want.lift = -y; } // one thing at a time, so turning doesn't also tip the height
      else { want.x = x; want.y = -y; }
    }
  }
  return {
    // Turns, pulls, slides and lifts `root` round `centre` (a point in root's own space). True while it moves
    move(inputs, root, centre, head, reach, dt) {
      read(inputs);
      const k = 1 - Math.exp(-dt * 9); let busy = false;
      for (const a in now) { now[a] += (want[a] - now[a]) * k; if (Math.abs(now[a]) < 0.004 && !want[a]) now[a] = 0; if (now[a]) busy = true; }
      if (!busy) return 0;
      mid.copy(centre).multiplyScalar(root.scale.x).applyAxisAngle(UP, root.rotation.y).add(root.position);
      const turn = now.turn * TURN * dt;
      to.copy(mid).sub(head); let up = to.y; to.y = 0;
      let d = to.length(); if (d < 1e-4) { to.set(0, 0, -1); d = 1e-4; } to.normalize();
      side.set(-to.z, 0, to.x);
      const step = Math.max(d, reach.near);
      to.multiplyScalar(d * Math.exp(now.y * PULL * dt)).addScaledVector(side, now.x * SLIDE * step * dt);
      // Limits only stop it going further out of them, so a battle that starts outside doesn't jump
      const e = to.length(), lo = Math.min(d, reach.near), hi = Math.max(d, reach.far); if (e > 1e-6) to.multiplyScalar(Math.min(hi, Math.max(lo, e)) / e);
      up = Math.min(Math.max(up, reach.high), Math.max(Math.min(up, reach.low), up + now.lift * LIFT * step * dt));
      to.y = up; mid.copy(head).add(to);
      root.rotation.y += turn;
      root.position.copy(centre).multiplyScalar(-root.scale.x).applyAxisAngle(UP, root.rotation.y).add(mid);
      return turn;
    },
    // Standing on a ship the player would turn, not the battle: only in steps, one per push. Returns -1, 0 or 1
    snap(inputs) {
      read(inputs);
      for (const a in now) now[a] = 0;
      if (!want.turn) armed = true; else if (armed && Math.abs(want.turn) > 0.3) { armed = false; return Math.sign(want.turn); }
      return 0;
    },
  };
}
