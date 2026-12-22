// Hầm hàng (Orlop): khoang hàng ở mũi, ~22 x 15 m, trần thấp có xà thép, sườn tàu lộ ra, thùng gỗ/bao tải/hòm xếp tầng, thùng phi, cần cẩu ray trần, cửa trượt thép. Đèn rất yếu. Dựng thủ tục.
import { make3 } from './tt-int-kit3.js';

const OX = 96,
  FY = -4.4,
  HX = 11,
  HZ = 7.5,
  H = 3.3;
export function build(THREE, ctx) {
  const K = make3(THREE, ctx, OX, FY),
    M = K.mats,
    X = K.X,
    low = K.low,
    T = THREE;
  K.room(-HX, -HZ, HX, HZ, H, { floor: M.pine, wall: X.steelRust, ceil: X.steelBlack, tile: 3 });
  K.floor(-HX, -HZ, HX, HZ, M.pine, 0.01, 2.5);
  // sườn tàu (khung chữ I) hai mạn + xà trần
  for (let x = -HX + 1; x < HX; x += 2.2) {
    [-1, 1].forEach((s) => K.box(0.14, H, 0.42, X.steelBlack, x, 0, s * (HZ - 0.3)));
    K.box(0.22, 0.4, HZ * 2, X.steelBlack, x, H - 0.4, 0);
  }
  for (const z of [-3.2, 0, 3.2]) K.box(HX * 2, 0.18, 0.18, X.steelBlack, 0, H - 0.42, z);
  [-5.5, 0, 5.5].forEach((x) => [-3.2, 3.2].forEach((z) => K.box(0.28, H, 0.28, X.steelBlack, x, 0, z)));
  // hàng hoá: thùng gỗ (khối + nắp), hòm, bao tải, thùng phi
  const cr = [],
    cr2 = [],
    sk = [],
    bar = [];
  let s = 13;
  const rn = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  [
    [-9, -4.6, 5, 2.4],
    [-9, 4.6, 5, 2.4],
    [-3, -5.2, 4, 2],
    [3.5, 5.0, 5, 2.2],
    [8, -5, 3, 2.4],
    [-2.5, 5.3, 4, 2]
  ].forEach(([cx, cz, n, w], bi) => {
    for (let i = 0; i < n; i++) for (let lv = 0; lv < (i % 3 === 0 ? 3 : 2); lv++) cr.push([cx + (i - n / 2) * 1.15, lv * 0.92, cz + (rn() - 0.5) * 0.3, (rn() - 0.5) * 0.15, 1 + rn() * 0.12]);
    if (bi % 2) for (let i = 0; i < 5; i++) sk.push([cx + (i % 3) * 0.55 - 0.5, 0.0, cz + (bi % 4 ? -1.2 : 1.2) + (i >> 1) * 0.6, rn() * 3, 1]);
  });
  K.inst(new T.BoxGeometry(1.05, 0.88, 1.05), M.pine, cr.map((p) => [p[0], p[1] + 0.44, p[2], p[3], p[4]]));
  K.inst(new T.BoxGeometry(1.1, 0.06, 1.1), M.oak, cr.map((p) => [p[0], p[1] + 0.9, p[2], p[3], p[4]]));
  K.inst(new T.CylinderGeometry(0.22, 0.22, 0.6, 8), X.sack, sk.map((p) => [p[0], p[1] + 0.3, p[2], p[3], 1]));
  for (let i = 0; i < 14; i++) bar.push([-1 + (i % 7) * 0.62, i > 6 ? 0.9 : 0, -0.6 + (i > 6 ? 0.3 : 0), 0, 1]);
  K.inst(new T.CylinderGeometry(0.28, 0.28, 0.88, 12), M.oak, bar);
  // hòm hành lý có đai da (hộp tối + đai đồng)
  const tk = [];
  for (let i = 0; i < 9; i++) tk.push([3 + (i % 3) * 1.0, (i / 3) | 0 ? 0.52 : 0, -1 + ((i / 3) | 0) * 0.0 - 0.4, 0, 1]);
  K.inst(new T.BoxGeometry(0.9, 0.5, 0.55), M.leather, tk.map((p) => [p[0] + 2, p[1] + 0.25, p[2], p[3], 1]));
  K.inst(new T.BoxGeometry(0.92, 0.05, 0.57), M.brass, tk.map((p) => [p[0] + 2, p[1] + 0.25, p[2], p[3], 1]));
  // ray trần + palăng; cửa trượt thép dẫn hàng (mạn phải)
  K.box(HX * 1.8, 0.12, 0.3, X.steelBlack, 0, H - 0.75, 0.0);
  K.box(0.5, 0.25, 0.6, X.cast, 1.5, H - 1.0, 0);
  K.cyl(0.02, 0.02, 1.0, 4, X.steelBlack, 1.5, H - 2.0, 0);
  K.mesh(new T.TorusGeometry(0.1, 0.025, 6, 12), M.brass, 1.5, H - 2.05, 0);
  K.box(4, 2.4, 0.16, X.steel, 0, 0, HZ - 0.1);
  [-2, 2].forEach((x) => K.box(0.14, 2.6, 0.3, X.steelBlack, x, 0, HZ - 0.1));
  K.sign('HẦM HÀNG · HOLD', 0, 2.55, HZ - 0.2, 0, -1, 1.5, 0.3, '#d7cfb4');
  K.sdoor('ca-up', 'mui-tau', -HX + 0.12, 0, 0, 1, 0, false);
  K.sdoor('ca-wt', 'khoang-kin', HX - 0.12, 0, 0, -1, 0, true);
  // đèn công tác treo lồng thép (yếu)
  [-7, 0, 7].forEach((x) => [-4.5, 4.5].forEach((z) => (K.lamp(x, H - 0.7, z, 22, 10, 0), K.box(0.3, 0.3, 0.3, X.steelBlack, x, H - 0.95, z))));
  K.walk(-HX + 1.2, -2.1, HX - 1.2, 2.1);
  K.walk(-HX + 1.2, -HZ + 1.6, HX - 1.2, -2.1);
  K.walk(-HX + 1.2, 2.1, HX - 1.2, HZ - 1.6);
  K.spawn(-HX + 2.5, 0, 0, 0);
  return K.finish3({ hemiK: 0.35 });
}
