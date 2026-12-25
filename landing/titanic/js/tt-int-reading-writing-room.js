// Phòng đọc và viết (boong A, hạng nhất) theo tranh 1911: tường + trần thạch cao trắng khung gờ, thảm đỏ, một cột lớn giữa phòng, lò sưởi đá trắng + đồng hồ tròn, rèm hồng dài ở cửa sổ vịnh,
// ghế bành bọc vải hoa vàng, sofa dài, bàn viết có đèn, đèn ốp trần pha lê + đèn tường nến. Dựng thủ tục (vật liệu/đồ chung: tt-int-promat.js, tt-int-w0c.js).
import { markSeats } from './tt-int-seats.js';
import { make } from './tt-int-kit.js';
import { extra } from './tt-int-kit2.js';
import { proMats } from './tt-int-promat.js';
import { columns, ceilingLamps, neutralLights, palms } from './tt-int-props.js';
import { acanthusCaps, goldTrim } from './tt-int-r4.js';
import { wallClock } from './tt-int-props2.js';
import { w0cMats, shell, tubChairs, settees, sconces, drapes } from './tt-int-w0c.js';

const OX = 15, FY = 15.4, HX = 6.2, HZ = 6.4, H = 2.9;
export function build(THREE, ctx) {
  const K = make(THREE, ctx, OX, FY), M = K.mats, low = K.low, E = extra(THREE, K), P = proMats(THREE), W = w0cMats(THREE);
  const carpet = W.carpetPlainRed.clone();
  carpet.map = W.rep(W.carpetPlainRed.map, 6, 6);
  shell(K, P, HX, HZ, H, carpet, { tile: 1, gold: true, pw: 2.2 });
  for (let x = -4; x <= 4.1; x += 2.7) E.win(x, 0.75, HZ, 1.2, 1.8, 0, -1, true);
  drapes(K, W.drapeRose, [-4, -2.7, -1.3, 0, 1.4, 2.7, 4.1].flatMap((x) => [[x - 0.85, 0.55, HZ - 0.3, 0, 1], [x + 0.85, 0.55, HZ - 0.3, 0, 1]]), 2.2);
  K.door('cau-thang-lon', 'grand-staircase', HX - 0.05, 0, -3.4, -1, 0);
  // cột lớn giữa phòng (Corinth, lá acanthus)
  columns(K, P, [[-0.4, 0, 0.8, 0, 1.15]], H - 0.12);
  acanthusCaps(K, P.plasterWhite, [[-0.4, 0, 0.8, 0, 1.15]], H - 0.12);
  // lò sưởi đá trắng bên tường +x: khung, bệ, lửa, đồng hồ tròn
  const fx = HX - 0.35, T = THREE;
  K.box(0.4, 1.25, 1.9, P.plasterWhite, fx, 0, 1.0);
  K.box(0.52, 0.1, 2.3, P.plasterWhite, fx, 1.25, 1.0);
  K.box(0.3, 0.4, 2.2, P.plasterWhite, fx, 0, 1.0);
  K.box(0.12, 0.7, 1.0, M.iron, fx - 0.15, 0.12, 1.0);
  K.mesh(new T.SphereGeometry(0.06, 6, 5), P.goldMetal, fx - 0.2, 0.3, 1.0);
  wallClock(K, P, HX - 0.1, 2.0, 1.0, -1, 0, 0.45);
  sconces(K, P, [[HX - 0.2, 1.9, -1.3, -Math.PI / 2], [HX - 0.2, 1.9, 3.4, -Math.PI / 2], [-HX + 0.2, 1.9, -1.5, Math.PI / 2], [-HX + 0.2, 1.9, 2.4, Math.PI / 2]].map(([x, y, z, ry]) => [x, y, z, ry]));
  // tủ sách kính tường trong (-z)
  for (let x = -4.6; x <= 3.1; x += 2.4) {
    K.box(2.0, 2.2, 0.4, M.walnut, x + 1, 0, -HZ + 0.3);
    K.box(1.8, 2.0, 0.05, M.glass, x + 1, 0.1, -HZ + 0.52);
    for (let s = 0; s < 4; s++) K.box(1.8, 0.04, 0.3, M.oak, x + 1, 0.3 + s * 0.52, -HZ + 0.36);
  }
  // bàn viết ở vịnh cửa sổ + ghế
  const desks = [[-3.0, 4.4], [0.4, 4.6], [3.2, 4.4]];
  desks.forEach(([x, z]) => {
    K.box(1.2, 0.74, 0.7, M.mahog, x, 0, z);
    K.box(1.1, 0.02, 0.6, M.leather, x, 0.74, z);
    K.box(0.1, 0.14, 0.1, M.brass, x - 0.4, 0.76, z - 0.15);
    K.cyl(0.02, 0.02, 0.25, 5, M.brass, x + 0.4, 0.76, z - 0.15);
    K.box(0.24, 0.12, 0.24, new T.MeshStandardMaterial({ color: '#c0505a', emissive: '#ffb060', emissiveIntensity: 0.7 }), x + 0.4, 1.0, z - 0.15);
  });
  const deskSeats = desks.map(([x, z]) => [x + 0.1, 0, z - 0.7, 0]);
  E.louisChair(deskSeats, M.leather, M.walnut);
  markSeats(K, deskSeats, 0.51, true);
  // ghế bành vải hoa vàng + sofa dài dọc tường +x/-x
  const tubs = [[-2.2, 0, -1.8, 0.7], [-3.6, 0, -0.4, 0.2], [-2.4, 0, 1.6, 3.6], [1.9, 0, -1.6, -0.6], [3.2, 0, 0.2, -1.8], [2.0, 0, 2.2, 3.5], [-4.8, 0, 2.4, 1.2]].slice(0, low ? 4 : 7);
  tubChairs(K, P, W.fabricGold, tubs);
  markSeats(K, tubs, 0.48);
  settees(K, P, W.fabricGold, [[3.9, 0, -3.8, 0.0], [-0.6, 0, -4.4, 0.0], [-5.0, 0, -1.2, Math.PI / 2]]);
  K.cyl(0.5, 0.5, 0.04, 14, M.walnut, -2.8, 0.7, 0.4);
  K.cyl(0.06, 0.12, 0.7, 8, M.walnut, -2.8, 0, 0.4);
  palms(K, P, [[HX - 0.8, 0, -HZ + 0.8, 0, 0.9], [-HX + 0.8, 0, HZ - 0.8, 2, 0.9]]);
  ceilingLamps(K, P, [[-2.5, H - 0.1, -3, 0, 1], [2.5, H - 0.1, 3, 0, 1], [0, H - 0.1, 0.2, 0, 1.15]]);
  [-3, 3.2].forEach((z) => K.lamp(0, 2.3, z, 26, 11, 3.4));
  K.lamp(HX - 1.4, 1.9, 1, 9, 7);
  neutralLights(K);
  K.people([[2.1, 0, 4.0, 4, 'f'], [-1.3, 0, 0.2, 3.4, 'f']].slice(0, low ? 1 : 2));
  K.walkAuto(-HX + 0.7, -HZ + 1.0, HX - 0.7, HZ - 0.7, 0, 0.2, [[-0.9, 0.3, 0.1, 1.3]]);
  K.spawn(5.0, 0, -4.8, Math.PI / 2);
  return K.finish();
}
