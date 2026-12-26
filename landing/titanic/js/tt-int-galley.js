// Nhà bếp chính (boong D): ~24 x 14 m, tường gạch men trắng, sàn gạch nung, hai dãy bếp gang lớn có chụp hút đồng, ba bàn thép chế biến, giàn treo chảo/nồi đồng, đầu bếp (mũ cao trắng).
// Bố trí theo mô tả: phục vụ nhiều phòng ăn (cửa dẫn sang phòng ăn hạng nhất/nhì/ba). Dựng thủ tục.
import { markPost } from './tt-int-seats.js';
import { make3 } from './tt-int-kit3.js';

const OX = 8,
  FY = 6.4,
  HX = 12,
  HZ = 7,
  H = 3.1;
export function build(THREE, ctx) {
  const K = make3(THREE, ctx, OX, FY),
    M = K.mats,
    X = K.X,
    low = K.low,
    T = THREE;
  K.room(-HX, -HZ, HX, HZ, H, { floor: X.quarry, wall: X.tile, ceil: M.ceil, tile: 3 });
  K.floor(-HX, -HZ, HX, HZ, X.quarry, 0.005, 3);
  // dải gạch tối chân tường + cột thép
  [-1, 1].forEach((s) => K.box(HX * 2, 0.9, 0.06, X.steelBlack, 0, 0, s * (HZ - 0.12)));
  for (let x = -9; x <= 9; x += 6) [-1, 1].forEach((s) => K.box(0.3, H, 0.3, X.paintCream, x, 0, s * 2.9));
  // hai dãy bếp gang sát tường bắc (z=-HZ): thân gang, mặt bếp, lò, chụp hút đồng
  [-6.5, 6.5].forEach((x) => {
    K.box(9, 0.95, 1.7, X.cast, x, 0, -HZ + 1.1);
    K.box(9.2, 0.08, 1.8, X.steelBlack, x, 0.95, -HZ + 1.1);
    for (let i = 0; i < 6; i++) {
      K.box(1.1, 0.7, 0.06, X.steelBlack, x - 3.7 + i * 1.5, 0.12, -HZ + 1.96);
      K.cyl(0.32, 0.32, 0.03, 14, X.cast, x - 3.7 + i * 1.5, 1.03, -HZ + 1.0);
    }
    K.box(9.2, 0.5, 1.9, X.copper, x, H - 1.45, -HZ + 1.2);
    K.cyl(0.4, 0.4, 0.9, 12, X.copper, x - 3, H - 0.9, -HZ + 1.2);
    K.cyl(0.4, 0.4, 0.9, 12, X.copper, x + 3, H - 0.9, -HZ + 1.2);
    K.lamp(x, 1.4, -HZ + 1.5, 10, 6, 0);
    K.pool(x, 0.03, -HZ + 1.0, 3.2, 0.25, '#ff6a20');
  });
  // bàn chế biến thép (3 chiếc) + dụng cụ
  const pots = [],
    pans = [],
    plates = [];
  [-7.5, 0, 7.5].forEach((tx) => {
    K.box(6.2, 0.9, 1.2, X.steel, tx, 0, 0.5);
    K.box(6.3, 0.06, 1.3, M.linen, tx, 0.9, 0.5);
    K.box(6.0, 0.16, 1.0, X.steelBlack, tx, 0.1, 0.5);
    for (let i = 0; i < 5; i++) {
      pots.push([tx - 2.3 + i * 1.1, 0.96, 0.2 + (i % 2) * 0.5, 0, 0.8 + (i % 3) * 0.12]);
      plates.push([tx - 2.2 + i * 1.1, 0.97, 0.8, 0, 1]);
    }
  });
  K.inst(new T.CylinderGeometry(0.2, 0.18, 0.3, 12), X.copper, pots);
  K.inst(new T.CylinderGeometry(0.17, 0.17, 0.03, 10), M.linen, plates);
  // giàn treo nồi chảo đồng trên bàn giữa
  K.box(14, 0.06, 0.06, X.steelBlack, 0, H - 0.55, 0.5);
  for (let i = 0; i < 20; i++) pans.push([-6.5 + i * 0.7, H - 1.0, 0.5, 0, 0.7 + (i % 4) * 0.1]);
  K.inst(new T.CylinderGeometry(0.15, 0.13, 0.16, 12), X.copper, pans);
  // tủ lạnh/kho (tường nam), bồn rửa, kệ đĩa
  K.box(7, 2.3, 1.2, X.paintCream, -5, 0, HZ - 0.8);
  [-7, -5, -3].forEach((x) => K.box(0.04, 2.0, 0.05, M.brass, x + 1, 0.1, HZ - 1.42));
  K.box(5, 0.9, 1.0, X.steel, 5.5, 0, HZ - 0.7);
  K.box(2.2, 0.15, 0.7, X.steelBlack, 5.5, 0.9, HZ - 0.7);
  K.box(0.3, 0.8, 0.4, M.brass, 7, 0.95, HZ - 1.0);
  const shelf = [];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 18; i++) shelf.push([2.5 + (i % 9) * 0.3, 1.3 + r * 0.45 + (i >> 3) * 0.0, HZ - 0.4, 0, 1]);
  K.box(6, 0.04, 0.5, M.oak, 5.5, 1.28, HZ - 0.4);
  K.box(6, 0.04, 0.5, M.oak, 5.5, 1.73, HZ - 0.4);
  K.inst(new T.CylinderGeometry(0.12, 0.1, 0.025, 10), M.linen, shelf.filter((p, i) => i < 36));
  // đầu bếp
  [[-7.5, 1.4, 3.14], [0, -0.6, 0], [7.5, -0.6, 0], [-6.5, -HZ + 2.4, 3.14], [6.5, -HZ + 2.4, 3.14], [3, 1.55, 3.14]]
    .slice(0, low ? 3 : 6).forEach(([x, z, ry]) => markPost(K, x, 0, z, ry, 'k', 'cook'));
  // cửa sang các phòng ăn (cửa quay gỗ), cửa kho
  K.door('ga-1st', 'phong-an-hang-nhat', HX - 0.05, 0, -3.2, -1, 0);
  K.door('ga-2nd', 'phong-an-hang-nhi', HX - 0.05, 0, 3.2, -1, 0);
  K.door('ga-3rd', 'phong-an-hang-ba', -HX + 0.05, 0, 0, 1, 0);
  // đèn trần sợi đốt sáng trắng ấm hơn
  [-8, 0, 8].forEach((x) => [-3, 3.4].forEach((z) => K.lamp(x, H - 0.4, z, 36, 10)));
  K.walk(-HX + 0.9, -HZ + 2.3, HX - 0.9, HZ - 1.5);
  K.walk(-HX + 0.9, -0.3, HX - 0.9, 0.0);
  K.spawn(10, 0, 3.4, Math.PI);
  return K.finish3({ hemiK: 0.8 });
}
