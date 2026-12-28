// Oblivion HUD (VR): your fleet left, enemy fleet right, commands below, Options in the middle.
// It is fixed to the head (or pinned in space, from Options).
// Knows nothing about the battle: index.html supplies getState() and handles press(id).
import * as THREE from 'three';

const FONT = '"Saira Semi Condensed", system-ui, sans-serif';
// Mk I screens: green tubes for our side, amber for theirs
const CRT = { back: 'rgba(3,22,13,0.88)', line: '#3a9a66', head: '#86f7ac', text: '#e6fff0', key: '#0e3f29', hover: '#1c5c3d', sel: '#124a30' };
const AMBER = { back: 'rgba(32,16,3,0.88)', line: '#b9762a', head: '#ffc56b', hover: '#6a4212', sel: '#523008' };
const RES = 2;                       // canvas pixels per layout pixel
const DEG = Math.PI / 180;

// Angles from straight ahead (degrees), distance and size (metres, metres per layout pixel).
// Fixed to the head you can't turn towards a panel, so everything sits where the eyes reach it
// and the lenses are sharp.
const FIXED = {
  fleet: { yaw: 27, pitch: 5, dist: 1.3, px: 0.00125 },
  foes: { yaw: -27, pitch: 5, dist: 1.3, px: 0.00125 },
  bar: { yaw: 0, pitch: -23.5, dist: 1.3, px: 0.00112 },
  options: { yaw: 0, pitch: 3, dist: 1.1, px: 0.00115 },
  base: { yaw: 0, pitch: 3, dist: 1.1, px: 0.00108 },
  radio: { yaw: 0, pitch: -16.6, dist: 1.3, px: 0.00112 },
  alert: { yaw: 0, pitch: 15, dist: 1.3, px: 0.0012 },
  story: { yaw: 0, pitch: -13, dist: 1.3, px: 0.0012 },
};
// Wide: further out of the middle, so the battle keeps the clear view. Options > Spacing > Close brings FIXED back
const WIDE = {
  fleet: { yaw: 33, pitch: 11, dist: 1.3, px: 0.00112 },
  foes: { yaw: -33, pitch: 11, dist: 1.3, px: 0.00112 },
  bar: { yaw: 0, pitch: -30, dist: 1.3, px: 0.00105 },
  radio: { yaw: 0, pitch: -23.6, dist: 1.3, px: 0.00105 },
  alert: { yaw: 0, pitch: 20, dist: 1.3, px: 0.0012 },
};
const IDLE = { fleet: 0.6, foes: 0.6, bar: 0.6 }, IDLE_AFTER = 2; // panels you aren't pointing at fade back after this many seconds
const PINNED = {
  fleet: { yaw: 33, pitch: 6, dist: 1.3, px: 0.00135 },
  foes: { yaw: -33, pitch: 6, dist: 1.3, px: 0.00135 },
  // Full size: the bar sits in the gap between the Mothership (-24) and the Station (-41)
  bar: { yaw: 0, pitch: -33, dist: 1.3, px: 0.00122 },
  // Tabletop: your fleet fills the lower view, so the bar stands behind the table instead
  barTable: { yaw: 0, pitch: -6, dist: 1.3, px: 0.00122 },
  options: { yaw: 0, pitch: 4, dist: 1.1, px: 0.00125 },
  base: { yaw: 0, pitch: 4, dist: 1.1, px: 0.00118 },
  radio: { yaw: 0, pitch: -25.5, dist: 1.3, px: 0.00122 },
  radioTable: { yaw: 0, pitch: 1.5, dist: 1.3, px: 0.00122 },
  alert: { yaw: 0, pitch: 17, dist: 1.3, px: 0.0013 },
  story: { yaw: 0, pitch: -13, dist: 1.3, px: 0.0013 },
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

// Breaks `s` into lines no wider than w, and returns the y below the last one
function lines(g, s, x, y, w, size, color, gap = 1.3, align = 'left') {
  g.font = `600 ${size}px ${FONT}`;
  const out = [''];
  for (const word of s.split(' ')) {
    const t = out[out.length - 1] ? out[out.length - 1] + ' ' + word : word;
    if (g.measureText(t).width > w && out[out.length - 1]) out.push(word); else out[out.length - 1] = t;
  }
  for (const l of out) { text(g, l, x, y, size, color, 600, align); y += size * gap; }
  return y;
}

// Darkens every third line of whatever is drawn, like an old tube
function scanlines(p) {
  const g = p.g;
  g.save();
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = 'rgba(0,14,6,0.2)';
  for (let y = 0; y < p.h; y += 3) g.fillRect(0, y, p.w, 1);
  g.restore();
}

export function createHud({ scene, getState, getBase }) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);
  const P = {
    fleet: makePanel('fleet', 280, 262, 50),
    foes: makePanel('foes', 280, 306, 50),
    bar: makePanel('bar', 900, 192, 50),
    options: makePanel('options', 500, 638, 52),
    base: makePanel('base', 640, 640, 51),
    radio: makePanel('radio', 900, 44, 50),
    alert: makePanel('alert', 640, 64, 50),
    story: makePanel('story', 760, 210, 50),
  };
  for (const p of Object.values(P)) group.add(p.mesh);
  for (const k of ['options', 'base', 'radio', 'alert', 'story']) P[k].mesh.visible = false;

  const set = { follow: true, large: false, table: false, wide: true };
  let idle = 0, hover = null, open = false, base = false, snapNext = true;

  function layout() {
    const k = set.large ? 1.25 : 1;
    for (const p of Object.values(P)) {
      const L = set.follow ? (set.wide && WIDE[p.name]) || FIXED[p.name] : PINNED[set.table && PINNED[p.name + 'Table'] ? p.name + 'Table' : p.name];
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

  function fleetRows(p, list, look) {
    const g = p.g;
    list.forEach((f, i) => {
      const y = 44 + i * 35, id = 'ship:' + f.id;
      if (f.alive) p.hits.push({ id, x: 8, y, w: p.w - 16, h: 35 });
      if (hover === id) box(g, 8, y, p.w - 16, 34, 5, look.hover);
      else if (f.selected) box(g, 8, y, p.w - 16, 34, 5, look.sel, look.head);
      text(g, f.name, 18, y + 18, 18, !f.alive ? '#8a9a90' : f.hero ? '#ffd24a' : CRT.text, 600, 'left', 104);
      if (!f.alive) text(g, f.gone, p.w - 18, y + 18, 18, '#ff9a80', 600, 'right');
      else if (f.docked) text(g, 'Repairing', p.w - 18, y + 18, 18, '#6ff0a4', 600, 'right');
      else bars(g, 126, y + 9, p.w - 144, f.shield, f.hull);
    });
  }

  function price(g, cost, x, y, key = 'sym') {
    for (const c of cost) {
      const t = `${c.n} ${c[key]}`;
      text(g, t, x, y, 17, c.short ? '#ff6a55' : c.color);
      const w = g.measureText(t).width;
      if (c.short) g.fillRect(x, y + 10, w, 2); // underlined too: red alone looks like Kaboomite
      x += w + 9;
    }
  }
  // The ships you own, with Build buttons, and the hero pilot
  function fleetTab(p, b) {
    const g = p.g;
    b.yard.forEach((s, i) => {
      const y = 280 + i * 84;
      box(g, 20, y, p.w - 40, 76, 6, '#06251a');
      text(g, s.name, 34, y + 24, 21, '#ffffff', 700);
      for (let k = 0; k < s.max; k++) box(g, 150 + k * 24, y + 14, 18, 18, 3, k < s.n ? '#6ff0a4' : '#03120b', '#6ff0a4');
      text(g, s.note + (s.lost ? `, ${s.lost} lost` : ''), 284, y + 24, 18, s.lost ? '#ffbb33' : CRT.text, 600, 'left', 196);
      if (s.full) text(g, 'Hangar full', 34, y + 54, 17, '#9db8aa'); else price(g, s.cost, 34, y + 54, 'name');
      if (s.can) button(p, s.id, 'Build', p.w - 140, y + 14, 106, 48, '#1f7a4c', '#ffffff', 20);
      else text(g, s.full ? 'Full' : 'Too dear', p.w - 87, y + 38, 18, '#9db8aa', 600, 'center');
    });
    box(g, 20, 456, p.w - 40, 124, 6, '#2a2208', '#ffd24a');
    text(g, '★ ' + b.pilot.name + ', hero pilot', 34, 480, 21, '#ffd24a', 700);
    text(g, b.pilot.state, p.w - 34, 480, 18, b.pilot.wait ? '#ffbb33' : '#6ff0a4', 600, 'right');
    text(g, 'Flies your first Kestrel and gives it:', 34, 508, 17, CRT.text);
    text(g, b.pilot.buffs.slice(0, 4).join(', '), 34, 533, 17, '#ffffff', 600, 'left', p.w - 68);
    text(g, b.pilot.buffs.slice(4).join(', '), 34, 558, 17, '#ffffff', 600, 'left', p.w - 68);
    text(g, 'New ships fly from your next battle. Lost ships stay lost until rebuilt', 20, 606, 17, CRT.head, 600, 'left', p.w - 40);
  }

  // The Hyperdrive first, then the colonies calling for help. Below them the Mothership's hull
  function callsTab(p, b) {
    const g = p.g, o = b.ops, W = p.w - 40;
    const act = (id, label, can, y, no = 'Too dear') => (can ? button(p, id, label, p.w - 140, y, 106, 48, '#1f7a4c', '#ffffff', 20) : text(g, no, p.w - 87, y + 24, 18, '#9db8aa', 600, 'center'));
    if (!o.drive.have) {
      lines(g, o.guide, 24, 292, W - 8, 19, CRT.text);
      box(g, 20, 372, W, 88, 6, '#2a2208', '#ffd24a');
      text(g, 'Hyperdrive for the Mothership', 34, 396, 21, '#ffd24a', 700);
      text(g, 'Jump to other colonies, with your Kestrels aboard', 34, 420, 17, CRT.text);
      price(g, o.drive.cost, 34, 443, 'name');
      act('drive', 'Fit', o.drive.can, 392);
      if (o.watch) {
        box(g, 20, 470, W, 68, 6, '#06251a');
        text(g, 'Stand watch', 34, 492, 21, '#ffffff', 700);
        text(g, 'Wait for the next Brakk raid. They send fewer ships than yours', 34, 517, 17, CRT.text, 600, 'left', 440);
        act('watch', 'Defend', true, 480);
      }
    } else {
      o.calls.forEach((c, i) => {
        const y = 276 + i * 84;
        box(g, 20, y, W, 78, 6, '#06251a');
        text(g, c.name, 34, y + 18, 20, '#ffffff', 700, 'left', 220);
        text(g, `Thanks: ${c.thanks}`, 482, y + 18, 16, CRT.head, 600, 'right');
        text(g, `${c.foe}, ${c.tier.toLowerCase()}: ${c.fleet}`, 34, y + 41, 17, AMBER.head, 600, 'left', 450);
        text(g, c.what, 34, y + 62, 16, '#b9d6c6', 600, 'left', 450);
        act(c.id, 'Send aid', c.can, y + 15, 'Not now');
      });
    }
    if (o.hull.pct < 100) {
      text(g, `Mothership hull ${o.hull.pct}%, mended free in ${o.hull.left}`, 24, 552, 18, '#ffbb33');
      if (o.hull.can) button(p, 'repair', `Repair now: ${o.hull.cost[0].n} Energy`, p.w - 230, 534, 210, 36, '#1f7a4c', '#ffffff', 18);
    }
    if (o.drive.have && o.guide) lines(g, o.guide, 24, 588, W - 8, 17, CRT.head);
  }

  const draw = {
    radio(p, s) {
      const g = p.g, who = s.radio.who + ':';
      g.font = `700 19px ${FONT}`; const a = g.measureText(who).width;
      g.font = `600 19px ${FONT}`; const w = Math.min(p.w - 4, a + g.measureText(s.radio.line).width + 42), x = (p.w - w) / 2;
      box(g, x, 2, w, 40, 7, CRT.back, CRT.line);
      text(g, who, x + 16, 23, 19, CRT.head, 700);
      text(g, s.radio.line, x + 24 + a, 23, 19, CRT.text, 600, 'left', w - a - 38);
    },
    alert(p, s) {
      box(p.g, 1, 1, p.w - 2, p.h - 2, 9, 'rgba(122,29,18,0.95)', '#ffbb33');
      text(p.g, s.alert.text, 18, 33, 20, '#ffffff', 700, 'left', 450);
      button(p, 'home', 'Jump home', p.w - 152, 8, 142, 48, '#ffbb33', '#1c1200', 21);
    },
    story(p, s) {
      box(p.g, 1, 1, p.w - 2, p.h - 2, 9, 'rgba(2,8,14,0.8)');
      lines(p.g, s.story.text, p.w / 2, 34, p.w - 60, 26, '#eaf4ff', 1.35, 'center');
      button(p, 'skip', 'Skip story', p.w - 150, p.h - 52, 138, 42, CRT.key, CRT.text, 19);
      text(p.g, 'Trigger: next line', 20, p.h - 30, 17, '#9db8aa');
    },
    fleet(p, s) {
      box(p.g, 1, 1, p.w - 2, p.h - 2, 7, CRT.back, CRT.line);
      text(p.g, 'Your fleet', 18, 26, 20, CRT.head, 700);
      fleetRows(p, s.fleet, CRT);
    },
    foes(p, s) {
      box(p.g, 1, 1, p.w - 2, p.h - 2, 7, AMBER.back, AMBER.line);
      text(p.g, s.foeName, 18, 26, 20, AMBER.head, 700);
      fleetRows(p, s.foes, AMBER);
      text(p.g, s.soft, 18, 266, 18, AMBER.head, 600, 'left', p.w - 34);
      text(p.g, s.target ? 'Best attacker: ' + s.target.best : 'Point at one to target it', 18, 287, 18, AMBER.head);
    },
    bar(p, s) {
      const g = p.g;
      if (s.message) {
        g.font = `600 20px ${FONT}`;
        const w = Math.min(p.w - 4, g.measureText(s.message).width + 34);
        box(g, (p.w - w) / 2, 2, w, 38, 7, 'rgba(4,10,20,0.88)');
        text(g, s.message, p.w / 2, 22, 20, '#eaf4ff', 600, 'center', w - 20);
      }
      if (s.peace) { // nothing to command: two buttons and Options
        const list = [...s.commands, { id: 'options', text: 'Options', bg: CRT.head, fg: '#03170c' }];
        box(g, 180, 51, p.w - 360, 78, 11, CRT.back, CRT.line);
        list.forEach((c, i) => button(p, c.id, c.text, 192 + i * 174, 60, 168, 60, c.bg || CRT.key, c.fg || CRT.text));
        return;
      }
      box(g, 1, 51, p.w - 2, 140, 11, CRT.back, CRT.line);
      // Top row: who and how. Bottom row: what to do
      button(p, 'kestrels', 'Kestrels', 12, 60, 128, 52, '#1c5c3d', CRT.text);
      button(p, 'everyone', 'All ships', 148, 60, 128, 52, '#1c5c3d', CRT.text);
      s.tactics.forEach((t, i) => button(p, t.id, `${t.label}: ${t.value}`, 284 + i * 203, 60, 195, 52, t.on ? '#ffbb33' : '#06251a', t.on ? '#1c1200' : CRT.text, 20, CRT.line));
      const list = [...s.commands, { id: 'options', text: 'Options', bg: CRT.head, fg: '#03170c' }];
      const gap = 8, w = (p.w - 24 - gap * (list.length - 1)) / list.length;
      list.forEach((c, i) => button(p, c.id, c.text, 12 + i * (w + gap), 121, w, 60, c.bg || CRT.key, c.fg || CRT.text));
    },
    // Stores on top; below them the unit stats or one branch of the tech tree
    base(p, s) {
      const g = p.g, b = s.baseData;
      box(g, 1, 1, p.w - 2, p.h - 2, 7, 'rgba(3,18,11,0.97)', CRT.line);
      text(g, b.title, 20, 38, 26, CRT.head, 700, 'left', 480);
      button(p, 'base', 'Close', p.w - 120, 14, 104, 46, CRT.key, CRT.text, 20);
      b.stores.forEach((r, i) => {
        const x = 20 + (i % 4) * 151, y = 74 + Math.floor(i / 4) * 72;
        box(g, x, y, 145, 66, 5, '#06251a'); g.fillStyle = r.color; g.fillRect(x, y + 4, 4, 58);
        text(g, String(r.amount), x + 13, y + 17, 21, '#ffffff', 700);
        if (r.got) text(g, '+' + r.got, x + 137, y + 17, 18, '#6ff0a4', 700, 'right');
        text(g, `${r.name} (${r.sym})`, x + 13, y + 38, 17, r.color, 600, 'left', 126);
        text(g, r.id === 'energy' ? 'Solar, ' + r.from.split(',')[0] : r.from, x + 13, y + 55, 14, '#b9d6c6', 600, 'left', 126);
      });
      const tabs = [{ id: 'tech:calls', kind: 'calls', name: b.ops.drive.have ? 'Calls' : 'Start' }, { id: 'tech:fleet', kind: 'fleet', name: 'Fleet', ready: b.yard.some((y) => y.can) }, { id: 'tech:overview', kind: 'overview', name: 'Units' }, ...b.branches];
      tabs.forEach((t, i) => button(p, t.id, t.name + (t.ready ? ' ▲' : ''), 20 + i * 86.6, 220, 81, 44,
        t.kind === b.tab ? CRT.head : '#06251a', t.kind === b.tab ? '#03170c' : CRT.text, 17, CRT.line));
      if (b.tab === 'calls') return callsTab(p, b);
      if (b.tab === 'fleet') return fleetTab(p, b);
      const branch = b.branches.find((t) => t.kind === b.tab);
      if (branch) {
        branch.rows.forEach((r, i) => {
          const y = 290 + i * 40;
          text(g, r.name, 20, y, 18, CRT.text, 600, 'left', 98);
          for (let k = 0; k < r.max; k++) box(g, 124 + k * 15, y - 6, 11, 12, 2, k < r.level ? '#6ff0a4' : '#06251a', '#6ff0a4');
          text(g, r.now + (r.next ? ' → ' + r.next : ''), 210, y, 18, '#ffffff', 700, 'left', 122);
          price(g, r.cost, 338, y);
          if (r.can) button(p, r.id, 'Upgrade', p.w - 112, y - 18, 96, 36, '#1f7a4c', '#ffffff', 18);
          else text(g, !r.next ? 'Max' : r.locked ? 'Locked' : 'Too dear', p.w - 64, y, 17, '#9db8aa', 600, 'center');
        });
        text(g, 'Upgrades fly from your next battle. ▲ can afford one', 20, 618, 16, CRT.head);
        text(g, b.threat, p.w - 20, 618, 16, AMBER.head, 600, 'right');
        return;
      }
      text(g, '★ Magpie One: a Kestrel with its hero', 20, 284, 17, '#ffd24a', 600, 'left', 330);
      text(g, `${b.battles}. ${b.threat}`, p.w - 20, 284, 17, CRT.text, 600, 'right', 260);
      const X = (i) => 262 + i * 89;
      b.units.forEach((u, i) => text(g, u.name.replace('-s', 's'), X(i), 314, 16, u.hero ? '#ffd24a' : CRT.head, 700, 'right', 76));
      b.rows.forEach(([k, name, , unit = ''], r) => {
        const y = 344 + r * 37;
        g.fillStyle = CRT.line; g.globalAlpha = 0.45; g.fillRect(20, y - 19, p.w - 40, 1); g.globalAlpha = 1;
        text(g, name, 20, y, 18, CRT.text);
        b.units.forEach((u, i) => text(g, u.stats[k] + unit, X(i), y, 19, u.hero ? '#ffd24a' : CRT.text, 600, 'right'));
      });
    },
    options(p, s) {
      const g = p.g;
      box(g, 1, 1, p.w - 2, p.h - 2, 7, 'rgba(3,18,11,0.97)', CRT.line);
      text(g, 'Options', 24, 48, 30, CRT.head, 700);
      button(p, 'options', 'Close', p.w - 124, 24, 100, 48, CRT.key, CRT.text, 20);
      s.options.forEach((r, i) => {
        const y = 92 + i * 64;
        text(g, r.label, 24, y + 27, 20, CRT.head);
        r.opts.forEach((o, k) => button(p, o.id, o.text, 146 + k * 168, y, 160, 52,
          o.on ? CRT.head : '#06251a', o.on ? '#03170c' : CRT.text, 20, CRT.line));
      });
      g.fillStyle = CRT.line; g.fillRect(24, 548, p.w - 48, 1.5);
      if (!s.peace) button(p, 'restart', 'Restart battle', 24, 564, 146, 52, '#4a3512', '#ffe2b8', 19);
      button(p, 'story', 'Play the story', 177, 564, 146, 52, CRT.key, CRT.text, 19);
      button(p, 'exit', 'Exit VR', 330, 564, 146, 52, '#642619', '#ffd9cf', 19);
    },
  };

  // Redraws only the panels whose content changed
  function refresh(force = false) {
    if (!group.visible) return;
    const s = getState();
    if (base) s.baseData = getBase();
    const part = { base: s.baseData, fleet: s.fleet, foes: [s.foeName, s.soft, s.foes, s.target && s.target.best], bar: [s.message, s.commands, s.tactics, s.peace], options: [s.options, s.peace], radio: s.radio, alert: s.alert, story: s.story };
    const quiet = !!s.story;
    P.fleet.mesh.visible = P.bar.mesh.visible = !quiet;
    P.foes.mesh.visible = !quiet && !s.peace;
    P.radio.mesh.visible = !quiet && !!s.radio;
    P.alert.mesh.visible = !quiet && !!s.alert && !base && !open;
    P.story.mesh.visible = quiet;
    for (const p of Object.values(P)) {
      if (!p.mesh.visible) continue;
      const key = JSON.stringify(part[p.name]) + '|' + (p.hits.some((b) => b.id === hover) ? hover : '');
      if (!force && key === p.key) continue;
      p.key = key; p.hits = [];
      p.g.setTransform(RES, 0, 0, RES, 0, 0);
      p.g.clearRect(0, 0, p.w, p.h);
      draw[p.name](p, s);
      scanlines(p);
      p.tex.needsUpdate = true;
    }
  }

  // What the pointer is on: null (nothing), or { id, distance } where id may be null (blank panel)
  function pick(raycaster) {
    if (!group.visible) return null;
    const list = [P.alert, P.story, P.bar, P.fleet, P.foes].filter((p) => p.mesh.visible);
    if (open) list.unshift(P.options); else if (base) list.unshift(P.base);
    for (const p of list) { // Options is drawn on top, so it is tested first
      const h = raycaster.intersectObject(p.mesh)[0];
      if (!h) continue;
      const x = h.uv.x * p.w, y = (1 - h.uv.y) * p.h; p.near = true;
      const b = p.hits.find((q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h);
      if (!b && p === P.bar && y < 50) continue; // the message strip doesn't block ships
      return { id: b ? b.id : null, distance: h.distance };
    }
    return null;
  }

  // Call after the camera has this frame's head pose, or the HUD trails the head by a frame
  const f = new THREE.Vector3();
  function update(camera, dt = 0) {
    if (!group.visible) return;
    idle = P.fleet.near || P.foes.near || P.bar.near ? 0 : idle + dt;
    for (const n in IDLE) { const m = P[n].mesh.material, to = set.wide && idle > IDLE_AFTER ? IDLE[n] : 1; m.opacity += (to - m.opacity) * (1 - Math.exp(-dt * (to < 1 ? 3 : 14))); P[n].near = false; }
    if (set.follow) {
      group.position.copy(camera.position);
      group.quaternion.copy(camera.quaternion);
    } else if (snapNext) {
      snapNext = false;
      f.set(0, 0, -1).applyQuaternion(camera.quaternion);
      group.position.copy(camera.position);
      group.rotation.set(0, Math.atan2(-f.x, -f.z), 0);
    }
    group.updateMatrixWorld(true);
  }

  layout();
  if (document.fonts) Promise.all([600, 700].map((w) => document.fonts.load(`${w} 20px "Saira Semi Condensed"`)))
    .then(() => refresh(true)).catch(() => {});

  return {
    group, pick, update, refresh,
    show(v) { group.visible = v; if (v) { snapNext = true; refresh(true); } else { this.setOpen(false); this.setBase(false); } },
    snap() { snapNext = true; },
    setHover(id) { if (id !== hover) { hover = id; refresh(); } },
    get open() { return open; },
    setOpen(v) { if (v) this.setBase(false); open = v; P.options.mesh.visible = v; refresh(); },
    get base() { return base; },
    setBase(v) { if (v && open) this.setOpen(false); base = v; P.base.mesh.visible = v; refresh(); },
    configure(o) { if (o.follow === false && set.follow) snapNext = true; Object.assign(set, o); layout(); refresh(); },
  };
}
