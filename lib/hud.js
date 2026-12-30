// Oblivion HUD (VR): your fleet left, enemy fleet right, commands below, Options in the middle.
// It is fixed to the head (or pinned in space, from Options).
// Knows nothing about the battle: index.html supplies getState() and handles press(id).
import * as THREE from 'three';
const { clock } = await import('./rooms.js' + new URL(import.meta.url).search);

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
  // At home
  power: { yaw: 0, pitch: 16, dist: 1.3, px: 0.00112 },
  ticker: { yaw: 0, pitch: 21.5, dist: 1.3, px: 0.00112 },
  res: { yaw: -27, pitch: 6, dist: 1.3, px: 0.00112 },
  room: { yaw: 25, pitch: 0, dist: 1.25, px: 0.00108 },
  card: { yaw: 0, pitch: 1, dist: 1.15, px: 0.00108 },
  names: { yaw: 0, pitch: -1, dist: 1.1, px: 0.00108 },
  radio: { yaw: 0, pitch: -16.6, dist: 1.3, px: 0.00112 },
  alert: { yaw: 0, pitch: 15, dist: 1.3, px: 0.0012 },
  story: { yaw: 0, pitch: -25, dist: 1.3, px: 0.0012 },
};
// Wide: further out of the middle, so the battle keeps the clear view. Options > Spacing > Close brings FIXED back
const WIDE = {
  fleet: { yaw: 33, pitch: 11, dist: 1.3, px: 0.00112 },
  foes: { yaw: -33, pitch: 11, dist: 1.3, px: 0.00112 },
  bar: { yaw: 0, pitch: -30, dist: 1.3, px: 0.00105 },
  radio: { yaw: 0, pitch: -23.6, dist: 1.3, px: 0.00105 },
  alert: { yaw: 0, pitch: 20, dist: 1.3, px: 0.0012 },
  power: { yaw: 0, pitch: 19, dist: 1.3, px: 0.00105 },
  ticker: { yaw: 0, pitch: 24.5, dist: 1.3, px: 0.00112 },
  res: { yaw: -33, pitch: 9, dist: 1.3, px: 0.00108 },
  room: { yaw: 29, pitch: 1, dist: 1.25, px: 0.00106 },
};
const IDLE = { fleet: 0.6, foes: 0.6, bar: 0.6, res: 0.6, power: 0.75, ticker: 0.75 }, IDLE_AFTER = 2; // panels you aren't pointing at fade back after this many seconds
const PINNED = {
  fleet: { yaw: 33, pitch: 6, dist: 1.3, px: 0.00135 },
  foes: { yaw: -33, pitch: 6, dist: 1.3, px: 0.00135 },
  // Full size: the bar sits in the gap between the Mothership (-24) and the Station (-41)
  bar: { yaw: 0, pitch: -33, dist: 1.3, px: 0.00122 },
  // Tabletop: your fleet fills the lower view, so the bar stands behind the table instead
  barTable: { yaw: 0, pitch: -6, dist: 1.3, px: 0.00122 },
  options: { yaw: 0, pitch: 4, dist: 1.1, px: 0.00125 },
  radio: { yaw: 0, pitch: -25.5, dist: 1.3, px: 0.00122 },
  radioTable: { yaw: 0, pitch: 1.5, dist: 1.3, px: 0.00122 },
  alert: { yaw: 0, pitch: 17, dist: 1.3, px: 0.0013 },
  story: { yaw: 0, pitch: -25, dist: 1.3, px: 0.0013 },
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
  mesh.visible = false;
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

// Breaks `s` into lines no wider than w
function wrap(g, s, w, size, weight = 600) {
  g.font = `${weight} ${size}px ${FONT}`;
  const out = [''];
  for (const word of s.split(' ')) {
    const t = out[out.length - 1] ? out[out.length - 1] + ' ' + word : word;
    if (g.measureText(t).width > w && out[out.length - 1]) out.push(word); else out[out.length - 1] = t;
  }
  return out;
}
// Draws `s` in lines, and returns the y below the last one
function lines(g, s, x, y, w, size, color, gap = 1.3, align = 'left') {
  for (const l of wrap(g, s, w, size)) { text(g, l, x, y, size, color, 600, align); y += size * gap; }
  return y;
}
// A price: [{ n, name, color, short }], wrapped. Returns the height it takes; draws only if y is given
function price(g, cost, x, y, w) {
  const parts = cost.map((c, i) => ({ t: `${c.n} ${c.name}${i < cost.length - 1 ? ',' : ''}`, c })); let cx = 0, cy = 0;
  g.font = `600 17px ${FONT}`;
  for (const p of parts) {
    const k = g.measureText(p.t).width; if (cx && cx + k > w) { cx = 0; cy += 22; }
    if (y !== null) { text(g, p.t, x + cx, y + cy, 17, p.c.short ? '#ff9a80' : p.c.color); if (p.c.short) { g.fillStyle = '#ff9a80'; g.fillRect(x + cx, y + cy + 10, k, 2); } } // underlined too, so it doesn't hang on the colour
    cx += k + 9;
  }
  return cy + 22;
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

export function createHud({ scene, getState }) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);
  const P = {
    fleet: makePanel('fleet', 330, 480, 50),
    foes: makePanel('foes', 280, 348, 50),
    bar: makePanel('bar', 900, 192, 50),
    options: makePanel('options', 500, 638, 52),
    power: makePanel('power', 430, 92, 50),
    ticker: makePanel('ticker', 900, 40, 50),
    res: makePanel('res', 250, 350, 50),
    room: makePanel('room', 440, 640, 51),
    card: makePanel('card', 560, 660, 53),
    names: makePanel('names', 760, 620, 54),
    radio: makePanel('radio', 900, 44, 50),
    alert: makePanel('alert', 640, 64, 50),
    story: makePanel('story', 760, 210, 50),
  };
  for (const p of Object.values(P)) group.add(p.mesh);
  P.ticker.mesh.material.map.wrapS = THREE.RepeatWrapping;

  const set = { follow: true, large: false, table: false, wide: true };
  let idle = 0, hover = null, open = false, snapNext = true;

  function layout() {
    const k = set.large ? 1.25 : 1;
    for (const p of Object.values(P)) {
      const L = set.follow ? (set.wide && WIDE[p.name]) || FIXED[p.name] : PINNED[set.table && PINNED[p.name + 'Table'] ? p.name + 'Table' : p.name] || FIXED[p.name];
      const a = L.yaw * DEG, e = L.pitch * DEG;
      p.mesh.position.set(-Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)).multiplyScalar(L.dist);
      p.mesh.rotation.set(e, a, 0, 'YXZ'); // face the head
      p.mesh.scale.setScalar(L.px * k);
    }
  }

  function button(p, id, label, x, y, w, h, bg, fg, size = 21, stroke = null, can = true) {
    if (can) p.hits.push({ id, x, y, w, h });
    const on = can && hover === id;
    box(p.g, x, y, w, h, 7, on ? '#ffffff' : bg, stroke);
    p.g.globalAlpha = can ? 1 : 0.55; text(p.g, label, x + w / 2, y + h / 2 + 1, size, on ? '#04121e' : fg, 600, 'center', w - 10); p.g.globalAlpha = 1;
  }
  const dot = (g, x, y) => { g.beginPath(); g.arc(x, y, 8, 0, 7); g.fillStyle = '#ffbb33'; g.fill(); g.strokeStyle = '#03120b'; g.lineWidth = 2; g.stroke(); }; // something new, or affordable
  const meter = (g, x, y, w, h, v, color) => { g.fillStyle = '#1c3a30'; g.fillRect(x, y, w, h); g.fillStyle = color; g.fillRect(x, y, w * Math.min(1, Math.max(0, v)), h); };

  // ---------- the screens of the base: the same plain data as the page gets, from lib/rooms.js ----------
  const page = {}; // which part of a long list each room shows
  // Every kind of item: its height, and how to draw it at y
  const ITEM = {
    p: (g, x, w) => { const l = wrap(g, x.text, w, 18); return [l.length * 23 + 4, (p, y) => l.forEach((s, i) => text(g, s, 20, y + 12 + i * 23, 18, x.color || CRT.text))]; },
    h: (g, x) => [34, (p, y) => text(g, x.text, 20, y + 20, 22, '#ffffff', 700)],
    btn: () => [52, (p, y, w, x) => button(p, x.id, x.text, 20, y + 2, w, 46, CRT.key, CRT.text, 19, CRT.line)],
    two: (g, x, w) => { const l = wrap(g, x.sub, w - 120, 16); return [Math.max(56, 32 + l.length * 20), (p, y) => { button(p, x.prev, '‹', 20, y, 50, 50, CRT.key, CRT.text, 30, CRT.line); button(p, x.next, '›', 20 + w - 50, y, 50, 50, CRT.key, CRT.text, 30, CRT.line); text(g, x.title, 20 + w / 2, y + 14, 22, '#ffffff', 700, 'center', w - 116); l.forEach((s, i) => text(g, s, 20 + w / 2, y + 38 + i * 20, 16, '#a5cdb4', 600, 'center')); }]; },
    stats: (g, x, w) => [Math.ceil(x.list.length / 3) * 56, (p, y) => x.list.forEach((s, i) => { const cx = 20 + w / 6 * (1 + 2 * (i % 3)), cy = y + Math.floor(i / 3) * 56; text(g, String(s.v), cx, cy + 16, 24, '#ffffff', 700, 'center'); text(g, s.name, cx, cy + 38, 16, '#a5cdb4', 600, 'center'); })],
    tabs: () => [50, (p, y, w, x) => { x.list.forEach((t, i) => button(p, t.id, t.text, 20 + i * (w + 6) / x.list.length, y, (w + 6) / x.list.length - 6, 42, t.on ? '#ffbb33' : '#06251a', t.on ? '#1c1200' : CRT.text, 17, CRT.line)); x.list.forEach((t, i) => t.dot && dot(p.g, 20 + (i + 1) * (w + 6) / x.list.length - 10, y + 3)); }],
    row: (g, x, w) => {
      const sub = (x.sub || []).map((s) => (s.cost ? { s, h: price(g, s.cost, 0, null, w - 28) } : { s, l: wrap(g, s.text, w - (s.right ? 90 : 28), 16) })).map((o) => ({ ...o, h: o.h || o.l.length * 20 })), H = 38 + (x.bar ? 12 : 0) + sub.reduce((a, o) => a + o.h, 0) + (sub.length ? 6 : 0);
      return [H + 7, (p, y) => {
        if (x.id) p.hits.push({ id: x.id, x: 20, y, w, h: H });
        box(g, 20, y, w, H, 6, x.id && hover === x.id ? CRT.hover : x.on ? CRT.sel : 'rgba(14,63,41,0.45)', x.on ? '#ffbb33' : '#1c5c3d'); let a = 34;
        if (x.check !== undefined && x.check !== null) { box(g, 34, y + 9, 20, 20, 4, x.check ? '#ffbb33' : null, x.check ? '#ffbb33' : CRT.line); if (x.check) text(g, '✓', 44, y + 20, 18, '#1c1200', 700, 'center'); a = 64; }
        g.font = `600 18px ${FONT}`; const bw = x.b ? Math.min(w * 0.55, g.measureText(x.b).width) : 0;
        const aw = w + 6 - a - bw - (x.pips ? 62 : 0); text(g, x.a, a, y + 20, 20, x.aColor || '#ffffff', 700, 'left', aw);
        if (x.pips) { g.font = `700 20px ${FONT}`; const px = a + Math.min(aw, g.measureText(x.a).width) + 14; for (let i = 0; i < x.pips[1]; i++) { g.beginPath(); g.arc(px + i * 11, y + 20, 3.6, 0, 7); g.lineWidth = 1; g.strokeStyle = '#5fb98a'; g.fillStyle = '#6ff0a4'; i < x.pips[0] ? g.fill() : g.stroke(); } } if (x.b) text(g, x.b, w + 6, y + 20, 18, x.bColor || CRT.text, 600, 'right', w * 0.55);
        let q = y + 36; if (x.bar) { meter(g, 34, q, w - 28, 7, x.bar.v, x.bar.color); q += 13; }
        for (const o of sub) { if (o.s.cost) price(g, o.s.cost, 34, q + 9, w - 28); else o.l.forEach((s, i) => text(g, s, 34, q + 9 + i * 20, 16, o.s.color || '#a5cdb4')); if (o.s.right) text(g, o.s.right, w + 6, q + 9, 16, '#a5cdb4', 600, 'right'); q += o.h; }
        if (x.dot) dot(g, 20 + w - 3, y + 3);
      }];
    },
  };
  function drawRoom(p, q) {
    const g = p.g, W = p.w - 40, foot = q.foot, notes = (foot?.notes || []).map((n) => (n.cost ? { n, h: price(g, n.cost, 0, null, W) } : { n, l: wrap(g, n.text, W, 16) })).map((o) => ({ ...o, h: o.h || o.l.length * 20 }));
    const FH = foot ? (foot.btn ? 62 : 8) + notes.reduce((a, o) => a + o.h, 0) + 14 : 0, top = 76, room = p.h - top - FH - 8;
    const items = q.items.filter((x) => !x.page).map((x) => { const [h, d] = ITEM[x.t](g, x, W); return { x, h, d }; }), pages = [[]]; let used = 0;
    const total = items.reduce((a, o) => a + o.h + 5, 0), space = total > room ? room - 44 : room; // room for the page buttons
    for (const o of items) { if (used + o.h > space && pages[pages.length - 1].length) { pages.push([]); used = 0; } pages[pages.length - 1].push(o); used += o.h + 5; }
    const at = page[q.id] = Math.min(page[q.id] || 0, pages.length - 1), H = Math.max(...pages.map((l) => l.reduce((a, o) => a + o.h + 5, 0))), end = top + H + (pages.length > 1 ? 44 : 0);
    box(g, 1, 1, p.w - 2, end + FH + 4, 9, 'rgba(3,18,11,0.95)', CRT.line);
    const tw = W - (q.back ? 190 : 60); text(g, q.title, 20, 28, 26, CRT.head, 700, 'left', tw); text(g, q.ask, 20, 54, 17, '#a5cdb4', 600, 'left', tw);
    if (q.back) button(p, q.back.id, '‹ ' + q.back.text, p.w - 190, 12, 120, 46, CRT.key, CRT.text, 19, CRT.line);
    button(p, 'close', '×', p.w - 62, 12, 46, 46, CRT.key, CRT.text, 28, CRT.line);
    p.solid = end + FH + 4; let y = top; for (const o of pages[at]) { o.d(p, y, W, o.x); y += o.h + 5; }
    if (pages.length > 1) { button(p, 'page:-1', '▲ Up', 20, end - 40, W / 2 - 40, 36, '#06251a', CRT.text, 17, CRT.line, at > 0); text(g, `${at + 1} / ${pages.length}`, p.w / 2, end - 21, 17, '#a5cdb4', 600, 'center'); button(p, 'page:1', '▼ More', p.w / 2 + 40, end - 40, W / 2 - 40, 36, '#06251a', CRT.text, 17, CRT.line, at < pages.length - 1); }
    if (!foot) return;
    y = end + 4; if (foot.btn) { button(p, foot.btn.id, foot.btn.text, 20, y, W, 50, '#ffbb33', '#1c1200', 21, null, foot.btn.can); y += 60; }
    for (const o of notes) { if (o.n.cost) price(g, o.n.cost, 20, y + 8, W); else o.l.forEach((s, i) => text(g, s, p.w / 2, y + 8 + i * 20, 16, o.n.bad ? '#ff9a80' : '#a5cdb4', 600, 'center')); y += o.h; }
  }
  const KEYS = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
  function drawNames(p, q) {
    const g = p.g; box(g, 1, 1, p.w - 2, p.h - 2, 9, 'rgba(3,18,11,0.98)', CRT.line);
    text(g, q.first ? 'Name your base and the Magpies' : 'A new name', 24, 32, 26, CRT.head, 700);
    if (q.first) text(g, 'You can change all of them later', p.w - 24, 32, 17, '#a5cdb4', 600, 'right');
    q.fields.forEach((f, i) => { const wide = i === 0, x = wide ? 24 : 24 + ((i - 1) % 3) * 240, y = wide ? 58 : 122 + Math.floor((i - 1) / 3) * 64, w = wide ? 712 : 232, id = 'name:field:' + i, on = i === q.at;
      p.hits.push({ id, x, y, w, h: 58 }); box(g, x, y, w, 58, 6, hover === id ? CRT.hover : on ? CRT.sel : '#06251a', on ? '#ffbb33' : CRT.line); text(g, f.label, x + 12, y + 16, 15, '#a5cdb4'); text(g, f.value + (on ? '▏' : ''), x + 12, y + 39, 22, '#ffffff', 700, 'left', w - 20); });
    const top = 262;
    KEYS.forEach((r, k) => [...r].forEach((c, i) => button(p, 'key:' + c, c, 24 + k * 22 + i * 71 - (k === 0 ? 0 : 22), top + k * 58, 65, 52, CRT.key, CRT.text, 24, CRT.line)));
    button(p, 'key:’', '’', 24 + 44 + 7 * 71, top + 174, 65, 52, CRT.key, CRT.text, 24, CRT.line); button(p, 'key:-', '-', 24 + 44 + 8 * 71, top + 174, 65, 52, CRT.key, CRT.text, 24, CRT.line);
    button(p, 'key:space', 'Space', 24, top + 234, 200, 52, CRT.key, CRT.text, 19, CRT.line); button(p, 'key:del', 'Delete', 232, top + 234, 120, 52, CRT.key, CRT.text, 19, CRT.line);
    button(p, 'name:shuffle', 'Surprise me', 360, top + 234, 160, 52, '#06251a', CRT.text, 19, CRT.line); button(p, 'name:ok', q.first ? 'That’s us' : 'Save', 528, top + 234, 208, 52, '#ffbb33', '#1c1200', 22);
    if (!q.first) button(p, 'name:cancel', 'Cancel', p.w - 144, 12, 120, 40, CRT.key, CRT.text, 18, CRT.line);
    text(g, 'Point at a name, then type. The first letter replaces the old one', 24, 596, 17, '#a5cdb4');
  }
  function drawCard(p, c) {
    const g = p.g, W = p.w - 56, body = (dry) => {
      const T = (s, y, size, col, gap = 1.3) => (dry ? y + wrap(g, s, W, size).length * size * gap : lines(g, s, 28, y, W, size, col, gap)); let y = 38;
      if (!dry) text(g, c.title, 28, y, 28, c.bad ? '#ff9a80' : CRT.head, 700, 'left', W); y = T(c.line, y + 34, 19, CRT.text) + 6;
      for (const r of c.rows) { if (!dry) { text(g, '+' + r.got, 88, y + 4, 26, r.color, 700, 'right'); text(g, r.name, 104, y + 4, 21, '#ffffff', 700); if (r.isNew) { box(g, p.w - 82, y - 8, 54, 24, 4, '#ffbb33'); text(g, 'New', p.w - 55, y + 5, 16, '#1c1200', 700, 'center'); } text(g, r.lost ? `${r.lost} didn’t fit and drifted away` : r.use, 104, y + 27, 16, r.lost ? '#ff9a80' : '#a5cdb4'); } y += 52; }
      for (const s of c.extra) y = T(s, y + 6, 18, CRT.text);
      if (c.hint) y = T(c.hint, y + 10, 19, '#ffbb33');
      return y;
    };
    const h = Math.min(p.h - 72, body(true)); box(g, 1, 1, p.w - 2, h + 70, 9, 'rgba(3,18,11,0.97)', CRT.line); body(false); button(p, 'continue', c.button, 28, h + 4, W, 52, '#ffbb33', '#1c1200', 22);
  }

  // Your own ships take two lines: the ship, and who flies it
  function fleetRows(p, list, look, two = false) {
    const g = p.g, H = two ? 43 : 35, split = two ? 172 : 126; let y = 44;
    list.forEach((f) => {
      const id = 'ship:' + f.id, h = f.crew ? H : 35, m = y + h / 2;
      if (f.alive) p.hits.push({ id, x: 8, y, w: p.w - 16, h });
      if (hover === id) box(g, 8, y, p.w - 16, h - 1, 5, look.hover);
      else if (f.selected) box(g, 8, y, p.w - 16, h - 1, 5, look.sel, look.head);
      text(g, f.name, 18, f.crew ? y + 14 : m, 18, !f.alive ? '#8a9a90' : f.hero ? '#ffd24a' : CRT.text, 600, 'left', split - 24);
      if (f.crew) text(g, f.crew, 18, y + 32, 15, !f.alive ? '#8a9a90' : f.hero ? '#ffd24a' : '#a5cdb4', 600, 'left', f.alive && !f.docked ? split - 24 : p.w - 130);
      if (!f.alive) text(g, f.gone, p.w - 18, m, 18, '#ff9a80', 600, 'right');
      else if (f.docked) text(g, 'Repairing', p.w - 18, m, 18, '#6ff0a4', 600, 'right');
      else bars(g, split, m - 8, p.w - split - 18, f.shield, f.hull);
      y += h;
    });
    return y;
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
      box(p.g, 1, 1, p.w - 2, 50 + s.fleet.reduce((a, f) => a + (f.crew ? 43 : 35), 0), 7, CRT.back, CRT.line);
      p.solid = 50 + s.fleet.reduce((a, f) => a + (f.crew ? 43 : 35), 0);
      text(p.g, 'Your fleet', 18, 26, 20, CRT.head, 700);
      fleetRows(p, s.fleet, CRT, true);
    },
    foes(p, s) {
      const end = Math.max(266, 63 + 35 * s.foes.length); // a siege is seven ships long
      box(p.g, 1, 1, p.w - 2, end + 39, 7, AMBER.back, AMBER.line); p.solid = end + 40;
      text(p.g, s.foeName, 18, 26, 20, AMBER.head, 700);
      fleetRows(p, s.foes, AMBER);
      text(p.g, s.soft, 18, end, 18, AMBER.head, 600, 'left', p.w - 34);
      text(p.g, s.target ? 'Best attacker: ' + s.target.best : 'Point at one to target it', 18, end + 21, 18, AMBER.head);
    },
    bar(p, s) {
      const g = p.g;
      if (s.message) {
        g.font = `600 20px ${FONT}`;
        const w = Math.min(p.w - 4, g.measureText(s.message).width + 34);
        box(g, (p.w - w) / 2, 2, w, 38, 7, 'rgba(4,10,20,0.88)');
        text(g, s.message, p.w / 2, 22, 20, '#eaf4ff', 600, 'center', w - 20);
      }
      if (s.home) { // at home: the rooms, and below them Recenter and Options
        const nav = s.home.nav, w = Math.min(170, (p.w - 24) / nav.length - 8), x0 = (p.w - nav.length * (w + 8) + 8) / 2;
        nav.forEach((n, i) => { button(p, n.id, n.text, x0 + i * (w + 8), 56, w, 56, n.on ? '#1c5c3d' : CRT.back, CRT.text, 20, n.on ? CRT.head : CRT.line); if (n.dot) dot(g, x0 + i * (w + 8) + w - 4, 60); });
        button(p, 'recenter', 'Recenter', p.w / 2 - 154, 122, 150, 46, CRT.back, CRT.text, 18, CRT.line); button(p, 'options', 'Options', p.w / 2 + 4, 122, 150, 46, CRT.back, CRT.text, 18, CRT.line);
        return;
      }
      if (s.peace) return;
      box(g, 1, 51, p.w - 2, 140, 11, CRT.back, CRT.line);
      // Top row: who and how. Bottom row: what to do
      button(p, 'kestrels', 'Kestrels', 12, 60, 128, 52, '#1c5c3d', CRT.text);
      button(p, 'everyone', 'All ships', 148, 60, 128, 52, '#1c5c3d', CRT.text);
      s.tactics.forEach((t, i) => button(p, t.id, `${t.label}: ${t.value}`, 284 + i * 203, 60, 195, 52, t.on ? '#ffbb33' : '#06251a', t.on ? '#1c1200' : CRT.text, 20, CRT.line));
      const list = [...s.commands, { id: 'options', text: 'Options', bg: CRT.head, fg: '#03170c' }];
      const gap = 8, w = (p.w - 24 - gap * (list.length - 1)) / list.length;
      list.forEach((c, i) => button(p, c.id, c.text, 12 + i * (w + gap), 121, w, 60, c.bg || CRT.key, c.fg || CRT.text, 21, null, c.can !== false));
    },
    power(p, s) { // the first thing to read at home: is there power to spare?
      const g = p.g, v = s.home.power, short = v.net < 0, col = short ? '#ff9a80' : '#6ff0a4'; p.hits.push({ id: 'room:base', x: 0, y: 0, w: p.w, h: p.h });
      box(g, 1, 1, p.w - 2, p.h - 2, 9, hover === 'room:base' ? CRT.hover : CRT.back, v.on ? CRT.head : CRT.line);
      text(g, `${short ? '−' : '+'}${Math.abs(v.net)}`, 62, 38, 34, col, 700, 'center'); text(g, 'a minute', 62, 68, 16, '#a5cdb4', 600, 'center');
      text(g, 'Uses ' + v.down, 124, 22, 18, CRT.text); text(g, 'Makes ' + v.up, p.w - 18, 22, 18, CRT.text, 600, 'right');
      g.fillStyle = short ? '#ff5a45' : '#6ff0a4'; g.fillRect(124, 38, p.w - 142, 11); g.fillStyle = '#ffbb33'; g.fillRect(124, 38, (p.w - 142) * Math.min(v.up, v.down) / Math.max(v.up, v.down), 11);
      text(g, 'Energy stored', 124, 70, 18, '#ffe066'); text(g, `${v.stored} / ${v.limit}`, p.w - 18, 70, 18, '#ffe066', 600, 'right'); if (v.dot) dot(g, p.w - 10, 10);
    },
    res(p, s) {
      const g = p.g, l = s.home.res; p.solid = 44 + l.length * 42; box(g, 1, 1, p.w - 2, 44 + l.length * 42, 7, 'rgba(3,22,13,0.8)', CRT.line); text(g, 'Resources', 18, 24, 20, CRT.head, 700);
      l.forEach((r, i) => { const y = 42 + i * 42; text(g, r.name, 18, y + 14, 18, CRT.text); text(g, `${r.n} / ${r.limit}`, p.w - 18, y + 14, 18, r.n >= r.limit ? '#ffbb33' : CRT.text, 600, 'right'); meter(g, 18, y + 27, p.w - 36, 6, r.n / r.limit, r.color); });
    },
    room(p, s) { drawRoom(p, s.home.panel); },
    card(p, s) { drawCard(p, s.home.card); },
    names(p, s) { drawNames(p, s.home.naming); },
    options(p, s) {
      const g = p.g;
      box(g, 1, 1, p.w - 2, p.h - 2, 7, 'rgba(3,18,11,0.97)', CRT.line);
      text(g, 'Options', 24, 48, 30, CRT.head, 700);
      button(p, 'options', 'Close', p.w - 124, 24, 100, 48, CRT.key, CRT.text, 20);
      s.options.forEach((r, i) => {
        const y = 88 + i * 56;
        text(g, r.label, 24, y + 24, 20, CRT.head);
        r.opts.forEach((o, k) => button(p, o.id, o.text, 146 + k * 168, y, 160, 47,
          o.on ? CRT.head : '#06251a', o.on ? '#03170c' : CRT.text, 20, CRT.line));
      });
      g.fillStyle = CRT.line; g.fillRect(24, 548, p.w - 48, 1.5);
      if (!s.peace) button(p, 'restart', 'Restart battle', 24, 564, 146, 52, '#4a3512', '#ffe2b8', 19); else button(p, 'wipe', s.wipe, 24, 564, 146, 52, '#642619', '#ffd9cf', 17);
      button(p, 'story', 'Play the story', 177, 564, 146, 52, CRT.key, CRT.text, 19);
      button(p, 'exit', 'Exit VR', 330, 564, 146, 52, '#642619', '#ffd9cf', 19);
    },
  };

  // Redraws only the panels whose content changed
  function refresh(force = false) {
    if (!group.visible) return;
    const s = getState();
    const H = s.home, at = !!H && !H.only && !H.card && !H.naming; // walking round the base
    const part = { power: at && H.power, res: at && H.res, room: H && [H.panel, page], card: H && H.card, names: H && H.naming, fleet: s.fleet, foes: [s.foeName, s.soft, s.foes, s.target && s.target.best], bar: [s.message, s.commands, s.tactics, s.peace, at && H.nav], options: [s.options, s.peace, s.wipe], radio: s.radio, alert: s.alert, story: s.story };
    const quiet = !!s.story;
    P.bar.mesh.visible = !quiet && (s.peace ? at || s.jumping : !(H && H.naming));
    P.fleet.mesh.visible = P.foes.mesh.visible = !quiet && !s.peace && !(H && H.naming);
    P.power.mesh.visible = at && !open; P.res.mesh.visible = at && H.res.length > 0; P.room.mesh.visible = at && !!H.panel && !open;
    P.names.mesh.visible = !!(H && H.naming); P.card.mesh.visible = !!(H && H.card && !H.naming && !H.only);
    crawl(at && !open ? H.ticker : []);
    P.radio.mesh.visible = !quiet && !!s.radio;
    P.alert.mesh.visible = !quiet && !!s.alert && !open;
    P.story.mesh.visible = quiet && !(H && H.naming);
    for (const p of Object.values(P)) {
      if (!p.mesh.visible || p === P.ticker) continue;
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

  // Calls for help crawl along the top. The whole strip is drawn once, and the texture slides past; pointing at it stops it
  let strip = { key: '', w: 1, x: 0, hits: [], over: false };
  function crawl(list) {
    const p = P.ticker; p.mesh.visible = list.length > 0; if (!list.length) return;
    const all = list.map((c) => ({ id: c.id, name: c.name, text: `${c.text}${c.left === null ? '' : `. ${c.left < 60 ? 'Under a minute' : Math.ceil(c.left / 60) + ' min'} left`}` })), key = JSON.stringify(all) + (strip.over ? hover : ''); if (key === strip.key) return;
    const g = p.g; g.font = `600 20px ${FONT}`; let x = 0; const hits = [];
    for (const c of all) { const w = 52 + g.measureText(`${c.name}: ${c.text}`).width + 70; hits.push({ ...c, x, w }); x += w; }
    const w = Math.max(p.w, x), k = Math.min(RES, 4090 / w), size = Math.ceil(w * k); if (p.canvas.width !== size) { p.canvas.width = size; p.tex.dispose(); }
    g.setTransform(k, 0, 0, RES, 0, 0); g.clearRect(0, 0, w, p.h); g.fillStyle = 'rgba(32,16,3,0.9)'; g.fillRect(0, 0, w, p.h); g.fillStyle = '#b9762a'; g.fillRect(0, p.h - 2, w, 2);
    for (const c of hits) { if (strip.over && hover === c.id) { g.fillStyle = AMBER.hover; g.fillRect(c.x, 0, c.w - 40, p.h - 2); } text(g, 'SOS', c.x + 8, 21, 20, '#ff8a6a', 700); text(g, `${c.name}: ${c.text}`, c.x + 52, 21, 20, AMBER.head); }
    strip = { ...strip, key, w, hits }; p.tex.repeat.x = p.w / w; p.tex.needsUpdate = true;
  }

  // What the pointer is on: null (nothing), or { id, distance } where id may be null (blank panel)
  function pick(raycaster) {
    if (!group.visible) return null;
    const list = [P.names, P.card, P.alert, P.story, P.room, P.ticker, P.power, P.res, P.bar, P.fleet, P.foes].filter((p) => p.mesh.visible);
    if (open) list.unshift(P.options);
    for (const p of list) { // Options is drawn on top, so it is tested first
      const h = raycaster.intersectObject(p.mesh)[0];
      if (!h) continue;
      const x = h.uv.x * p.w, y = (1 - h.uv.y) * p.h; p.near = true;
      if (p === P.ticker) { strip.over = true; const q = (x + strip.x) % strip.w, c = strip.hits.find((o) => q >= o.x && q < o.x + o.w); return { id: c ? c.id : null, distance: h.distance }; }
      const b = p.hits.find((q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h);
      if (!b && (y > (p.solid || p.h) || (p === P.bar && (y < 50 || P.power.mesh.visible)))) continue; // empty parts don't block what is behind
      return { id: b ? b.id : null, distance: h.distance };
    }
    return null;
  }

  // Call after the camera has this frame's head pose, or the HUD trails the head by a frame
  const f = new THREE.Vector3();
  function update(camera, dt = 0) {
    if (!group.visible) return;
    idle = Object.keys(IDLE).some((n) => P[n].near) || P.room.mesh.visible ? 0 : idle + dt;
    if (P.ticker.mesh.visible) { if (!strip.over && !P.room.mesh.visible) strip.x = (strip.x + dt * 55) % strip.w; P.ticker.tex.offset.x = strip.x / strip.w; } strip.over = false;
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
    show(v) { group.visible = v; if (v) { snapNext = true; refresh(true); } else this.setOpen(false); },
    snap() { snapNext = true; },
    setHover(id) { if (id !== hover) { hover = id; refresh(); } },
    get open() { return open; },
    // The buttons that turn a long list's pages belong to the drawing, not to the game
    press(id) { const [a, d] = id.split(':'); if (a !== 'page') return false; const q = getState().home.panel; page[q.id] = Math.max(0, (page[q.id] || 0) + +d); refresh(true); return true; },
    setOpen(v) { open = v; P.options.mesh.visible = v; refresh(); },
    configure(o) { if (o.follow === false && set.follow) snapNext = true; Object.assign(set, o); layout(); refresh(); },
  };
}
