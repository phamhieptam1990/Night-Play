// Thư viện hạng nhì (boong C): ~15 x 12 m, ốp gỗ sồi sáng, tủ sách kính đầy sách (gáy màu InstancedMesh) hai tường, bàn đọc có đèn chụp xanh, ghế bành da, thảm xanh, cửa sổ mạn.
// places.json: phòng sáng, có tủ sách và bàn đọc. Dựng thủ tục.
import { markSeats } from './tt-int-seats.js';
import { make3 } from './tt-int-kit3.js';

const OX = -34,
  FY = 9.4,
  HX = 7.6,
  HZ = 6.2,
  H = 2.8;
export function build(THREE, ctx) {
  const K = make3(THREE, ctx, OX, FY),
    M = K.mats,
    low = K.low,
    T = THREE;
  K.room(-HX, -HZ, HX, HZ, H, { floor: M.carpetBlue, wall: M.oakPanel, tile: 3 });
  K.box(HX * 2, 0.14, 0.2, M.oak, 0, H - 0.3, -HZ + 0.1);
  K.box(HX * 2, 0.14, 0.2, M.oak, 0, H - 0.3, HZ - 0.1);
  // cửa sổ mạn bắc (z=-HZ)
  for (let x = -5.5; x <= 5.6; x += 3.7) K.window(x, 0.85, -HZ + 0.1, 1.6, 1.5, 0, 1);
  // tủ sách tường nam (3 tủ) và tường đuôi/mũi (mỗi nơi 2 tủ), cửa kính mờ phía trước
  for (let i = 0; i < 4; i++) K.bookcase(-5.6 + i * 3.7, 0, HZ - 0.05, 3.4, 2.4, Math.PI, 6);
  [-3.5, 3.5].forEach((z) => K.bookcase(-HX + 0.05, 0, z, 3.0, 2.4, Math.PI / 2, 6));
  K.bookcase(HX - 0.05, 0, -3.5, 3.0, 2.4, -Math.PI / 2, 6);
  K.door('l2-stair', 'cau-thang-hang-nhi', HX - 0.05, 0, 3.0, -1, 0);
  // bàn đọc dài hai chiếc, đèn chụp xanh, ghế gỗ
  const ch = K.merge([[new T.BoxGeometry(0.5, 0.06, 0.5), 0, 0.46, 0], [new T.BoxGeometry(0.5, 0.55, 0.06), 0, 0.75, -0.22], [new T.BoxGeometry(0.06, 0.46, 0.06), -0.2, 0.23, 0.2], [new T.BoxGeometry(0.06, 0.46, 0.06), 0.2, 0.23, 0.2]]);
  const seats = [],
    lp = [];
  [-2, 2].forEach((z) => {
    K.box(4.6, 0.06, 1.1, M.walnut, -0.6, 0.74, z);
    [-2.7, 1.5].forEach((x) => K.box(0.08, 0.74, 0.8, M.walnut, x, 0, z));
    [-2.2, -1, 0.2].forEach((x) => {
      seats.push([x, 0, z - 0.85, 0, 1], [x, 0, z + 0.85, Math.PI, 1]);
      lp.push([x + 0.6, 0.8, z]);
    });
  });
  K.inst(ch, M.leather, seats);
  markSeats(K, seats, 0.49, true);
  lp.forEach(([x, y, z]) => {
    K.cyl(0.02, 0.02, 0.35, 5, M.brass, x, y, z);
    K.cyl(0.07, 0.14, 0.12, 12, M.green, x, y + 0.35, z);
    K.mesh(new T.SphereGeometry(0.045, 6, 5), M.bulb, x, y + 0.36, z);
  });
  // ghế bành + bàn thấp góc mũi
  const arm = K.merge([[new T.BoxGeometry(0.78, 0.36, 0.75), 0, 0.3, 0], [new T.BoxGeometry(0.78, 0.62, 0.2), 0, 0.72, -0.3], [new T.BoxGeometry(0.2, 0.34, 0.75), -0.4, 0.52, 0], [new T.BoxGeometry(0.2, 0.34, 0.75), 0.4, 0.52, 0]]);
  K.inst(arm, M.leather, [[4.3, 0, 3.7, 3.5], [5.8, 0, 2.4, 3.0], [4.3, 0, -1, 1.2]]);
  K.box(0.9, 0.05, 0.9, M.walnut, 5.2, 0.45, 3.2);
  K.box(0.08, 0.45, 0.08, M.walnut, 5.2, 0, 3.2);
  // lò sưởi nhỏ ở tường mũi? không có tư liệu nên bỏ; đèn trần + đèn tường
  [-4, 0, 4].forEach((x) => [-2.5, 2.5].forEach((z) => {
    K.cyl(0.01, 0.01, 0.6, 4, M.brass, x, H - 0.6, z);
    K.mesh(new T.SphereGeometry(0.14, 10, 8), M.bulb, x, H - 0.75, z);
    K.lamp(x, H - 0.9, z, 22, 9, 2.0);
  }));
  K.people([[-4, 0, 0.1, 1, 'm'], [1.8, 0, -0.6, 2, 'f'], [-1.6, 0, 3.4, 4, 'f']].slice(0, low ? 1 : 3));
  K.walkAuto(-HX + 0.9, -HZ + 0.8, HX - 0.9, HZ - 1.0);
  K.spawn(HX - 1.6, 0, 3.0, Math.PI);
  return K.finish3({ hemiK: 0.9 });
}
