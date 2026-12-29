// Paints skies and planets once, on the graphics chip, into cube maps. Drawing them afterwards costs one or two texture reads
// per pixel, which a Quest 3S can afford; the noise that makes them would be far too slow to run every frame.
import * as THREE from 'three';

export const NOISE = /* glsl */`
vec3 h33(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float gn(vec3 p) { // smooth noise, about -0.5 to 0.5
  vec3 i = floor(p), f = p - i, u = f * f * f * (f * (f * 6. - 15.) + 10.);
  #define G(o) dot(h33(i + o) * 2. - 1., f - o)
  return mix(mix(mix(G(vec3(0)), G(vec3(1,0,0)), u.x), mix(G(vec3(0,1,0)), G(vec3(1,1,0)), u.x), u.y),
             mix(mix(G(vec3(0,0,1)), G(vec3(1,0,1)), u.x), mix(G(vec3(0,1,1)), G(vec3(1)), u.x), u.y), u.z);
}
const mat3 TURN = mat3(0., .8, .6, -.8, .36, -.48, -.6, -.48, .64);
float fbm(vec3 p, int n) { float a = .5, s = 0.; for (int i = 0; i < 9; i++) { if (i >= n) break; s += a * gn(p); p = TURN * p * 2.03 + 1.7; a *= .5; } return s * 1.9; }
float ridge(vec3 p, int n) { float a = .5, s = 0.; for (int i = 0; i < 8; i++) { if (i >= n) break; s += a * (1. - min(1., abs(gn(p)) * 3.4)); p = TURN * p * 2.1 + 3.1; a *= .5; } return s; }
vec3 warp3(vec3 p, int n) { return vec3(fbm(p, n), fbm(p + 5.2, n), fbm(p - 9.7, n)); }
vec2 cells(vec3 p) { // distances to the nearest and second nearest point of a random lattice
  vec3 i = floor(p), f = p - i; vec2 d = vec2(9.);
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 o = vec3(x, y, z), r = o + h33(i + o) - f; float q = dot(r, r); if (q < d.x) d = vec2(q, d.x); else if (q < d.y) d.y = q; }
  return sqrt(d);
}`;

// ---------- skies: nebula, dust and the galaxy's band. The stars themselves are points, so that they stay sharp ----------
const SKY = /* glsl */`
uniform vec3 deep, mid, hot, accent, seed, band, core; uniform vec4 mixr; // mixr: billow size, how much cloud, band strength, dust
vec4 paint(vec3 d) {
  vec3 q = d * mixr.x + seed, w = warp3(q, 4);
  float a = fbm(q + 1.7 * w, 7), b = exp(-pow(dot(d, band) + .25 * w.x, 2.) / .07) * mixr.z, c = pow(max(dot(d, core) * .5 + .5, 0.), 7.);
  float lump = a + .42 * b + .55 * c + mixr.y - .5, dens = smoothstep(-.35, .75, lump);
  vec3 col = mix(deep * .55, deep, smoothstep(-.9, .9, d.y + a));
  col = mix(col, mid, dens * dens * 1.05);
  col = mix(col, hot, smoothstep(.55, 1.5, dens + .45 * c) * clamp(c * 1.35 + b * .3, 0., .85));
  float fil = pow(ridge(q * 1.5 + 1.3 * w, 6), 3.2); // bright threads where gas is being pushed about
  col += accent * fil * smoothstep(.25, .8, dens) * (.35 + c) * .85;
  float dn = fbm(q * 2.1 - 1.9 * w + 7.3, 7), dust = smoothstep(.02, .42, dn) * clamp(b * 1.1 + c * .8 + .12, 0., 1.) * mixr.w;
  col = mix(col, deep * .75, dust * .85);
  col += hot * smoothstep(-.06, .02, dn) * smoothstep(.12, .02, dn) * clamp(b + c, 0., 1.) * mixr.w * .15 * smoothstep(.2, .55, dens); // lit edges of the dust
  float grain = pow(max(0., gn(d * 430.) + .5), 8.) * 1.7 + pow(max(0., gn(d * 260. + 4.) + .5), 9.) * 1.1;
  col += mix(vec3(.75, .85, 1.), hot, .5) * grain * clamp(b * 1.1 + c * .5, 0., 1.) * (1. - dust) * (1. - .75 * c) * .34; // a haze of stars too faint to be points
  col *= .82 + .5 * (fil - .2) * dens + .22 * a; float lum = dot(col, vec3(.35, .5, .15)); col *= mix(1., .68 / max(lum, .01), smoothstep(.45, 1.25, lum) * .85); // bright clouds keep their folds, and ships stay readable in front of them
  return vec4(col, 1.);
}`;

// ---------- Earth. r: height (0.5 is the shore), g: dry to green, b: cracks, a: clouds ----------
const EARTH = /* glsl */`
uniform sampler2D land;
vec4 paint(vec3 d) {
  vec2 uv = vec2(atan(d.x, d.z) / 6.2831853 + .5, asin(clamp(d.y, -1., 1.)) / 3.14159265 + .5);
  vec3 m = textureLod(land, uv, 0.).rgb; float rough = fbm(d * 14., 6), hills = ridge(d * 5. + 2., 7);
  float h = .5 + (m.r - .5) * .16 + rough * .035 + m.r * max(0., m.g - .5) * .1 - (1. - m.r) * (.5 - m.g) * .08; h += smoothstep(.52, .6, h) * (hills - .5) * .5 * smoothstep(.2, .9, m.g); h = max(h, .515 * smoothstep(.6, .8, m.r));
  float lat = abs(d.y), wet = .55 + .5 * fbm(d * 3.1 + 8., 5) - 1.25 * exp(-pow((lat - .4) / .13, 2.)) + .35 * exp(-pow(lat / .16, 2.)) + .2 * smoothstep(.5, .8, lat);
  vec3 w = warp3(d * 2.6, 5); vec2 c1 = cells(d * 3.2 + w * .9), c2 = cells(d * 9. + w * 2.4);
  float crack = exp(-(c1.y - c1.x) * 34.) + .55 * exp(-(c2.y - c2.x) * 22.) * smoothstep(.35, .0, c1.y - c1.x);
  vec3 s = vec3(d.x, d.y * 2.1, d.z), v = warp3(s * 1.3 + 3., 5); float cl = fbm(s * 1.9 + v * 2.4, 7) + .35 * fbm(s * 7. + v * 3., 5);
  return vec4(clamp(h, 0., 1.), clamp(wet, 0., 1.), clamp(crack, 0., 1.), smoothstep(-.02, .62, cl + .16 * cos(lat * 9.)));
}`;

// ---------- other worlds. rgb: colour, a: height ----------
const WORLD = /* glsl */`
uniform vec3 c0, c1, c2, c3, seed; uniform float kind;
float crater(vec3 p, float seedy) { // a bowl with a raised rim
  vec3 i = floor(p), f = p - i; float h = 0.;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 o = vec3(x, y, z), r = h33(i + o + seedy); float R = .12 + .36 * r.x * r.x, q = length(o + .2 + .6 * h33(i + o + 7.) - f) / R; h += (q < 1. ? (q * q - 1.) * .9 : 0.) * R + .34 * R * exp(-pow((q - 1.) * 5., 2.)); }
  return h;
}
vec4 paint(vec3 d) {
  vec3 q = d + seed;
  if (kind < .5) { // rock: old seas, craters of every size
    float sea = smoothstep(-.12, .3, fbm(q * 1.4, 5)), h = .5 + fbm(q * 5., 7) * .16 + crater(q * 3., 1.) * .5 * (1.1 - sea * .8) + crater(q * 8., 2.) * .32 + crater(q * 21., 3.) * .16 - sea * .05;
    float ray = smoothstep(.62, .95, ridge(q * 3.3, 4)); vec3 c = mix(c1, c0, sea); c = mix(c, c2, clamp((h - .5) * 2.2 + .15 + ray * .25, 0., 1.)); return vec4(c, clamp(h, 0., 1.));
  }
  if (kind < 1.5) { // gas: bands dragged along by the wind, and storms
    vec3 w = warp3(vec3(q.x * 2.2, q.y * 7., q.z * 2.2), 5); float y = d.y + w.x * .022, shear = fbm(vec3(q.x * 2.5, y * 26., q.z * 2.5) + w * .9, 6);
    vec3 at = normalize(vec3(.45, -.36, .82)); float s = length((d - at) * vec3(1., 2.1, 1.)), eye = smoothstep(.22, .17, s + w.y * .02);
    float b = .5 + .5 * sin(y * 21. + 2.2 * sin(y * 7.) + shear * 1.7), t = .5 + shear * .9; vec3 c = mix(c0, c1, smoothstep(.2, .8, b)); c = mix(c, c2, smoothstep(.45, .95, t) * .7); c = mix(c, c3, smoothstep(.6, 1., 1. - b) * smoothstep(.3, .8, t) * .8);
    c = mix(c, mix(c3, c2, .5 + .5 * sin(s * 60. + shear * 5.)), eye * .85); c *= 1. - .45 * smoothstep(.55, 1., abs(d.y)); return vec4(c, .5 + shear * .1);
  }
  if (kind < 2.5) { // desert and dust: canyons, dunes, a white cap
    float a = fbm(q * 1.7 + warp3(q * 1.7, 4), 7), can = pow(ridge(q * 1.6 + 4., 6), 5.), h = .5 + a * .35 - can * .5 + crater(q * 7., 4.) * .22 + fbm(q * 16., 4) * .05; vec3 c = mix(c0, c1, smoothstep(-.3, .35, a)); c = mix(c, c2, smoothstep(.1, .5, fbm(q * 4. + 3., 6)) * .6); c *= 1. - can * .6;
    return vec4(mix(c, c3, smoothstep(.9, .94, abs(d.y) + a * .05)), clamp(h, 0., 1.));
  }
  // ice or lava: plates and the cracks between them. Height near 0 is where it glows, if this world glows
  vec3 w = warp3(q * 2., 5); vec2 e = cells(q * 3. + w * 1.5), g = cells(q * 9. + w * 3.); float k = max(exp(-(e.y - e.x) * 16.), .6 * exp(-(g.y - g.x) * 12.)), a = fbm(q * 5. + w, 7); vec3 c = mix(c0, c1, smoothstep(-.35, .4, a)); c = mix(c, c2, smoothstep(.2, .55, a) * .8);
  return vec4(mix(c, c3, k * .8), clamp(.55 + a * .3 - k * .5, 0., 1.));
}`;

const CODE = { sky: SKY, earth: EARTH, world: WORLD };
const FRAG = (body) => `precision highp float; varying vec2 uvw; uniform int face;\n${NOISE}\n${body}
void main() { vec2 p = uvw; vec3 d = face == 0 ? vec3(1., -p.y, -p.x) : face == 1 ? vec3(-1., -p.y, p.x) : face == 2 ? vec3(p.x, 1., p.y) : face == 3 ? vec3(p.x, -1., -p.y) : face == 4 ? vec3(p.x, -p.y, 1.) : vec3(-p.x, -p.y, -1.);
  vec4 c = paint(normalize(d)); c += (h33(vec3(gl_FragCoord.xy, float(face) + 1.)).x - .5) / 200.; gl_FragColor = clamp(c, 0., 1.); }`; // the grain hides the steps between dark colours

export function createBaker(renderer) {
  const cam = new THREE.Camera(), scene = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), mats = {}; quad.frustumCulled = false; scene.add(quad);
  const mat = (kind) => mats[kind] ||= new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { face: { value: 0 } }, vertexShader: 'varying vec2 uvw; void main() { uvw = position.xy; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: FRAG(CODE[kind]) });
  return {
    target: (size, mips = false) => new THREE.WebGLCubeRenderTarget(size, { depthBuffer: false, generateMipmaps: mips, minFilter: mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter }),
    // Paints one face (0 to 5) of `rt`; every value in `set` is a uniform. Also works while the headset is on
    face(rt, kind, set, face) {
      const m = mat(kind); for (const [k, v] of Object.entries(set)) (m.uniforms[k] ||= { value: null }).value = v;
      m.uniforms.face.value = face; quad.material = m;
      const was = renderer.getRenderTarget(), xr = renderer.xr.enabled, auto = renderer.autoClear;
      renderer.xr.enabled = false; renderer.autoClear = false; renderer.setRenderTarget(rt, face); renderer.render(scene, cam);
      renderer.setRenderTarget(was); renderer.xr.enabled = xr; renderer.autoClear = auto;
    },
    all(rt, kind, set) { for (let f = 0; f < 6; f++) this.face(rt, kind, set, f); },
  };
}
