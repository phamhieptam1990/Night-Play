// Cabin hạng nhì (boong E): hành lang hẹp ốp gỗ sồi + sáu cửa cabin có lá sách, một cabin 4 giường mở cửa: hai giường tầng gỗ, ghế dài gấp, chậu rửa mặt có gương, tủ áo nhỏ,
// cửa sổ tròn nhìn ra mạn. Cabin 2-4 giường (places.json); giản dị hơn hạng nhất. Dựng thủ tục.
import { make3 } from './tt-int-kit3.js';

const OX = -38,
  FY = 3.4,
  H = 2.4;
export function build(THREE, ctx) {
  const K = make3(THREE, ctx, OX, FY),
    M = K.mats,
    X = K.X,
    T = THREE;
  // hành lang z∈[2.6,4.0], x∈[-8,8]; cabin x∈[-2,2] z∈[-0.2,2.6] (cửa tại z=2.6)
  K.room(-8, 2.6, 8, 4.0, H, { floor: M.carpetGreen, wall: M.oakPanel, tile: 2, skipS: true, ceil: M.ceil });
  K.wall(-8, 2.6, -2, 2.6, H, M.oakPanel, 0);
  K.wall(2, 2.6, 8, 2.6, H, M.oakPanel, 0);
  K.room(-2, -0.2, 2, 2.6, H, { floor: X.lino, wall: M.plaster, wains: 0.9, wmat: M.oak, tile: 1.5, skipN: true });
  K.wall(-2, 2.6, -0.6, 2.6, H, M.plaster, 0.9, M.oak);
  K.wall(0.6, 2.6, 2, 2.6, H, M.plaster, 0.9, M.oak);
  K.box(1.2, 0.5, 0.25, M.oak, 0, H - 0.5, 2.6);
  K.porthole(0.0, 1.4, -0.12, 0, 1, 0.26);
  // cửa cabin hai bên hành lang (đóng) có lá sách
  [-6.8, -4.6, 4.4, 6.6].forEach((x) => {
    K.box(0.9, 2.0, 0.1, M.oak, x, 0, 2.62);
    for (let i = 0; i < 6; i++) K.box(0.5, 0.02, 0.04, M.walnut, x, 1.5 + i * 0.07, 2.69);
    K.box(0.06, 0.06, 0.08, M.brass, x + 0.3, 1.0, 2.7);
  });
  [-6.8, -3.2, 0.6, 4.4].forEach((x) => K.box(0.9, 2.0, 0.1, M.oak, x, 0, 3.98));
  K.door('c2-exit', 'cau-thang-hang-nhi', 8 - 0.05, 0, 3.3, -1, 0);
  // cabin: hai giường tầng gỗ dọc tường tây/đông (đầu về tường bắc), ghế dài gấp, chậu rửa, tủ
  K.bunks([[-1.45, 0, 1.0, 0, 1]], 2, 1.95, 0.72);
  K.bunks([[1.45, 0, 1.0, 0, 1]], 2, 1.95, 0.72);
  K.box(1.0, 0.45, 0.4, M.leather, 0, 0, 2.3);
  K.box(0.6, 0.9, 0.4, M.walnut, -0.2, 0, -0.0 + 0.05);
  K.box(0.5, 0.05, 0.38, M.linen, -0.2, 0.9, 0.05);
  K.cyl(0.18, 0.12, 0.08, 14, M.linen, -0.2, 0.93, 0.05);
  K.plane(0.4, 0.55, new T.MeshStandardMaterial({ color: 0xcfe0ea, roughness: 0.1 }), -0.2, 1.55, 0.02, 0, 0);
  K.box(0.7, 1.8, 0.4, M.walnut, 1.5, 0, 2.38);
  K.box(0.6, 0.04, 0.4, X.paper, 0, 0.5, 2.3);
  [0.0].forEach(() => (K.mesh(new T.SphereGeometry(0.09, 8, 6), M.bulb, 0, H - 0.3, 1.3), K.lamp(0, H - 0.45, 1.3, 7, 6, 0)));
  // đèn hành lang
  [-6, -2, 2, 6].forEach((x) => (K.mesh(new T.SphereGeometry(0.1, 8, 6), M.bulb, x, H - 0.3, 3.3), K.lamp(x, H - 0.4, 3.3, 8, 7)));
  K.walk(-7.5, 2.9, 7.5, 3.7);
  K.walk(-0.5, -0.0, 0.5, 2.9);
  K.walk(-1.0, 0.2, 1.0, 2.4);
  K.spawn(6, 0, 3.3, Math.PI);
  return K.finish3({ hemiK: 0.8 });
}
