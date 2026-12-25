// Verandah (quán hiên cây, cuối khu hạng nhất, boong A): tường kem phủ giàn trellis xanh, cọ trong chậu đồng, ghế/bàn mây, sàn đá, cửa sổ lớn hai mạn, đèn treo sợi đốt. Dựng thủ tục (vị trí boong ghi "ước lượng" trong places.json).
import { markSeats } from './tt-int-seats.js';
import { make } from './tt-int-kit.js';
import { extra } from './tt-int-kit2.js';
import { mats4 } from './tt-int-tex4.js';
import { plane, tone } from './tt-int-w0b.js';
import { ivy } from './tt-int-cafe-fx.js';
import { tubChairs } from './tt-int-w0c.js';
import { ceilingLamps } from './tt-int-props.js';
import { proMats } from './tt-int-promat.js';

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
    floor = M.marble.clone(),
    N = mats4(THREE),
    P = proMats(THREE);
  floor.color.set('#cfc8b8');
  tone(K, { hemi: 0xfff6e8, k: 1.7, lamp: 0xfff8ee, pk: 0.8 });
  const ivyWall = N.wallWhite.clone();
  ivyWall.color.set('#6f7d62');
  E.room(HX, HZ, H, floor, ivyWall, 0.9, ivyWall, { tile: 1.8 });
  // giàn mắt cáo phủ trần (hạ thấp) + toàn bộ bốn tường; vòm mắt cáo lõm; dây leo
  plane(K, HX * 2, HZ * 2, N.lattice, 0, H - 0.08, 0, Math.PI / 2, 0, 0.55);
  plane(K, HZ * 2 - 0.4, 2.0, N.lattice, HX - 0.15, 1.7, 0, 0, -Math.PI / 2, 0.5);
  plane(K, HZ * 2 - 0.4, 2.0, N.lattice, -HX + 0.15, 1.7, 0, 0, Math.PI / 2, 0.5);
  const stems = [];
  for (let z = -9; z <= 9.2; z += 1.5) stems.push([HX - 0.21, 0.15, z, 2.5, 'x'], [-HX + 0.21, 0.15, z + 1, 2.4, 'x']);
  for (let x = -6.5; x <= 6.5; x += 1.4) stems.push([x + 0.8, 0.15, HZ - 0.22, 2.4, 'z'], [x + 0.9, 0.15, -HZ + 0.22, 2.4, 'z']);
  ivy(K, low ? stems.filter((_, i) => i % 2 === 0) : stems, N.leaf, low ? 8 : 12);
  const wk = X.wicker.clone();
  wk.bumpMap = X.wicker.map;
  wk.bumpScale = 2;
  wk.map = null;
  wk.color.set('#efe9d8');
  wk.side = THREE.DoubleSide;
  [HZ, -HZ].forEach((z) => {
    const n = z > 0 ? -1 : 1;
    for (let x = -5.5; x <= 5.6; x += 2.75) E.win(x, 0.7, z, 1.6, 1.9, 0, n);
  });
  K.door('cau-thang-lon', 'grand-staircase', HX - 0.05, 0, 0, -1, 0);
  // dầm trần dạng lưới + giàn dây leo trên trần
  for (let x = -6; x <= 6.1; x += 3) K.box(0.2, 0.2, HZ * 2, N.whitePaint, x, H - 0.2, 0);
  for (let z = -8; z <= 8.1; z += 4) K.box(HX * 2, 0.16, 0.18, N.whitePaint, 0, H - 0.16, z);
  ceilingLamps(K, P, [-4.5, 4.5].flatMap((x) => [-6, 0, 6].map((z) => [x, H - 0.2, z, 0, 0.55])));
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
  tubChairs(K, P, wk, ch.map(([x, y, z, ry]) => [x, 0, z, ry, 1.1]), wk);
  markSeats(K, ch, 0.53);
  K.inst(E.wickerTableG(), wk, tb);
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
