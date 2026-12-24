// Thông số cảnh theo vị trí p (0..1) trên thanh độ cao và ngày/đêm. Mỗi tầng một mốc giữa tầng, giữa hai tầng thì trộn.
// Trời: up/hor/down (sRGB), sun = màu nắng/trăng, dens = sương theo khoảng cách. Đất: alt = máy cách mặt đất (đơn vị cảnh), speed = tốc độ trôi,
// amp = đồi, peak = núi, river/coast = sông/biển, fields/forest = ruộng/rừng, sea = biển mây (khoảng cách dưới máy; seaOn), cum = mây tích, pitch = chúc máy (rad).
const DAY = [
  { at: 0.1, up: [88, 140, 204], hor: [255, 208, 152], down: [150, 138, 110], sun: [255, 190, 112], key: 3.1, amb: [150, 176, 200], ambK: 1.0, dens: 0.0085, glow: 1.0, expo: 1.0, bloom: 0.5,
    alt: 2.5, speed: 5.5, amp: 1.5, peak: 0, himal: 0, snow: 999, river: 1, coast: 0, fields: 0, forest: 0.45, meadow: 1, village: 0, trees: 1, seaOn: 0, sea: 60, cum: 0.35, cumY: 34, cumR: 40,
      pitch: 0.115, bend: 0.00002, arc: 0, stars: 0, cirrus: 0.6 },
  { at: 0.3, up: [62, 124, 202], hor: [236, 210, 178], down: [132, 140, 136], sun: [255, 196, 122], key: 3.2, amb: [146, 178, 214], ambK: 1.05, dens: 0.0040, glow: 0.85, expo: 1.0, bloom: 0.5,
    alt: 12, speed: 10, amp: 4, peak: 0, himal: 0, snow: 999, river: 1, coast: 1, fields: 0.9, forest: 0.6, meadow: 0.5, village: 1, trees: 1, seaOn: 0, sea: 80, cum: 0.45, cumY: 30, cumR: 45,
      pitch: 0.14, bend: 0.00004, arc: 0, stars: 0, cirrus: 0.6 },
  { at: 0.5, up: [40, 100, 188], hor: [166, 196, 226], down: [94, 126, 166], sun: [255, 206, 140], key: 3.3, amb: [124, 164, 224], ambK: 1.05, dens: 0.0017, glow: 0.55, expo: 1.0, bloom: 0.5,
    alt: 44, speed: 15, amp: 4, peak: 38, himal: 0, snow: 999, river: 0, coast: 0, fields: 0.2, forest: 0.85, meadow: 0.3, village: 0, trees: 0, seaOn: 0, sea: 90, cum: 0.45, cumY: -13, cumR: 22,
      pitch: 0.17, bend: 0.00006, arc: 0, stars: 0, cirrus: 0.5 },
  { at: 0.7, up: [10, 44, 120], hor: [128, 172, 228], down: [70, 108, 164], sun: [255, 204, 146], key: 3.4, amb: [120, 160, 228], ambK: 1.0, dens: 0.0013, glow: 0.45, expo: 0.98, bloom: 0.45,
    alt: 64, speed: 17, amp: 2, peak: 80, himal: 1, snow: 35, river: 0, coast: 0, fields: 0, forest: 0.12, meadow: 0.2, village: 0, trees: 0, seaOn: 1, sea: 35, cum: 0.22, cumY: -34, cumR: 16,
      pitch: 0.12, bend: 0.00009, arc: 0.01, stars: 0, cirrus: 0.8 },
  { at: 0.84, up: [3, 10, 38], hor: [128, 176, 232], down: [78, 112, 162], sun: [255, 224, 186], key: 3.3, amb: [88, 126, 208], ambK: 0.95, dens: 0.0010, glow: 0.5, expo: 1.0, bloom: 0.5,
    alt: 100, speed: 20, amp: 2, peak: 108, himal: 1, snow: 50, river: 0, coast: 0, fields: 0, forest: 0, meadow: 0, village: 0, trees: 0, seaOn: 1, sea: 49, cum: 0.14, cumY: -52, cumR: 12, pitch: 0.15,
      bend: 0.00022, arc: 0.11, stars: 0.75, cirrus: 0.25 }
];
const N = { sun: [156, 184, 255], key: 1.25, amb: [62, 90, 150], ambK: 0.8, expo: 1.12, bloom: 0.85, glow: 0.45, stars: 1, cirrus: 0.25 };
const night = (d, k) => ({ ...d, ...N, ...k });
const NIGHT = [
  night(DAY[0], { up: [6, 14, 40], hor: [34, 58, 98], down: [10, 18, 30] }),
  night(DAY[1], { up: [5, 12, 38], hor: [32, 54, 96], down: [9, 16, 30] }),
  night(DAY[2], { up: [4, 11, 36], hor: [34, 58, 102], down: [10, 20, 38] }),
  night(DAY[3], { up: [3, 8, 30], hor: [38, 62, 108], down: [12, 24, 46] }),
  night(DAY[4], { up: [0, 2, 12], hor: [34, 62, 118], down: [8, 18, 40], expo: 1.2 })
];
const mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k);
export function paramsAt(p, isNight) {
  const T = isNight ? NIGHT : DAY;
  let i = 0; while (i < T.length - 2 && p > T[i + 1].at) i++;
  const a = T[i], b = T[i + 1], k = Math.min(1, Math.max(0, (p - a.at - 0.04) / (b.at - a.at - 0.08))), s = k * k * (3 - 2 * k), out = {};
  for (const key of Object.keys(a)) out[key] = mix(a[key], b[key], s);
  return out;
}
