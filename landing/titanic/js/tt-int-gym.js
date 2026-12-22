// Phòng tập thể dục (boong thuyền, hạng nhất): sàn ván, tường ốp gạch trắng, máy cơ khí 1912 (ngựa cơ, xe đạp tập, máy chèo), thang gióng (wall bars), bao đấm, cửa sổ nhìn ra boong. Dựng thủ tục.
import { make } from './tt-int-kit.js';
import { extra } from './tt-int-kit2.js';

const OX = 20,
  FY = 17.3,
  HX = 7.2,
  HZ = 2.9,
  H = 2.7;
export function build(THREE, ctx) {
  const K = make(THREE, ctx, OX, FY),
    M = K.mats,
    low = K.low,
    E = extra(THREE, K),
    X = E.M,
    pine = M.pine.clone(),
    wall = X.tileWall.clone();
  wall.map = M.rep(X.tileWall.map, 6, 2);
  E.room(HX, HZ, H, pine, M.plaster, 1.6, wall, { tile: 2.5 });
  for (let x = -5.6; x <= 5.7; x += 2.8) E.win(x, 1.0, HZ, 1.5, 1.3, 0, -1);
  K.door('boong-thuyen', 'boat-deck-bridge', HX - 0.05, 0, 0, -1, 0);
  K.door('boong-thuyen', 'boat-deck-bridge', -HX + 0.05, 0, 0, 1, 0);
  for (let x = -5.4; x <= 5.5; x += 3.6) K.box(0.2, 0.2, HZ * 2, M.cream, x, H - 0.2, 0);
  // máy: ngựa cơ khí x2, xe đạp x3, máy chèo x2, dọc hai bên phòng
  E.horse(-5.6, -1.7, 0);
  E.horse(-3.2, -1.7, 0);
  [-0.4, 1.4, 3.2].forEach((x) => E.bike(x, -1.7, Math.PI / 2));
  [4.5, 6.0].forEach((x) => E.rower(x, -1.7, Math.PI / 2));
  // thang gióng + dây leo + bao đấm + bóng tập (medicine ball)
  const wb = K.merge([[new THREE.BoxGeometry(0.06, 2.4, 0.08), -1.2, 1.2, 0], [new THREE.BoxGeometry(0.06, 2.4, 0.08), 1.2, 1.2, 0]]);
  K.inst(wb, M.pine, [[-2.4, 0, HZ - 0.1, 0, 1]]);
  for (let i = 0; i < 11; i++) K.box(2.4, 0.04, 0.05, M.pine, -2.4, 0.2 + i * 0.2, HZ - 0.12);
  K.cyl(0.18, 0.18, 0.7, 10, X.redLeather, 4.6, 1.25, HZ - 0.8);
  K.cyl(0.01, 0.01, 0.8, 4, X.steel, 4.6, 1.95, HZ - 0.8);
  [[-0.5, 0.5], [0.3, 0.9]].forEach(([x, z]) => K.mesh(new THREE.SphereGeometry(0.17, 10, 8), X.redLeather, x, 0.17, z));
  // gỗ chân tường: dây thừng treo + vài thanh tạ (Indian clubs)
  for (let i = 0; i < 4; i++) K.cyl(0.04, 0.06, 0.5, 6, M.walnut, 1 + i * 0.25, 0, 1.05);
  [-5, -1, 3, 6].forEach((x) => {
    K.chandelier(x, 2.3, 0, 0.3, 6, 1);
    K.lamp(x, 2.2, 0, 14, 8, 2.4);
  });
  K.people([[0.8, 0, 0.2, 1.6, 'm']].slice(0, low ? 0 : 1));
  K.walkAuto(-HX + 0.7, -HZ + 1.3, HX - 0.7, HZ - 0.5, 0, 0.15, [-5.6, -3.2, -0.4, 1.4, 3.2, 4.5, 6.0].map((x) => [x - 0.5, -2.3, x + 0.5, -1.1]));   // máy tập xếp một hàng
  K.spawn(5.9, 0, 0.6, Math.PI);
  return K.finish();
}
