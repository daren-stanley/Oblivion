// Every place there is to look at, as plain data: change a sky here, not in the shaders. Angles are degrees: right of straight ahead, and up.
// sky.mix: size of the clouds, how much cloud, strength of the galaxy's band, dust. size: half the width of a body as seen from here.
// tier: orbit (now), system (interplanetary engines), galaxy (warp). lib/scenery.js builds them.
export const TIERS = { orbit: 'Earth orbit', system: 'Solar system', galaxy: 'The galaxy' };

const NIGHT = { deep: 0x0a1526, mid: 0x1f4a5e, hot: 0xe8a566, accent: 0x5fb0a8 };
const EARTH = { face: [8, 16, 18], tilt: [15, 17] };
export const PLACES = {
  // ---------- Earth orbit ----------
  // The names in this group are those of the colonies in lib/colonies.js, so every call for help has its own sky
  home: { tier: 'orbit', name: 'Low orbit', line: 'What is left of Earth, with the wound still burning.',
    sky: { ...NIGHT, seed: [2, 5, 1], band: [118, 48], core: [54, 26], mix: [1.25, 0.06, 1, 1] }, sun: { at: [60, 13], size: 3.4, color: 0xffe0b0 },
    earth: { ...EARTH, at: [-12, -25], size: 27 }, moon: { at: [-34, 26], size: 2.6 }, gate: { at: [33, 13], size: 6.5, turn: [0.2, 0.7, 0.1] }, hulks: 5 },
  allotment: { tier: 'orbit', name: 'High orbit', line: 'Far enough out to see the whole ring of rubble.',
    sky: { deep: 0x0d1a1c, mid: 0x2f5a45, hot: 0xf0cf7a, accent: 0x9fc46a, seed: [8, 1, 4], band: [60, 30], core: [-40, 16], mix: [1.1, 0.1, 0.9, 0.9] }, sun: { at: [-62, 20], size: 3.4, color: 0xfff0c4 },
    earth: { face: [-20, 24, 10], tilt: [24, -10], at: [16, -13], size: 17 }, moon: { at: [-24, 9], size: 1.7 }, hulks: 2 },
  bonfire: { tier: 'orbit', name: 'Inside the ring', line: 'Bits of continent, going round and round.',
    sky: { deep: 0x1a0f18, mid: 0x4a2630, hot: 0xe89a60, accent: 0xb05a3c, seed: [3, 9, 6], band: [100, 62], core: [34, 24], mix: [1.35, 0.0, 0.9, 1] }, sun: { at: [70, 9], size: 3.6, color: 0xffcf96 },
    earth: { face: [-6, 4, 24], tilt: [8, 6], at: [-46, -14], size: 27 }, rocks: 1, hulks: 3 },
  foundry: { tier: 'orbit', name: 'Night side', line: 'The Sun is behind the Earth, and the cracks do the lighting.',
    sky: { deep: 0x0b0d22, mid: 0x2c2c66, hot: 0xd98a8a, accent: 0x7a78d8, seed: [6, 2, 8], band: [80, 40], core: [60, 30], mix: [1.2, 0.05, 1, 1] }, sun: { at: [6, 5], size: 3.6, color: 0xffd2a0 }, light: { from: [70, 40], key: 0xffc9a0 },
    earth: { face: [-30, 10, 0], tilt: [14, -16], at: [3, -13], size: 21 }, moon: { at: [-44, 18], size: 2.2 }, hulks: 3 },
  halfway: { tier: 'orbit', name: 'Halfway to the Moon', line: 'The old Warp Gate, close enough to count the bolts.',
    sky: { deep: 0x0a1224, mid: 0x2a3f74, hot: 0xf2b98a, accent: 0x6f9be0, seed: [1, 7, 3], band: [140, 50], core: [-50, 28], mix: [1.2, 0.07, 1, 1] }, sun: { at: [-70, 24], size: 3.3, color: 0xfff0d8 },
    earth: { ...EARTH, at: [38, -12], size: 9 }, moon: { at: [-36, -9], size: 8 }, gate: { at: [2, 10], size: 20, turn: [0.12, -0.55, 0.3] }, hulks: 4 },
  reading: { tier: 'orbit', name: 'The quiet dark', line: 'Nothing in the way. The whole galaxy, standing on its edge.',
    sky: { deep: 0x070b16, mid: 0x24365a, hot: 0xffc78e, accent: 0x7ab4d8, seed: [4, 4, 9], band: [112, 28], core: [-8, 13], mix: [1.5, 0.02, 1.5, 1.25] }, sun: { at: [96, 30], size: 3, color: 0xfff2dd },
    earth: { ...EARTH, at: [34, -16], size: 4 }, moon: { at: [-32, -14], size: 1.2 } },
  property: { tier: 'orbit', name: 'Over the Moon', line: 'Earthrise. It used to be blue.',
    sky: { deep: 0x0b101c, mid: 0x33425a, hot: 0xe6c3a4, accent: 0x88a0b8, seed: [9, 3, 2], band: [70, 55], core: [40, 34], mix: [1.2, 0.04, 0.9, 1] }, sun: { at: [-66, 16], size: 3.4, color: 0xfff4e2 },
    earth: { ...EARTH, at: [14, 8], size: 10 }, moon: { at: [-4, -62], size: 56 } },

  // ---------- the solar system ----------
  mars: { tier: 'system', name: 'Mars', line: 'Rust, dust and the biggest canyon anyone has.',
    sky: { deep: 0x140f1a, mid: 0x5a3038, hot: 0xffb27a, accent: 0xb8705a, seed: [12, 3, 5], band: [115, 40], core: [50, 26], mix: [1.2, 0.08, 1, 1] }, sun: { at: [58, 16], size: 2.6, color: 0xffe4c0 },
    planets: [{ kind: 2, colors: [0x8a3f22, 0xc9733f, 0x5a2c20, 0xf2e6dc], seed: [3, 1, 2], at: [-16, -20], size: 27, air: 0.7, day: 0xf0b48a, dusk: 0x7fa4d0, bump: 6 }, { kind: 0, colors: [0x5a5048, 0x77695c, 0x9a8a7a, 0], seed: [5, 5, 1], at: [-40, 24], size: 1.6, bump: 6 }], hulks: 1 },
  belt: { tier: 'system', name: 'The Belt', line: 'Mountains with nothing under them.',
    sky: { deep: 0x101410, mid: 0x4a4a34, hot: 0xffd890, accent: 0x9a9a5c, seed: [15, 2, 7], band: [95, 60], core: [20, 12], mix: [1.3, 0.12, 0.9, 1] }, sun: { at: [26, 14], size: 1.9, color: 0xfff0cc }, light: { from: [60, 34] },
    planets: [{ kind: 0, colors: [0x4a4640, 0x6a635a, 0x9a9184, 0], seed: [2, 8, 3], at: [-30, -14], size: 20, bump: 9 }], rocks: 2 },
  jupiter: { tier: 'system', name: 'Jupiter', line: 'A storm older than every country there ever was.',
    sky: { deep: 0x120f1e, mid: 0x46345a, hot: 0xffc48e, accent: 0xa07a9a, seed: [18, 6, 1], band: [130, 45], core: [60, 30], mix: [1.15, 0.05, 1, 1] }, sun: { at: [64, 12], size: 1.5, color: 0xfff2dc },
    planets: [{ kind: 1, colors: [0xe6cfae, 0xa8673f, 0xf6ead6, 0xc24f2c], seed: [1, 1, 1], at: [-20, -14], size: 38, air: 0.45, day: 0xffd9a8, dusk: 0xd0603a, bump: 3, lean: [0.1, -0.5, 0.12] }, { kind: 3, colors: [0xd8b84a, 0xc98a35, 0xf0e2a0, 0x6a2a12], seed: [7, 2, 2], at: [26, 10], size: 2.6, glow: 0xff5a18, bump: 5 }, { kind: 3, colors: [0xc8d2d8, 0xe8eef0, 0xaab8c0, 0x8a5a44], seed: [4, 9, 2], at: [-44, 30], size: 1.4, bump: 4 }] },
  saturn: { tier: 'system', name: 'Saturn', line: 'You can hear people stop talking.',
    sky: { deep: 0x0d121e, mid: 0x2f4666, hot: 0xffdca0, accent: 0x7aa0b8, seed: [21, 4, 4], band: [60, 42], core: [-48, 26], mix: [1.2, 0.05, 1, 1] }, sun: { at: [-58, 22], size: 1.3, color: 0xfff4e0 },
    planets: [{ kind: 1, colors: [0xe8d3a2, 0xc9a870, 0xf4e8c8, 0xb89058], seed: [6, 1, 9], at: [10, -12], size: 19, air: 0.4, day: 0xffe6b8, dusk: 0xc07a48, bump: 1.5, lean: [0.34, 0.2, -0.36], ring: { inner: 1.28, outer: 2.35, color: 0xd9c39a, color2: 0x9a8468, opacity: 0.95 } }, { kind: 3, colors: [0xdfe8ee, 0xf6fbff, 0xc0d0dc, 0x7aa0c0], seed: [3, 3, 1], at: [36, 14], size: 1.8, bump: 4 }] },
  neptune: { tier: 'system', name: 'Neptune', line: 'The last porch light before the road runs out.',
    sky: { deep: 0x060c1c, mid: 0x123c6a, hot: 0xa8d8ff, accent: 0x3a8ac0, seed: [24, 8, 2], band: [105, 35], core: [36, 22], mix: [1.3, 0.06, 1.2, 1] }, sun: { at: [40, 24], size: 0.8, color: 0xf0f8ff }, light: { from: [58, 30], key: 0xe0ecff },
    planets: [{ kind: 1, colors: [0x2f63c8, 0x1f3f9a, 0x9ac8f4, 0x16286a], seed: [2, 7, 7], at: [-18, -16], size: 25, air: 0.9, day: 0x6aa8ff, dusk: 0x4060c0, bump: 2, lean: [0.2, 0, 0.45], ring: { inner: 1.7, outer: 2.2, color: 0x6a7a90, color2: 0x3a4658, opacity: 0.22 } }] },

  // ---------- the galaxy ----------
  nursery: { tier: 'galaxy', name: 'The Nursery', line: 'Where stars are made. Mind the noise.',
    sky: { deep: 0x1a0d2a, mid: 0x9a2f5e, hot: 0xffd0a0, accent: 0xff7a8a, seed: [31, 2, 6], band: [90, 70], core: [8, 14], mix: [1.05, 0.3, 0.8, 1.2] }, sun: { at: [12, 17], size: 2.4, color: 0xffe8f0 }, light: { from: [40, 38], key: 0xffe2dc },
    planets: [{ kind: 3, colors: [0x3a2a48, 0x5a3a5e, 0x8a6a8a, 0xffa070], seed: [8, 3, 3], at: [-34, -22], size: 19, glow: 0xff5a30, air: 0.6, day: 0xff9ab0, dusk: 0xff6a4a, bump: 5 }] },
  hole: { tier: 'galaxy', name: 'The Drain', line: 'Everything ends up here. Keep the engines running.',
    sky: { deep: 0x0b0a14, mid: 0x3a2434, hot: 0xffb070, accent: 0xa85a3a, seed: [34, 7, 1], band: [100, 50], core: [0, 8], mix: [1.2, 0.1, 1.1, 1.1] }, sun: null, light: { from: [16, 30], key: 0xffd0a0 }, hole: { at: [4, 7], size: 34, turn: -0.22 },
    planets: [{ kind: 0, colors: [0x2f2a2c, 0x4a4040, 0x7a6860, 0], seed: [9, 1, 5], at: [-40, -20], size: 11, bump: 9, from: [4, 7] }], rocks: 1 },
  emerald: { tier: 'galaxy', name: 'The Green Lamp', line: 'Two suns and an ocean. Somebody might like it here.',
    sky: { deep: 0x07181c, mid: 0x1a7a70, hot: 0xeaffc0, accent: 0x5af0b8, seed: [37, 5, 3], band: [75, 45], core: [-30, 20], mix: [1.1, 0.16, 0.9, 0.9] }, sun: { at: [-48, 18], size: 3.4, color: 0xffe2b0 }, sun2: { at: [-36, 26], size: 1.4, color: 0xa8d0ff },
    planets: [{ kind: 3, colors: [0x0e4a5e, 0x1a7a78, 0xd8f0e0, 0x2f9a5a], seed: [5, 6, 2], at: [18, -20], size: 26, air: 1, day: 0x9affd8, dusk: 0xffb070, bump: 1.2, ring: { inner: 1.5, outer: 1.9, color: 0xd8fff0, color2: 0x6aa898, opacity: 0.4 }, lean: [0.5, 0, 0.3] }] },
};

// The rest of the galaxy: any whole number is a system that always looks the same. For the warp map, later
export function wild(n) {
  let a = (n * 2654435761) >>> 0; const r = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, R = (x, y) => x + (y - x) * r();
  const hsl = (h, s, l) => { h = ((h % 1) + 1) % 1; const f = (k) => { k = (k + h * 12) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return (f(0) << 16) | (f(8) << 8) | f(4); };
  const h = r(), warm = R(0.03, 0.12), side = r() < 0.5 ? -1 : 1, sunAt = [side * R(30, 62), R(8, 24)], kind = Math.floor(r() * 4), ph = r();
  const colors = [[hsl(ph, 0.12, 0.3), hsl(ph, 0.12, 0.42), hsl(ph, 0.1, 0.6), 0], [hsl(ph, 0.5, 0.72), hsl(ph + 0.06, 0.5, 0.42), hsl(ph, 0.5, 0.9), hsl(ph - 0.08, 0.65, 0.45)], [hsl(ph, 0.55, 0.32), hsl(ph + 0.04, 0.5, 0.52), hsl(ph - 0.05, 0.4, 0.22), 0xf2efe8], [hsl(ph, 0.4, 0.3), hsl(ph + 0.08, 0.4, 0.5), hsl(ph, 0.3, 0.8), hsl(ph + 0.5, 0.6, 0.35)]][kind];
  const ring = r() < 0.4 ? { inner: R(1.3, 1.6), outer: R(1.8, 2.5), color: hsl(ph + 0.05, 0.3, 0.75), color2: hsl(ph, 0.25, 0.45), opacity: R(0.4, 0.95) } : null, air = kind ? R(0.4, 1) : 0;
  const planets = [{ kind, colors, seed: [R(0, 20), R(0, 20), R(0, 20)], at: [-side * R(4, 28), -R(10, 24)], size: ring ? R(15, 22) : R(18, 34), air, day: hsl(ph + 0.02, 0.7, 0.75), dusk: hsl(warm, 0.8, 0.6), bump: kind === 1 ? 2 : 6, lean: [R(-0.4, 0.5), 0, R(-0.6, 0.6)], ring, glow: kind === 3 && r() < 0.4 ? hsl(warm, 1, 0.55) : 0 }];
  if (r() < 0.7) planets.push({ kind: r() < 0.5 ? 0 : 3, colors: [0x6a625c, 0x8a8078, 0xb0a698, 0x5a4a44], seed: [R(0, 9), 1, 2], at: [-side * R(26, 48), R(8, 26)], size: R(1, 4), bump: 6 });
  return { tier: 'galaxy', name: `System ${n}`, line: 'Nobody has been here before.', sky: { deep: hsl(h, 0.45, 0.07), mid: hsl(h + R(-0.06, 0.06), R(0.35, 0.6), R(0.24, 0.36)), hot: hsl(warm, 0.9, 0.78), accent: hsl(h + R(0.08, 0.2) * side, 0.5, 0.55), seed: [R(0, 50), R(0, 50), R(0, 50)], band: [R(40, 140), R(25, 70)], core: [side * R(5, 50), R(8, 30)], mix: [R(1, 1.5), R(0, 0.3), R(0.7, 1.3), R(0.7, 1.2)] },
    sun: { at: sunAt, size: R(1.2, 4), color: hsl(r() < 0.7 ? warm : 0.6, 0.9, 0.85) }, planets, rocks: r() < 0.3 ? 1 : 0 };
}
