// Cabin hạng ba (boong F): hành lang thép sơn kem + cabin 6 giường (3 giường tầng sắt có nệm, chậu rửa gấp, ghế dài, móc áo, cửa sổ tròn), cửa nhiều cabin 2-10 giường dọc hành lang.
// places.json: cabin 2-10 giường, nhiều ở mũi và đuôi tàu. Tường sơn trắng, sàn lót, đèn điện yếu. Chỉ mô tả cách bố trí. Dựng thủ tục.
import { make3 } from './tt-int-kit3.js';

const OX = 110,
  FY = 0.9,
  H = 2.3;
export function build(THREE, ctx) {
  const K = make3(THREE, ctx, OX, FY),
    M = K.mats,
    X = K.X,
    T = THREE;
  // hành lang z∈[3.4,4.8] x∈[-9,9]; cabin 6 giường x∈[-2.4,2.4] z∈[-0.1,3.4]
  K.room(-9, 3.4, 9, 4.8, H, { floor: X.linoGrey, wall: X.whitePine, ceil: X.paintCream, tile: 2, skipS: true });
  K.wall(-9, 3.4, -2.4, 3.4, H, X.whitePine, 0.9, M.pine);
  K.wall(2.4, 3.4, 9, 3.4, H, X.whitePine, 0.9, M.pine);
  K.room(-2.4, -0.1, 2.4, 3.4, H, { floor: X.lino, wall: X.whitePine, ceil: X.paintCream, wains: 0.9, wmat: M.pine, tile: 1.5, skipN: true });
  K.wall(-2.4, 3.4, -0.55, 3.4, H, X.whitePine, 0.9, M.pine);
  K.wall(0.55, 3.4, 2.4, 3.4, H, X.whitePine, 0.9, M.pine);
  K.box(1.1, 0.4, 0.22, X.paintCream, 0, H - 0.4, 3.4);
  K.porthole(-1.2, 1.5, -0.08, 0, 1, 0.24);
  K.porthole(1.2, 1.5, -0.08, 0, 1, 0.24);
  // cửa cabin trên hành lang (cánh sơn kem, tay nắm)
  [-7.6, -5.6, -3.8, 4.0, 5.8, 7.6].forEach((x) => {
    K.box(0.82, 1.95, 0.08, X.paintCream, x, 0, 3.42);
    K.box(0.06, 0.06, 0.07, M.brass, x + 0.28, 0.95, 3.5);
  });
  [-7.6, -5, -2.4, 0, 2.4, 5, 7.6].forEach((x) => K.box(0.82, 1.95, 0.08, X.paintCream, x, 0, 4.78));
  K.door('c3-gates', 'cua-chan-hang-ba', 9 - 0.05, 0, 4.1, -1, 0, X.whitePine);
  // cabin: ba giường tầng (hai dọc tường tây/đông, một ở giữa), chậu rửa gấp, ghế dài, móc áo
  K.bunks([[-1.65, 0, 0.95, 0, 1], [1.65, 0, 0.95, 0, 1], [0, 0, 0.95, 0, 1]], 2, 1.9, 0.68);
  K.box(0.6, 0.8, 0.35, M.pine, 0, 0, 3.08);
  K.box(0.5, 0.04, 0.3, M.linen, 0, 0.82, 3.05);
  K.cyl(0.14, 0.1, 0.06, 12, M.linen, 0, 0.85, 3.05);
  K.box(0.9, 0.4, 0.34, M.pine, -1.7, 0, 3.15);
  for (let i = 0; i < 5; i++) K.cyl(0.015, 0.015, 0.1, 5, X.steelBlack, 2.36, 1.55, 0.6 + i * 0.4).rotation.z = Math.PI / 2;
  K.mesh(new T.SphereGeometry(0.08, 8, 6), M.bulb, 0, H - 0.25, 1.7);
  K.lamp(0, H - 0.4, 1.6, 6, 6, 0.8);
  [-6, -2, 2, 6].forEach((x) => (K.mesh(new T.SphereGeometry(0.08, 8, 6), M.bulb, x, H - 0.25, 4.1), K.lamp(x, H - 0.4, 4.1, 6, 7)));
  K.walk(-8.5, 3.7, 8.5, 4.5);
  // trong cabin: đi hai bên giường giữa (không xuyên giường)
  K.walk(-0.45, 2.2, 0.45, 3.7);
  K.walk(-1.15, 2.1, 1.15, 2.9);
  K.walk(-1.15, 0.2, -0.5, 2.9);
  K.walk(0.5, 0.2, 1.15, 2.9);
  K.spawn(7.4, 0, 4.1, Math.PI);
  return K.finish3({ hemiK: 0.6 });
}
