// Phòng chung hạng ba (General Room, boong D phía đuôi): ~15 x 9 m, tường ốp gỗ thông sơn trắng, sàn lót, cột thép, ghế dài + bàn gỗ thông trắng, đàn piano đứng ở góc,
// cửa sổ vuông hai mạn. Đèn điện yếu hơn hạng nhất. places.json: nơi chơi đàn, trò chuyện. Chỉ mô tả cách bố trí, không phán xét. Dựng thủ tục.
import { markSeats } from './tt-int-seats.js';
import { make3 } from './tt-int-kit3.js';
import { proMats } from './tt-int-promat.js';
import { neutralLights, panelWall } from './tt-int-props.js';
import { settees } from './tt-int-w0c.js';

const OX = -92,
  FY = 6.4,
  HX = 7.5,
  HZ = 4.8,
  H = 2.5;
export function build(THREE, ctx) {
  const K = make3(THREE, ctx, OX, FY),
    M = K.mats,
    X = K.X,
    low = K.low,
    T = THREE,
    P = proMats(THREE),
    flo = new T.MeshStandardMaterial({ color: '#9c6a4c', roughness: 0.85 }),
    olive = new T.MeshStandardMaterial({ color: '#7d7747', roughness: 0.95, side: T.DoubleSide });
  // W0c theo tranh 1911: tường trắng pa-nô, trần trắng dầm nhẹ, sàn lino nâu gỗ trơn, cột tròn trắng, ghế dài bọc nỉ xanh olive, gương nhỏ khung gỗ
  K.mesh(new T.PlaneGeometry(HX * 2, HZ * 2), flo, 0, 0, 0).rotation.x = -Math.PI / 2;
  K.ceiling(-HX, -HZ, HX, HZ, H, P.plasterWhite);
  [HZ, -HZ].forEach((z) => panelWall(K, P, -HX, z, HX, z, H, P.plasterFrame, 2.2, 2.6));
  [HX, -HX].forEach((x) => panelWall(K, P, x, -HZ, x, HZ, H, P.plasterFrame, 2.2, 2.6));
  for (let x = -6.5; x <= 6.6; x += 2.6) K.box(0.14, 0.18, HZ * 2, P.plasterWhite, x, H - 0.18, 0);
  [-1, 1].forEach((s) => {
    K.box(HX * 2, 0.1, 0.12, M.pine, 0, 1.0, s * (HZ - 0.08));
    for (let x = -5.5; x <= 5.6; x += 3.7) K.window(x, 0.95, s * (HZ - 0.1), 1.1, 1.0, 0, -s);
  });
  for (let x = -5; x <= 5; x += 5) [-1.7, 1.7].forEach((z) => K.cyl(0.14, 0.14, H, 8, P.plasterWhite, x, 0, z));
  [-3.9, 0, 3.9].forEach((x) => [-1, 1].forEach((sg) => {
    K.box(0.5, 0.9, 0.05, M.walnut, x, 1.15, sg * (HZ - 0.1));
    K.box(0.4, 0.8, 0.06, new T.MeshStandardMaterial({ color: '#cfd8dc', roughness: 0.2, metalness: 0.5 }), x, 1.2, sg * (HZ - 0.12));
  }));
  settees(K, P, olive, [[-3.2, 0, -HZ + 0.7, 0, 1.2], [3.2, 0, -HZ + 0.7, 0, 1.2], [-1.5, 0, HZ - 0.7, Math.PI, 1.2]]);
  // bàn gỗ thông + ghế dài hai bên (4 bàn), ghế dài sát tường
  [-4.8, -1.6, 1.6, 4.8].forEach((x) => {
    K.box(2.4, 0.05, 0.85, M.pine, x, 0.74, -2.0);
    K.box(2.4, 0.05, 0.85, M.pine, x, 0.74, 2.0);
    [-2.0, 2.0].forEach((z) => [-1, 1].forEach((s) => K.box(0.07, 0.74, 0.6, M.pine, x + s * 1.0, 0, z)));
  });
  const bg = K.benchGeo(2.2, 0.45, 0.3);
  const bn = [];
  [-4.8, -1.6, 1.6, 4.8].forEach((x) => [-2.0, 2.0].forEach((z) => bn.push([x, 0, z - 0.7, 0, 1], [x, 0, z + 0.7, Math.PI, 1])));
  K.inst(bg, M.pine, bn);
  markSeats(K, bn.flatMap(([x, y, z, ry]) => [[x - 0.55, y, z, ry], [x + 0.55, y, z, ry]]), 0.47);
  K.inst(K.benchGeo(6, 0.45, 0.35), M.pine, [[-3.2, 0, -HZ + 0.4, 0, 1], [3.2, 0, -HZ + 0.4, 0, 1]]);
  // piano đứng (thân gỗ sẫm, nắp, phím) ở góc đuôi; ghế đẩu
  K.box(1.5, 1.2, 0.65, M.walnut, -HX + 1.0, 0, HZ - 0.5);
  K.box(1.4, 0.06, 0.55, M.oak, -HX + 1.0, 1.2, HZ - 0.5);
  K.box(1.3, 0.04, 0.2, M.linen, -HX + 1.0, 0.8, HZ - 0.9);
  K.box(0.4, 0.04, 0.35, M.pine, -HX + 1.2, 0.46, HZ - 1.3);
  K.cyl(0.03, 0.03, 0.45, 6, M.pine, -HX + 1.2, 0, HZ - 1.3);
  // lò sưởi sắt nhỏ + đèn trần + đồ trang trí đơn giản
  K.box(0.7, 1.0, 0.7, X.cast, HX - 0.6, 0, 0);
  K.cyl(0.1, 0.1, 1.5, 8, X.cast, HX - 0.6, 1.0, 0);
  K.door('g3-exit', 'boong-hang-ba', HX - 0.05, 0, -3, -1, 0);
  K.door('g3-din', 'phong-an-hang-ba', -HX + 0.05, 0, -2, 1, 0);
  [-5, 0, 5].forEach((x) => [-2, 2].forEach((z) => {
    K.cyl(0.01, 0.01, 0.35, 4, M.brass, x, H - 0.35, z);
    K.mesh(new T.SphereGeometry(0.1, 8, 6), M.bulb, x, H - 0.45, z);
    K.lamp(x, H - 0.55, z, 9, 8, 0.9);
  }));
  K.people([[-5, 0, -0.1, 0.4, 'm'], [-0.8, 0, 0.2, 2, 'f'], [4.5, 0, 0.0, 4, 'm'], [-HX + 1.3, 0, HZ - 1.9, 5, 'f']].slice(0, low ? 2 : 4));
  K.walkAuto(-HX + 0.8, -HZ + 0.8, HX - 1.2, HZ - 0.8);
  K.spawn(HX - 1.8, 0, 0, Math.PI);
  neutralLights(K);
  return K.finish3({ hemiK: 1.0 });
}
