// Thang độ cao phi tuyến 0 → 11.300 m: 5 tầng (sát đất, thấp, giữa, cao, kỷ lục) mỗi tầng chiếm 20% thanh, tuyến tính trong tầng, nên tầng thấp không bị nén.
// Cũng chứa: màu bầu trời theo độ cao/ngày-đêm, hàm nén độ cao → toạ độ cảnh (comp), khí quyển (nhiệt độ, áp suất, oxy) nội suy từ zones.json.
export const MAX_H = 11300;
export const ZONES = [
  { id: 'sat-dat', from: 0, to: 10 }, { id: 'thap', from: 10, to: 200 }, { id: 'trung', from: 200, to: 2000 },
  { id: 'cao', from: 2000, to: 8000 }, { id: 'ky-luc', from: 8000, to: MAX_H }
];
export const zoneAt = (h) => ZONES.find((z) => h < z.to) || ZONES[ZONES.length - 1];
// vị trí trên thanh 0..1 (0 = mặt đất ở đáy) <-> độ cao (m)
export function posOf(h) {
  const i = ZONES.indexOf(zoneAt(h)), z = ZONES[i];
  return (i + Math.min(1, Math.max(0, (h - z.from) / (z.to - z.from)))) / ZONES.length;
}
export function heightOf(p) {
  const x = Math.min(0.99999, Math.max(0, p)) * ZONES.length, i = Math.floor(x), z = ZONES[i], m = z.from + (x - i) * (z.to - z.from);
  return Math.min(MAX_H, Math.round(m / (m < 200 ? 1 : m < 2000 ? 10 : 50)) * (m < 200 ? 1 : m < 2000 ? 10 : 50));
}
// độ lệch độ cao d (m) → toạ độ y của cảnh: tăng chậm dần nên cả tầng thấp lẫn cao đều thấy được
export const comp = (d) => Math.sign(d) * 7 * Math.log1p(Math.abs(d) / 12);
export const uncomp = (y) => Math.sign(y) * 12 * Math.expm1(Math.abs(y) / 7);
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export { sm };
// bảng màu [trên, dưới (chân trời)] theo vị trí p = 0, .2, .4, .6, .8, 1
const DAY = [[0x4a9ae0, 0xcfe9f8], [0x3f8fdc, 0xbfe0f4], [0x2f78cc, 0xa0cdee], [0x1d56a8, 0x86b8e4], [0x0e2f6e, 0x86b2de], [0x03071a, 0x78a8d6]];
const NIGHT = [[0x050a1c, 0x1a2c52], [0x040818, 0x14264a], [0x030614, 0x10203e], [0x020510, 0x0c1a34], [0x010309, 0x0a142a], [0x000104, 0x070e20]];
const ch = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
const mixC = (a, b, k) => ch(a).map((v, i) => Math.round(v + (ch(b)[i] - v) * k));
export function skyColors(p, night = false) {
  const T = night ? NIGHT : DAY, x = Math.min(0.9999, Math.max(0, p)) * 5, i = Math.floor(x), k = x - i;
  return { top: mixC(T[i][0], T[i + 1][0], k), bottom: mixC(T[i][1], T[i + 1][1], k) };
}
export const rgb = (a) => `rgb(${a[0]}, ${a[1]}, ${a[2]})`;
export const rgbHex = (a) => (a[0] << 16) | (a[1] << 8) | a[2];
// khí quyển tại độ cao h: nội suy tuyến tính trong tầng theo zones.json (ước tính ISA)
export function atmosphere(zones, h) {
  const z = zones.find((x) => h < x.height.max) || zones[zones.length - 1], k = Math.min(1, Math.max(0, (h - z.height.min) / (z.height.max - z.height.min)));
  const c = z.temperature.minC + (z.temperature.maxC - z.temperature.minC) * (1 - k), kpa = z.pressure.minKpa + (z.pressure.maxKpa - z.pressure.minKpa) * (1 - k);
  return { c, kpa, o2: kpa * 0.2095 };
}
