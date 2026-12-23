// 5 vùng nước theo độ sâu (plan §2) + ánh xạ thanh trượt <-> độ sâu. Mỗi vùng cao bằng nhau trên thanh (20%), tuyến tính trong vùng.
export const MAX_DEPTH = 10994;
export const ZONES = [
  { id: 'sunlit', from: 0, to: 200, c: [0x2fb4e0, 0x1478b8] },
  { id: 'twilight', from: 200, to: 1000, c: [0x1478b8, 0x0b3a74] },
  { id: 'midnight', from: 1000, to: 4000, c: [0x0b3a74, 0x061c3c] },
  { id: 'abyss', from: 4000, to: 6000, c: [0x061c3c, 0x030d22] },
  { id: 'hadal', from: 6000, to: MAX_DEPTH, c: [0x030d22, 0x010410] }
];
export const zoneAt = (m) => ZONES.find((z) => m < z.to) || ZONES[ZONES.length - 1];
// vị trí trên thanh 0..1 (0 = mặt nước) <-> độ sâu (m)
export function posOf(m) {
  const i = ZONES.indexOf(zoneAt(m)), z = ZONES[i];
  return (i + Math.min(1, Math.max(0, (m - z.from) / (z.to - z.from)))) / ZONES.length;
}
export function depthOf(p) {
  const x = Math.min(0.99999, Math.max(0, p)) * ZONES.length, i = Math.floor(x), z = ZONES[i];
  return Math.round(z.from + (x - i) * (z.to - z.from));
}
const mix = (a, b, k) => { const c = (s) => [(s >> 16) & 255, (s >> 8) & 255, s & 255], A = c(a), B = c(b); return A.map((v, i) => Math.round(v + (B[i] - v) * k)); };
// màu nền (trên, dưới) theo vị trí p; bright < 1 làm tối (giao diện tối = biển đêm)
export function seaColors(p, bright = 1) {
  const col = (q) => { const x = Math.min(0.9999, Math.max(0, q)) * ZONES.length, i = Math.floor(x), z = ZONES[i]; return mix(z.c[0], z.c[1], x - i); };
  const k = (rgb) => rgb.map((v) => Math.round(v * bright));
  return { top: k(col(p)), bottom: k(col(p + 0.14)) };
}
export const rgb = (a) => `rgb(${a[0]}, ${a[1]}, ${a[2]})`;
