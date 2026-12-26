// Hình dạng giếng hang dùng chung: vách sau cong ôm lấy máy quay (dựng ở bề rộng chuẩn W0, khung cảnh co giãn theo màn hình), các bậc đá để con vật đứng, mực nước ngầm.
import { fbm, sm, noise } from './util.js';
import { ZH } from '../ld-zones.js';

export const W0 = 6, // nửa bề rộng chuẩn của giếng
  ZB = -6.4, // chiều sâu vách sau
  WL = -2 * ZH - 3.6; // mực nước hồ ngầm
export const LEDGES = [-2.7, -9, -13.6, -22.4, -27.2, -31.8, -43.6, -48.8];
// toạ độ z của vách tại (x chuẩn, y)
export function wallZ(x, y) {
  const u = Math.abs(x) / W0, side = 8.2 * Math.pow(sm(0.4, 1.25, u), 1.4);
  const layer = Math.min(3, Math.max(0, Math.floor(-y / ZH)));
  let n = (fbm(x * 0.42 + 11, y * 0.42) - 0.5) * 2.6 + (noise(x * 1.9, y * 1.9) - 0.5) * 0.35;
  if (layer === 3) {
    // đá phân lớp: gờ ngang, giữa vách phẳng hơn để hoá thạch nằm vào
    const s = y * 0.85 + fbm(x * 0.25, y * 0.1) * 0.9, f = s - Math.floor(s);
    n = (noise(Math.floor(s) * 7.3, 2) - 0.5) * 0.9 + sm(0.75, 1, f) * 0.35 + (noise(x * 1.6, y * 3) - 0.5) * 0.22;
    n *= 0.55 + 0.45 * sm(0.25, 0.8, u);
  }
  return ZB + side + n;
}
// mép trên của miệng hang (tầng nông): vòm mở ra trời ở giữa
export const rimY = (x) => 1.5 + 4.6 * sm(0.15, 0.95, Math.abs(x) / W0) + (fbm(x * 0.7, 3) - 0.5) * 1.1;
export const ledgeZ = (x, y) => -1.5 + (fbm(x * 0.6 + y, y * 0.3) - 0.5) * 1.6; // mép trước của bậc
export const ledgeTop = (x, z, y) => y + (fbm(x * 1.1, z * 1.1 + y) - 0.5) * 0.16;
// bậc đứng gần nhất ngay dưới tâm nhìn
export function ledgeNear(y) {
  let best = LEDGES[0], d = 1e9;
  for (const l of LEDGES) {
    const k = Math.abs(l - (y - 1.8));
    if (k < d) {
      d = k;
      best = l;
    }
  }
  return best;
}
