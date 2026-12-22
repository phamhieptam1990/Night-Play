/* Dựng 28 ảnh thiên thể cho trang SEO -> landing/vu-tru/img/seo/<id>.webp (lớn, hero) và <id>-s.webp (nhỏ, thẻ liên quan).
   9 thiên thể dùng texture thật (Solar System Scope, CC BY 4.0) chiếu lên cầu có chiếu sáng; các thiên thể còn lại là ẢNH MÔ PHỎNG sinh bằng nhiễu theo màu/đặc điểm thật.
   Chạy: node scripts/vutru/seo-img-bodies.js [id,id…]   (cần sharp trong node_modules của repo) */
"use strict";
const path = require("path"), fs = require("fs");
const sharp = require("sharp");
const { render, loadTex, sampleTex, fbm, vnoise, worley, craters, mix, clamp, smooth, LIGHT } = require("./seo-img-lib.js");
const IMG = path.join(__dirname, "..", "..", "landing", "vu-tru", "img"), OUT = path.join(IMG, "seo");
fs.mkdirSync(OUT, { recursive: true });
const T = (n) => path.join(IMG, n + ".webp");
const lonlat = (x, y, z, u0) => [u0 + Math.atan2(x, z) / (2 * Math.PI), 0.5 - Math.asin(clamp(y, -1, 1)) / Math.PI];

/* cầu có texture */
const tex = (name, u0, extra) => async () => { const t = await loadTex(T(name)); return Object.assign({ albedo: (x, y, z) => { const [u, v] = lonlat(x, y, z, u0); return sampleTex(t, u, v); } }, extra); };
const earth = async () => {
  const t = await loadTex(T("earth")), c = await loadTex(T("earth-clouds")), sp = await loadTex(T("earth-spec"));
  return { roll: -12, glow: [90, 150, 255], glowK: 1.3, albedo: (x, y, z) => { const [u, v] = lonlat(x, y, z, 0.79), g = sampleTex(t, u, v), k = sampleTex(c, u + 0.02, v)[0] / 255; return mix(g, [246, 248, 252], Math.pow(k, 2) * 0.55); },
    spec: (x, y, z) => { const [u, v] = lonlat(x, y, z, 0.79); return sampleTex(sp, u, v)[0] / 255 * 0.7; } };
};
const saturn = async () => {
  const t = await loadTex(T("saturn")), tilt = 24 * Math.PI / 180, ca = Math.cos(tilt), sa = Math.sin(tilt);
  const band = (r) => { // r tính theo bán kính sao Thổ
    if (r < 1.24 || r > 2.1) return 0; if (r < 1.52) return 0.18; if (r < 1.95) return 0.85 - 0.15 * Math.sin(r * 50) * 0.5;
    if (r < 2.03) return 0.04; if (r > 2.2 && r < 2.215) return 0.1; return 0.6;
  };
  return { size: 760, R: 180, roll: -16, glow: [220, 190, 120], glowK: 0.5, albedo: (x, y, z) => { const [u, v] = lonlat(x, y, z, 0.2); return sampleTex(t, u, v); },
    ring: (X, Y) => {
      const zr = -Y * ca / sa, rr = Math.hypot(X, Y, zr); if (zr < -4) return null; const b = band(rr); if (!b) return null;
      const pr = [X, Y, zr], pl = pr[0] * LIGHT[0] + pr[1] * LIGHT[1] + pr[2] * LIGHT[2], d2 = Math.hypot(pr[0] - pl * LIGHT[0], pr[1] - pl * LIGHT[1], pr[2] - pl * LIGHT[2]);
      const shadow = pl < 0 && d2 < 1 ? 0.12 : 1, n = 0.9 + 0.1 * Math.sin(rr * 160);
      return { z: zr, a: b * 0.96, col: mix([150, 128, 98], [226, 205, 165], clamp((rr - 1.3) / 0.9, 0, 1)).map((v) => v * n * shadow) };
    } };
};
const sun = () => ({ unlit: true, albedo: (x, y, z) => { const g = fbm(x * 9, y * 9, z * 9, 4), e = Math.pow(z, 0.55); return mix([235, 100, 20], [255, 236, 170], clamp(e * 0.85 + (g - 0.5) * 0.55, 0, 1)); } });

/* cầu mô phỏng bằng nhiễu: p = { base, dark, bright, crat:[scales,dens], bump, bands, glow, tweak(x,y,z,col)->col } */
const proc = (p) => () => ({
  roll: p.roll || -10, glow: p.glow, glowK: p.glowK, bump: p.bump,
  height: p.crat ? (x, y, z) => craters(x, y, z, p.crat[0], p.crat[1]) + fbm(x * 5, y * 5, z * 5, 3) * 0.3 : null,
  albedo: (x, y, z) => {
    const n = fbm(x * (p.fs || 3), y * (p.fs || 3), z * (p.fs || 3), 5, p.seed || 1);
    let c = mix(p.dark || p.base, p.bright || p.base, clamp(n * 1.5 - 0.2, 0, 1));
    if (p.bands) c = mix(c, p.bands, smooth(0.35, 0.7, vnoise(y * 14, x * 1.2, z * 1.2, 3)) * 0.35);
    return p.tweak ? p.tweak(x, y, z, c, n) : c;
  },
});
const lineNoise = (x, y, z, f, s) => Math.abs(fbm(x * f, y * f, z * f, 3, s) - 0.5);

/* vật thể méo (raymarch SDF): F(x,y,z) = khoảng cách có dấu */
function sdfBody(p) {
  const F = p.F, ray = (X, Y) => { let t = 0; for (let i = 0; i < 64; i++) { const d = F(X, Y, 2.6 - t); if (d < 0.002) return 2.6 - t; t += d; if (t > 5.2) return null; } return null; };
  return { roll: 0, size: 560, R: p.R || 225, sdf: (X, Y) => { const z = ray(X, Y); return z == null ? null : { pz: z, p: [X, Y, z] }; },
    shade: (h) => {
      const [x, y, z] = h.p, e = 0.004, gx = F(x + e, y, z) - F(x - e, y, z), gy = F(x, y + e, z) - F(x, y - e, z), gz = F(x, y, z + e) - F(x, y, z - e), l = Math.hypot(gx, gy, gz) || 1;
      let n = [gx / l, gy / l, gz / l]; const [qx, qy, qz] = p.rot ? p.rot(x, y, z) : [x, y, z];
      const cr = craters(qx * 1.6, qy * 1.6, qz * 1.6, p.crat || [2.5, 5], p.dens || 0.5), nn = fbm(qx * 4, qy * 4, qz * 4, 4, p.seed || 5);
      const e2 = 0.02, c2 = craters((qx + e2) * 1.6, qy * 1.6, qz * 1.6, p.crat || [2.5, 5], p.dens || 0.5), c3 = craters(qx * 1.6, (qy + e2) * 1.6, qz * 1.6, p.crat || [2.5, 5], p.dens || 0.5);
      n = n.map((v, i) => v - (i === 0 ? clamp(c2 - cr, -0.3, 0.3) : i === 1 ? clamp(c3 - cr, -0.3, 0.3) : 0) / e2 * 0.012); const m = Math.hypot(...n); n = n.map((v) => v / m);
      const d = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      return mix(p.dark, p.base, clamp(nn * 1.6 - 0.1, 0, 1)).map((v) => v * (0.05 + 1.1 * Math.pow(d, 0.85)) * clamp(1 + cr * 0.3, 0.6, 1.2));
    } };
}
const sphereF = (r) => (x, y, z) => Math.hypot(x, y, z) - r;
const ell = (a, b, c) => (x, y, z) => (Math.hypot(x / a, y / b, z / c) - 1) * Math.min(a, b, c);
const rotY = (a) => (x, y, z) => [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
const rotZ = (a) => (x, y, z) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z];
const warp = (F, k, f) => (x, y, z) => F(x, y, z) + (vnoise(x * f, y * f, z * f, 4) - 0.5) * k;

const SPECS = {
  "mat-troi": sun, "sao-thuy": tex("mercury", 0.4, { roll: -8, bump: 0 }), "sao-kim": tex("venus", 0.3, { glow: [255, 210, 140], glowK: 0.9, roll: -6 }),
  "trai-dat": earth, "mat-trang": tex("moon", 0.5, { roll: -10 }), "sao-hoa": tex("mars", 0.3, { glow: [240, 160, 110], glowK: 0.5, roll: -12 }),
  "sao-moc": tex("jupiter", 0.55, { roll: -6, glow: [230, 200, 160], glowK: 0.35 }), "sao-tho": saturn, "sao-thien-vuong": tex("uranus", 0.5, { glow: [150, 230, 240], glowK: 0.8, roll: -20 }),
  "sao-hai-vuong": tex("neptune", 0.5, { glow: [90, 130, 255], glowK: 0.9, roll: -8 }),
  europa: proc({ base: [214, 204, 186], dark: [190, 176, 156], fs: 4, crat: [[3], 0.2], bump: 0.4, tweak: (x, y, z, c) => mix(c, [150, 96, 66], smooth(0.06, 0.0, lineNoise(x, y, z, 5, 3)) * 0.85) }),
  ganymede: proc({ base: [150, 138, 124], dark: [92, 84, 76], bright: [168, 158, 146], fs: 3, crat: [[3, 7], 0.35], seed: 4, tweak: (x, y, z, c) => { const [d, id] = worley(x * 6, y * 6, z * 6, 2); return d < 0.2 && id < 0.3 ? mix(c, [225, 222, 215], (0.2 - d) * 4) : c; } }),
  callisto: proc({ base: [104, 92, 80], dark: [74, 66, 58], bright: [118, 106, 94], fs: 5, crat: [[3, 7, 14], 0.55], seed: 6, bump: 0.8, tweak: (x, y, z, c) => { const [d, id] = worley(x * 5, y * 5, z * 5, 5); return d < 0.12 && id < 0.4 ? mix(c, [215, 210, 200], (0.12 - d) * 7) : c; } }),
  io: proc({ base: [216, 196, 92], dark: [168, 130, 60], bright: [238, 222, 130], fs: 3, seed: 8, tweak: (x, y, z, c) => { const [d, id] = worley(x * 4, y * 4, z * 4, 9); let o = c; if (d < 0.26 && id < 0.5) o = mix(o, [34, 28, 26], smooth(0.26, 0.08, d) * 0.95); else if (d < 0.4 && id < 0.5) o = mix(o, [200, 70, 34], smooth(0.4, 0.26, d) * 0.7); return o; } }),
  titan: proc({ base: [214, 156, 72], dark: [186, 128, 54], bright: [228, 176, 96], fs: 2.2, bands: [230, 180, 100], glow: [255, 170, 70], glowK: 1.5, roll: -8 }),
  enceladus: proc({ base: [238, 242, 246], dark: [214, 224, 236], fs: 4, crat: [[4, 9], 0.4], bump: 0.4, seed: 12, tweak: (x, y, z, c) => mix(c, [120, 190, 230], smooth(0.04, 0.0, lineNoise(x * 1.2, y * 4 + 1, z * 1.2, 5, 5)) * smooth(0.1, -0.6, y) * 0.9) }),
  triton: proc({ base: [214, 190, 178], dark: [168, 140, 128], bright: [232, 214, 204], fs: 3, seed: 14, crat: [[8], 0.15], tweak: (x, y, z, c) => { const [d] = worley(x * 9, y * 9, z * 9, 3); return mix(mix(c, [226, 210, 205], smooth(-0.2, -0.9, y)), [132, 104, 98], d < 0.18 && y > -0.4 ? 0.5 : 0); } }),
  charon: proc({ base: [152, 147, 146], dark: [118, 112, 112], bright: [172, 167, 164], fs: 3, crat: [[3, 8], 0.3], seed: 16, tweak: (x, y, z, c) => mix(c, [142, 82, 62], smooth(0.55, 0.9, y) * 0.9) }),
  "sao-diem-vuong": proc({ base: [196, 168, 140], dark: [150, 108, 84], bright: [216, 192, 166], fs: 4, seed: 18, glow: [150, 170, 220], glowK: 0.35,
    tweak: (x, y, z, c) => { c = mix(c, [112, 62, 48], smooth(0.25, -0.1, Math.abs(y + 0.05) - 0.3 + (vnoise(x * 6, 0, z * 6, 2) - 0.5) * 0.4) * 0.8 * smooth(0.2, 0.8, -x + 0.1)); const hx = x + 0.15, hy = y - 0.28, h = Math.hypot(hx * 1.1, hy * 1.25); return h < 0.4 ? mix(c, [238, 224, 204], smooth(0.4, 0.2, h) * 0.95) : c; } }),
  ceres: proc({ base: [126, 122, 118], dark: [94, 90, 86], bright: [146, 142, 136], fs: 4, crat: [[3, 7, 14], 0.5], bump: 0.9, seed: 20, tweak: (x, y, z, c) => { const d = Math.hypot(x - 0.1, y - 0.5, z - 0.85); return d < 0.07 ? mix(c, [240, 240, 236], smooth(0.07, 0.01, d)) : c; } }),
  eris: proc({ base: [226, 224, 218], dark: [206, 204, 198], fs: 3, seed: 22, roll: -6 }),
  makemake: proc({ base: [176, 116, 86], dark: [140, 86, 64], bright: [200, 142, 108], fs: 4, seed: 24, tweak: (x, y, z, c) => mix(c, [226, 190, 170], smooth(0.5, 0.9, Math.abs(y)) * 0.5) }),
};
/* hình méo */
const SDFS = {
  phobos: { F: warp((x, y, z) => ell(1, 0.8, 0.72)(...rotZ(-0.35)(x, y, z)), 0.05, 3), R: 225, base: [132, 122, 114], dark: [86, 80, 76], crat: [[1.7, 4, 8], 0.55], seed: 3, dens: 0.55, rot: rotZ(-0.35) },
  deimos: { F: warp(ell(0.95, 0.78, 0.7), 0.04, 3), R: 225, base: [156, 142, 126], dark: [112, 102, 92], crat: [[2, 5], 0.35], seed: 7, dens: 0.35, rot: null },
  bennu: { F: warp((x, y, z) => Math.max(Math.hypot(x, y, z) - 0.72 - 0.12 * Math.exp(-Math.pow(y * 3.4, 2)), -9), 0.07, 5), R: 250, base: [76, 72, 70], dark: [44, 42, 41], crat: [[5, 12], 0.4], seed: 9, dens: 0.4, rot: null },
  vesta: { F: warp(ell(1, 0.92, 0.95), 0.03, 2), R: 240, base: [158, 152, 142], dark: [112, 106, 98], crat: [[1.5, 4, 9], 0.45], seed: 11, dens: 0.45, rot: null },
  haumea: { F: warp(ell(1.08, 0.66, 0.5), 0.015, 2), R: 215, base: [226, 224, 220], dark: [196, 194, 190], crat: [[2], 0.1], seed: 13, dens: 0.1, rot: rotZ(0.4) },
  "sao-choi-67p": { F: (x, y, z) => { const a = (x + 0.3) * 1, b = (x - 0.45) * 1, d1 = Math.hypot(a * 0.9, y * 1.0, z * 1.0) - 0.42, d2 = Math.hypot(b * 1.1, y * 1.15, z * 1.15) - 0.32, k = 0.18, h = Math.max(k - Math.abs(d1 - d2), 0) / k; return Math.min(d1, d2) - h * h * k * 0.25 + (vnoise(x * 6, y * 6, z * 6, 4) - 0.5) * 0.04; }, R: 270, base: [86, 78, 70], dark: [44, 40, 36], crat: [[6, 14], 0.25], seed: 15, dens: 0.25, rot: rotZ(0.2) },
};
const wp = (img, f, w, q) => img.resize(w, w).webp({ quality: q, effort: 6, alphaQuality: 80 }).toFile(path.join(OUT, f));

(async () => {
  const only = (process.argv[2] || "").split(",").filter(Boolean), ids = Object.keys(SPECS).concat(Object.keys(SDFS)).filter((i) => !only.length || only.includes(i));
  for (const id of ids) {
    const t0 = Date.now();
    let spec = SPECS[id] ? await SPECS[id]() : sdfBody(SDFS[id]);
    spec = Object.assign({ size: 560, R: 262 }, spec);
    const img = await render(spec), png = await img.png().toBuffer();
    for (const [f, w, q] of [[id + ".webp", 560, 78], [id + "-s.webp", 176, 80]]) {
      let qq = q; await wp(sharp(png), f, w, qq);
      while (fs.statSync(path.join(OUT, f)).size > 56000 && qq > 40) { qq -= 8; await wp(sharp(png), f, w, qq); }
    }
    console.log(id, (fs.statSync(path.join(OUT, id + ".webp")).size / 1024).toFixed(1) + "KB", ((Date.now() - t0) / 1000).toFixed(1) + "s");
  }
})();
