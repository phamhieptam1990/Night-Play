// Thông số ánh sáng/không khí theo vị trí trên thanh độ cao (0..1) và ngày/đêm. Mỗi tầng một mốc giữa tầng, ở giữa thì trộn.
// hor/up/down = màu sương theo hướng nhìn, sun = màu nắng/trăng, dens = sương theo khoảng cách, mist = sương sát đất, dap = bóng lá.
const DAY = [
  // thảm lá mục: ấm, tối dịu, nhiều sương đất
  { at: 0.1, hor: [86, 108, 76], up: [142, 164, 110], down: [30, 36, 22], sun: [255, 220, 164], key: 3.0, hemiS: [214, 232, 172], hemiG: [70, 52, 30], hemi: 1.5,
    dens: 0.046, mist: 0.55, dap: 0.85, rays: 1.0, expo: 1.08, bloom: 0.55, glow: 0.5, sky: 0 },
  // tầng bụi: xanh ẩm, đặc lá
  { at: 0.3, hor: [78, 122, 92], up: [156, 190, 132], down: [22, 42, 28], sun: [255, 226, 160], key: 3.4, hemiS: [206, 238, 190], hemiG: [44, 62, 32], hemi: 1.55,
    dens: 0.05, mist: 0.4, dap: 0.8, rays: 1.1, expo: 1.05, bloom: 0.55, glow: 0.55, sky: 0 },
  // dưới tán: sương lạnh hơn, nhiều lớp thân, tia nắng rõ
  { at: 0.5, hor: [84, 122, 112], up: [186, 210, 168], down: [24, 44, 38], sun: [255, 232, 176], key: 3.3, hemiS: [210, 236, 214], hemiG: [46, 66, 42], hemi: 1.6,
    dens: 0.052, mist: 0.2, dap: 0.65, rays: 1.5, expo: 1.05, bloom: 0.65, glow: 0.7, sky: 0 },
  // trong tán: lá ngược nắng vàng chanh
  { at: 0.7, hor: [134, 172, 112], up: [224, 236, 180], down: [40, 66, 34], sun: [255, 236, 164], key: 3.8, hemiS: [232, 246, 190], hemiG: [70, 92, 34], hemi: 1.6,
    dens: 0.036, mist: 0.0, dap: 0.75, rays: 1.2, expo: 1.02, bloom: 0.6, glow: 0.8, sky: 0.25 },
  // tầng vượt: trời sớm, biển tán tan vào sương vàng
  { at: 0.9, hor: [236, 214, 170], up: [92, 146, 196], down: [130, 152, 128], sun: [255, 214, 150], key: 4.0, hemiS: [190, 216, 245], hemiG: [70, 92, 44], hemi: 1.4,
    dens: 0.0125, mist: 0.0, dap: 0.3, rays: 0.25, expo: 1.0, bloom: 0.45, glow: 0.9, sky: 1 }
];
const night = (d, k) => ({ ...d, ...k });
const N = { sun: [150, 186, 255], hemiS: [104, 140, 205], hemiG: [16, 26, 34], key: 2.3, hemi: 1.35, expo: 1.15, bloom: 0.9, dap: 0.6, glow: 0.4 };
const NIGHT = [
  night(DAY[0], { ...N, hor: [15, 32, 40], up: [30, 58, 76], down: [6, 12, 14], rays: 0.45, mist: 0.28 }),
  night(DAY[1], { ...N, hor: [14, 36, 46], up: [32, 66, 86], down: [5, 14, 16], rays: 0.5, mist: 0.15 }),
  night(DAY[2], { ...N, hor: [20, 44, 62], up: [44, 80, 112], down: [8, 18, 26], rays: 0.8 }),
  night(DAY[3], { ...N, hor: [20, 42, 62], up: [40, 72, 112], down: [8, 18, 24], rays: 0.5 }),
  night(DAY[4], { ...N, hor: [46, 74, 112], up: [6, 12, 34], down: [10, 20, 34], rays: 0.0, dens: 0.016, expo: 1.2 })
];
const mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k);
export function paramsAt(p, isNight) {
  const T = isNight ? NIGHT : DAY;
  let i = 0; while (i < T.length - 2 && p > T[i + 1].at) i++;
  const a = T[i], b = T[i + 1], k = Math.min(1, Math.max(0, (p - a.at - 0.04) / (b.at - a.at - 0.08))), s = k * k * (3 - 2 * k), out = {};
  for (const key of Object.keys(a)) out[key] = mix(a[key], b[key], s);
  return out;
}
