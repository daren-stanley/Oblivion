// Oblivion HUD (VR): fleet left, target right, commands below, Options in the middle.
// Knows nothing about the battle: index.html supplies getState() and handles press(id).
import * as THREE from 'three';

const FONT = '"Saira Semi Condensed", system-ui, sans-serif';
const RES = 2;                       // canvas pixels per layout pixel
const DEG = Math.PI / 180;
const FOLLOW_AT = 45 * DEG;          // wider than the side panels, so looking at one doesn't move it

// Angles from straight ahead (degrees), distance and size (metres, metres per layout pixel)
const LAYOUT = {
  fleet: { yaw: 33, pitch: 6, dist: 1.3, px: 0.00135 },
  target: { yaw: -33, pitch: 6, dist: 1.3, px: 0.00135 },
  // Full size: the bar sits in the gap between the Mothership (-24) and the Station (-41)
  bar: { yaw: 0, pitch: -33, dist: 1.3, px: 0.00122 },
  // Tabletop: your fleet fills the lower view, so the bar stands behind the table instead
  barTable: { yaw: 0, pitch: -6, dist: 1.3, px: 0.00122 },
  options: { yaw: 0, pitch: 4, dist: 1.1, px: 0.00125 },
};

function makePanel(name, w, h, order) {
  const canvas = document.createElement('canvas');
  canvas.width = w * RES; canvas.height = h * RES;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, fog: false })
  );
  mesh.renderOrder = order;
  return { name, w, h, canvas, tex, mesh, g: canvas.getContext('2d'), hits: [], key: '' };
}

const text = (g, s, x, y, size, color, weight = 600, align = 'left', maxW) => {
  g.font = `${weight} ${size}px ${FONT}`;
  g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle';
  g.fillText(s, x, y, maxW);
};
const box = (g, x, y, w, h, r, fill, stroke) => {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.5; g.stroke(); }
};
const bars = (g, x, y, w, sh, hp) => {
  g.fillStyle = '#14324a'; g.fillRect(x, y, w, 7);
  g.fillStyle = '#4cc9ff'; g.fillRect(x, y, w * sh, 7);
  g.fillStyle = '#1c3a30'; g.fillRect(x, y + 10, w, 7);
  g.fillStyle = hp > 0.5 ? '#6ff0a4' : hp > 0.25 ? '#ffbb33' : '#ff5a45'; g.fillRect(x, y + 10, w * hp, 7);
};

export function createHud({ scene, getState }) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);
  const P = {
    fleet: makePanel('fleet', 280, 262, 50),
    target: makePanel('target', 280, 190, 50),
    bar: makePanel('bar', 900, 134, 50),
    options: makePanel('options', 500, 574, 52),
  };
  for (const p of Object.values(P)) group.add(p.mesh);
  P.options.mesh.visible = false;

  const set = { follow: true, large: false, table: false };
  let hover = null, open = false, moving = false, yaw = 0, snapNext = true;

  function layout() {
    const k = set.large ? 1.25 : 1;
    for (const p of Object.values(P)) {
      const L = LAYOUT[p.name === 'bar' && set.table ? 'barTable' : p.name];
      const a = L.yaw * DEG, e = L.pitch * DEG;
      p.mesh.position.set(-Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)).multiplyScalar(L.dist);
      p.mesh.rotation.set(e, a, 0, 'YXZ'); // face the head
      p.mesh.scale.setScalar(L.px * k);
    }
  }

  function button(p, id, label, x, y, w, h, bg, fg, size = 21, stroke = null) {
    p.hits.push({ id, x, y, w, h });
    const on = hover === id;
    box(p.g, x, y, w, h, 7, on ? '#ffffff' : bg, stroke);
    text(p.g, label, x + w / 2, y + h / 2 + 1, size, on ? '#04121e' : fg, 600, 'center', w - 10);
  }

  const draw = {
    fleet(p, s) {
      const g = p.g;
      box(g, 1, 1, p.w - 2, p.h - 2, 7, 'rgba(5,16,30,0.86)', '#2f7fa6');
      text(g, 'Your fleet', 18, 26, 20, '#7fdcff', 700);
      s.fleet.forEach((f, i) => {
        const y = 44 + i * 35;
        if (f.alive) p.hits.push({ id: 'ship:' + f.id, x: 8, y, w: p.w - 16, h: 35 });
        if (hover === 'ship:' + f.id) box(g, 8, y, p.w - 16, 34, 5, '#1d4766');
        else if (f.selected) box(g, 8, y, p.w - 16, 34, 5, '#123450', '#7fdcff');
        text(g, f.name, 18, y + 18, 18, f.alive ? '#eaf4ff' : '#8394a6');
        if (!f.alive) text(g, 'Lost', p.w - 18, y + 18, 18, '#ff9a80', 600, 'right');
        else if (f.docked) text(g, 'Repairing', p.w - 18, y + 18, 18, '#6ff0a4', 600, 'right');
        else bars(g, 126, y + 9, p.w - 144, f.shield, f.hull);
      });
    },
    target(p, s) {
      const g = p.g, t = s.target;
      box(g, 1, 1, p.w - 2, p.h - 2, 7, 'rgba(30,12,8,0.86)', '#b9583a');
      text(g, t ? 'Target locked' : 'No target', 18, 26, 20, '#ffab8a', 700);
      if (t) {
        text(g, t.name, 18, 58, 24, '#eaf4ff', 600, 'left', p.w - 36);
        bars(g, 18, 80, p.w - 36, t.shield, t.hull);
        text(g, 'Best attacker: ' + t.best, 18, 126, 18, '#ffe0d3');
      } else {
        text(g, 'Point at an enemy ship', 18, 66, 18, '#ffe0d3');
        text(g, 'and pull the trigger.', 18, 90, 18, '#ffe0d3');
      }
      text(g, 'Enemy ships left: ' + s.enemies, 18, 156, 18, '#ffe0d3');
    },
    bar(p, s) {
      const g = p.g;
      if (s.message) {
        g.font = `600 20px ${FONT}`;
        const w = Math.min(p.w - 4, g.measureText(s.message).width + 34);
        box(g, (p.w - w) / 2, 2, w, 38, 7, 'rgba(4,10,20,0.88)');
        text(g, s.message, p.w / 2, 22, 20, '#eaf4ff', 600, 'center', w - 20);
      }
      box(g, 1, 51, p.w - 2, 82, 11, 'rgba(5,16,30,0.9)', '#2f7fa6');
      const list = [...s.commands, { id: 'options', text: 'Options', bg: '#7fdcff', fg: '#04121e' }];
      const gap = 8, w = (p.w - 24 - gap * (list.length - 1)) / list.length;
      list.forEach((c, i) => button(p, c.id, c.text, 12 + i * (w + gap), 62, w, 60, c.bg || '#17324a', c.fg || '#eaf4ff'));
    },
    options(p, s) {
      const g = p.g;
      box(g, 1, 1, p.w - 2, p.h - 2, 7, 'rgba(5,16,30,0.97)', '#4cc9ff');
      text(g, 'Options', 24, 48, 30, '#eaf4ff', 700);
      button(p, 'options', 'Close', p.w - 124, 24, 100, 48, '#17324a', '#eaf4ff', 20);
      s.options.forEach((r, i) => {
        const y = 92 + i * 64;
        text(g, r.label, 24, y + 27, 20, '#b9d3e8');
        r.opts.forEach((o, k) => button(p, o.id, o.text, 146 + k * 168, y, 160, 52,
          o.on ? '#4cc9ff' : '#0b2033', o.on ? '#04121e' : '#eaf4ff', 20, '#4cc9ff'));
      });
      g.fillStyle = '#24506c'; g.fillRect(24, 484, p.w - 48, 1.5);
      button(p, 'restart', 'Restart battle', 24, 500, 222, 52, '#4a3512', '#ffe2b8', 20);
      button(p, 'exit', 'Exit VR', 254, 500, 222, 52, '#642619', '#ffd9cf', 20);
    },
  };

  // Redraws only the panels whose content changed
  function refresh(force = false) {
    if (!group.visible) return;
    const s = getState();
    const part = { fleet: s.fleet, target: [s.target, s.enemies], bar: [s.message, s.commands], options: s.options };
    for (const p of Object.values(P)) {
      if (!p.mesh.visible) continue;
      const key = JSON.stringify(part[p.name]) + '|' + (p.hits.some((b) => b.id === hover) ? hover : '');
      if (!force && key === p.key) continue;
      p.key = key; p.hits = [];
      p.g.setTransform(RES, 0, 0, RES, 0, 0);
      p.g.clearRect(0, 0, p.w, p.h);
      draw[p.name](p, s);
      p.tex.needsUpdate = true;
    }
  }

  // What the pointer is on: null (nothing), or { id, distance } where id may be null (blank panel)
  function pick(raycaster) {
    if (!group.visible) return null;
    const list = open ? [P.options, P.bar, P.fleet, P.target] : [P.bar, P.fleet, P.target];
    for (const p of list) { // Options is drawn on top, so it is tested first
      const h = raycaster.intersectObject(p.mesh)[0];
      if (!h) continue;
      const x = h.uv.x * p.w, y = (1 - h.uv.y) * p.h;
      const b = p.hits.find((q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h);
      if (!b && p === P.bar && y < 50) continue; // the message strip doesn't block ships
      return { id: b ? b.id : null, distance: h.distance };
    }
    return null;
  }

  const f = new THREE.Vector3();
  function update(dt, camera) {
    if (!group.visible) return;
    f.set(0, 0, -1).applyQuaternion(camera.quaternion);
    const headYaw = Math.abs(f.y) > 0.92 ? yaw : Math.atan2(-f.x, -f.z); // unreliable straight up or down
    if (snapNext) {
      snapNext = false; moving = false; yaw = headYaw;
      group.position.copy(camera.position);
    } else if (set.follow) {
      const d = Math.atan2(Math.sin(headYaw - yaw), Math.cos(headYaw - yaw));
      if (Math.abs(d) > FOLLOW_AT) moving = true;
      if (moving) { yaw += d * (1 - Math.exp(-4 * dt)); if (Math.abs(d) < 2 * DEG) moving = false; }
      group.position.lerp(camera.position, 1 - Math.exp(-5 * dt));
    }
    group.rotation.y = yaw;
    group.updateMatrixWorld(true);
  }

  layout();
  if (document.fonts) Promise.all([600, 700].map((w) => document.fonts.load(`${w} 20px "Saira Semi Condensed"`)))
    .then(() => refresh(true)).catch(() => {});

  return {
    group, pick, update, refresh,
    show(v) { group.visible = v; if (v) { snapNext = true; refresh(true); } else this.setOpen(false); },
    snap() { snapNext = true; },
    setHover(id) { if (id !== hover) { hover = id; refresh(); } },
    get open() { return open; },
    setOpen(v) { open = v; P.options.mesh.visible = v; refresh(); },
    configure(o) { Object.assign(set, o); layout(); refresh(); },
  };
}
