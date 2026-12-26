// Phòng khách hạng nhất (boong A, kiểu Louis XV): ốp gỗ sồi chạm khắc, thảm xanh, cửa sổ vòm cao có rèm nhung nhìn ra boong dạo, hai lò sưởi đá cẩm thạch có gương lớn, tủ sách kính, đồng hồ,
// bàn tròn + ghế bành kiểu Pháp, cọ chậu đồng, ba đèn chùm. Theo places.json: phòng khách kiểu Pháp thế kỷ 17 để hành khách trò chuyện và nghe nhạc. Dựng thủ tục.
import { make3 } from './tt-int-kit3.js';
import { extra } from './tt-int-kit2.js';
import { proMats } from './tt-int-promat.js';
import { columns, ceilingLamps, neutralLights } from './tt-int-props.js';
import { archDoor } from './tt-int-props2.js';
import { w0cMats, shell, tubChairs, settees, sconces } from './tt-int-w0c.js';

const OX = 0,
  FY = 15.4,
  HX = 9.6,
  HZ = 6.6,
  H = 3.05;
export function build(THREE, ctx) {
  const T = THREE,
    K = make3(T, ctx, OX, FY),
    M = K.mats,
    low = K.low,
    E = extra(T, K),
    P = proMats(T),
    W = w0cMats(T);
  const carpet = W.carpetCream.clone();
  carpet.map = W.rep(W.carpetCream.map, 9, 6);
  shell(K, P, HX, HZ, H, carpet, { tile: 1, gold: true, pw: 2.6, cell: 4 });
  // cửa sổ vòm cao dọc tường mạn phải (+z) + rèm nhung; ô cửa nhìn ra boong dạo
  for (let x = -7.5; x <= 7.6; x += 2.5) {
    E.win(x, 0.6, HZ, 1.3, 2.2, 0, -1, true);
    K.box(0.34, 2.5, 0.12, M.velvet, x - 0.85, 0.2, HZ - 0.34);
    K.box(0.34, 2.5, 0.12, M.velvet, x + 0.85, 0.2, HZ - 0.34);
  }
  K.door('grand-staircase', 'grand-staircase', HX - 0.05, 0, -2.6, -1, 0);
  K.door('promenade-a', 'promenade-a', -2.4, 0, HZ - 0.05, 0, -1);
  K.door('smoking-room', 'smoking-room', -HX + 0.05, 0, 2.6, 1, 0);
  // cột Corinth hai hàng + vòm cửa kính cuối phòng + đèn tường nến
  const colL = [-4.8, 4.8].flatMap((x) => [[x, 0, -4.8, 0, 1], [x, 0, 4.6, 0, 1]]);
  columns(K, P, colL, H - 0.12);
  archDoor(K, P, -HX + 0.04, -3.9, 1, 0, 1.8, 2.7);
  sconces(K, P, [-7.6, -1.5, 3.2, 8].map((x) => [x, 1.9, -HZ + 0.22, 0]).concat([-3.8, 4].map((x) => [x, 1.9, HZ - 0.22, Math.PI])));
  // hai lò sưởi đá cẩm thạch + gương lớn + đồng hồ trên mặt lò
  [-4.8, 4.2].forEach((x) => {
    K.box(2.2, 1.25, 0.4, M.marble, x, 0, -HZ + 0.32);
    K.box(2.5, 0.1, 0.55, M.walnut, x, 1.25, -HZ + 0.32);
    K.box(1.0, 0.7, 0.1, M.iron, x, 0.12, -HZ + 0.5);
    E.mirror(x, 1.35, -HZ + 0.18, 1.7, 1.3, 0);
    K.cyl(0.14, 0.18, 0.26, 10, M.brass, x, 1.35, -HZ + 0.38);
    K.lamp(x, 1.5, -HZ + 1.0, 8, 6);
  });
  // tủ sách kính hai bên cửa cầu thang
  K.bookcase(HX - 0.3, 0, 3.4, 2.6, 2.3, -Math.PI / 2, 5);
  K.bookcase(HX - 0.3, 0, -5.4, 1.6, 2.3, -Math.PI / 2, 5);
  K.bookcase(-HX + 0.3, 0, -3.4, 2.6, 2.3, Math.PI / 2, 5);
  // bàn tròn + ghế bành kiểu Louis XV theo cụm, cọ chậu đồng, sofa dài
  const tb = [[-5.8, 1.4], [-1.2, -1.6], [3.0, 1.8], [6.4, -1.4]],
    ch = [];
  tb.forEach(([x, z]) => {
    K.cyl(0.62, 0.62, 0.05, 16, M.walnut, x, 0.72, z);
    K.cyl(0.07, 0.16, 0.72, 8, M.walnut, x, 0, z);
    K.box(0.5, 0.02, 0.4, M.linen, x, 0.77, z, 0.3);
    [0, 2.1, 4.2].forEach((a) => ch.push([x + Math.cos(a) * 1.0, 0, z + Math.sin(a) * 1.0, -a - Math.PI / 2]));
  });
  const seats = tubChairs(K, P, W.fabricGold, ch.map(([x, y, z, ry]) => [x, 0, z, ry, 1]));   // ghế quay vào bàn
  Object.assign(seats, { name: 'tt-seat', userData: { seat: 0.49 } });
  settees(K, P, W.fabricRose, [[-7.6, 0, 4.9, Math.PI], [7.6, 0, 4.9, Math.PI], [4.8, 0, -4.4, 0]]);
  E.palms([[HX - 1.0, HZ - 1.0, 1.1, 0.4], [-HX + 1.0, HZ - 1.0, 1.0, 1.1], [-HX + 1.0, -HZ + 1.0, 1.0, 2.0], [HX - 1.0, -HZ + 1.0, 1.1, 3.0]]);
  [-5.4, 0, 5.4].forEach((x) => {
    K.chandelier(x, H - 0.55, 0.4, 0.9, 10, 2);
    K.lamp(x, 2.7, 0.4, 30, 13, 3.4);
  });
  K.people([[-3.2, 0, 3.0, 2.4, 'f'], [-2.4, 0, 3.3, 3.4, 'm'], [-6.5, 0, -3.6, 0.6, 'f'], [-8.2, 0, -0.4, 1.1, 'm']].slice(0, low ? 2 : 4));
  K.walkAuto(-HX + 0.8, -HZ + 1.2, HX - 0.8, HZ - 0.7);
  K.spawn(6.8, 0, -3.2, Math.PI);
  ceilingLamps(K, P, [[-3, H - 0.1, 3.4, 0, 1], [3, H - 0.1, -3.4, 0, 1], [8, H - 0.1, 0, 0, 1]]);
  neutralLights(K);
  return K.finish3({ hemiK: 1.3 });
}
