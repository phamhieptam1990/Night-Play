// Café Parisien (boong B, kiểu quán cà phê Pháp nhìn ra lối dạo): tường phủ giàn trellis dây leo, ghế/bàn mây, sàn ván, cửa sổ lớn một mạn, quầy nhỏ, đèn treo sợi đốt. Dựng thủ tục.
import { make } from './tt-int-kit.js';
import { extra } from './tt-int-kit2.js';

const OX = -27,
  FY = 12.4,
  HX = 6.5,
  HZ = 5.5,
  H = 2.9;
export function build(THREE, ctx) {
  const K = make(THREE, ctx, OX, FY),
    M = K.mats,
    low = K.low,
    E = extra(THREE, K),
    X = E.M,
    floor = M.carpetGreen.clone();
  floor.color.set('#c8d8c0');
  E.room(HX, HZ, H, floor, M.plaster, 0.95, M.pine, { tile: 2 });
  for (let x = -4.5; x <= 4.6; x += 3) E.win(x, 0.6, HZ, 2.0, 1.9, 0, -1, true);
  [-HZ, HX].forEach((v, i) => {
    if (i === 0) for (let x = -5.2; x <= 5.3; x += 2.6) E.trellis(x - 0.9, -HZ + 0.2, x + 0.9, -HZ + 0.2, 0.2, 2.5);
  });
  E.trellis(-HX + 0.2, -HZ + 0.8, -HX + 0.2, HZ - 0.8, 0.2, 2.5);
  K.door('nha-hang-a-la-carte', 'a-la-carte', HX - 0.05, 0, 0, -1, 0);
  K.door('boong-dao-a', 'promenade-a', -HX + 0.05, 0, -3.9, 1, 0);
  for (let x = -4.5; x <= 4.6; x += 3) K.box(0.18, 0.18, HZ * 2, M.pine, x, H - 0.18, 0);
  const ch = [],
    tb = [];
  for (let x = -4.6; x <= 4.7; x += 2.3)
    [-2.5, 0.7].forEach((z, j) => {
      if (!j && Math.abs(x) < 0.3) return;                                          // chừa lối giữa dải bàn phía bắc và phòng
      if (j && x > 3.5) return;                                                      // chừa lối ra cửa phía +x
      const xx = x + (j ? 0.5 : 0);
      tb.push([xx, 0, z]);
      for (let k = 0; k < 3; k++) {
        const a = k * 2.09 + x + j;
        ch.push([xx + Math.cos(a) * 0.74, 0, z + Math.sin(a) * 0.74, Math.atan2(-Math.cos(a), -Math.sin(a))]);
      }
    });
  K.inst(E.wickerChairG(), X.wicker, ch);
  K.inst(E.wickerTableG(), X.wicker, tb);
  K.inst(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 8), M.cream, tb.map(([x, y, z]) => [x + 0.1, 0.76, z]));
  K.inst(new THREE.SphereGeometry(0.045, 6, 5), M.bulb, tb.map(([x, y, z]) => [x - 0.1, 0.8, z]));
  // quầy cà phê nhỏ dọc tường cuối + bình pha
  K.box(0.7, 1.05, 4.4, M.mahog, -HX + 0.7, 0, 0.5);
  K.box(0.9, 0.05, 4.6, M.marble, -HX + 0.7, 1.05, 0.5);
  [-1.2, 0.4, 1.6].forEach((z) => {
    K.cyl(0.12, 0.14, 0.4, 10, M.brass, -HX + 0.75, 1.1, z);
    K.cyl(0.06, 0.12, 0.18, 10, M.brass, -HX + 0.75, 1.5, z);
  });
  E.palms([[HX - 0.9, -HZ + 0.9, 1], [-HX + 1.0, HZ - 0.9, 1.1], [HX - 0.9, HZ - 0.9, 1]].slice(0, low ? 2 : 3));
  [-3.2, 0, 3.2].forEach((x) => {
    K.chandelier(x, 2.25, -1, 0.35, 6, 1);
    K.lamp(x, 2.15, -1, 20, 10, 2.6);
  });
  K.people([[1.7, 0, 0.7, 2, 'f'], [2.1, 0, 0.4, 5, 'm'], [-2.5, 0, -2.5, 1, 'f']].slice(0, low ? 2 : 3));
  K.walkAuto(-HX + 0.7, -HZ + 0.7, HX - 0.7, HZ - 0.7);
  K.spawn(5.4, 0, 0.2, Math.PI);
  return K.finish();
}
