// Hành lang và cửa sắt ngăn hạng (boong E): hành lang dài ~28 m sơn trắng/kem, hai hàng cửa cabin, vách ngăn thép giữa khu hạng ba và khu khác có cổng sắt song đứng + biển chữ.
// places.json: có các cửa và rào giữa khu hạng ba và các khu khác; việc có bị khoá lúc chìm vẫn còn tranh luận — cảnh chỉ dựng cổng ở trạng thái bình thường (đóng, không mô tả khoá). Dựng thủ tục.
import { make3 } from './tt-int-kit3.js';

const OX = -20,
  FY = 3.4,
  HX = 14,
  HZ = 1.15,
  H = 2.3;
export function build(THREE, ctx) {
  const K = make3(THREE, ctx, OX, FY),
    M = K.mats,
    X = K.X,
    T = THREE;
  K.room(-HX, -HZ, HX, HZ, H, { floor: X.linoGrey, wall: X.whitePine, ceil: X.paintCream, wains: 0.9, wmat: M.pine, tile: 2, skipW: true });
  // ống, dầm trần, cửa cabin hai bên (mỗi 2,4 m)
  K.hcyl(0.09, HX * 2, 'x', X.steelBlack, 0, H - 0.2, HZ - 0.3, 8);
  K.hcyl(0.06, HX * 2, 'x', X.steelBlack, 0, H - 0.18, -HZ + 0.3, 8);
  for (let x = -12.5; x < 11; x += 2.4)
    [-1, 1].forEach((s) => {
      K.box(0.82, 1.95, 0.08, X.paintCream, x, 0, s * (HZ - 0.02));
      K.box(0.06, 0.06, 0.07, M.brass, x + 0.28, 0.95, s * (HZ - 0.08));
    });
  for (let x = -12; x <= 12; x += 6) K.box(0.14, 0.3, HZ * 2, X.steelBlack, x, H - 0.3, 0);
  // vách ngăn thép x=+8 có cổng sắt (song đứng) rộng 1,1 m, cánh kép + biển chữ hai mặt
  const bx = 8;
  K.box(0.25, H, HZ - 0.55, X.steel, bx, 0, -(HZ + 0.55) / 2);
  K.box(0.25, H, HZ - 0.55, X.steel, bx, 0, (HZ + 0.55) / 2);
  K.box(0.25, H - 2.0, 1.1, X.steel, bx, 2.0, 0);
  const bars = [];
  for (let i = 0; i < 10; i++) bars.push([bx, 0, -0.5 + i * 0.111, 0, 1]);
  K.inst(new T.BoxGeometry(0.04, 2.0, 0.035), X.steelBlack, bars);
  K.box(0.06, 0.06, 1.1, X.steelBlack, bx, 0.9, 0);
  K.box(0.06, 0.06, 1.1, X.steelBlack, bx, 1.95, 0);
  K.box(0.06, 0.06, 1.1, X.steelBlack, bx, 0.05, 0);
  K.box(0.08, 2.0, 0.05, X.steelBlack, bx, 0, 0);
  K.sign('HẠNG BA · THIRD CLASS', bx - 0.15, 2.2, 0, -1, 0, 1.1, 0.22, '#e8e2cc');
  K.sign('SECOND CLASS · HẠNG NHÌ', bx + 0.15, 2.2, 0, 1, 0, 1.1, 0.22, '#e8e2cc');
  // cuối hành lang phía đuôi: cửa sang cabin/phòng chung
  K.door('g3b-cabin', 'cabin-hang-ba', -HX + 0.05, 0, 0, 1, 0, X.whitePine);
  K.door('g3b-gen', 'phong-chung-hang-ba', 4, 0, HZ - 0.06, 0, -1, X.whitePine);
  // đèn trần dọc hành lang (yếu)
  for (let x = -12; x <= 12; x += 4) {
    K.mesh(new T.SphereGeometry(0.09, 8, 6), M.bulb, x, H - 0.28, 0);
    K.lamp(x, H - 0.4, 0, x < bx ? 8 : 12, 8, 0);
  }
  K.figures([[-6, 0, 0.68, 0.4], [3, 0, -0.68, 3]], 'p', X.crew);
  K.walkAuto(-HX + 0.8, -HZ + 0.4, bx - 0.8, HZ - 0.4);
  K.spawn(-10, 0, 0, 0);
  return K.finish3({ hemiK: 0.6 });
}
