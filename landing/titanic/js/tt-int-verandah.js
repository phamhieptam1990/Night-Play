// Verandah (quán hiên cây, cuối khu hạng nhất, boong A): tường kem phủ giàn trellis xanh, cọ trong chậu đồng, ghế/bàn mây, sàn đá, cửa sổ lớn hai mạn, đèn treo sợi đốt. Dựng thủ tục (vị trí boong ghi "ước lượng" trong places.json).
import { make } from './tt-int-kit.js';
import { extra } from './tt-int-kit2.js';

const OX = -41,
  FY = 15.4,
  HX = 7.5,
  HZ = 10,
  H = 3.0;
export function build(THREE, ctx) {
  const K = make(THREE, ctx, OX, FY),
    M = K.mats,
    low = K.low,
    E = extra(THREE, K),
    X = E.M,
    floor = M.marble.clone();
  floor.color.set('#8a8274');
  E.room(HX, HZ, H, floor, M.plaster, 0.9, M.pine, { tile: 1.8 });
  [HZ, -HZ].forEach((z) => {
    const n = z > 0 ? -1 : 1;
    for (let x = -5.5; x <= 5.6; x += 2.75) E.win(x, 0.7, z, 1.6, 1.9, 0, n);
    for (let x = -4.1; x <= 4.2; x += 2.75) E.trellis(x - 0.4, z + n * 0.2, x + 0.4, z + n * 0.2, 0.2, 2.6);
  });
  E.trellis(-HX + 0.2, -HZ + 1, -HX + 0.2, HZ - 1, 0.2, 2.7);
  K.wall(HX, -HZ, HX, HZ, H, M.plaster, 0.9, M.pine);
  K.door('cau-thang-lon', 'grand-staircase', HX - 0.05, 0, 0, -1, 0);
  // dầm trần dạng lưới + giàn dây leo trên trần
  for (let x = -6; x <= 6.1; x += 3) K.box(0.18, 0.18, HZ * 2, M.pine, x, H - 0.18, 0);
  for (let z = -8; z <= 8.1; z += 4) K.box(HX * 2, 0.14, 0.16, M.pine, 0, H - 0.14, z);
  // ghế + bàn mây: cụm 4 ghế quanh bàn
  const ch = [],
    tb = [],
    sets = [];
  for (let x = -5; x <= 5.1; x += 5) for (let z = -7.2; z <= 7.3; z += 3.6) sets.push([x + (z > 0 ? 0.4 : -0.4), z]);
  sets.forEach(([x, z], si) => {
    tb.push([x, 0, z]);
    for (let k = 0; k < 3 + (si % 2); k++) {
      const a = k * (6.283 / (3 + (si % 2))) + si * 0.7;
      ch.push([x + Math.cos(a) * 0.82, 0, z + Math.sin(a) * 0.82, Math.atan2(-Math.cos(a), -Math.sin(a))]);
    }
  });
  K.inst(E.wickerChairG(), X.wicker, ch);
  K.inst(E.wickerTableG(), X.wicker, tb);
  K.inst(new THREE.CylinderGeometry(0.2, 0.2, 0.012, 10), M.linen, tb.map(([x, y, z]) => [x, 0.745, z]));
  K.inst(new THREE.SphereGeometry(0.05, 6, 5), M.bulb, tb.map(([x, y, z]) => [x, 0.81, z]));
  // cọ chậu dọc tường + giữa
  const pal = [];
  [-HZ + 1.2, HZ - 1.2].forEach((z) => [-6.4, -2.2, 2.2, 6.4].forEach((x) => pal.push([x, z, 1.1])));
  [-6.8, 6.8].forEach((x) => pal.push([x, x > 0 ? 7.5 : 0, 1.3]));
  E.palms(pal.slice(0, low ? 6 : 99));
  [-4.5, 0, 4.5].forEach((x) =>
    [-5, 0, 5].forEach((z) => {
      if (z === 0 && x === 0) return;
      K.chandelier(x, 2.3, z, 0.38, 6, 1);
      K.lamp(x, 2.2, z, 22, 11, 2.8);
    })
  );
  const pts = [];
  [[-5, 4.2, 'f'], [-4.6, 3.8, 'm'], [0.4, -3.4, 'f'], [5.4, -7.2, 'm'], [-4.4, -7.4, 'f'], [5, 3.2, 'f']].forEach(([x, z, k], i) => pts.push([x, 0, z, i * 1.3, k]));
  K.people(pts.slice(0, low ? 3 : 6));
  K.walkAuto(-HX + 0.7, -HZ + 0.7, HX - 0.7, HZ - 0.7);
  K.spawn(2.5, 0, 1.8, Math.PI);
  return K.finish();
}
