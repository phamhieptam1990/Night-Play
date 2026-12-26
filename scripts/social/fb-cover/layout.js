// Hai khổ bìa: 'cao' 1640x924 (mặc định) và 'thap' 1640x720 (?v=thap). Toạ độ theo khung thiết kế.
const COMMON = { W: 1640, K: 2, F: 2377 };
const LAYOUTS = {
  cao: { H: 924, horizon: 626, earth: [1205, 716, 492], lon: 113,
    ship: { x: 1140, waterY: 716, width: 750 }, rubik: [1430, 244, 100], buddy: [870, 274, 166] },
  thap: { H: 720, horizon: 500, earth: [1150, 590, 440], lon: 104,
    ship: { x: 1128, waterY: 582, width: 610 }, rubik: [1375, 158, 90], buddy: [872, 234, 136] },
};
export const variant = new URLSearchParams(location.search).get('v') === 'thap' ? 'thap' : 'cao';
export const L = { ...COMMON, ...LAYOUTS[variant] };

// Hằng số cho shader, suy ra từ khổ đang dựng.
export function defines() {
  const n = (v) => v.toFixed(3), [ex, ey, er] = L.earth, s = L.ship;
  const d = { K: L.K, EX: ex, EY: ey, ER: er, LON: L.lon, SX: s.x, SW: s.width / 750, WY: s.waterY, FH: L.H,
    FOCAL: L.F, CAMH: (s.waterY - L.horizon) * 269 / s.width, SUNX: ex + 0.66 * (er + 3) };
  return Object.entries(d).map(([k, v]) => `#define ${k} ${n(v)}`).join('\n');
}
