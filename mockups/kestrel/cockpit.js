// Cockpit, mecha and target art. Same model as mockups/cockpit.js (approved 26 Dec 2026) with lighter solids and the moving parts split out.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const G3 = new THREE.DataTexture(new Uint8Array([96, 150, 205, 255]), 4, 1, THREE.RedFormat); G3.minFilter = G3.magFilter = THREE.NearestFilter; G3.needsUpdate = true;
const mats = {}; const toon = (c, o = {}) => mats[c + JSON.stringify(o)] ||= new THREE.MeshToonMaterial({ color: c, gradientMap: G3, ...o });
const CREAM = 0xece4cf, CREAM2 = 0xcfc5ab, NAVY = 0x26355c, RED = 0xc93a2c, DARK = 0x2b2e36, DARK2 = 0x1c1e25, YEL = 0xf0b429, STEEL = 0x8f97a3, GLOVE = 0x3b4a3a, ORANGE = 0xd9682a;
const INK = new THREE.MeshBasicMaterial({ color: 0x14151b, side: THREE.BackSide });
function outlined(geo, mat, w = 0.0022) {
  const g = new THREE.Group(), m = new THREE.Mesh(geo, mat); g.add(m);
  const key = new Map(), p = geo.attributes.position, n = geo.attributes.normal, a = new Float32Array(p.count * 3), ks = [];
  for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(4)).join(); ks.push(k); if (!key.has(k)) key.set(k, new THREE.Vector3()); key.get(k).add(new THREE.Vector3().fromBufferAttribute(n, i)); }
  for (let i = 0; i < p.count; i++) key.get(ks[i]).clone().normalize().toArray(a, i * 3);
  geo.setAttribute('sn', new THREE.BufferAttribute(a, 3)); const im = new THREE.Mesh(geo, INK); im.userData.ink = w; g.add(im); return g;
}
const at = (o, x, y, z, rx = 0, ry = 0, rz = 0, par) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); par && par.add(o); return o; };
const slab = (w, h, d, r) => Math.min(w, h, d) < 0.021 && Math.max(w, h, d) < 0.075 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const box = (w, h, d, c, r = 0.008, k = 0.0022) => outlined(slab(w, h, d, r), toon(c), k);
const cyl = (r0, r1, h, c, seg = 20, k = 0.0022) => outlined(new THREE.CylinderGeometry(r0, r1, h, Math.max(r0, r1) < 0.008 ? Math.min(seg, 7) : Math.min(seg, 14)), toon(c), k);
const caps = (r, l, c, k = 0.0018) => outlined(new THREE.CapsuleGeometry(r, l, 2, 8), toon(c), k);
const between = (mk, a, b) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), o = mk(A.distanceTo(B)); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); return o; };
const cv = (w, h, f, old) => { if (old) { const g = old.image.getContext('2d'); g.save(); g.clearRect(0, 0, w, h); f(g, w, h); g.restore(); old.needsUpdate = true; return old; } const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const plane = (w, h, t, o = {}) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, ...o }));

// ---- CRT screens
const GR = '#6dffa0', AM = '#ffc14a', RD = '#ff5b45';
const crt = (f, W = 640, H = 480, old) => cv(W, H, (g, w, h) => {
  const b = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, 420); b.addColorStop(0, '#0a1c1c'); b.addColorStop(1, '#030808'); g.fillStyle = b; g.fillRect(0, 0, w, h);
  g.shadowBlur = 12; g.lineWidth = 5; g.lineJoin = 'round'; f(g, w, h); g.shadowBlur = 0; g.fillStyle = 'rgba(0,0,0,.24)'; for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2.5);
}, old);
const pen = (g, c) => { g.strokeStyle = g.fillStyle = g.shadowColor = c; };
const F = (n) => `700 ${n}px "Share Tech Mono","DejaVu Sans Mono",monospace`, CY = '#6fd3ff';
export const gunScreen = (s, old) => crt((g, w, h) => {
  pen(g, GR); g.lineWidth = 4; g.save(); g.translate(18, 14); g.scale(0.7, 0.75); g.beginPath();
  [[20, 150], [60, 150], [60, 130], [330, 130], [350, 112], [430, 112], [430, 138], [600, 138], [600, 156], [430, 156], [430, 192], [330, 192], [318, 280], [270, 280], [276, 196], [190, 196], [172, 256], [132, 256], [142, 200], [60, 214], [20, 236]].forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); g.stroke(); g.restore();
  pen(g, AM); g.font = F(118); g.fillText(s.load ? '--' : String(s.n).padStart(2, '0'), 40, 350); pen(g, CY); g.font = F(38); g.fillText('/' + s.max, 190, 350); g.fillText(s.load ? 'LOAD' : s.burst ? 'BURST' : 'SINGLE', 318, 350);
  for (let i = 0; i < 20; i++) { pen(g, i < s.n / s.max * 20 ? GR : '#1c4434'); g.fillRect(40 + i * 20.4, 382, 13, 34); }
  pen(g, '#2b6f8c'); g.lineWidth = 2; g.beginPath(); g.moveTo(30, 444); g.lineTo(w - 30, 444); g.stroke();
  for (let i = 0; i < 8; i++) { pen(g, i < 6 ? AM : '#4d4020'); const x = 62 + i * 51; g.beginPath(); g.moveTo(x, 470); g.lineTo(x + 11, 496); g.lineTo(x + 11, 548); g.lineTo(x + 20, 566); g.lineTo(x - 20, 566); g.lineTo(x - 11, 548); g.lineTo(x - 11, 496); g.closePath(); i < 6 ? g.fill() : g.stroke(); }
}, 480, 600, old);
export const setupScreen = (s, old) => crt((g, w, h) => {
  pen(g, AM); g.font = F(46); g.fillText('SETUP', 30, 66); pen(g, CY); g.font = F(28); g.textAlign = 'right'; g.fillText(s.fps + ' FPS', w - 30, 62); g.textAlign = 'left';
  s.rows.forEach(([k, v], i) => { const y = 134 + i * 64, on = i === s.row; if (on) { g.shadowBlur = 0; g.fillStyle = 'rgba(255,193,74,.2)'; g.fillRect(16, y - 42, w - 32, 56); } pen(g, on ? AM : GR); g.font = F(36); g.fillText(k, 30, y); g.textAlign = 'right'; g.fillText(v, w - 30, y); g.textAlign = 'left'; });
  pen(g, CY); g.font = F(28); g.fillText('Y/X  up, down', 30, 530); g.fillText('B/A  more, less', 30, 570);
}, 480, 600, old);
// s: { kmh, mode, legs, arms, bar }; amber marks what is working right now
export const bodyScreen = (s, old) => crt((g, W, H) => {
  const w = 640, LG = s.legs ? AM : GR, AR = s.arms ? AM : GR; g.save(); g.translate(-62, 40); g.scale(0.945, 1.0); g.lineWidth = 4; const P = (c, a) => { pen(g, c); g.beginPath(); a.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); g.globalAlpha = 0.14; g.fill(); g.globalAlpha = 1; g.stroke(); }, S = (c, a) => { P(c, a); P(c, a.map(([x, y]) => [w - x, y])); };
  P(GR, [[300, 34], [340, 34], [352, 62], [342, 88], [320, 98], [298, 88], [288, 62]]); S(GR, [[296, 40], [276, 4], [288, 44]]); P(GR, [[256, 106], [384, 106], [396, 140], [364, 206], [340, 226], [300, 226], [276, 206], [244, 140]]); P(CY, [[300, 124], [340, 124], [332, 156], [308, 156]]);
  S(GR, [[238, 100], [186, 84], [160, 116], [168, 152], [226, 160]]); P(GR, [[172, 162], [212, 168], [204, 268], [160, 262]]); P(AR, [[468, 162], [428, 168], [436, 268], [480, 262]]);
  S(LG, [[314, 236], [262, 232], [240, 318], [296, 326]]); S(LG, [[296, 336], [238, 326], [214, 424], [232, 436], [288, 436]]); S(LG, [[288, 444], [226, 442], [192, 464], [296, 464]]); g.restore();
  g.textAlign = 'left'; g.font = F(34); pen(g, CY); g.fillText('KM/H', 24, 50); pen(g, AM); g.fillText(s.kmh, 24, 88); pen(g, CY); g.textAlign = 'right'; g.fillText('LEGS', W - 24, 50); pen(g, LG); g.fillText(s.mode, W - 24, 88);
  for (let i = 0; i < 22; i++) { pen(g, i < s.bar * 22 ? GR : '#1c4434'); g.fillRect(24 + i * 19.8, 548, 13, 26); }
}, 480, 600, old);
export const pedScreen = (a, b, c, old) => crt((g, w) => { pen(g, c || CY); g.textAlign = 'center'; g.font = F(74); g.fillText(a, w / 2, 112); g.font = F(46); g.fillText(b, w / 2, 196); }, 460, 250, old);
// ---- targets: painted plywood
const rings = (g, x, y, r) => { [['#f4ead2', 1], ['#c93a2c', 0.8], ['#f4ead2', 0.58], ['#c93a2c', 0.36], ['#ffd34a', 0.15]].forEach(([c, k]) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r * k, 0, 7); g.fill(); g.strokeStyle = '#2a1a16'; g.lineWidth = 3; g.stroke(); }); };
const ply = (g, path) => { g.lineJoin = 'round'; g.strokeStyle = '#d9b27a'; g.lineWidth = 44; g.stroke(path); g.strokeStyle = '#6a4a28'; g.lineWidth = 6; };
export const crabTex = () => cv(1024, 900, (g, w) => {
  const sym = (f) => { f(); g.save(); g.translate(w, 0); g.scale(-1, 1); f(); g.restore(); };
  const shell = new Path2D('M250 420 Q290 210 512 190 Q734 210 774 420 L720 560 Q512 660 304 560 Z'), claw = new Path2D('M262 400 L150 330 L120 210 Q30 170 60 60 Q90 40 150 130 L158 170 L200 90 Q240 60 236 150 Q230 220 180 240 L205 300 L310 350 Z'), leg = new Path2D('M320 530 L210 600 L170 830 L225 830 L268 640 L370 590 Z'), leg2 = new Path2D('M410 580 L350 690 L345 840 L400 840 L410 710 L480 610 Z');
  sym(() => { for (const p of [claw, leg, leg2]) ply(g, p); }); ply(g, shell);
  sym(() => { for (const [p, c] of [[leg2, '#3a2f4a'], [leg, '#4a3a5c'], [claw, '#57456e']]) { g.fillStyle = c; g.fill(p); g.strokeStyle = '#17121f'; g.lineWidth = 9; g.stroke(p); } });
  g.fillStyle = '#57456e'; g.fill(shell); g.strokeStyle = '#17121f'; g.lineWidth = 10; g.stroke(shell);
  sym(() => { g.fillStyle = '#ff8a2a'; for (const [x, y, r] of [[250, 372, 20], [165, 255, 17], [238, 612, 16], [352, 700, 14], [430, 268, 20]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); } });
  rings(g, 512, 430, 142);
});
export const workerTex = () => cv(420, 900, (g) => {
  const b = new Path2D('M150 190 L270 190 L330 260 L345 470 L300 480 L290 350 L290 850 L225 850 L212 560 L198 850 L130 850 L130 350 L120 480 L75 470 L90 260 Z'); ply(g, b); g.beginPath(); g.arc(210, 120, 74, 0, 7); g.strokeStyle = '#d9b27a'; g.lineWidth = 40; g.stroke();
  g.fillStyle = '#2f4a7c'; g.fill(b); g.fillStyle = '#ff8a1f'; g.fillRect(124, 200, 172, 270); g.fillStyle = '#e8f7a0'; g.fillRect(124, 290, 172, 26); g.fillRect(124, 390, 172, 26); g.strokeStyle = '#1a1c24'; g.lineWidth = 9; g.stroke(b);
  g.fillStyle = '#eec29a'; g.beginPath(); g.arc(210, 130, 60, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ffd34a'; g.beginPath(); g.arc(210, 112, 70, Math.PI, 0); g.lineTo(296, 118); g.lineTo(124, 118); g.fill(); g.stroke(); g.fillStyle = '#1a1c24'; g.beginPath(); g.arc(190, 142, 6, 0, 7); g.arc(232, 142, 6, 0, 7); g.fill(); g.lineWidth = 5; g.beginPath(); g.arc(211, 156, 16, 0.3, 2.8); g.stroke();
});
// ---- the cockpit itself: 1 unit = 1 m, pilot's eyes at 0,0,0, looking to -z
const GUN = 0x4a4e57, GUN2 = 0x34373f, GUN3 = 0x212329, BLK = 0x15161a, SEAT = 0x585d68, GRIP = 0x2c4470, ICE = 0xb9e3ec, SK = 0.0011;
const basic = (c) => mats['b' + c] ||= new THREE.MeshBasicMaterial({ color: c });
const vec = (p) => new THREE.Vector3(...p);
let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const plate = (pts, d, c, k = 0.0016, bev = 0.004) => { const s = new THREE.Shape(); pts.forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](...p)); s.closePath(); return outlined(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 1 }), toon(c), k); };
function sweep(pts, prof, c, k = 0.002, n = 26, ref = [1, 0, 0]) { // a chamfered bar bent along a curve
  const cu = new THREE.CatmullRomCurve3(pts.map(vec)), P = [], I = [], m = prof.length, X = vec(ref);
  for (let i = 0; i <= n; i++) { const o = cu.getPointAt(i / n), t = cu.getTangentAt(i / n), u = X.clone().addScaledVector(t, -X.dot(t)).normalize(), v = t.clone().cross(u); for (const [a, b] of prof) P.push(o.x + u.x * a + v.x * b, o.y + u.y * a + v.y * b, o.z + u.z * a + v.z * b); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; I.push(a, b, a + m, b, b + m, a + m); }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g = g.toNonIndexed(); g.computeVertexNormals(); return outlined(g, toon(c, { side: THREE.DoubleSide }), k);
}
const cham = (w, h, c) => [[-w + c, -h], [w - c, -h], [w, -h + c], [w, h - c], [w - c, h], [-w + c, h], [-w, h - c], [-w, -h + c]];
// small hardware, all lying on a panel's z = 0 face
const key = (w, h, c, g) => { const o = new THREE.Group(); at(box(w + 0.004, h + 0.004, 0.006, BLK, 0.0015, 0.0006), 0, 0, 0.002, 0, 0, 0, o); const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.008), g ? basic(c) : toon(c)); k.position.z = 0.005; o.add(k); return o; };
const knob = (r) => { const o = new THREE.Group(); at(cyl(r * 1.25, r * 1.3, 0.004, GUN3, 20, 0.0007), 0, 0, 0.002, Math.PI / 2, 0, 0, o); at(cyl(r * 0.82, r, 0.014, GUN, 10, SK), 0, 0, 0.01, Math.PI / 2, 0, 0, o); const l = new THREE.Mesh(new THREE.BoxGeometry(r * 0.22, r * 0.9, 0.002), basic(0xffffff)); l.position.set(0, r * 0.4, 0.0185); const q = new THREE.Group(); q.add(l); q.rotation.z = rnd() * 4 - 2; o.add(q); return o; };
const tog = (up = rnd() < 0.5) => { const o = new THREE.Group(); at(cyl(0.0062, 0.007, 0.004, GUN, 6, 0.0007), 0, 0, 0.002, Math.PI / 2, 0, 0, o); o.add(between((l) => cyl(0.0032, 0.002, l, 0xc8ccd2, 8, 0.0007), [0, 0, 0.002], [0, up ? 0.011 : -0.011, 0.02])); return o; };
const guard = (c = RED) => { const o = new THREE.Group(); at(box(0.02, 0.03, 0.004, YEL, 0.001, 0.0007), 0, 0, 0.002, 0, 0, 0, o); at(box(0.015, 0.03, 0.013, c, 0.003, SK), 0, 0.003, 0.012, 0.35, 0, 0, o); return o; };
const lab = (t, w, h, c = '#dfe6ea') => plane(w, h, cv(Math.round(w * 6000), Math.round(h * 6000), (g, W, H) => { g.fillStyle = c; g.font = `700 ${H * 0.9}px "Open Sans",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, W / 2, H / 2, W); }));
const put = (P, o, x, y, rz = 0) => at(o, x, y, 0.0045, 0, 0, rz, P);
const screws = (P, l) => { for (const [x, y] of l) { put(P, cyl(0.0035, 0.0035, 0.003, 0x7b818c, 10, 0.0006), x, y).rotation.x = Math.PI / 2; } };
const lines = (P, l, c = 0x787e8a) => { for (const [a, b, w, h] of l) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic(c)); at(m, a, b, 0.0047, 0, 0, 0, P); } };
function mfd(w, h, tex, on) { // screen in a deep bezel, soft keys all round
  const q = new THREE.Group(), a = w / 2 + 0.019, b = h / 2 + 0.019, c = 0.012; const ring = [[-a + c, -b], [a - c, -b], [a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c]];
  q.add(plate(ring, 0.012, on ? 0x6b5a30 : GUN, 0.0016, 0.003)); const bk = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.008, h + 0.008), basic(on ? 0xffc14a : 0x050608)); bk.position.z = 0.0155; q.add(bk); const m = plane(w, h, tex, { transparent: false }); m.position.z = 0.016; q.userData.screen = m; q.add(m);
  const n = Math.round(w / 0.03), k = Math.round(h / 0.03); for (const s of [-1, 1]) { for (let i = 0; i < n; i++) at(key(0.013, 0.0085, ICE), (i - (n - 1) / 2) * (w / n), s * (h / 2 + 0.0115), 0.0145, 0, 0, 0, q); for (let i = 0; i < k; i++) at(key(0.0085, 0.013, ICE), s * (w / 2 + 0.0115), (i - (k - 1) / 2) * (h / k), 0.0145, 0, 0, 0, q); }
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.05, depthWrite: false })); const pp = gl.geometry.attributes.position; [[-w / 2, h / 2], [w * 0.1, h / 2], [-w / 2, -h * 0.1], [-w * 0.2, -h * 0.02]].forEach((p, i) => pp.setXY(i, ...p)); gl.position.z = 0.0165; q.add(gl); return q;
}
export function glove(side) {
  const h = new THREE.Group(), X = side, S = 0x3c4238, L = 0x2a2d29, k = 0.0013;
  at(box(0.034, 0.084, 0.07, S, 0.014, k), X * 0.037, -0.005, 0.02, 0.1, X * 0.25, 0, h); at(box(0.012, 0.06, 0.044, L, 0.005, k), X * 0.055, 0, 0.02, 0.1, X * 0.25, 0, h);
  for (let i = 0; i < 4; i++) { const y = 0.029 - i * 0.021; h.add(between((l) => caps(0.0105, l, S, k), [X * 0.038, y, -0.012], [X * 0.017, y - 0.002, -0.043])); h.add(between((l) => caps(0.0099, l, L, k), [X * 0.013, y - 0.002, -0.0445], [X * -0.02, y - 0.003, -0.031])); }
  h.add(between((l) => caps(0.0125, l, S, k), [X * 0.036, 0.03, 0.032], [X * 0.026, 0.062, 0.012])); h.add(between((l) => caps(0.0113, l, L, k), [X * 0.025, 0.064, 0.01], [X * 0.008, 0.077, -0.004]));
  h.add(between((l) => outlined(new THREE.CylinderGeometry(0.031, 0.034, l, 14), toon(L), k), [X * 0.047, -0.014, 0.056], [X * 0.054, -0.024, 0.09])); h.add(between((l) => outlined(new THREE.CylinderGeometry(0.036, 0.04, l, 14), toon(0x565c50), k), [X * 0.054, -0.024, 0.09], [X * 0.064, -0.04, 0.15])); h.add(between((l) => outlined(new THREE.CylinderGeometry(0.0385, 0.039, l, 14), toon(0xb85a22), k), [X * 0.0575, -0.03, 0.108], [X * 0.0595, -0.033, 0.12]));
  return h;
}
function stick(side, lit) {
  const s = new THREE.Group(), X = side, k = 0.0013;
  at(plate(cham(0.052, 0.062, 0.016), 0.012, GUN3, k), 0, -0.15, 0.02, -Math.PI / 2, 0, 0, s); for (let i = 0; i < 4; i++) at(cyl(0.031 - i * 0.004, 0.036 - i * 0.004, 0.011, BLK, 18, k), 0, -0.13 + i * 0.011, 0.018 - i * 0.002, 0, 0, 0, s);
  at(cyl(0.014, 0.017, 0.04, GUN, 8, k), 0, -0.085, 0.008, 0.15, 0, 0, s); at(cyl(0.021, 0.021, 0.034, GRIP, 14, k), 0, -0.07, 0.006, 0, 0, Math.PI / 2, s);
  const h = new THREE.Group(); h.rotation.x = 0.2; s.add(h);
  at(box(0.034, 0.12, 0.05, GRIP, 0.01, k), 0, -0.012, 0, 0, 0, 0, h); for (let i = 0; i < 4; i++) at(box(0.036, 0.013, 0.014, 0x24395f, 0.004, k), 0, 0.029 - i * 0.021, -0.025, 0, 0, 0, h); at(box(0.03, 0.07, 0.012, 0x24395f, 0.004, k), 0, -0.01, 0.027, 0, 0, 0, h);
  // knuckle guard
  h.add(sweep([[X * -0.018, 0.05, -0.03], [X * -0.034, 0.035, -0.058], [X * -0.036, -0.02, -0.066], [X * -0.026, -0.062, -0.045], [X * -0.008, -0.074, -0.014]], cham(0.007, 0.0045, 0.002), GRIP, k, 14, [0, 0, 1]));
  const hd = new THREE.Group(); at(hd, X * -0.004, 0.066, -0.004, 0.62, X * -0.1, 0, h); at(plate([[-0.036, -0.034], [0.036, -0.034], [0.042, -0.02], [0.042, 0.018], [0.026, 0.038], [-0.026, 0.038], [-0.042, 0.018], [-0.042, -0.02]], 0.02, GRIP, k), 0, 0, 0, -Math.PI / 2, 0, 0, hd); at(plate([[-0.034, -0.03], [0.034, -0.03], [0.037, -0.018], [0.037, 0.016], [0.023, 0.033], [-0.023, 0.033], [-0.037, 0.016], [-0.037, -0.018]], 0.002, GUN3, 0.0008, 0.001), 0, 0.0245, 0, -Math.PI / 2, 0, 0, hd);
  const T = 0.028; at(cyl(0.0135, 0.0145, 0.004, BLK, 18, 0.0008), X * 0.016, T, 0.002, 0, 0, 0, hd); at(cyl(0.006, 0.007, 0.01, BLK, 12, 0.0008), X * 0.016, T + 0.005, 0.002, 0, 0, 0, hd); at(cyl(0.012, 0.0105, 0.006, GUN, 18, k), X * 0.016, T + 0.012, 0.002, -0.12, 0, 0.1 * X, hd);
  for (const [bx, bz, c] of [[-0.017, 0.013, lit[0]], [-0.019, -0.011, lit[1]]]) { at(cyl(0.0095, 0.0095, 0.003, BLK, 18, 0.0008), X * bx, T, bz, 0, 0, 0, hd); at(new THREE.Mesh(new THREE.CylinderGeometry(0.0072, 0.0075, 0.006, 18), basic(c)), X * bx, T + 0.003, bz, 0, 0, 0, hd); }
  at(box(0.05, 0.02, 0.018, 0xd22f27, 0.005, k), 0, 0.012, -0.044, 0.25, 0, 0, hd); at(box(0.013, 0.036, 0.016, 0xd22f27, 0.005, k), 0, 0.034, -0.04, 0.35, 0, 0, h);
  const gl = glove(X); gl.userData.dyn = 1; h.add(gl); s.userData.dyn = 1; s.userData.glove = gl; return s;
}
// a lever that swings about a pin in its slot: g takes the parts, in the slot's own measurements
const hinge = (base) => { const o = new THREE.Group(), g = new THREE.Group(); o.userData.dyn = 1; o.position.set(0, 0.008, 0.02); g.position.set(0, -0.008, -0.02); o.add(g); base.add(o); o.g = g; return o; };
export function cockpit(o) {
  const C = new THREE.Group(), refs = C.userData; sd = 7; let q;
  // canopy: two bows from the dash corners, sweeping over the pilot's head and away behind
  for (const s of [-1, 1]) { const bow = [[0.66, -0.34, -0.86], [0.63, -0.06, -0.8], [0.555, 0.24, -0.63], [0.44, 0.47, -0.34], [0.37, 0.57, 0.02], [0.36, 0.58, 0.5]].map(([x, y, z]) => [s * x, y, z]);
    C.add(sweep(bow, cham(0.019, 0.026, 0.008), GUN2, 0.0022)); C.add(sweep(bow.map(([x, y, z]) => [x * 0.972, y * 0.985, z * 0.985]), cham(0.0075, 0.03, 0.003), BLK, 0.001));
    const cu = new THREE.CatmullRomCurve3(bow.map(vec)); for (let i = 1; i < 15; i++) { const p = cu.getPointAt(i / 16); at(outlined(new THREE.OctahedronGeometry(0.0045), toon(0x8b919c), 0.0007), p.x * 0.965, p.y - 0.012, p.z + 0.02, 0, 0, 0, C); }
    // sill: ribbed rail, canopy hooks, lights
    C.add(sweep([[s * 0.66, -0.36, -0.86], [s * 0.7, -0.37, -0.4], [s * 0.71, -0.37, 0.5]], cham(0.04, 0.03, 0.01), GUN2, 0.002)); for (let i = 0; i < 16; i++) at(box(0.07, 0.008, 0.016, GUN3, 0.002, 0.0008), s * (0.668 + Math.min(i, 8) * 0.004), -0.337, -0.76 + i * 0.055, 0, 0, 0, C); for (const z of [-0.52, -0.05]) { at(box(0.03, 0.05, 0.06, GUN, 0.006), s * 0.655, -0.36, z, 0, 0, 0, C); at(box(0.012, 0.02, 0.065, YEL, 0.003, SK), s * 0.642, -0.352, z, 0, 0, 0, C); }
    at(plate([[-1, -0.3], [1, -0.3], [1, 0.42], [-1, 0.42]], 0.02, GUN3), s * 0.7, -0.79, 0, 0, s * -Math.PI / 2, 0, C); }
  // glare shield
  const gs = new THREE.Shape(); [[-0.66, 0], [-0.5, 0.17], [-0.22, 0.215], [0.22, 0.215], [0.5, 0.17], [0.66, 0], [0.45, -0.045], [-0.45, -0.045]].forEach((p, i) => gs[i ? 'lineTo' : 'moveTo'](...p)); at(outlined(new THREE.ExtrudeGeometry(gs, { depth: 0.018, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }), toon(BLK), 0.002), 0, -0.325, -0.8, -Math.PI / 2 + 0.09, 0, 0, C);
  at(plate([[-0.085, 0], [0.085, 0], [0.066, 0.034], [-0.066, 0.034]], 0.11, GUN2), 0, -0.306, -0.93, 0, 0, 0, C); at(new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.07), basic(0x1d5a44)), 0, -0.2655, -0.87, -Math.PI / 2, 0, 0, C);
  for (const s of [-1, 1]) { const w = new THREE.Group(); at(w, s * 0.215, -0.292, -0.775, -0.35, 0, 0, C); at(box(0.085, 0.026, 0.02, GUN2, 0.004), 0, 0, 0, 0, 0, 0, w); [[RED, 0], [0xffb42e, 1], [0x54e08a, 1]].forEach(([c, on], i) => at(key(0.021, 0.014, c, on), (i - 1) * 0.026, 0, 0.008, 0, 0, 0, w)); }
  // main panel: three displays, one face
  const D = new THREE.Group(); at(D, 0, -0.485, -0.735, -0.42, 0, 0, C); at(plate([[-0.325, 0.125], [0.325, 0.125], [0.345, 0.09], [0.345, -0.085], [0.29, -0.15], [-0.29, -0.15], [-0.345, -0.085], [-0.345, 0.09]], 0.05, GUN2, 0.002), 0, 0, -0.0545, 0, 0, 0, D);
  refs.mid = at(mfd(0.262, 0.19, o.mid), 0, 0.012, 0.004, 0, 0, 0, D).userData.screen; refs.left = at(mfd(0.132, 0.165, o.left), -0.244, 0.022, 0.004, 0, 0, 0, D).userData.screen; refs.right = at(mfd(0.132, 0.165, o.right), 0.244, 0.022, 0.004, 0, 0, 0, D).userData.screen; refs.left.userData.dyn = refs.mid.userData.dyn = refs.right.userData.dyn = 1;
  screws(D, [[-0.33, 0.112], [0.33, 0.112], [-0.283, -0.138], [0.283, -0.138], [-0.16, 0.115], [0.16, 0.115]]);
  for (const s of [-1, 1]) { put(D, guard(s < 0 ? RED : 0x3a3d44), s * 0.262, -0.118); put(D, knob(0.012), s * 0.218, -0.12); put(D, knob(0.0085), s * 0.186, -0.12); } for (let i = 0; i < 7; i++) put(D, key(0.027, 0.014, [ICE, 0xffb42e, ICE, RED, ICE, 0xffb42e, ICE][i], i % 2), (i - 3) * 0.036, -0.128);
  // cheek panels, angled in
  for (const s of [-1, 1]) { const w = new THREE.Group(); w.rotation.order = 'YXZ'; at(w, s * 0.442, -0.482, -0.655, -0.42, s * -0.72, 0, C); const pts = [[-0.095, 0.125], [0.06, 0.125], [0.115, 0.07], [0.115, -0.13], [0.07, -0.17], [-0.095, -0.15]].map(([x, y]) => [x * s, y]); at(plate(s < 0 ? pts.reverse() : pts, 0.05, GUN, 0.002), 0, 0, -0.0545, 0, 0, 0, w);
    screws(w, [[-0.085 * s, 0.114], [0.05 * s, 0.114], [0.105 * s, -0.12], [-0.085 * s, -0.138]]); lines(w, [[0.008 * s, 0.03, 0.18, 0.0012], [0.008 * s, -0.045, 0.18, 0.0012], [-0.02 * s, 0.076, 0.0012, 0.09]]);
    if (s < 0) { // round gauges, breakers, guarded arm switches
      for (const [x, y, r] of [[0.052, 0.077, 0.028], [-0.02, 0.077, 0.028]]) { put(w, cyl(r * 1.16, r * 1.2, 0.008, BLK, 28, SK), x, y).rotation.x = Math.PI / 2; const d = plane(r * 2, r * 2, cv(200, 200, (g) => { g.fillStyle = '#0b0d10'; g.beginPath(); g.arc(100, 100, 100, 0, 7); g.fill(); g.strokeStyle = '#e9eef0'; for (let i = 0; i <= 20; i++) { const a = 2.3 + i * 0.234; g.lineWidth = i % 5 ? 3 : 7; g.beginPath(); g.moveTo(100 + Math.cos(a) * 90, 100 + Math.sin(a) * 90); g.lineTo(100 + Math.cos(a) * (i % 5 ? 78 : 66), 100 + Math.sin(a) * (i % 5 ? 78 : 66)); g.stroke(); } g.strokeStyle = '#ff7a2a'; g.lineWidth = 8; g.beginPath(); g.moveTo(100, 100); g.lineTo(100 + 70 * Math.cos(x * 90), 100 + 70 * Math.sin(x * 90)); g.stroke(); g.fillStyle = '#555'; g.beginPath(); g.arc(100, 100, 12, 0, 7); g.fill(); })); at(d, x, y, 0.0135, 0, 0, 0, w); }
      for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) put(w, key(0.016, 0.0085, r === 1 ? 0x3f78b8 : ICE), 0.055 - i * 0.021, 0.013 - r * 0.019); for (let i = 0; i < 3; i++) put(w, tog(), -0.05 - i * 0.019, -0.006);
      put(w, guard(), 0.062, -0.078); put(w, guard(), 0.034, -0.078); put(w, knob(0.013), -0.004, -0.076); put(w, knob(0.013), -0.044, -0.076); for (let i = 0; i < 5; i++) put(w, tog(), 0.066 - i * 0.022, -0.122);
    } else { // keypad, caution lights, knobs
      for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) put(w, key(0.012, 0.0125, ICE), -0.075 + i * 0.017, 0.106 - r * 0.0185); [[RED, 1], [0xffb42e, 1], [0x5b4a22, 0], [0x54e08a, 1], [0x2a4a38, 0], [0x5b2420, 0]].forEach(([c, on], i) => put(w, key(0.024, 0.0125, c, on), 0.012 + (i % 2) * 0.03, 0.106 - (i >> 1) * 0.0185));
      for (let i = 0; i < 3; i++) put(w, knob(0.0125), -0.062 + i * 0.036, -0.008); for (let i = 0; i < 2; i++) put(w, key(0.013, 0.042, ICE), 0.056 + i * 0.022, -0.006); for (let i = 0; i < 6; i++) put(w, tog(), -0.074 + i * 0.024, -0.072); for (let i = 0; i < 4; i++) put(w, key(0.02, 0.0095, i === 2 ? 0xffb42e : ICE, i === 2), -0.068 + i * 0.027, -0.112); put(w, guard(0x3a3d44), 0.05, -0.114); } }
  // centre pedestal: hunt selector, dial, eject handle
  const B = new THREE.Group(); at(B, 0, -0.69, -0.575, -0.9, 0, 0, C); at(plate([[-0.075, 0.13], [0.075, 0.13], [0.082, 0.1], [0.082, -0.15], [-0.082, -0.15], [-0.082, 0.1]], 0.14, GUN2, 0.002), 0, 0, -0.1445, 0, 0, 0, B);
  refs.ped = at(mfd(0.095, 0.052, o.ped), 0, 0.083, 0.004, 0, 0, 0, B).userData.screen; refs.ped.userData.dyn = 1; put(B, knob(0.025), 0, 0.012); for (const s of [-1, 1]) { put(B, key(0.018, 0.013, ICE), s * 0.055, 0.026); put(B, key(0.018, 0.013, s > 0 ? 0xffb42e : ICE, s > 0), s * 0.055, 0.004); put(B, tog(), s * 0.058, -0.022); put(B, tog(), s * 0.034, -0.03); } screws(B, [[-0.072, 0.118], [0.072, 0.118], [-0.072, -0.052], [0.072, -0.052]]);
  const st = cv(256, 32, (g) => { for (let i = -1; i < 9; i++) { g.fillStyle = i % 2 ? '#15161b' : '#eeb124'; g.beginPath(); g.moveTo(i * 32, 32); g.lineTo(i * 32 + 32, 32); g.lineTo(i * 32 + 48, 0); g.lineTo(i * 32 + 16, 0); g.fill(); } }); st.wrapS = THREE.RepeatWrapping; st.repeat.set(3, 1);
  const E = new THREE.Group(); at(E, 0, -0.1, 0.004, 0.75, 0, 0, B); at(box(0.12, 0.045, 0.03, BLK, 0.005), 0, 0, 0, 0, 0, 0, E); const EH = refs.eject = new THREE.Group(); EH.userData.dyn = 1; E.add(EH); const path = new THREE.CatmullRomCurve3([[-0.05, -0.06, 0], [-0.05, -0.005, 0], [-0.053, 0.03, 0], [-0.04, 0.058, 0], [0.04, 0.058, 0], [0.053, 0.03, 0], [0.05, -0.005, 0], [0.05, -0.06, 0]].map(vec)); EH.add(outlined(new THREE.TubeGeometry(path, 32, 0.0095, 6), new THREE.MeshToonMaterial({ map: st, gradientMap: G3 }), 0.0015));
  // foot well, rudder pedals
  at(plate([[-0.75, -0.6], [0.75, -0.6], [0.75, 0.37], [-0.75, 0.37]], 0.02, 0x17181c), 0, -0.75, -0.95, 0, 0, 0, C); at(box(1.4, 0.03, 1.4, 0x17181c, 0.004), 0, -1.12, -0.3, 0, 0, 0, C); for (const s of [-1, 1]) { q = new THREE.Group(); at(q, s * 0.2, -0.86, -0.78, -0.6, 0, 0, C); at(plate(cham(0.065, 0.1, 0.015), 0.014, GUN2), 0, 0, 0, 0, 0, 0, q); for (let i = 0; i < 6; i++) at(box(0.1, 0.009, 0.008, GUN3, 0.002, 0.0008), 0, -0.07 + i * 0.028, 0.018, 0, 0, 0, q); }
  // side consoles: stepped, rows of hardware, light strips
  for (const s of [-1, 1]) { at(plate([[-0.115, 0], [0.115, 0], [0.115, 0.2], [0.095, 0.225], [-0.115, 0.225]].map(([x, y]) => [x * -s, y]).sort((a, b) => 0), 1.15, GUN2, 0.002), s * 0.49, -0.88, -0.63, 0, 0, 0, C); const T = new THREE.Group(); at(T, s * 0.49, -0.6545, 0, -Math.PI / 2, 0, 0, C); // T: x across, y = -z
    for (const [y0, y1, c] of [[0.44, 0.6, GUN], [0.22, 0.425, GUN3], [-0.02, 0.205, GUN], [-0.3, -0.035, GUN]]) at(plate([[-0.1, y0], [0.1, y0], [0.1, y1], [-0.1, y1]], 0.004, c, 0.0012, 0.002), 0, 0, -0.002, 0, 0, 0, T); screws(T, [[-0.092, 0.59], [0.092, 0.59], [-0.092, 0.195], [0.092, 0.195], [-0.092, -0.01], [0.092, -0.01]]);
    put(T, key(0.014, 0.09, ICE, 1), s * -0.085, 0.13); put(T, key(0.014, 0.09, ICE, 1), s * -0.085, 0.03); for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) put(T, rnd() < 0.55 ? tog() : rnd() < 0.4 ? knob(0.009) : key(0.016, 0.012, rnd() < 0.2 ? 0xffb42e : ICE), s * (-0.05 + i * 0.038), 0.17 - r * 0.045); lines(T, [[0.005, 0.148, 0.15, 0.0012], [0.005, 0.058, 0.15, 0.0012]]);
    // seat bolsters
    at(outlined(new RoundedBoxGeometry(0.2, 0.16, 0.42, 2, 0.045), toon(SEAT), 0.0022), s * 0.48, -0.64, 0.23, 0, 0, 0, C); at(outlined(new RoundedBoxGeometry(0.27, 0.17, 0.62, 2, 0.06), toon(SEAT), 0.0022), s * 0.165, -0.8, -0.03, 0.12, s * -0.04, 0, C); for (const z of [0.03, -0.13]) at(box(0.2, 0.004, 0.006, 0x3c4049, 0.001, 0.0006), s * 0.165, -0.712 + z * -0.12, z, 0.12, 0, 0, C); }
  at(outlined(new RoundedBoxGeometry(0.1, 0.12, 0.4, 1, 0.03), toon(0x3c4049), 0.002), 0, -0.84, 0.1, 0, 0, 0, C);
  refs.stickL = at(stick(-1, o.btnL), -0.47, -0.5, -0.33, o.tiltL?.[0] || 0, 0.06, o.tiltL?.[1] || 0, C); refs.stickR = at(stick(1, o.btnR), 0.47, -0.5, -0.33, o.tiltR?.[0] || 0, -0.06 + (o.tiltR?.[2] || 0), o.tiltR?.[1] || 0, C);
  // loading lever (left) and power lever (right), either side of the pedestal end of each console
  const LL = new THREE.Group(); at(LL, -0.43, -0.65, -0.53, 0, 0, 0, C); at(box(0.05, 0.016, 0.15, BLK, 0.004), 0, 0.004, 0, 0, 0, 0, LL); const LM = refs.load = hinge(LL); for (const x of [-0.016, 0.016]) LM.g.add(between((l) => box(0.007, l, 0.016, GUN, 0.002, SK), [x, 0, 0.02], [x, 0.1, -0.025])); at(box(0.062, 0.028, 0.03, YEL, 0.007, 0.0015), 0, 0.106, -0.028, -0.4, 0, 0, LM.g); at(box(0.064, 0.007, 0.032, BLK, 0.002, 0.0006), 0, 0.106, -0.028, -0.4, 0, 0, LM.g);
  const PL = new THREE.Group(); at(PL, 0.43, -0.65, -0.53, 0, 0, 0, C); at(box(0.07, 0.016, 0.12, BLK, 0.004), 0, 0.004, 0, 0, 0, 0, PL); const PM = refs.power = hinge(PL); for (const x of [-0.024, 0.024]) PM.g.add(between((l) => cyl(0.005, 0.005, l, 0x9aa1ad, 10, SK), [x, 0.01, 0.02], [x, 0.082, -0.02])); at(outlined(new THREE.CapsuleGeometry(0.0115, 0.06, 5, 12), toon(0xd22f27), 0.0015), 0, 0.086, -0.022, 0, 0, Math.PI / 2, PM.g);
  // charm
  const bird = cv(400, 300, (g) => { g.lineJoin = 'round'; const b = new Path2D('M380 92 L330 78 Q300 40 256 56 Q222 70 206 110 L120 150 L14 236 L40 248 L150 206 Q220 236 282 190 Q326 150 326 104 Z'); g.strokeStyle = '#e8c48a'; g.lineWidth = 20; g.stroke(b); g.fillStyle = '#1b2036'; g.fill(b); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(258, 168, 46, 30, -0.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(180, 152, 40, 13, -0.45, 0, 7); g.fill(); g.fillStyle = '#2f6fd0'; g.beginPath(); g.moveTo(130, 176); g.lineTo(34, 236); g.lineTo(140, 196); g.fill(); g.fillStyle = '#f0b429'; g.beginPath(); g.moveTo(382, 92); g.lineTo(326, 76); g.lineTo(326, 104); g.fill(); });
  const ch = new THREE.Group(); ch.userData.dyn = 1; refs.charm = ch; at(ch, -0.455, 0.35, -0.53, 0, 0.25, o.swing || 0.14, C); at(cyl(0.001, 0.001, 0.1, 0xffffff, 5, 0.0005), 0, -0.05, 0, 0, 0, 0, ch); at(new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.056), new THREE.MeshBasicMaterial({ map: bird, alphaTest: 0.5, side: THREE.DoubleSide })), 0, -0.122, 0, 0, 0, 0, ch);
  return C;
}
// ---- the mecha outside the glass, metres (12 m machine): both hands on the rifle, shoulders, chest, head above
const HULL = 0xd9dbd8, HUL2 = 0xaeb3b6, MB = 0x2b3f6b, MD = 0x3a3e48, MR = 0xb8342a;
export const ARM = 3.5;
export function mechaParts() {
  const k = 0.016, b = (...a) => box(...a), R = new THREE.Group(), torso = new THREE.Group(), l = ARM; let A = torso;
  // rifle: long, layered, scope on top
  at(b(0.46, 0.62, 2.3, MD, 0.05, k), 0, 0, -0.2, 0, 0, 0, R); at(b(0.5, 0.3, 1.5, MB, 0.05, k), 0, 0.1, -0.35, 0, 0, 0, R); at(b(0.36, 0.42, 1.5, GUN2, 0.05, k), 0, -0.04, -1.9, 0, 0, 0, R); for (let i = 0; i < 6; i++) at(b(0.4, 0.07, 0.09, BLK, 0.01, 0.008), 0, 0.1, -1.35 - i * 0.2, 0, 0, 0, R); at(cyl(0.1, 0.1, 2.4, 0x6d737e, 14, k), 0, 0.03, -3.7, Math.PI / 2, 0, 0, R); at(cyl(0.16, 0.16, 0.7, GUN2, 10, k), 0, 0.03, -4.8, Math.PI / 2, 0, 0, R); for (let i = 0; i < 3; i++) at(b(0.36, 0.06, 0.08, BLK, 0.01, 0.006), 0, 0.03, -4.6 - i * 0.17, 0, 0, 0, R);
  at(b(0.24, 0.12, 1.5, GUN3, 0.02, k), 0, 0.38, -0.4, 0, 0, 0, R); at(cyl(0.15, 0.17, 0.9, GUN2, 14, k), 0, 0.57, -0.45, Math.PI / 2, 0, 0, R); at(cyl(0.12, 0.12, 0.02, 0x6fd3ff, 14, 0.005), 0, 0.57, 0.02, Math.PI / 2, 0, 0, R); at(b(0.3, 1.0, 0.5, GUN2, 0.05, k), 0, -0.72, -0.55, 0.2, 0, 0, R); at(b(0.28, 0.7, 0.34, BLK, 0.06, k), 0, -0.6, 0.45, -0.3, 0, 0, R); at(b(0.34, 0.5, 1.2, MD, 0.06, k), 0, -0.12, 1.45, 0, 0, 0, R); at(b(0.52, 0.07, 0.5, MR, 0.02, 0.008), 0, 0.16, 0.5, 0, 0, 0, R); at(b(0.26, 0.4, 0.3, BLK, 0.05, k), 0, -0.34, -1.5, 0, 0, 0, R);
  const fist = (x, y, z, s, par) => { const f = new THREE.Group(); at(f, x, y, z, 0, 0, 0, par); at(b(0.2, 0.62, 0.62, MD, 0.06, k), s * 0.3, 0, 0.05, 0, 0, 0, f); at(b(0.12, 0.5, 0.5, HUL2, 0.04, k), s * 0.42, 0.02, 0.05, 0, 0, 0, f); for (let i = 0; i < 4; i++) at(b(0.56, 0.135, 0.18, 0x6d737e, 0.03, 0.011), s * 0.04, 0.23 - i * 0.155, -0.3, 0, 0, 0, f); };
  fist(0, -0.52, 0.45, 1, R); const fistL = new THREE.Group(); fist(0, 0.06, 0, -1, fistL); // left hand is on its own, it can let go
  const upper = () => { const g = new THREE.Group(); at(b(0.7, 0.75, l * 0.8, HUL2, 0.1, k), 0, 0, l * 0.45, 0, 0, 0, g); at(cyl(0.42, 0.42, 0.95, MD, 18, k), 0, 0, l, 0, 0, Math.PI / 2, g); return g; };
  const fore = () => { const g = new THREE.Group(); at(b(0.8, 0.78, l * 0.72, HULL, 0.12, k), 0, 0, l * 0.45, 0, 0, 0, g); at(b(0.84, 0.16, l * 0.4, MB, 0.04, k), 0, 0.33, l * 0.42, 0, 0, 0, g); at(b(0.3, 0.1, l * 0.3, MR, 0.03, 0.01), 0, 0.42, l * 0.42, 0, 0, 0, g); at(b(0.86, 0.5, 0.18, HUL2, 0.05, k), 0, 0, l * 0.74, 0, 0, 0, g); for (let i = 0; i < 3; i++) at(b(0.82, 0.04, 0.09, BLK, 0.01, 0.005), 0, 0.12 - i * 0.12, l * 0.2, 0, 0, 0, g); at(cyl(0.26, 0.26, 0.5, MD, 14, k), 0, 0, l * 0.84, Math.PI / 2, 0, 0, g); return g; };
  at(b(3.2, 0.5, 1.5, HULL, 0.12, k), 0, -1.55, -1.95, 0.18, 0, 0, A); at(b(1.0, 0.1, 1.2, MB, 0.03, k), 0, -1.27, -2.0, 0.18, 0, 0, A); for (const s of [-1, 1]) { at(b(0.8, 0.12, 0.7, BLK, 0.03, k), s * 1.05, -1.3, -2.05, 0.18, 0, 0, A); at(b(1.7, 1.5, 2.1, HULL, 0.22, k), s * 2.95, -0.35, 0.2, 0, 0, s * -0.12, A); at(b(1.74, 0.3, 1.3, MB, 0.06, k), s * 2.98, 0.2, 0.2, 0, 0, s * -0.12, A); at(b(0.5, 0.34, 0.1, 0xffb42e, 0.03, k), s * 2.95, -0.2, -0.87, 0, 0, s * -0.12, A); }
  return { rifle: R, fistL, upperL: upper(), upperR: upper(), foreL: fore(), foreR: fore(), torso };
}
export function head() { // seen from under the chin through the canopy
  const H = new THREE.Group(), k = 0.012, b = (...a) => box(...a), pl = (pts, d, c, kk = k) => plate(pts, d, c, kk, 0.02), dn = (o, y, z, rx = 0) => at(o, 0, y, z, Math.PI / 2 + rx, 0, 0, H); at(H, 0, 2.5, -1.15); // shape y = -z after dn(): forward
  const m = (a) => [...a, ...a.slice().reverse().map(([x, y]) => [-x, y])];
  // neck, well behind: rings and two pistons
  H.add(between((l) => cyl(0.24, 0.27, l, GUN2, 18, k), [0, -0.05, 0.75], [0, -0.95, 1.35])); for (let i = 0; i < 5; i++) { const t = i / 5; const r = cyl(0.29, 0.29, 0.06, BLK, 18, 0.008); r.rotation.x = 0.59; r.position.set(0, -0.1 - t * 0.8, 0.79 + t * 0.53); H.add(r); } for (const s of [-1, 1]) { H.add(between((l) => cyl(0.05, 0.05, l, 0x8e949e, 10, 0.008), [s * 0.38, 0.05, 0.55], [s * 0.42, -0.9, 1.2])); H.add(between((l) => cyl(0.075, 0.075, l, MB, 10, 0.008), [s * 0.4, -0.45, 0.88], [s * 0.42, -0.9, 1.2])); }
  dn(pl(m([[0.5, -0.8], [0.68, -0.45], [0.66, 0.15], [0.5, 0.55], [0.3, 0.7]]), 0.8, HULL), 0.75, 0); // skull underside
  dn(pl(m([[0.42, -0.62], [0.52, -0.3], [0.46, 0.2], [0.34, 0.42]]), 0.06, GUN2), 0.02, 0); // dark recess round the jaw
  dn(pl(m([[0.2, -0.25], [0.34, -0.05], [0.31, 0.42], [0.2, 0.68], [0.1, 0.78]]), 0.26, HUL2), 0.06, -0.12, -0.14); // jaw
  dn(pl(m([[0.13, 0.0], [0.17, 0.12], [0.1, 0.34], [0.05, 0.4]]), 0.1, MR, 0.009), -0.2, -0.52, -0.2); // chin
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) at(b(0.13, 0.03, 0.035, BLK, 0.008, 0.004), s * 0.17, -0.185 + i * 0.004, -0.02 - i * 0.085, 0, 0, 0, H);
    at(b(0.17, 0.6, 0.86, MB, 0.06, k), s * 0.66, 0.2, -0.1, 0.08, s * 0.14, s * 0.1, H); at(b(0.06, 0.3, 0.5, HULL, 0.03, 0.009), s * 0.77, 0.16, -0.12, 0.08, s * 0.14, s * 0.1, H); at(cyl(0.19, 0.19, 0.16, GUN, 20, k), s * 0.76, 0.22, 0.42, 0, 0, Math.PI / 2, H); at(cyl(0.1, 0.1, 0.2, 0xd8a02c, 16, 0.008), s * 0.77, 0.22, 0.42, 0, 0, Math.PI / 2, H);
    at(b(0.3, 0.1, 0.05, 0x111318, 0.02, 0.008), s * 0.21, 0.22, -0.82, 0.3, s * -0.35, 0, H); const ey = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.03), new THREE.MeshBasicMaterial({ color: 0x8dffc4 })); at(ey, s * 0.21, 0.2, -0.85, 0.3, s * -0.35, 0, H);
    H.add(between((l) => outlined(new THREE.CylinderGeometry(0.012, 0.055, l, 4), toon(HULL), 0.009), [s * 0.74, 0.35, 0.35], [s * 1.5, 1.35, -0.1])); H.add(between((l) => outlined(new THREE.CylinderGeometry(0.01, 0.035, l, 4), toon(MR), 0.007), [s * 0.78, 0.28, 0.48], [s * 1.3, 0.75, 0.5])); at(b(0.07, 0.05, 0.42, 0x8e949e, 0.02, 0.007), s * 0.4, 0.0, 0.18, 0, s * 0.1, 0, H); }
  at(b(1.0, 0.1, 0.34, HULL, 0.035, k), 0, 0.42, -0.86, 0.35, 0, 0, H); at(b(0.13, 0.34, 0.5, MR, 0.035, k), 0, 0.62, -0.75, 0, 0, 0, H); return H;
}
