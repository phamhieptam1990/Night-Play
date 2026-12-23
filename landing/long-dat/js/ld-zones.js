// Thang độ sâu 4 tầng: mỗi tầng chiếm 25% thanh và ZH đơn vị cảnh; trong tầng nén kiểu log (tầng nông được giãn rộng). Tầng hoá thạch dùng cột minh hoạ 0-300 m (tuyến tính).
// Vị trí p (0..1000 ‰) → độ sâu thật trong tầng; toạ độ y của cảnh = -p/1000 · 4·ZH (mặt đất ở y = 0, đi xuống thì y âm).
import { COL_MAX, maAt } from './ld-eras.js';

export const ZH = 18,
  SKY = 14,
  NZ = 4,
  PMAX = 1000;
export const ZONES = [
  { id: 'hang-nong', from: 0, to: 10, k: 4, kind: 'soil' },
  { id: 'hang-sau', from: 3, to: 300, k: 25, kind: 'cave' },
  { id: 'nuoc-ngam', from: 1, to: 400, k: 30, kind: 'water' },
  { id: 'hoa-thach', from: 0, to: COL_MAX, k: 0, kind: 'fossil' }
];
export const zoneIdx = (id) =>
  Math.max(
    0,
    ZONES.findIndex((z) => z.id === id)
  );
export const zoneOf = (p) => ZONES[Math.min(NZ - 1, Math.floor((p / PMAX) * NZ))];
const span = (z) => (z.k ? Math.log1p((z.to - z.from) / z.k) : z.to - z.from);
export const uOf = (z, d) => Math.min(1, Math.max(0, (z.k ? Math.log1p(Math.max(0, d - z.from) / z.k) : d - z.from) / span(z)));
export const dOf = (z, u) => (z.k ? z.from + z.k * Math.expm1(u * span(z)) : z.from + u * span(z));
// vị trí thanh (0..1000) ↔ (tầng, độ sâu)
export const posOf = (zid, d) => {
  const i = zoneIdx(zid);
  return Math.round(((i + uOf(ZONES[i], d)) / NZ) * PMAX);
};
export function depthAt(p) {
  const x = Math.min(0.99999, Math.max(0, p / PMAX)) * NZ,
    i = Math.floor(x),
    z = ZONES[i],
    d = dOf(z, x - i);
  return { zone: z, d: z.kind === 'fossil' ? Math.round(d) : d < 10 ? Math.round(d * 10) / 10 : Math.round(d) };
}
export const yOfP = (p) => -(p / PMAX) * NZ * ZH;
export const yOf = (zid, d) => yOfP(posOf(zid, d));
export const maOfP = (p) => maAt(depthAt(p).d);
export const sm = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
// độ tối của cảnh theo toạ độ y (0 = sáng, 1 = đen kịt cần đèn pin): đất nông hơi tối dần, hang + nước ngầm rất tối, tầng hoá thạch sáng như phòng trưng bày
export function darkAt(y) {
  const soil = 0.5 * sm(-6, -ZH, y),
    cave = 0.46 * sm(-ZH, -ZH - 5, y),
    water = -0.04 * sm(-2 * ZH, -2 * ZH - 3, y),
    museum = sm(-3 * ZH + 1, -3 * ZH - 2, y);
  return Math.max(0, (soil + cave + water) * (1 - museum));
}
