// Phòng đọc và viết (boong A, hạng nhất; chủ yếu phụ nữ dùng): tường trắng ốp panô kiểu Georgian, thảm xanh lục, bàn viết có đèn chụp xanh, ghế bành da, tủ sách kính, cửa sổ vòm nhìn ra boong dạo. Dựng thủ tục.
import { make } from './tt-int-kit.js';
import { extra } from './tt-int-kit2.js';

const OX = 15,
  FY = 15.4,
  HX = 6.2,
  HZ = 6.4,
  H = 2.9;
export function build(THREE, ctx) {
  const K = make(THREE, ctx, OX, FY),
    M = K.mats,
    low = K.low,
    E = extra(THREE, K),
    X = E.M,
    white = M.plaster.clone();
  white.color.set('#f3efe4');
  E.room(HX, HZ, H, M.carpetGreen, white, 1.0, M.plaster, { tile: 2.2 });
  for (let x = -4; x <= 4.1; x += 2.7) E.win(x, 0.75, HZ, 1.2, 1.8, 0, -1, true);
  K.door('cau-thang-lon', 'grand-staircase', HX - 0.05, 0, -3.4, -1, 0);
  for (let x = -4; x <= 4.1; x += 4) K.box(0.2, 0.2, HZ * 2, M.cream, x, H - 0.2, 0);
  for (let z = -4.2; z <= 4.3; z += 4.2) K.box(HX * 2, 0.18, 0.2, M.cream, 0, H - 0.18, z);
  // tủ sách kính dọc tường trong (-z) + lò sưởi tường cuối
  for (let x = -5; x <= 2.1; x += 2.4) {
    K.box(2.0, 2.2, 0.4, M.walnut, x + 1, 0, -HZ + 0.3);
    K.box(1.8, 2.0, 0.05, M.glass, x + 1, 0.1, -HZ + 0.52);
    for (let s = 0; s < 4; s++) K.box(1.8, 0.04, 0.3, M.oak, x + 1, 0.3 + s * 0.52, -HZ + 0.36);
  }
  const fx = -HX + 0.35;
  K.box(0.35, 1.2, 2.0, M.marble, fx, 0, 0);
  K.box(0.5, 0.08, 2.3, M.walnut, fx, 1.2, 0);
  K.box(0.1, 0.6, 1.0, M.iron, fx + 0.15, 0.1, 0);
  E.mirror(fx + 0.2, 1.35, 0, 1.4, 1.1, Math.PI / 2);
  // bàn viết (6 bàn mặt da) + ghế + đèn chụp xanh + lọ mực
  const desks = [[1.8, 3.6], [1.8, -0.4], [-1.4, 3.6], [-1.4, -0.4]];
  desks.forEach(([x, z]) => {
    K.box(1.4, 0.76, 0.75, M.mahog, x, 0, z);
    K.box(1.3, 0.02, 0.65, M.leather, x, 0.76, z);
    K.box(0.1, 0.18, 0.1, M.brass, x - 0.5, 0.78, z - 0.2);
    K.cyl(0.02, 0.02, 0.25, 5, M.brass, x + 0.45, 0.78, z - 0.2);
    K.box(0.26, 0.12, 0.26, new THREE.MeshStandardMaterial({ color: '#1f5a3a', emissive: '#ffb060', emissiveIntensity: 0.6 }), x + 0.45, 1.03, z - 0.2);
  });
  const ch = desks.map(([x, z]) => [x + 0.1, 0, z + 0.7, Math.PI]);
  E.louisChair(ch, M.leather, M.walnut);
  // ghế bành da cạnh cửa sổ + bàn tròn báo
  [-3.6, -0.6, 2.4].forEach((x) => {
    K.box(0.8, 0.45, 0.8, M.leather, x, 0, HZ - 1.3);
    K.box(0.8, 0.55, 0.2, M.leather, x, 0.45, HZ - 1.65);
  });
  K.cyl(0.55, 0.55, 0.04, 14, M.walnut, -3.4, 0.7, 1.5);
  K.cyl(0.06, 0.12, 0.7, 8, M.walnut, -3.4, 0, 1.5);
  K.box(0.5, 0.02, 0.38, M.linen, -3.4, 0.74, 1.5, 0.3);
  const cur = [];
  for (let x = -4; x <= 4.1; x += 2.7) cur.push([x - 0.85, 0.5, HZ - 0.3], [x + 0.85, 0.5, HZ - 0.3]);
  K.inst(new THREE.BoxGeometry(0.3, 2.2, 0.1), M.velvet, cur);
  [-3, 3.2].forEach((z) => {
    K.chandelier(0, 2.4, z, 0.5, 8, 2);
    K.lamp(0, 2.3, z, 26, 11, 3.4);
  });
  K.lamp(-HX + 1.4, 1.9, 0, 9, 7);
  K.people([[2.1, 0, 4.4, 4, 'f'], [-1.3, 0, 0.2, 3.4, 'f'], [-3.2, 0, 2.3, 5, 'm']].slice(0, low ? 2 : 3));
  K.walkAuto(-HX + 0.7, -HZ + 1.0, HX - 0.7, HZ - 0.7);
  K.spawn(5.0, 0, 0.8, Math.PI);
  return K.finish();
}
