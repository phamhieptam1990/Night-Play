// Địa hình núi lửa dựng bằng lưới cực (mịn dần về miệng): nón lõm có rãnh xói, miệng + hồ dung nham, dòng dung nham chảy xuống sườn (mặt nạ theo đỉnh), nền gồ ghề, biển (đảo núi lửa).
// Phát sáng theo cường độ phun, ánh đỏ hắt lên sườn núi, tuyết/băng ở đỉnh núi cao. Mô phỏng, không phải bản đồ thật.
const TAU = Math.PI * 2, sst = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const n2 = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return (h2(ix, iy) * (1 - u) + h2(ix + 1, iy) * u) * (1 - v) + (h2(ix, iy + 1) * (1 - u) + h2(ix + 1, iy + 1) * u) * v; };
const fbm = (x, y) => n2(x, y) * 0.55 + n2(x * 2.1, y * 2.1) * 0.3 + n2(x * 4.3, y * 4.3) * 0.15;

export function shapeOf(v) {
  const en = (v.type && v.type.en) || '', shield = /shield/i.test(en), cal = /caldera/i.test(en), H = shield ? 6.5 : cal ? 7 : Math.max(11, Math.min(24, 10 + (v.elev / 3776) * 13)),
    R = H * (shield ? 11 : cal ? 7.5 : 2.7);
  const cr = shield ? 3.4 : cal ? 6.5 : 2.5 + H * 0.12, depth = shield ? 1.1 : cal ? 2 : 1.8, sea = ['krakatau', 'hunga-tonga', 'santorini', 'stromboli', 'sakurajima',
    'pelee'].includes(v.id);
  return { H, R, cr, depth, sea, shield, cal, snow: v.elev > 2500 || Math.abs(v.ll[0]) > 58 };
}
export function heightFn(s, seed) {
  return (x, z) => { const r = Math.hypot(x, z), a = Math.atan2(z, x), t = Math.max(0, 1 - r / s.R); let h = s.H * Math.pow(t, s.shield ? 1.2 : 1.75);
    const gul = 1 + 0.1 * Math.sin(a * 13 + fbm(r * 0.1, seed) * 5) * sst(s.cr, s.R * 0.5, r) * (s.shield ? 0.4 : 1); h *= gul;
      h += (fbm(x * 0.09 + seed, z * 0.09) - 0.5) * 1.6 * sst(s.cr * 1.4, s.R, r) * (0.4 + 0.6 * (1 - t));
    h -= s.depth * (1 - sst(0, s.cr, r)) * (s.cal ? 1.6 : 1); h += 0.35 * Math.exp(-(((r - s.cr) / (s.cr * 0.4)) ** 2)) * (1 - 0.5 * (s.shield ? 1 : 0));
    h += (fbm(x * 0.05 + 9, z * 0.05 + seed) - 0.5) * 1.1 * sst(s.R * 0.8, s.R * 1.6, r); return h - (s.sea ? 1.6 : 0); };
}
// mặt nạ dung nham 0..1 theo (r, a): n dòng từ miệng, uốn lượn, dài/rộng khác nhau
export function lavaMask(s, flows, seed) {
  const F = []; for (let i = 0; i < flows.n; i++) F.push({ a0: h2(i, seed) * TAU, ph: h2(i, seed + 3) * 6, len: s.R * (flows.len * (0.5 + 0.5 * h2(i, seed + 5))),
    w: flows.w * (0.7 + 0.6 * h2(i, seed + 8)) });
  return (r, a) => { if (r < s.cr * 0.92) return 1; let m = 0; for (const f of F) { let d = a - (f.a0 + 0.22 * Math.sin(r * 0.33 + f.ph) + 0.1 * Math.sin(r * 0.9 + f.ph * 2));
    d = Math.atan2(Math.sin(d), Math.cos(d));
      const lat = d * r, w = f.w * (0.75 + 0.5 * sst(0, s.R * 0.4, r) * 0.6), k = Math.exp(-((lat / w) ** 2)) * sst(s.cr * 0.9, s.cr * 1.4, r) * (1 - sst(f.len * 0.8, f.len, r));
        if (k > m) m = k; } return m; };
}
export function buildTerrainGeometry(THREE, s, flows, seed) {
  const K = 112, A = 320, hf = heightFn(s, seed), lm = lavaMask(s, flows, seed), RM = 130, nv = (K + 1) * A, pos = new Float32Array(nv * 3), lav = new Float32Array(nv), idx = [];
  for (let k = 0; k <= K; k++) { const r = RM * Math.pow(k / K, 1.8); for (let j = 0; j < A; j++) { const a = (j / A) * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r, i = k * A + j;
    pos[i * 3] = x; pos[i * 3 + 1] = hf(x, z); pos[i * 3 + 2] = z; lav[i] = lm(r, a); } }
  for (let k = 0; k < K; k++) for (let j = 0; j < A; j++) { const a = k * A + j, b = k * A + ((j + 1) % A), c = (k + 1) * A + j, d = (k + 1) * A + ((j + 1) % A); idx.push(a, c, b, b, c, d);
    }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aLava', new THREE.BufferAttribute(lav, 1)); g.setIndex(idx);
    g.computeVertexNormals();
  return { geometry: g, craterY: hf(0, 0) + s.depth * 0.5, hf };
}
const VS = `attribute float aLava; varying vec3 vP, vN; varying float vL; void main(){ vP = position; vN = normal; vL = aLava; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FS = `uniform float uT, uGlow, uLava, uSnow, uH, uFog; uniform vec3 uCr, uCam, uFogCol; varying vec3 vP, vN; varying float vL;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){ vec3 N = normalize(vN); float g = n(vP.xz * 0.9) * 0.6 + n(vP.xz * 3.1) * 0.4; vec3 rock = mix(vec3(0.045, 0.04, 0.04), vec3(0.15, 0.125, 0.105), g);
  float sn = uSnow * smoothstep(uH * 0.52, uH * 0.78, vP.y + (g - 0.5) * 2.0) * smoothstep(0.35, 0.75, N.y + (g - 0.5) * 0.5) * (1.0 - vL); rock = mix(rock, vec3(0.5, 0.54, 0.62), sn);
  vec3 L = uCr - vP; float d = length(L); L /= d; float lamb = max(dot(N, L), 0.0) * 0.7 + 0.3;
    vec3 glow = vec3(1.0, 0.36, 0.1) * uGlow * lamb * (2.6 * exp(-d * 0.045) + 1.1 * exp(-d * 0.011));
  vec3 amb = vec3(0.035, 0.04, 0.065) + vec3(0.06, 0.07, 0.11) * max(dot(N, normalize(vec3(-0.4, 0.7, -0.3))), 0.0); vec3 col = rock * (amb + glow);
  float fl = n(vec2(vP.x * 1.9 + vP.z * 0.7, vP.z * 1.9 - uT * 0.35)) * 0.6 + n(vP.xz * 5.0 + uT * 0.2) * 0.4; float crust = smoothstep(0.38, 0.68, fl);
    vec3 lava = mix(vec3(2.4, 0.9, 0.18), vec3(0.45, 0.05, 0.0), crust * 0.8);
  col = mix(col, lava * (0.7 + 0.5 * uLava), smoothstep(0.08, 0.5, vL) * min(1.0, uLava * 1.4)); col += lava * vL * vL * uLava * 0.45;
  float fg = 1.0 - exp(-pow(distance(vP, uCam) * uFog, 1.4)); col = mix(col, uFogCol, fg); gl_FragColor = vec4(col, 1.0); }`;
export function terrainMaterial(THREE, U) { return new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: U }); }
const WVS = `varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`;
const WFS = `uniform float uT, uGlow, uFog; uniform vec3 uCr, uCam, uFogCol; varying vec3 vP;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){ vec3 V = normalize(uCam - vP); float w = n(vP.xz * 0.22 + uT * 0.12) * 0.6 + n(vP.xz * 0.7 - uT * 0.2) * 0.4; vec3 base = vec3(0.012, 0.022, 0.045) * (0.8 + w * 0.6);
  float dd = distance(vP.xz, uCr.xz); float refl = exp(-dd * 0.02) * uGlow * (0.35 + 0.9 * w) * pow(1.0 - max(V.y, 0.0), 1.2); base += vec3(1.0, 0.33, 0.08) * refl * 0.9;
  float fg = 1.0 - exp(-pow(distance(vP, uCam) * uFog, 1.4)); gl_FragColor = vec4(mix(base, uFogCol, fg), 1.0); }`;
export function waterMaterial(THREE, U) { return new THREE.ShaderMaterial({ vertexShader: WVS, fragmentShader: WFS, uniforms: U }); }
