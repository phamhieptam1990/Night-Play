// Buồng thuyền trưởng Edward Smith (boong thuyền, kề đài chỉ huy): phòng khách làm việc ~5,2 x 4,2 m (bàn viết gỗ óc chó, tủ sách, ghế bành, bản đồ trên tường) + buồng ngủ (giường gỗ, tủ áo)
// + phòng tắm nhỏ. Sơn kem + ốp gỗ tếch như đài chỉ huy, cửa sổ nhìn ra boong. Đèn điện 2400K. Dựng thủ tục.
import { make3 } from './tt-int-kit3.js';

const OX = 62,
  FY = 17.3,
  H = 2.55;
export function build(THREE, ctx) {
  const K = make3(THREE, ctx, OX, FY),
    M = K.mats,
    X = K.X,
    T = THREE;
  // phòng làm việc x∈[-2.6,2.6] z∈[-2.1,2.1]; buồng ngủ z∈[2.1,5.4]; tắm x∈[1.0,2.6] z∈[5.4,7.2]
  K.room(-2.6, -2.1, 2.6, 2.1, H, { floor: M.carpetBlue, wall: M.plaster, wains: 1.0, wmat: M.pine, tile: 2.5, skipN: true });
  K.room(-2.6, 2.1, 2.6, 5.4, H, { floor: M.carpetBlue, wall: M.plaster, wains: 1.0, wmat: M.pine, tile: 2.5, skipS: true });
  K.wall(-2.6, 2.1, -0.7, 2.1, H, M.plaster, 1.0, M.pine);
  K.wall(0.7, 2.1, 2.6, 2.1, H, M.plaster, 1.0, M.pine);
  K.box(1.4, 0.4, 0.22, M.pine, 0, H - 0.4, 2.1);
  K.floor(1.0, 5.4, 2.6, 7.2, X.tile, 0, 2);
  K.ceiling(1.0, 5.4, 2.6, 7.2, H);
  K.wall(1.0, 7.2, 2.6, 7.2, H, X.tile, 0, M.oak);
  K.wall(1.0, 5.4, 1.0, 7.2, H, X.tile, 0, M.oak);
  K.wall(2.6, 5.4, 2.6, 7.2, H, X.tile, 0, M.oak);
  K.wall(1.0, 5.4, 1.4, 5.4, H, M.plaster, 0, M.oak);
  K.wall(2.2, 5.4, 2.6, 5.4, H, M.plaster, 0, M.oak);
  K.door('cp-bridge', 'dai-chi-huy', -2.55, 0, 0.2, 1, 0);
  K.door('cp-deck', 'boong-thuyen', 2.55, 0, -1.2, -1, 0);
  K.window(-0.8, 1.2, -2.02, 1.3, 1.0, 0, 1);
  K.window(1.4, 1.2, -2.02, 1.1, 1.0, 0, 1);
  K.window(0, 1.2, 5.32, 1.0, 0.9, 0, -1);
  // bàn viết lớn dưới cửa sổ, ghế xoay, đèn bàn, hải đồ cuộn
  K.box(1.9, 0.06, 0.9, M.walnut, -0.4, 0.74, -1.5);
  [[-1.3, -1.9], [0.5, -1.9], [-1.3, -1.1], [0.5, -1.1]].forEach(([x, z]) => K.box(0.07, 0.74, 0.07, M.walnut, x, 0, z));
  K.box(0.55, 0.16, 0.8, M.walnut, -1.1, 0.58, -1.5);
  K.box(0.5, 0.02, 0.35, X.paper, -0.3, 0.8, -1.5);
  K.cyl(0.08, 0.08, 0.5, 10, M.linen, 0.2, 0.8, -1.3).rotation.z = Math.PI / 2;
  K.box(0.16, 0.04, 0.16, M.brass, 0.3, 0.8, -1.8);
  K.mesh(new T.SphereGeometry(0.09, 8, 6), M.bulb, 0.3, 1.2, -1.8);
  K.cyl(0.015, 0.015, 0.4, 6, M.brass, 0.3, 0.8, -1.8);
  const ch = K.merge([[new T.BoxGeometry(0.55, 0.12, 0.55), 0, 0.46, 0], [new T.BoxGeometry(0.55, 0.55, 0.1), 0, 0.82, -0.26], [new T.CylinderGeometry(0.04, 0.04, 0.45, 6), 0, 0.22, 0]]);
  K.inst(ch, M.leather, [[-0.4, 0, -0.5, 3.14]]);
  // tủ sách tường nam, ghế bành + bàn thấp ở giữa, thảm
  K.bookcase(-1.8, 0, -2.0, 1.8, 2.0, 0, 5);
  K.bookcase(0.9, 0, -2.0, 1.0, 2.0, 0, 5);
  K.floor(-1.4, -0.3, 0.9, 1.5, M.carpetRed, 0.015, 1.2);
  const arm = K.merge([[new T.BoxGeometry(0.8, 0.4, 0.78), 0, 0.3, 0], [new T.BoxGeometry(0.8, 0.6, 0.2), 0, 0.72, -0.3], [new T.BoxGeometry(0.18, 0.4, 0.78), -0.42, 0.5, 0], [new T.BoxGeometry(0.18, 0.4, 0.78), 0.42, 0.5, 0]]);
  K.inst(arm, M.leather, [[-0.8, 0, 0.9, 1.0], [0.3, 0, 0.9, -1.0]]);
  K.box(0.7, 0.04, 0.7, M.walnut, -0.25, 0.5, 0.9);
  K.box(0.07, 0.5, 0.07, M.walnut, -0.25, 0, 0.9);
  // tranh/bản đồ khung đồng trên tường tây + đồng hồ
  K.plane(1.1, 0.8, new T.MeshStandardMaterial({ map: X.t.paper, roughness: 0.8 }), -2.46, 1.7, 0.9, 0, Math.PI / 2);
  K.box(0.04, 0.9, 1.2, M.brass, -2.5, 1.25, 0.9);
  K.cyl(0.2, 0.2, 0.05, 20, M.brass, -2.5, 1.9, -0.5).rotation.z = Math.PI / 2;
  // buồng ngủ: giường đôi gỗ có đầu giường, tủ áo, bàn đầu giường, ghế
  K.box(1.5, 0.35, 2.05, M.walnut, -1.3, 0, 3.9);
  K.box(1.4, 0.2, 1.95, M.linen, -1.3, 0.35, 3.9);
  K.box(1.4, 0.1, 0.5, M.linen, -1.3, 0.55, 3.05);
  K.box(1.55, 1.1, 0.1, M.walnut, -1.3, 0, 4.95);
  K.box(1.0, 2.1, 0.55, M.walnut, 1.9, 0, 3.0);
  K.box(0.5, 0.6, 0.45, M.walnut, -0.2, 0, 4.7);
  K.mesh(new T.SphereGeometry(0.07, 8, 6), M.bulb, -0.2, 0.82, 4.7);
  // phòng tắm: bồn, chậu, gương
  K.box(1.4, 0.55, 0.65, M.linen, 1.7, 0, 6.8);
  K.box(0.5, 0.8, 0.35, M.linen, 2.35, 0, 5.8);
  K.plane(0.5, 0.7, new T.MeshStandardMaterial({ color: 0xcfe0ea, metalness: 0.1, roughness: 0.1 }), 2.58, 1.6, 5.8, 0, -Math.PI / 2);
  K.lamp(0, H - 0.3, 0, 14, 8, 1.6);
  K.lamp(0, H - 0.3, 3.7, 16, 7);
  K.lamp(1.8, H - 0.3, 6.3, 6, 4);
  // lối đi chừa bàn ghế, giường, tủ áo
  K.walk(-2.2, -1.0, 2.2, 0.3);
  K.walk(-2.2, -1.0, -1.35, 1.7);
  K.walk(0.85, -1.0, 2.2, 1.75);
  K.walk(-0.6, 1.4, 1.3, 1.75);
  K.walk(-0.5, 1.7, 0.6, 2.6);
  K.walk(-0.4, 2.5, 1.2, 4.4);
  K.walk(0.4, 3.7, 2.2, 5.1);
  K.walk(1.4, 5.0, 2.2, 5.8);
  K.spawn(-1.8, 0, 0.2, 0.3);
  return K.finish3({ hemiK: 1.0 });
}
