// Núi đá vôi karst sinh theo thủ tục (FX6c): vách gần thẳng đứng có khía/rãnh dọc, gờ ngang kiểu mái hắt, hốc ăn mòn ngấn nước + vài hang tối sát nước,
// đỉnh lởm chởm không tròn (mỗi hướng một độ cao), 3 dáng theo seed (tháp / khối / vòm), đá xám sẫm-xám vàng có vệt nước đen, bụi cây xanh đậm phủ dày trên gờ + đỉnh + khe.
// Lưới đỉnh có seed -> cảnh luôn như nhau.
import * as THREE from 'three';

export const rng = (seed) => { let s = seed | 0 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const hs = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const sm = (t) => t * t * (3 - 2 * t);
const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = sm(x - xi), fy = sm(y - yi); return hs(xi, yi) * (1 - fx) * (1 - fy) + hs(xi + 1, yi) * fx * (1 - fy) + hs(xi, yi + 1) * (1 - fx) * fy + hs(xi + 1, yi + 1) * fx * fy; };
const vnp = (x, per, y) => { const xi = Math.floor(x), f = sm(x - xi), a = hs(((xi % per) + per) % per, y), b = hs((((xi + 1) % per) + per) % per, y); return a + (b - a) * f; }; // nhiễu tuần hoàn theo góc
const vp2 = (u, per, v) => { const ui = Math.floor(u), vi = Math.floor(v), fu = sm(u - ui), fv = sm(v - vi), h = (a, b) => hs(((a % per) + per) % per, b);
  return h(ui, vi) * (1 - fu) * (1 - fv) + h(ui + 1, vi) * fu * (1 - fv) + h(ui, vi + 1) * (1 - fu) * fv + h(ui + 1, vi + 1) * fu * fv; }; // nhiễu 2D tuần hoàn theo góc, liên tục theo độ cao
const ROCK = [0.27, 0.24, 0.2], ROCK2 = [0.4, 0.34, 0.21], DARK = [0.09, 0.085, 0.08], G1 = [0.035, 0.1, 0.035], G2 = [0.08, 0.2, 0.05], G3 = [0.16, 0.28, 0.07];
const lin = (c) => c.map((v) => Math.pow(v, 2.2)), ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// R = bán kính chân (m), H = cao trên mực nước (m), seg/rings = độ mịn
export function makeKarst(seed, R, H, seg = 56, rings = 40, opt = {}) {
  const r = rng(seed), kind = seed % 3, sq = opt.squash || 0.7 + r() * 0.3, rot = r() * 6.28, lean = (r() - 0.5) * 0.1, ph = r() * 50;
  const taper = kind === 2 ? 0.5 + r() * 0.2 : kind === 1 ? 0.12 + r() * 0.12 : 0.18 + r() * 0.2, jagA = kind === 1 ? 0.12 : kind === 2 ? 0.16 : 0.3, nl = 2 + Math.floor(r() * 3);
  const pos = [], idx = [], tf = opt.trees == null ? 1 : opt.trees, y0 = -8, cave = []; for (let q = 0; q < 2; q++) cave.push(Math.floor(r() * seg));
  for (let j = 0; j <= rings; j++) {
    const t = j / rings;
    for (let i = 0; i < seg; i++) {
      const u = i / seg, spk = Math.max(vp2(u * 7, 7, 10 + ph), vp2(u * 13, 13, 20 + ph) * 0.85, vp2(u * 24, 24, 5 + ph) * 0.6), Ht = H * (1 - jagA + jagA * spk);
      const y = y0 + t * (Ht - y0), yn = Math.max(0, y) / Ht; let prof;
      const f = ((yn * nl + ph) % 1 + 1) % 1, ledge = 0.1 * f * f * vp2(u * 5, 5, yn * 2 + ph) * (1 - yn * 0.5), flute = Math.pow(1 - Math.abs(vp2(u * 38, 38, yn * 0.4 + ph) * 2 - 1), 1.8);
      if (yn > 0.86) prof = (Math.sqrt(Math.max(0, 1 - Math.pow((yn - 0.86) / 0.14, 2))) * 0.85 + 0.12) * (1 - taper * 0.8); else prof = 1 - taper * Math.pow(yn, 1.3) + ledge;
      if (y < 0) prof = 1 + (-y / 8) * 0.5; else if (y < 8) { const nz = 0.6 + 0.4 * vp2(u * 6, 6, ph), d = Math.exp(-Math.pow((y - 2.2) / 1.8, 2)); prof *= 1 - 0.22 * d * nz; if (y < 4.5) prof *= 0.9 + 0.1 * (y / 4.5); }
      let cv = 0; for (const c of cave) { const du = Math.abs(i - c) / seg; if (du < 0.04 && y > 0 && y < 7) cv = Math.max(cv, (1 - du / 0.04) * (1 - Math.abs(y - 2.8) / 4.2)); }
      const facet = 1 + 0.2 * (Math.abs(vp2(u * 5, 5, 3 + ph) * 2 - 1) - 0.5) + 0.22 * (vp2(u * 3, 3, yn * 1.3 + ph) - 0.5) * (0.3 + yn);
      const rad = R * prof * facet * (1 - 0.4 * cv) * (1 + 0.32 * (vp2(u * 12, 12, yn * 3 + ph) - 0.5) - 0.1 * flute * (0.4 + yn) + 0.1 * (vp2(u * 30, 30, yn * 1.8 + ph) - 0.5));
      const a = u * 6.2832, gx = Math.cos(a + rot), gz = Math.sin(a + rot);
      pos.push(gx * rad + lean * y * Math.cos(rot), y, gz * rad * sq + lean * y * Math.sin(rot));
    }
  }
  for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) { const a = j * seg + i, b = j * seg + (i + 1) % seg, c = (j + 1) * seg + i, d = (j + 1) * seg + (i + 1) % seg; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const N = g.attributes.normal, P = g.attributes.position, C = new Float32Array(pos.length), rock = lin(ROCK), rock2 = lin(ROCK2), dark = lin(DARK), g1 = lin(G1), g2 = lin(G2), g3 = lin(G3), bm = 0.8 + R * 0.025;
  for (let k = 0; k < P.count; k++) {
    const x = P.getX(k), y = P.getY(k), z = P.getZ(k), ny = N.getY(k), i = k % seg, u = i / seg, yn = Math.max(0, y) / H;
    const streak = vp2(u * 34, 34, yn * 0.5 + 4), stain = Math.pow(vp2(u * 11, 11, yn * 0.35 + ph), 2), blot = vn(x * 0.09 + 3, z * 0.09 + y * 0.06);
    const sh = ss(0.4, 0.75, blot); let rc = [0, 1, 2].map((q) => rock[q] + (rock2[q] - rock[q]) * sh);
    const dk = Math.min(0.85, 0.8 * Math.max(0, streak - 0.4) * 2 + stain * 0.7 + (y < 3.5 ? 0.6 : 0) + (y < 9 ? 0.15 : 0)); rc = rc.map((v, q) => v * (1 - dk) + dark[q] * dk);
    const gully = 1 - Math.abs(vp2(u * 38, 38, yn * 0.4 + ph) * 2 - 1);
    let m = ss(0.36, 0.5, vn(x * 0.13 + y * 0.04, z * 0.13 + y * 0.11) + (ny > 0.3 ? 0.4 : 0) + (yn > 0.82 ? 0.45 : 0) + gully * 0.12 - Math.max(0, 0.25 - yn) * 0.5 + (tf - 1) * 0.3);
    m *= y > 5 ? 1 : 0; const tn = vn(x * 0.5 + 9, z * 0.5 + y * 0.3), tree = [0, 1, 2].map((q) => tn < 0.5 ? g1[q] + (g2[q] - g1[q]) * tn * 2 : g2[q] + (g3[q] - g2[q]) * (tn - 0.5) * 0.9);
    const rf = vn(x * 1.3, z * 1.3 + y); for (let q = 0; q < 3; q++) C[k * 3 + q] = (rc[q] * (0.85 + 0.3 * rf)) * (1 - m) + tree[q] * m * (0.8 + 0.4 * rf);
    if (m > 0.3) { const bump = (vn(x * 0.7, z * 0.7 + y * 0.6) - 0.35) * 2.6 * m * bm; P.setXYZ(k, x + N.getX(k) * bump, y + N.getY(k) * bump * 0.5, z + N.getZ(k) * bump); } // tán bụi cây gồ ghề
  }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
