// Head, arms, hands and rifle exactly as built for gold-enigma, so the view from the seat and the view from outside are one machine. Metres, 12 m machine.
import * as THREE from 'three';
import { toon, outlined, at, box, cyl, between, plate } from './kit.js';
export const HULL = 0xd9dbd8, HUL2 = 0xaeb3b6, MB = 0x2b3f6b, MD = 0x3a3e48, MR = 0xb8342a;
export const GUN = 0x4a4e57, GUN2 = 0x34373f, GUN3 = 0x212329, BLK = 0x15161a;
export const ARM = 3.5;
export function armParts() {
  const k = 0.016, b = (...a) => box(...a), R = new THREE.Group(), l = ARM;
  // rifle: long, layered, scope on top
  at(b(0.46, 0.62, 2.3, MD, 0.05, k), 0, 0, -0.2, 0, 0, 0, R); at(b(0.5, 0.3, 1.5, MB, 0.05, k), 0, 0.1, -0.35, 0, 0, 0, R); at(b(0.36, 0.42, 1.5, GUN2, 0.05, k), 0, -0.04, -1.9, 0, 0, 0, R); for (let i = 0; i < 6; i++) at(b(0.4, 0.07, 0.09, BLK, 0.01, 0.008), 0, 0.1, -1.35 - i * 0.2, 0, 0, 0, R); at(cyl(0.1, 0.1, 2.4, 0x6d737e, 14, k), 0, 0.03, -3.7, Math.PI / 2, 0, 0, R); at(cyl(0.16, 0.16, 0.7, GUN2, 10, k), 0, 0.03, -4.8, Math.PI / 2, 0, 0, R); for (let i = 0; i < 3; i++) at(b(0.36, 0.06, 0.08, BLK, 0.01, 0.006), 0, 0.03, -4.6 - i * 0.17, 0, 0, 0, R);
  at(b(0.24, 0.12, 1.5, GUN3, 0.02, k), 0, 0.38, -0.4, 0, 0, 0, R); at(cyl(0.15, 0.17, 0.9, GUN2, 14, k), 0, 0.57, -0.45, Math.PI / 2, 0, 0, R); at(cyl(0.12, 0.12, 0.02, 0x6fd3ff, 14, 0.005), 0, 0.57, 0.02, Math.PI / 2, 0, 0, R); at(b(0.3, 1.0, 0.5, GUN2, 0.05, k), 0, -0.72, -0.55, 0.2, 0, 0, R); at(b(0.28, 0.7, 0.34, BLK, 0.06, k), 0, -0.6, 0.45, -0.3, 0, 0, R); at(b(0.34, 0.5, 1.2, MD, 0.06, k), 0, -0.12, 1.45, 0, 0, 0, R); at(b(0.52, 0.07, 0.5, MR, 0.02, 0.008), 0, 0.16, 0.5, 0, 0, 0, R); at(b(0.26, 0.4, 0.3, BLK, 0.05, k), 0, -0.34, -1.5, 0, 0, 0, R);
  const fist = (x, y, z, s, par) => { const f = new THREE.Group(); at(f, x, y, z, 0, 0, 0, par); at(b(0.2, 0.62, 0.62, MD, 0.06, k), s * 0.3, 0, 0.05, 0, 0, 0, f); at(b(0.12, 0.5, 0.5, HUL2, 0.04, k), s * 0.42, 0.02, 0.05, 0, 0, 0, f); for (let i = 0; i < 4; i++) at(b(0.56, 0.135, 0.18, 0x6d737e, 0.03, 0.011), s * 0.04, 0.23 - i * 0.155, -0.3, 0, 0, 0, f); };
  const fistR = new THREE.Group(); fist(0, 0, 0, 1, fistR); const fistL = new THREE.Group(); fist(0, 0.06, 0, -1, fistL); // left hand is on its own, it can let go
  const upper = () => { const g = new THREE.Group(); at(b(0.7, 0.75, l * 0.8, HUL2, 0.1, k), 0, 0, l * 0.45, 0, 0, 0, g); at(cyl(0.42, 0.42, 0.95, MD, 18, k), 0, 0, l, 0, 0, Math.PI / 2, g); return g; };
  const fore = () => { const g = new THREE.Group(); at(b(0.8, 0.78, l * 0.72, HULL, 0.12, k), 0, 0, l * 0.45, 0, 0, 0, g); at(b(0.84, 0.16, l * 0.4, MB, 0.04, k), 0, 0.33, l * 0.42, 0, 0, 0, g); at(b(0.3, 0.1, l * 0.3, MR, 0.03, 0.01), 0, 0.42, l * 0.42, 0, 0, 0, g); at(b(0.86, 0.5, 0.18, HUL2, 0.05, k), 0, 0, l * 0.74, 0, 0, 0, g); for (let i = 0; i < 3; i++) at(b(0.82, 0.04, 0.09, BLK, 0.01, 0.005), 0, 0.12 - i * 0.12, l * 0.2, 0, 0, 0, g); at(cyl(0.26, 0.26, 0.5, MD, 14, k), 0, 0, l * 0.84, Math.PI / 2, 0, 0, g); return g; };
  return { rifle: R, fistR, fistL, upperL: upper(), upperR: upper(), foreL: fore(), foreR: fore() };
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
