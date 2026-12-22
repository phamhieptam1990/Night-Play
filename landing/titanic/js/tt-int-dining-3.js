// Phòng ăn hạng ba (boong F): ~16 x 11 m, bảy bàn dài + ghế dài gỗ thông (InstancedMesh), tường ốp gỗ thông sơn trắng, cột thép, cửa sổ tròn hai mạn, đèn trần cao.
// places.json: bàn dài. Không dùng ghế xoay; ánh đèn yếu hơn hạng nhất. Dựng thủ tục.
import { make3 } from './tt-int-kit3.js';

const OX = -78,
  FY = 0.9,
  HX = 8,
  HZ = 5.6,
  H = 2.45;
export function build(THREE, ctx) {
  const K = make3(THREE, ctx, OX, FY),
    M = K.mats,
    X = K.X,
    low = K.low,
    T = THREE;
  K.room(-HX, -HZ, HX, HZ, H, { floor: X.linoGrey, wall: X.whitePine, ceil: X.paintCream, wains: 0.9, wmat: M.pine, tile: 2.5 });
  [-1, 1].forEach((s) => {
    for (let x = -6.5; x <= 6.6; x += 2.6) K.porthole(x, 1.55, s * (HZ - 0.1), 0, -s, 0.26);
  });
  for (let x = -4; x <= 4; x += 4) [-1.9, 1.9].forEach((z) => K.box(0.26, H, 0.26, X.paintCream, x, 0, z));
  // hai nhóm bảy bàn dài song song dọc tàu: mỗi bàn 12 m, hai ghế dài, đĩa thiếc
  const bench = K.benchGeo(11.4, 0.45, 0.3);
  const bn = [],
    pl = [];
  [-4.6, -3.0, -1.4, 0.2, 1.8, 3.4, 5.0].forEach((z) => {
    K.box(12, 0.05, 0.7, M.pine, 0, 0.74, z);
    K.box(12, 0.02, 0.74, M.linen, 0, 0.8, z);
    [-5, 0, 5].forEach((x) => K.box(0.07, 0.74, 0.5, M.pine, x, 0, z));
    bn.push([0, 0, z - 0.5, 0, 1], [0, 0, z + 0.5, Math.PI, 1]);
    for (let x = -5.6; x <= 5.7; x += 0.85) pl.push([x, 0.82, z - 0.22, 0, 1], [x, 0.82, z + 0.22, 0, 1]);
  });
  K.inst(bench, M.pine, bn);
  K.inst(new T.CylinderGeometry(0.1, 0.08, 0.02, 10), X.steelBlack, pl);
  // quầy phục vụ đuôi phòng (tường trong, cửa sang bếp)
  K.box(0.9, 1.0, 7, M.pine, HX - 0.7, 0, 0);
  K.box(1.0, 0.05, 7.1, X.steelBlack, HX - 0.7, 1.0, 0);
  K.door('d3-galley', 'nha-bep', HX - 0.05, 0, 4.1, -1, 0);
  K.door('d3-gen', 'phong-chung-hang-ba', -HX + 0.05, 0, 0, 1, 0);
  [-5.5, -1.8, 1.8, 5.5].forEach((x) => [-3, 0, 3].forEach((z) => {
    K.cyl(0.01, 0.01, 0.3, 4, M.brass, x, H - 0.3, z);
    K.mesh(new T.SphereGeometry(0.1, 8, 6), M.bulb, x, H - 0.4, z);
    K.lamp(x, H - 0.5, z, 8, 8, 0);
  }));
  K.people([[-3, 0, -3.8, 0.5, 'm'], [1, 0, -2.2, 2, 'f'], [4, 0, 2.6, 4, 'm'], [-2.5, 0, 4.2, 1, 'f']].slice(0, low ? 2 : 4));
  K.blk.length = 0;                                                                 // ghế dài sát bàn: chỉ khoá mặt bàn, chừa lối giữa các hàng bàn
  K.walkAuto(-HX + 0.8, -HZ + 0.4, HX - 1.8, HZ - 0.4, 0, 0.15, [-4.6, -3.0, -1.4, 0.2, 1.8, 3.4, 5.0].map((z) => [-6, z - 0.33, 6, z + 0.33]).concat([[HX - 1.7 - 1.0, -3.5, HX, 3.5]]));
  K.spawn(-HX + 1.6, 0, 0, 0);
  return K.finish3({ hemiK: 0.6 });
}
