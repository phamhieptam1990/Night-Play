// Phòng tắm Thổ Nhĩ Kỳ (boong F): phòng làm mát trang trí kiểu Moorish/Ả Rập, tường ốp gạch hoa, vòm móng ngựa, trần lưới gỗ đục, đèn lồng đồng treo, divan đệm. Dựng thủ tục theo mô tả lịch sử.
import { make } from './tt-int-kit.js';
import { extra } from './tt-int-kit2.js';
import { proMats } from './tt-int-promat.js';
import { chaises, boothScreens } from './tt-int-w0c.js';

const OX = 6,
  FY = 0.6,
  HX = 6.8,
  HZ = 5.2,
  H = 3.2;
export function build(THREE, ctx) {
  const K = make(THREE, ctx, OX, FY),
    M = K.mats,
    low = K.low,
    E = extra(THREE, K),
    X = E.M,
    dark = M.walnut.clone(),
    P = proMats(THREE);
  const moor = X.tileMoor.clone();
  moor.color.set('#d9cdb0');
  E.room(HX, HZ, H, X.tileMoorWarm, M.plaster, 2.0, moor, { tile: 1.4, noCeil: true });
  K.door('be-boi', 'swimming-bath', -HX + 0.05, 0, 3.0, 1, 0);
  // trần: tấm tối + lưới gỗ đục (dải dày) + ô trần
  K.ceiling(-HX, -HZ, HX, HZ, H, M.walnut);
  for (let x = -HX + 0.9; x < HX; x += 1.8) K.box(0.12, 0.12, HZ * 2, dark, x, H - 0.13, 0);
  for (let z = -HZ + 0.8; z < HZ; z += 1.6) K.box(HX * 2, 0.12, 0.12, dark, 0, H - 0.13, z);
  // vòm móng ngựa dọc hai tường dài (đặt trước mặt tường)
  for (let x = -4.8; x <= 4.9; x += 3.2)
    [HZ, -HZ].forEach((z) => {
      const n = z > 0 ? -1 : 1;
      E.arch(x, 0, z + n * 0.17, 1.9, 2.1, n > 0 ? 0 : Math.PI, X.tileMoor, 0.18);
      K.box(1.8, 2.3, 0.04, M.mahogPanel, x, 0, z + n * 0.06, 0);
    });
  [-HX, HX].forEach((x) => {
    const n = x > 0 ? -1 : 1;
    E.arch(x + n * 0.17, 0, 0, 2.4, 2.2, n > 0 ? Math.PI / 2 : -Math.PI / 2, X.tileMoor, 0.18);
    K.box(0.04, 2.4, 2.4, M.mahogPanel, x + n * 0.06, 0, 0);
  });
  // divan thấp quanh phòng + đệm; bàn đồng tròn; chậu giải khát
  const sofaMat = M.velvet.clone();
  sofaMat.color.set('#7a2a24');
  [HZ - 0.9, -HZ + 0.9].forEach((z) => {
    K.box(9.4, 0.4, 0.9, M.walnut, 0, 0, z);
    K.box(9.2, 0.12, 0.8, sofaMat, 0, 0.4, z);
  });
  const cush = [];
  for (let x = -4; x <= 4.1; x += 1.6) cush.push([x, 0.62, HZ - 1.2, 0, 1], [x, 0.62, -HZ + 1.2, 0, 1]);
  K.inst(new THREE.BoxGeometry(0.5, 0.2, 0.18), X.stripe, cush);
  [-2.2, 2.2].forEach((x) => {
    K.cyl(0.55, 0.55, 0.04, 14, X.gold, x, 0.58, 0);
    K.cyl(0.06, 0.12, 0.58, 8, X.gold, x, 0, 0);
    K.cyl(0.1, 0.1, 0.18, 8, M.brass, x, 0.62, 0.1);
  });
  // W0c: ghế nằm đệm kem viền tối (như ảnh), buồng thay đồ gỗ tối khảm trắng, bàn trang điểm + gương
  chaises(K, P, [[-1.2, 0, 1.5, 2.1], [0.4, 0, 2.2, 1.0], [2.6, 0, 1.0, 2.0], [-3.2, 0, -1.2, 0.4]].slice(0, low ? 2 : 4).map(([x, y, z, ry]) => [x, 0, z, ry, 1]));
  boothScreens(K, [[4.8, -4.2, 0], [5.9, -3.4, Math.PI / 2], [4.8, -2.6, 0]]);
  K.box(1.2, 0.8, 0.5, M.walnut, 3.2, 0, -4.8);
  K.box(0.7, 0.9, 0.05, new THREE.MeshStandardMaterial({ color: '#a8b8c4', metalness: 0.6, roughness: 0.15 }), 3.2, 1.0, -4.95);
  // đài phun nhỏ giữa phòng: bồn đá cẩm thạch
  K.cyl(0.9, 0.95, 0.35, 16, P.plasterWhite, 0, 0, 0);
  K.mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.02, low ? 12 : 20), X.water, 0, 0.32, 0);
  // đèn lồng đồng treo (phát sáng) + 3 đèn thật
  const ln = [];
  [-4.5, -1.5, 1.5, 4.5].forEach((x) => [-3, 3].forEach((z) => ln.push([x, 2.35, z])));
  E.lanterns(ln, 1.2);
  [-3.5, 0, 3.5].forEach((x) => K.lamp(x, 2.2, x === 0 ? 0 : 2.5, 20, 11, 3.2));
  K.people([[-1.0, 0, HZ - 1.4, 3.1, 'm']].slice(0, low ? 0 : 1));
  K.walk(-HX + 0.7, -HZ + 1.6, HX - 0.7, HZ - 1.6);
  K.walk(-HX + 0.7, -1.4, -1.2, 1.4);
  K.spawn(-5.2, 0, 0.4, 0);
  return K.finish();
}
