// 5 tầng rừng theo độ cao (zones.json) + ánh xạ thanh trượt <-> độ cao. Mỗi tầng cao bằng nhau trên thanh (20%), tuyến tính trong tầng; 0 m ở đáy.
export const MAX_H = 60;
// from/to dùng cho thanh (tầng bụi lấy 2–5 m để các tầng không chồng nhau); c = màu nền [trên, dưới] ban ngày / ban đêm
export const LAYERS = [
  { id: 'tham-la', from: 0, to: 2, day: [0x1b4025, 0x12301c], night: [0x0c1a2e, 0x08121f] },
  { id: 'tang-bui', from: 2, to: 5, day: [0x23552d, 0x1a4423], night: [0x0f2036, 0x0a1626] },
  { id: 'duoi-tan', from: 5, to: 15, day: [0x2f7038, 0x235c2d], night: [0x12263d, 0x0c1a2c] },
  { id: 'tan', from: 15, to: 35, day: [0x5aae50, 0x3f9142], night: [0x16304c, 0x102238] },
  { id: 'tang-vuot', from: 35, to: MAX_H, day: [0x7fcbe6, 0xbfe6d8], night: [0x1a3a5e, 0x132a48] }
];
export const layerAt = (h) => LAYERS.find((z) => h < z.to) || LAYERS[LAYERS.length - 1];
// vị trí trên thanh 0..1 (0 = thảm lá ở đáy) <-> độ cao (m)
export function posOf(h) {
  const i = LAYERS.indexOf(layerAt(h)), z = LAYERS[i];
  return (i + Math.min(1, Math.max(0, (h - z.from) / (z.to - z.from)))) / LAYERS.length;
}
export function heightOf(p) {
  const x = Math.min(0.99999, Math.max(0, p)) * LAYERS.length, i = Math.floor(x), z = LAYERS[i];
  return Math.round(z.from + (x - i) * (z.to - z.from));
}
const mix = (a, b, k) => { const c = (s) => [(s >> 16) & 255, (s >> 8) & 255, s & 255], A = c(a), B = c(b); return A.map((v, i) => Math.round(v + (B[i] - v) * k)); };
// màu nền (trên, dưới) tại vị trí p; đêm dùng bảng đêm
export function skyColors(p, night = false) {
  const col = (q) => {
    const x = Math.min(0.9999, Math.max(0, q)) * LAYERS.length, i = Math.floor(x), k = x - i, s = night ? 'night' : 'day', z = LAYERS[i], nx = LAYERS[Math.min(LAYERS.length - 1, i + 1)];
    const u = Math.min(1, Math.max(0, (k - 0.85) / 0.15));   // đi lên từ đáy tầng (z[1]) tới đỉnh tầng (z[0]), cuối tầng hoà dần sang đáy tầng trên
    return mix(rgbHex(mix(z[s][1], z[s][0], k)), nx[s][1], u * u * (3 - 2 * u));
  };
  return { top: col(p + 0.05), bottom: col(p - 0.04) };
}
const rgbHex = (a) => (a[0] << 16) | (a[1] << 8) | a[2];
export const rgb = (a) => `rgb(${a[0]}, ${a[1]}, ${a[2]})`;
