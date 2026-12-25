// Hàm nhỏ dùng chung cho các lớp vẽ: nội suy mượt, nhiễu 3D, trộn màu.
const rnd = (x, y, z) => { const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); };
function noise(x, y, z) {
  const i = [Math.floor(x), Math.floor(y), Math.floor(z)], f = [x - i[0], y - i[1], z - i[2]].map((t) => t * t * (3 - 2 * t));
  let s = 0;
  for (let k = 0; k < 8; k++) {
    const d = [k & 1, (k >> 1) & 1, (k >> 2) & 1];
    s += rnd(i[0] + d[0], i[1] + d[1], i[2] + d[2]) * (d[0] ? f[0] : 1 - f[0]) * (d[1] ? f[1] : 1 - f[1]) * (d[2] ? f[2] : 1 - f[2]);
  }
  return s;
}
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const blend = (c, to, k) => { if (k <= 0) return; for (let i = 0; i < 3; i++) c[i] += (to[i] - c[i]) * Math.min(1, k); };
const scale = (c, k) => { c[0] *= k; c[1] *= k; c[2] *= k; };
// nội suy tuyến tính theo bảng mốc [[t, giá trị]]
const table = (keys, t) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [a, va] = keys[i - 1], [b, vb] = keys[i]; return va + (vb - va) * ((t - a) / (b - a)); }
  return keys[keys.length - 1][1];
};
module.exports = { noise, clamp, step, hex, blend, scale, table };
