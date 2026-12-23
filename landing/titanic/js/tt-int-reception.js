// Phòng tiếp khách hạng nhất (boong D) theo tranh 1911: tường thạch cao trắng khung gờ cao, trần ô lõm + đèn ốp tròn, hàng cột Corinth, sàn gạch trắng + thảm tròn tối,
// ghế bành mây quanh bàn tròn, chậu cọ, lan can sắt uốn + tượng cherub ở bậc thang bên trái. Dựng thủ tục bằng bộ vật liệu/đồ chung (tt-int-promat.js, tt-int-props.js).
import { make } from './tt-int-kit.js';
import { proMats } from './tt-int-promat.js';
import { sofas, archDoor, wallClock } from './tt-int-props2.js';
import { cherubLamps, scrollRails, cofferCeiling, panelWall, columns, bergeres, roundTables, ceilingLamps, palms, neutralLights } from './tt-int-props.js';

const OX = 17, FY = 6.4, HX = 9, HZ = 12, H = 3.05;
export function build(THREE, ctx) {
  const K = make(THREE, ctx, OX, FY), M = K.mats, P = proMats(THREE), low = K.low;
  K.floor(-HX, -HZ, HX, HZ, P.tileWhite, 0, 1.6);
  K.floor(-HX, 6.6, HX, HZ, P.tileMinton, 0.004, 2.4);
  cofferCeiling(K, P, -HX, -HZ, HX, HZ, H, 3);
  [HZ, -HZ].forEach((z) => panelWall(K, P, -HX, z, HX, z, H, P.plasterFrame, 2.4, 3));
  [HX, -HX].forEach((x) => panelWall(K, P, x, -HZ, x, HZ, H, P.plasterFrame, 2.4, 3));
  K.door('re-fwd', 'grand-staircase', HX - 0.05, 0, 0, -1, 0);
  K.door('re-aft', 'dining-saloon', -HX + 0.05, 0, 0, 1, 0);
  // bậc thang bên trái (z<-6.8): 7 bậc đá + chiếu nghỉ, lan can sắt uốn dốc + phẳng, tay vịn gỗ
  const st = [];
  for (let k = 0; k < 7; k++) st.push([new THREE.BoxGeometry(0.9, 0.2 * (k + 1), 4.8), -8.1 + k * 0.9, 0.1 * (k + 1), -9.4]);
  K.mesh(K.merge(st), P.stoneStep);
  K.box(10, 1.4, 4.8, P.stoneStep, 3.4, 0, -9.4);
  K.floor(-1.7, -11.8, 8.8, -7, P.tileMinton, 1.402, 2.4);
  scrollRails(K, P, [[-8.55, 0.15, -6.9, -2.25, 1.4, -6.9], [-2.25, 1.4, -6.9, 8.8, 1.4, -6.9]]);
  cherubLamps(K, P, [[-3.2, 0, -6.2, 0.4, 1], [5.5, 1.4, -6.2, 0.9, 1]]);
  archDoor(K, P, HX - 0.04, -5.2, -1, 0, 2, 2.8);
  archDoor(K, P, HX - 0.04, 5.2, -1, 0, 2, 2.8);
  wallClock(K, P, HX - 0.1, 2.45, 0, -1, 0, 0.32);
  sofas(K, P, [[2.2, 0, -2.6, -Math.PI / 2, 1.1], [6, 0, 2.8, -Math.PI / 2, 1]]);
  const colX = [-6, -2, 2, 6];
  columns(K, P, colX.flatMap((x) => [[x, 0, -4.2, 0, 1], [x, 0, 4.2, 0, 1]]), H - 0.12);
  ceilingLamps(K, P, [-6, 0, 6].flatMap((x) => [-9, -3, 3, 9].map((z) => [x + 1.5, H - 0.1, z + 1.5, 0, 1])));
  // thảm tròn tối hoạ tiết lớn + nhóm ghế bành mây quanh bàn tròn
  [[-4.6, -2.0, 2.6], [3, 7.5, 2.3]].forEach(([x, z, r]) => {
    const m = K.mesh(new THREE.CircleGeometry(r, 36), P.rugDark, x, 0.012, z);
    m.rotation.x = -Math.PI / 2;
  });
  const tb = [], ch = [];
  [[-4.6, -2.0], [3, 7.5], [-3.5, 9], [6.5, 1.5]].forEach(([x, z], i) => {
    tb.push([x, 0, z, 0, 1]);
    for (let k = 0; k < (i < 2 ? 3 : i < 3 ? 2 : 1); k++) {
      const a = -1.05 + k * 1.05 + i * 0.25;
      ch.push([x + Math.cos(a) * 0.95, 0, z + Math.sin(a) * 0.95, Math.atan2(-Math.cos(a), -Math.sin(a)), 1]);
    }
  });
  roundTables(K, P, tb);
  bergeres(K, P, ch);
  palms(K, P, [[3.5, 0, -3.3, 0, 1], [8, 0, -4.4, 1, 1], [8, 0, 4.4, 2, 1], [-8, 0, 9.5, 3, 1], [-8, 0, -3, 4, 1.1]]);
  [[-5, -9], [5, -3], [-5, 4], [5, 9]].forEach(([x, z]) => K.lamp(x, 2.5, z, 36, 13));
  neutralLights(K);
  K.people([[0.8, 0, 2.5, 2.6, 'f'], [4.2, 0, -1, 4, 'm'], [-3, 0, 5.5, 1, 'f'], [5.5, 0, 3, 3.5, 'm']].slice(0, low ? 2 : 4));
  K.walkAuto(-HX + 0.7, -6.4, HX - 0.7, 11.2, 0, 0.2);
  K.spawn(-6.5, 0, 0, 0);
  return K.finish();
}
