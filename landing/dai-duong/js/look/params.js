// Bảng "không khí" theo độ sâu (m): màu nước (lên/ngang/xuống), nắng, độ đục, tia, vân sáng, đèn tàu, chỉnh màu.
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const C = ['up', 'hor', 'down', 'sun', 'sky', 'ground', 'tint'], N = ['sunI', 'hemiI', 'dens', 'rays', 'caus', 'surf', 'emis', 'rim', 'bloom', 'expo'];
const STOPS = [
  // d,   up,       hor,      down,     sun,      sky,      ground,   tint,     sunI,hemiI,dens, rays, caus, surf, emis, rim,  bloom,expo
  [0,     0x8fe8ee, 0x12809f, 0x06303f, 0xfff4dc, 0xbdf2ff, 0x2a5a58, 0xf2fbff, 3.6, 1.6, 0.026, 1.25, 1.00, 1.00, 0.35, 0.02, 0.55, 1.05],
  [12,    0x63cddd, 0x0d6c92, 0x042a3c, 0xdcf8ff, 0xa8ecff, 0x1f4a52, 0xeefaff, 3.2, 1.5, 0.028, 1.15, 0.85, 0.75, 0.30, 0.03, 0.55, 1.05],
  [40,    0x2b93c2, 0x08486f, 0x021a2e, 0xa6e4ff, 0x7fcdf2, 0x0c2a3c, 0xe4f4ff, 2.4, 1.4, 0.032, 0.80, 0.30, 0.20, 0.22, 0.06, 0.60, 1.10],
  [120,   0x1d74ad, 0x073a66, 0x011427, 0x80c8ff, 0x6cbcf0, 0x061e30, 0xdcecff, 1.9, 1.3, 0.034, 0.50, 0.00, 0.00, 0.18, 0.10, 0.60, 1.14],
  [350,   0x1a5c96, 0x072c52, 0x020d1e, 0x74b4f4, 0x4c8cd0, 0x041220, 0xd8e6ff, 1.6, 1.1, 0.036, 0.28, 0.00, 0.00, 0.12, 0.28, 0.70, 1.22],
  [650,   0x114070, 0x051c38, 0x010816, 0x5c94dc, 0x2e66a8, 0x02080f, 0xdae6ff, 1.0, 0.8, 0.038, 0.12, 0.00, 0.00, 0.08, 0.42, 0.75, 1.28],
  [1100,  0x021022, 0x01081a, 0x000208, 0x20406a, 0x0a1a30, 0x000102, 0xe4ecff, 0.04, 0.10, 0.042, 0.00, 0.00, 0.00, 0.07, 0.14, 0.85, 1.14],
  [4000,  0x010914, 0x00050f, 0x000207, 0x102438, 0x071220, 0x000000, 0xeef0ff, 0.02, 0.08, 0.042, 0.00, 0.00, 0.00, 0.07, 0.12, 0.85, 1.14],
  [11000, 0x010710, 0x00040c, 0x000105, 0x0a1828, 0x050c16, 0x000000, 0xf0f0ff, 0.02, 0.07, 0.044, 0.00, 0.00, 0.00, 0.07, 0.12, 0.85, 1.14]
];
const rgbOf = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
// mod(p): trang chỉnh thêm bảng (vd chế độ bé làm vùng sâu sáng hơn) — một chỗ cho cả đèn lẫn nước
let mod = null;
export const setParamsMod = (f) => { mod = f; };
export function paramsAt(depth) {
  let i = 0; while (i < STOPS.length - 2 && depth > STOPS[i + 1][0]) i++;
  const a = STOPS[i], b = STOPS[i + 1], k = Math.min(1, Math.max(0, (depth - a[0]) / (b[0] - a[0]))), o = { depth };
  C.forEach((n, j) => { const A = rgbOf(a[j + 1]), B = rgbOf(b[j + 1]); o[n] = A.map((v, c) => Math.round(v + (B[c] - v) * k)); });   // sRGB 0..255
  N.forEach((n, j) => { o[n] = a[j + 8] + (b[j + 8] - a[j + 8]) * k; });
  o.lamp = sm(520, 950, depth);
  return mod ? mod(o) : o;
}
