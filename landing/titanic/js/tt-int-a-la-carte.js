// Nhà hàng à la carte (boong B, do công ty Gatti điều hành, khách trả thêm tiền): tường ốp panô kem phong cách Louis XVI, gương khung vàng, thảm hồng nhạt, bàn nhỏ có đèn bàn chụp, ghế bọc nhung, cửa sổ nhìn ra boong dạo. Dựng thủ tục.
import { markSeats } from './tt-int-seats.js';
import { make } from './tt-int-kit.js';
import { extra } from './tt-int-kit2.js';

const OX = -9,
  FY = 12.4,
  HX = 9,
  HZ = 7,
  H = 2.95;
export function build(THREE, ctx) {
  const K = make(THREE, ctx, OX, FY),
    M = K.mats,
    low = K.low,
    E = extra(THREE, K),
    X = E.M,
    ivory = M.plaster.clone(),
    rug = M.carpetGreen.clone();
  ivory.color.set('#efe6d0');
  rug.color.set('#cfe3d2');
  E.room(HX, HZ, H, rug, ivory, 1.0, M.oakPanel, { tile: 2.4 });
  for (let x = -7.5; x <= 7.6; x += 3) E.win(x, 0.85, HZ, 1.3, 1.6, 0, -1);
  // tường trong: gương khung vàng giữa các cột ốp, cột kem
  const pil = [];
  for (let x = -9 + 1.5; x <= 7.6; x += 3) {
    pil.push([x, 0, -HZ + 0.12], [x, 0, HZ - 0.12]);
    if (x < 7) E.mirror(x + 1.5, 0.9, -HZ + 0.17, 1.2, 1.7, 0);
  }
  K.inst(K.merge([[new THREE.BoxGeometry(0.4, 2.9, 0.2), 0, 1.45, 0], [new THREE.BoxGeometry(0.52, 0.14, 0.26), 0, 2.78, 0], [new THREE.BoxGeometry(0.52, 0.18, 0.26), 0, 0.09, 0]]), M.cream, pil);
  K.door('phong-an-hang-nhat', 'dining-saloon', HX - 0.05, 0, 0, -1, 0);
  K.door('cafe-parisien', 'cafe-parisien', -HX + 0.05, 0, 0, 1, 0);
  for (let x = -6; x <= 6.1; x += 4) K.box(0.2, 0.18, HZ * 2, M.cream, x, H - 0.18, 0);
  for (let z = -3.5; z <= 3.6; z += 3.5) K.box(HX * 2, 0.18, 0.2, M.cream, 0, H - 0.18, z);
  // bàn tròn nhỏ phủ khăn, ghế, đèn bàn; bố cục lưới lệch
  const tb = [],
    ch = [],
    lp = [];
  for (let x = -6.6; x <= 6.7; x += 3.3)
    [-4.4, -1.5, 1.5, 4.4].forEach((z, j) => {
      const xx = x + (j % 2 ? 0.7 : -0.5);
      tb.push([xx, 0, z]);
      lp.push([xx, 0.79, z]);
      for (let k = 0; k < 3; k++) {
        const a = k * 2.09 + j + x;
        ch.push([xx + Math.cos(a) * 0.72, 0, z + Math.sin(a) * 0.72, Math.atan2(-Math.cos(a), -Math.sin(a))]);
      }
    });
  K.inst(new THREE.CylinderGeometry(0.46, 0.46, 0.03, low ? 10 : 18), M.walnut, tb.map(([x, y, z]) => [x, 0.74, z]));
  K.inst(new THREE.CylinderGeometry(0.05, 0.07, 0.72, 8), M.walnut, tb.map(([x, y, z]) => [x, 0.36, z]));
  K.inst(new THREE.CylinderGeometry(0.5, 0.56, 0.3, low ? 10 : 18, 1, true), M.linen, tb.map(([x, y, z]) => [x, 0.62, z]));
  K.inst(new THREE.CylinderGeometry(0.48, 0.48, 0.02, low ? 10 : 18), M.linen, tb.map(([x, y, z]) => [x, 0.765, z]));
  K.inst(new THREE.CylinderGeometry(0.07, 0.1, 0.12, 8, 1, true), X.ivory, lp.map(([x, y, z]) => [x, 0.84, z]));
  K.inst(new THREE.SphereGeometry(0.04, 6, 5), M.bulb, lp.map(([x, y, z]) => [x, 0.84, z]));
  K.inst(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 8), M.cream, ch.map(([x, y, z], i) => [tb[(i / 3) | 0][0] + (x - tb[(i / 3) | 0][0]) * 0.55, 0.785, tb[(i / 3) | 0][2] + (z - tb[(i / 3) | 0][2]) * 0.55]));
  E.louisChair(ch);
  markSeats(K, ch.map(([x, y, z, ry]) => [x, 0, z, ry]), 0.51, true);
  // tủ phục vụ + quầy sâm-panh cuối phòng, đồng hồ trên lò sưởi
  K.box(4.2, 0.95, 0.6, M.mahog, -HX + 0.5, 0, 3.0, Math.PI / 2);
  K.box(4.4, 0.05, 0.7, M.marble, -HX + 0.5, 0.95, 3.0, Math.PI / 2);
  K.box(4.2, 0.95, 0.6, M.mahog, -HX + 0.5, 0, -3.0, Math.PI / 2);
  K.box(4.4, 0.05, 0.7, M.marble, -HX + 0.5, 0.95, -3.0, Math.PI / 2);
  [-1, 1].forEach((s) => [0.5, 1.3].forEach((d) => K.box(0.12, 0.34, 0.12, M.glass, -HX + 0.5, 1.0, s * 3.0 + d * s - 0.9 * s)));
  [-6.5, 0, 6.5].forEach((x) => {
    K.chandelier(x, 2.4, -3, 0.5, 8, 2);
    K.chandelier(x, 2.4, 3, 0.5, 8, 2);
    K.lamp(x, 2.3, -3, 28, 12, 3.6);
    K.lamp(x, 2.3, 3, 28, 12, 3.6);
  });
  K.people(
    [[-3.3, 0, -1.5, 1, 'f'], [-2.9, 0, -1.7, 4, 'm'], [3.7, 0, 1.5, 2, 'f'], [4.1, 0, 4.2, 5, 'm'], [0.4, 0, 4.4, 3, 'f']].slice(0, low ? 3 : 5)
  );
  K.walkAuto(-HX + 0.7, -HZ + 0.7, HX - 0.7, HZ - 0.7);
  K.spawn(7.4, 0, 0, Math.PI);
  return K.finish();
}
