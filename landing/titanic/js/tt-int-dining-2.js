// Phòng ăn hạng nhì (boong D): ~22 x 20 m, ốp gỗ sồi có ô khung, trần kem gờ đơn giản, năm bàn dài phủ khăn lanh cùng ghế xoay (InstancedMesh), đĩa, đèn thả quả cầu sợi đốt,
// cửa sổ hai mạn, tủ buffet. Giản dị hơn hạng nhất (places.json: bàn dài và ghế xoay). Dựng thủ tục.
import { markSeats } from './tt-int-seats.js';
import { make3 } from './tt-int-kit3.js';

const OX = -52,
  FY = 6.4,
  HX = 11,
  HZ = 10,
  H = 2.9;
export function build(THREE, ctx) {
  const K = make3(THREE, ctx, OX, FY),
    M = K.mats,
    X = K.X,
    low = K.low,
    T = THREE;
  K.room(-HX, -HZ, HX, HZ, H, { floor: X.lino, wall: M.oakPanel, wains: 0, tile: 3 });
  K.floor(-HX + 1, -HZ + 1, HX - 1, HZ - 1, M.carpetBlue, 0.012, 3);
  [-1, 1].forEach((s) => {
    K.box(HX * 2, 0.12, 0.2, M.oak, 0, H - 0.3, s * (HZ - 0.15));
    K.box(HX * 2, 0.1, 0.12, M.oak, 0, 1.05, s * (HZ - 0.1));
    for (let x = -8.5; x <= 8.6; x += 3.4) K.window(x, 0.85, s * (HZ - 0.1), 1.5, 1.35, 0, -s);
  });
  // năm bàn dài dọc trục x với ghế xoay hai bên
  const chair = K.chairGeo(),
    chairs = [],
    lamps = [];
  [-7.2, -3.6, 0, 3.6, 7.2].forEach((z) => {
    K.box(15, 0.06, 1.0, M.linen, 0, 0.74, z);
    K.box(15, 0.04, 1.06, M.oak, 0, 0.7, z);
    [-6.5, 0, 6.5].forEach((x) => K.box(0.1, 0.7, 0.7, M.oak, x, 0, z));
    for (let x = -6.8; x <= 6.9; x += 1.0) {
      chairs.push([x, 0, z - 0.85, 0, 1], [x, 0, z + 0.85, Math.PI, 1]);
      lamps.push([x + 0.45, 0.78, z - 0.28, 0, 1], [x + 0.45, 0.78, z + 0.28, 0, 1]);
    }
  });
  K.inst(chair, M.leather, chairs);
  markSeats(K, chairs, 0.49, true);
  K.inst(new T.CylinderGeometry(0.11, 0.09, 0.02, 10), M.linen, lamps);
  K.inst(new T.SphereGeometry(0.045, 6, 5), M.glass, lamps.filter((_, i) => i % 3 === 0).map((p) => [p[0], p[1] + 0.1, p[2], 0, 1]));
  // tủ buffet đầu mũi + đèn thả
  K.box(1.0, 1.0, 9, M.oak, HX - 0.9, 0, 0);
  K.box(1.1, 0.05, 9.1, M.walnut, HX - 0.9, 1.0, 0);
  K.box(0.12, 1.6, 8, M.walnut, HX - 0.15, 0.2, 0);
  for (let x = -7.6; x < 8; x += 3.8)
    for (let z of [-5.4, -1.8, 1.8, 5.4]) {
      K.cyl(0.01, 0.01, 0.8, 4, M.brass, x, H - 0.8, z);
      K.mesh(new T.SphereGeometry(0.15, 10, 8), M.bulb, x, H - 0.95, z);
      K.lamp(x, H - 1.1, z, 15, 9, 0);
    }
  K.people([[-6, 0, -5.4, 0, 'm'], [-2, 0, -1.8, 3, 'f'], [4, 0, 1.8, 1, 'm'], [6, 0, 5.4, 2, 'f'], [-4, 0, 5.4, 0.5, 'm']].slice(0, low ? 2 : 5));
  K.door('d2-stair', 'cau-thang-hang-nhi', -HX + 0.05, 0, 5.5, 1, 0);
  K.door('d2-galley', 'nha-bep', HX - 0.05, 0, -8, -1, 0);
  K.walkAuto(-HX + 1.2, -HZ + 0.8, HX - 1.8, HZ - 0.8);
  K.spawn(-HX + 2.4, 0, -9, 0);
  return K.finish3({ hemiK: 0.9 });
}
