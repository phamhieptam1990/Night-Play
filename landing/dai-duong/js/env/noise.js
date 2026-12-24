// Nhiễu giá trị + số ngẫu nhiên có hạt giống (địa hình/bố cục giống nhau mỗi lần nạp).
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hash = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683); h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const fade = (t) => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;
export function noise3(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = fade(x - X), v = fade(y - Y), w = fade(z - Z);
  const c = (i, j, k) => hash(X + i, Y + j, Z + k), face = (k) => lerp(lerp(c(0, 0, k), c(1, 0, k), u), lerp(c(0, 1, k), c(1, 1, k), u), v);
  return lerp(face(0), face(1), w) * 2 - 1;
}
export const noise2 = (x, z) => noise3(x, 0.37, z);
export function fbm(x, z, oct = 4) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < oct; i++) { s += a * noise2(x * f + i * 17.3, z * f - i * 9.1); f *= 2.03; a *= 0.5; } return s; }
export function ridge(x, z, oct = 4) {
  let s = 0, a = 0.55, f = 1;
  for (let i = 0; i < oct; i++) { const n = 1 - Math.abs(noise2(x * f + i * 5.7, z * f + i * 3.3)); s += a * n * n; f *= 2.1; a *= 0.5; }
  return s;
}
export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
