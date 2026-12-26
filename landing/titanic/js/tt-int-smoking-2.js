// Phòng hút thuốc hạng nhì (boong B, dành cho nam): ~13 x 10 m, ốp gỗ sồi sẫm, ghế dài bọc da đỏ sát tường, bàn tròn đánh bài + ghế gỗ, bát gạt tàn, cửa sổ mạn, đèn vàng ấm.
// Giản dị hơn phòng hút thuốc hạng nhất (không lò sưởi cẩm thạch/kính màu). Dựng thủ tục.
import { markSeats } from './tt-int-seats.js';
import { make3 } from './tt-int-kit3.js';

const OX = -30,
  FY = 12.4,
  HX = 6.5,
  HZ = 5,
  H = 2.8;
export function build(THREE, ctx) {
  const K = make3(THREE, ctx, OX, FY),
    M = K.mats,
    low = K.low,
    T = THREE;
  K.room(-HX, -HZ, HX, HZ, H, { floor: M.carpetRed, wall: M.mahogPanel, tile: 3, ceil: M.ceil });
  K.box(HX * 2, 0.14, 0.2, M.mahog, 0, H - 0.3, -HZ + 0.1);
  K.box(HX * 2, 0.14, 0.2, M.mahog, 0, H - 0.3, HZ - 0.1);
  for (let x = -4.5; x <= 4.6; x += 3) K.window(x, 0.85, -HZ + 0.1, 1.5, 1.4, 0, 1);
  // ghế dài da đỏ dọc tường nam/đuôi (hộp ghép: đế + nệm + lưng)
  const bench = (len) => K.merge([[new THREE.BoxGeometry(len, 0.3, 0.6), 0, 0.3, 0], [new THREE.BoxGeometry(len, 0.55, 0.14), 0, 0.72, -0.26]]);
  K.inst(bench(4.0), M.velvet, [[-3.4, 0, HZ - 0.4, Math.PI, 1], [0.8, 0, HZ - 0.4, Math.PI, 1], [HX - 0.4, 0, 0, -Math.PI / 2, 1]].map((p) => p));
  K.inst(bench(3.2), M.velvet, [[-HX + 0.4, 0, 0, Math.PI / 2, 1]]);
  // bàn tròn đánh bài (4) + ghế gỗ; bát gạt tàn
  const tb = K.merge([[new T.CylinderGeometry(0.5, 0.5, 0.04, 16), 0, 0.72, 0], [new T.CylinderGeometry(0.06, 0.09, 0.7, 8), 0, 0.35, 0], [new T.CylinderGeometry(0.28, 0.3, 0.03, 12), 0, 0.02, 0]]);
  const ch = K.merge([[new T.BoxGeometry(0.42, 0.05, 0.42), 0, 0.46, 0], [new T.BoxGeometry(0.42, 0.5, 0.05), 0, 0.72, -0.2], [new T.BoxGeometry(0.05, 0.46, 0.05), -0.17, 0.23, 0.17], [new T.BoxGeometry(0.05, 0.46, 0.05), 0.17, 0.23, 0.17]]);
  const ts = [],
    cs = [],
    ca = [];
  [[-3.4, -1.6], [0.4, -1.8], [3.6, -1.2], [-1.6, 1.5]].forEach(([x, z], i) => {
    ts.push([x, 0, z, 0, 1]);
    ca.push([x, 0.77, z, 0, 1]);
    for (let k = 0; k < 4; k++) {
      const a = k * 1.571 + i;
      cs.push([x + Math.cos(a) * 0.85, 0, z + Math.sin(a) * 0.85, Math.atan2(-Math.cos(a), -Math.sin(a)) + 0, 1]);
    }
  });
  K.inst(tb, M.oak, ts);
  K.inst(ch, M.oak, cs);
  markSeats(K, cs, 0.49);
  K.inst(new T.CylinderGeometry(0.06, 0.05, 0.03, 8), M.brass, ca);
  K.inst(new T.BoxGeometry(0.14, 0.01, 0.2), M.linen, ca.map((p) => [p[0] + 0.15, p[1] + 0.03, p[2], 0.3, 1]));
  // đồng hồ tường, giá báo, ống nhổ đồng — chi tiết đời thường
  K.cyl(0.26, 0.26, 0.06, 20, M.brass, HX - 0.1, 2.0, -0.1).rotation.z = Math.PI / 2;
  K.box(0.12, 1.1, 0.7, M.walnut, -HX + 0.1, 0.5, -3.6);
  K.door('s2-stair', 'cau-thang-hang-nhi', HX - 0.05, 0, -3.4, -1, 0);
  K.door('s2-deck', 'boong-dao-b', -HX + 0.05, 0, 3.6, 1, 0);
  [-3.5, 0, 3.5].forEach((x) => [-1.6, 1.6].forEach((z) => {
    K.cyl(0.01, 0.01, 0.5, 4, M.brass, x, H - 0.5, z);
    K.mesh(new T.SphereGeometry(0.13, 10, 8), M.bulb, x, H - 0.62, z);
    K.lamp(x, H - 0.8, z, 20, 8, 1.8);
  }));
  K.people([[-3.2, 0, -0.5, 1, 'm'], [0.4, 0, -0.5, 3, 'm'], [3.7, 0, -2.1, 2, 'm']].slice(0, low ? 1 : 3));
  K.walkAuto(-HX + 0.9, -HZ + 0.8, HX - 0.9, HZ - 1.0);
  K.spawn(5, 0, -3.4, Math.PI);
  return K.finish3({ hemiK: 0.9 });
}
