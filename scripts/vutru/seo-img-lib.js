/* Thư viện dựng ảnh thiên thể (hình cầu có chiếu sáng) bằng Node thuần + sharp, cho trang SEO /vu-tru/<id>/. Không cần trình duyệt/WebGL.
   Dùng bởi seo-img-bodies.js. Texture thật (Solar System Scope, CC BY 4.0) được chiếu lên cầu; thiên thể không có texture thì sinh bằng nhiễu (ảnh MÔ PHỎNG). */
"use strict";
const sharp = require("sharp");

const hash = (x, y, z, s) => { let h = (x * 374761393 + y * 668265263 + z * 2147483647 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const sm = (t) => t * t * (3 - 2 * t);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (a, b, v) => sm(clamp((v - a) / (b - a), 0, 1));
const lerp = (a, b, t) => a + (b - a) * t;
function vnoise(x, y, z, s) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = sm(x - ix), fy = sm(y - iy), fz = sm(z - iz);
  const h = (a, b, c) => hash(ix + a, iy + b, iz + c, s || 0);
  return lerp(lerp(lerp(h(0, 0, 0), h(1, 0, 0), fx), lerp(h(0, 1, 0), h(1, 1, 0), fx), fy), lerp(lerp(h(0, 0, 1), h(1, 0, 1), fx), lerp(h(0, 1, 1), h(1, 1, 1), fx), fy), fz);
}
function fbm(x, y, z, o, s) { let a = 0.5, t = 0, f = 1; for (let i = 0; i < (o || 4); i++) { t += a * vnoise(x * f, y * f, z * f, s); a *= 0.5; f *= 2.03; } return t / (1 - Math.pow(0.5, o || 4)); }
/* Worley: khoảng cách tới điểm đặc trưng gần nhất + một số ngẫu nhiên của ô đó */
function worley(x, y, z, s) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z); let d1 = 9, id = 0;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
    const cx = ix + a, cy = iy + b, cz = iz + c;
    const px = cx + hash(cx, cy, cz, 11 + s), py = cy + hash(cx, cy, cz, 23 + s), pz = cz + hash(cx, cy, cz, 37 + s);
    const d = Math.hypot(px - x, py - y, pz - z);
    if (d < d1) { d1 = d; id = hash(cx, cy, cz, 91 + s); }
  }
  return [d1, id];
}
/* Hố va chạm nhiều cấp: trả về độ cao (âm = lòng chảo, dương = vành) */
function craters(x, y, z, scales, dens) {
  let h = 0;
  scales.forEach((sc, k) => {
    const [d, id] = worley(x * sc, y * sc, z * sc, k * 7);
    if (id > dens) return; const r = 0.28 + id / dens * 0.1;
    if (d < r) h -= (1 - d / r) * 0.7 * (1 - (k * 0.18)); else if (d < r * 1.3) h += (1 - (d - r) / (r * 0.3)) * 0.22;
  });
  return h;
}

const texCache = {};
async function loadTex(file) {
  if (texCache[file]) return texCache[file];
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return (texCache[file] = { data, w: info.width, h: info.height });
}
function sampleTex(t, u, v) {
  u = u - Math.floor(u); v = clamp(v, 0, 0.9999);
  const fx = u * t.w - 0.5, fy = v * t.h - 0.5, x0 = Math.floor(fx), y0 = clamp(Math.floor(fy), 0, t.h - 1), y1 = clamp(y0 + 1, 0, t.h - 1), tx = fx - x0, ty = fy - Math.floor(fy);
  const X0 = ((x0 % t.w) + t.w) % t.w, X1 = (X0 + 1) % t.w, o = [0, 0, 0];
  for (let c = 0; c < 3; c++) {
    const a = lerp(t.data[(y0 * t.w + X0) * 3 + c], t.data[(y0 * t.w + X1) * 3 + c], tx), b = lerp(t.data[(y1 * t.w + X0) * 3 + c], t.data[(y1 * t.w + X1) * 3 + c], tx);
    o[c] = lerp(a, b, ty);
  }
  return o;
}
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const LIGHT = (() => { const l = [-0.55, 0.38, 0.74], n = Math.hypot(...l); return l.map((v) => v / n); })();

/* Dựng ảnh. spec: { size, R (bán kính px), roll (độ), albedo(x,y,z)->[r,g,b], height?(x,y,z), glow?: [r,g,b] khí quyển, unlit?, shape?: sdf, ring? } */
async function render(spec) {
  const S = spec.size, R = spec.R, buf = Buffer.alloc(S * S * 4), cr = Math.cos((spec.roll || 0) * Math.PI / 180), sr = Math.sin((spec.roll || 0) * Math.PI / 180);
  for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) {
    const dx = (px + 0.5 - S / 2) / R, dy = -(py + 0.5 - S / 2) / R, X = dx * cr - dy * sr, Y = dx * sr + dy * cr, r = Math.hypot(X, Y), o = (py * S + px) * 4;
    let col = null, a = 0, z = 0, nx = 0, ny = 0, nz = 0, pz = -9;
    if (spec.sdf) { const h = spec.sdf(X, Y); if (h) { col = spec.shade(h); a = 1; pz = h.pz; } }
    else if (r < 1.0015) {
      z = Math.sqrt(Math.max(0, 1 - r * r)); nx = X; ny = Y; nz = z; pz = z;
      a = clamp((1.0015 - r) * R * 0.9, 0, 1);
      let c = spec.albedo(nx, ny, nz);
      if (spec.unlit) col = c; else {
        let n = [nx, ny, nz];
        if (spec.height) { const e = 0.012, h0 = spec.height(nx, ny, nz), hx = spec.height(nx + e, ny, nz), hy = spec.height(nx, ny + e, nz), k = spec.bump || 0.6; n = [nx - (hx - h0) / e * k * 0.06, ny - (hy - h0) / e * k * 0.06, nz]; const m = Math.hypot(...n); n = n.map((v) => v / m); c = c.map((v) => v * clamp(1 + h0 * 0.35, 0.55, 1.25)); }
        const d = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]), lit = 0.05 + 1.08 * Math.pow(d, 0.82);
        col = c.map((v) => v * lit);
        if (spec.glow) { const rim = Math.pow(1 - nz, 2.6) * (0.25 + 0.9 * d); col = col.map((v, i) => v + spec.glow[i] * rim * (spec.glowK || 1)); }
        if (spec.spec) { const hv = [LIGHT[0], LIGHT[1], LIGHT[2] + 1], hl = Math.hypot(...hv), sp = Math.pow(Math.max(0, (n[0] * hv[0] + n[1] * hv[1] + n[2] * hv[2]) / hl), 60) * spec.spec(nx, ny, nz); col = col.map((v) => v + 255 * sp * 0.5); }
      }
    }
    if (spec.ring) { const rg = spec.ring(X, Y); if (rg) { if (!a) { col = rg.col; a = rg.a; } else if (rg.z > pz) col = mix(col, rg.col, rg.a); } }
    if (col) { buf[o] = clamp(col[0], 0, 255); buf[o + 1] = clamp(col[1], 0, 255); buf[o + 2] = clamp(col[2], 0, 255); buf[o + 3] = Math.round(a * 255); }
  }
  return sharp(buf, { raw: { width: S, height: S, channels: 4 } });
}
module.exports = { render, loadTex, sampleTex, vnoise, fbm, worley, craters, mix, clamp, smooth, lerp, hash, LIGHT };
