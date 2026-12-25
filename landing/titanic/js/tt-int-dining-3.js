// Phòng ăn hạng ba (boong F): ~16 x 11 m, bảy bàn dài + ghế dài gỗ thông (InstancedMesh), tường ốp gỗ thông sơn trắng, cột thép, cửa sổ tròn hai mạn, đèn trần cao.
// places.json: bàn dài. Không dùng ghế xoay; ánh đèn yếu hơn hạng nhất. Dựng thủ tục.
import { markSeats } from './tt-int-seats.js';
import { make3 } from './tt-int-kit3.js';
import { proMats } from './tt-int-promat.js';
import { neutralLights } from './tt-int-props.js';
import { bentwood } from './tt-int-w0c.js';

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
    T = THREE,
    P = proMats(THREE),
    dk = new T.MeshStandardMaterial({ color: '#2a1a12', roughness: 0.5, side: T.DoubleSide });
  K.room(-HX, -HZ, HX, HZ, H, { floor: X.linoGrey, wall: X.whitePine, ceil: P.plasterWhite, wains: 0.9, wmat: M.pine, tile: 2.5 });
  // W0c theo ảnh H&W 1911: dầm thép sơn trắng chạy ngang trần, cột tròn trắng mảnh, ghế gỗ uốn tối, tranh quảng cáo tàu trên vách
  for (let x = -7; x <= 7.1; x += 2.4) K.box(0.22, 0.34, HZ * 2, P.plasterWhite, x, H - 0.34, 0);
  [-3.4, 0, 3.4].forEach((z) => K.box(HX * 2, 0.14, 0.14, P.plasterWhite, 0, H - 0.5, z));
  [[-3, -HZ + 0.07], [1.5, -HZ + 0.07], [-1, HZ - 0.07], [4, HZ - 0.07]].forEach(([x, z]) => {
    K.box(0.9, 0.7, 0.04, dk, x, 1.35, z);
    K.box(0.76, 0.56, 0.05, new T.MeshStandardMaterial({ color: '#b9c6cc', roughness: 0.8 }), x, 1.42, z);
  });
  [-1, 1].forEach((s) => {
    for (let x = -6.5; x <= 6.6; x += 2.6) K.porthole(x, 1.55, s * (HZ - 0.1), 0, -s, 0.26);
  });
  for (let x = -6; x <= 6.1; x += 3) [-1.9, 1.9].forEach((z) => K.cyl(0.07, 0.07, H, 8, P.plasterWhite, x, 0, z));
  // hai nhóm bảy bàn dài song song dọc tàu: mỗi bàn 12 m, hai ghế dài, đĩa thiếc
  const bench = K.benchGeo(11.4, 0.45, 0.3);
  const bn = [],
    pl = [];
  [-4.6, -3.0, -1.4, 0.2, 1.8, 3.4, 5.0].forEach((z) => {
    K.box(12, 0.05, 0.7, M.pine, 0, 0.74, z);
    K.box(12, 0.02, 0.74, M.linen, 0, 0.8, z);
    [-5, 0, 5].forEach((x) => K.box(0.07, 0.74, 0.5, M.pine, x, 0, z));
    bn.push([0, 0, z - 0.5, 0, 1], [0, 0, z + 0.5, Math.PI, 1]);
    for (let x = -5.6; x <= 5.7; x += 1.4) pl.push([x, 0.82, z - 0.22, 0, 1], [x, 0.82, z + 0.22, 0, 1]);
  });
  const chs = [];
  [-4.6, -3.0, -1.4, 0.2, 1.8, 3.4, 5.0].forEach((z) => {
    for (let x = -6; x <= 6.1; x += 2.4) chs.push([x, 0, z - 0.62, 0, 1], [x, 0, z + 0.62, Math.PI, 1]);
  });
  bentwood(K, dk, chs.slice(0, low ? 40 : 999));
  markSeats(K, chs.slice(0, low ? 40 : 999).filter((c) => Math.abs(c[2]) < HZ - 0.4), 0.48, true);       // ghế sát vách thì không ngồi
  K.inst(new T.CylinderGeometry(0.1, 0.08, 0.02, 6), X.steelBlack, pl);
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
  neutralLights(K);
  K.people([[-3, 0, -3.8, 0.5, 'm'], [1, 0, -2.2, 2, 'f'], [4, 0, 2.6, 4, 'm'], [-2.5, 0, 4.2, 1, 'f']].slice(0, low ? 2 : 4));
  K.blk.length = 0;                                                                 // ghế dài sát bàn: chỉ khoá mặt bàn, chừa lối giữa các hàng bàn
  K.walkAuto(-HX + 0.8, -HZ + 0.4, HX - 1.8, HZ - 0.4, 0, 0.15, [-4.6, -3.0, -1.4, 0.2, 1.8, 3.4, 5.0].map((z) => [-6, z - 0.33, 6, z + 0.33]).concat([[HX - 1.7 - 1.0, -3.5, HX, 3.5]]));
  K.spawn(-HX + 1.6, 0, 0, 0);
  return K.finish3({ hemiK: 0.9 });
}
