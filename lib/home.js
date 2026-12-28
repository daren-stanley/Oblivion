// The base in 3D between battles: rooms that light up, their name tags, and berths for the ships. The rooms themselves are in lib/station.js.
import * as THREE from 'three';
const { buildBase } = await import('./station.js' + new URL(import.meta.url).search);

// Where ships lie at home, [x, y, z, turn], by kind and number
const BERTH = { mothership: [[3.0, -3.1, -1.4, 0.5]], corvette: [[-3.7, -2.5, 2.6, -0.4], [-4.4, 2.3, -2.4, -0.4]], fighter: [[0, -0.02, 4.55, 0], [2.5, -1.0, 4.9, 0.25], [3.5, 0.9, 3.6, 0.4], [-2.4, 1.6, 3.6, -0.2], [4.6, 1.0, 5.4, 0.4], [-2.7, 0.9, 6.2, -0.2]] };
const FAR = [null, null, [8.6, -2.6, -3.4], [15, -3, -2], [15, -3, -2]]; // a big base pushes the Mothership out
export const FRAME = [[1, 0.1], [1.3, -0.3], [1.35, -1.6], [2.0, -2.6], [2.3, -2.4]]; // how much room each class needs, and its middle
const TURN = { base: -0.5, deck: -0.35, quarters: -0.35, hangar: 0.45, workshop: -1.0, labs: 1.0, stores: Math.PI + 0.45 }; // turns each room to the front

function makeTag() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 64;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, fog: false })); s.renderOrder = 40; s.visible = false;
  let was = '';
  return { s, set(text, hot) {
    const key = text + hot; if (key === was) return; was = key; const g = c.getContext('2d'); g.clearRect(0, 0, 512, 64); g.font = '700 34px "Saira Semi Condensed", system-ui, sans-serif';
    const w = Math.min(506, g.measureText(text).width + 36); g.beginPath(); g.roundRect(256 - w / 2, 6, w, 52, 10); g.fillStyle = hot ? '#ffbb33' : 'rgba(3,22,13,0.92)'; g.fill(); g.strokeStyle = hot ? '#ffbb33' : '#3a9a66'; g.lineWidth = 2; g.stroke();
    g.fillStyle = hot ? '#1c1200' : '#e6fff0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 34, 480); t.needsUpdate = true;
  } };
}

export function createHome(parent) {
  const B = buildBase(), group = new THREE.Group(), tags = {}, at = new THREE.Vector3(), cam = new THREE.Vector3();
  group.add(B.root); parent.add(group); group.visible = false;
  for (const id in B.rooms) { tags[id] = makeTag(); group.add(tags[id].s); }
  let goal = null, hover = null, cls = 1;
  return {
    group, get cls() { return cls; },
    berth(kind, i) { const b = (kind === 'mothership' && FAR[cls - 1]) || BERTH[kind][i % BERTH[kind].length]; return { pos: new THREE.Vector3(b[0], b[1], b[2]), turn: kind === 'mothership' ? 0.5 : b[3] }; },
    // Asks for a room to come to the front; null lets go, as when the player turns the base by hand
    face(room) { goal = typeof room === 'number' ? room : room && TURN[room] !== undefined ? TURN[room] : null; },
    // How far to turn the base this frame, so that the wanted side faces a viewer at `camera`
    turn(root, camera, dt) {
      if (goal === null) return 0;
      const az = Math.atan2(camera.position.x - root.position.x, camera.position.z - root.position.z);
      let d = az + goal - root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
      if (Math.abs(d) < 0.004) { goal = null; return d; }
      return d * (1 - Math.exp(-dt * 2.6));
    },
    get hover() { return hover; }, set hover(id) { hover = id; },
    // The lit room a ray points at
    pick(ray, L) {
      const h = ray.intersectObjects(Object.values(B.rooms).map((r) => r.hit), false)[0], id = h && h.object.userData.room;
      return id && L.rooms[id].open ? { id, distance: h.distance } : null;
    },
    // L: lights() from lib/rooms.js. tour: ids lit during the first look round, or null
    tick(dt, time, L, camera, { tour = null, quiet = false } = {}) {
      cls = L.cls; B.grow(L.cls, L.solar); B.rooms.stores.size(L.size.stores); B.rooms.quarters.size(L.size.quarters);
      const any = Object.values(L.rooms).some((r) => r.on); cam.copy(camera.position);
      for (const [id, m] of Object.entries(B.rooms)) {
        const r = L.rooms[id], g = tags[id];
        m.lit = tour ? tour.includes(id) : r.open; m.hot = r.on ? 0.45 : hover === id ? 0.9 : 0; m.pulse = !any && !tour && r.mark; m.tick(dt, time);
        g.s.visible = !quiet && (tour ? tour.length < 6 && tour.includes(id) : r.open && (hover === id || r.on || !!r.job || (r.fresh && !any)));
        if (!g.s.visible) continue;
        g.set(r.name + (r.job ? ' ' + r.job : ''), !tour && r.mark && !r.on);
        m.spot.getWorldPosition(at); const k = at.distanceTo(cam) * 0.2 / parent.getWorldScale(tmp).x; // the same size on screen, however far away
        parent.worldToLocal(at); g.s.position.copy(at); g.s.scale.set(k, k / 8, 1);
      }
    },
  };
}
const tmp = new THREE.Vector3();
