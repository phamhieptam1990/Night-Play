// Phòng tiếp khách hạng nhất (boong D, trước phòng ăn): thảm xanh, nhóm ghế mây quanh bàn nhỏ, cọ trong chậu đồng, đàn piano, tranh khung vàng, đèn chùm. Dựng thủ tục.
import { make } from './tt-int-kit.js';

const OX = 17,
  FY = 6.4,
  HX = 9,
  HZ = 12,
  H = 3.05;
export function build(THREE, ctx) {
  const K = make(THREE, ctx, OX, FY),
    M = K.mats,
    low = K.low;
  K.floor(-HX, -HZ, HX, HZ, M.carpetBlue, 0, 3);
  K.ceiling(-HX, -HZ, HX, HZ, H);
  [HZ, -HZ].forEach((z) => {
    K.wall(-HX, z, HX, z, H, M.plaster, 1.1, M.oak);
    for (let x = -7.5; x <= 7.6; x += 3) K.window(x, 0.95, z + (z > 0 ? -0.1 : 0.1), 1.3, 1.5, 0, z > 0 ? -1 : 1);
  });
  K.wall(HX, -HZ, HX, HZ, H, M.plaster, 1.1, M.oak);
  K.wall(-HX, -HZ, -HX, HZ, H, M.plaster, 1.1, M.oak);
  K.door('re-fwd', 'grand-staircase', HX - 0.05, 0, 0, -1, 0);
  K.door('re-aft', 'dining-saloon', -HX + 0.05, 0, 0, 1, 0);
  for (let x = -6; x <= 6.1; x += 4) K.box(0.22, 0.2, HZ * 2, M.cream, x, H - 0.2, 0);
  for (let z = -9; z <= 9.1; z += 4.5) K.box(HX * 2, 0.2, 0.22, M.cream, 0, H - 0.2, z);
  [HZ - 0.05, -HZ + 0.05].forEach((z) => K.box(HX * 2, 0.16, 0.3, M.cream, 0, H - 0.16, z));
  // ghế mây (bành có tay vịn) + bàn mây nhỏ, 6 nhóm
  const chairG = K.merge([
    [new THREE.BoxGeometry(0.62, 0.1, 0.6), 0, 0.42, 0],
    [new THREE.BoxGeometry(0.62, 0.7, 0.1), 0, 0.75, -0.28],
    [new THREE.BoxGeometry(0.08, 0.32, 0.55), -0.3, 0.6, 0],
    [new THREE.BoxGeometry(0.08, 0.32, 0.55), 0.3, 0.6, 0],
    [new THREE.CylinderGeometry(0.05, 0.05, 0.4, 5), -0.27, 0.2, 0.26],
    [new THREE.CylinderGeometry(0.05, 0.05, 0.4, 5), 0.27, 0.2, 0.26],
    [new THREE.CylinderGeometry(0.05, 0.05, 0.4, 5), -0.27, 0.2, -0.26],
    [new THREE.CylinderGeometry(0.05, 0.05, 0.4, 5), 0.27, 0.2, -0.26]
  ]);
  const tableG = K.merge([
    [new THREE.CylinderGeometry(0.4, 0.4, 0.04, 14), 0, 0.58, 0],
    [new THREE.CylinderGeometry(0.05, 0.07, 0.56, 8), 0, 0.28, 0],
    [new THREE.CylinderGeometry(0.25, 0.27, 0.03, 12), 0, 0.02, 0]
  ]);
  const cl = [],
    ch = [],
    tb = [],
    lp = [];
  [-6, 0, 6].forEach((cx) =>
    [-8, 8].forEach((cz) => {
      tb.push([cx, 0, cz]);
      lp.push([cx, 0.64, cz]);
      for (let k = 0; k < 3; k++) {
        const a = k * 2.1 + (cx + cz) * 0.3;
        ch.push([cx + Math.cos(a) * 1.05, 0, cz + Math.sin(a) * 1.05, Math.atan2(-Math.cos(a), -Math.sin(a))]);
      }
      cl.push([cx, cz]);
    })
  );
  K.inst(chairG, M.wicker, ch);
  K.inst(tableG, M.wicker, tb);
  K.inst(new THREE.SphereGeometry(0.06, 6, 5), M.bulb, lp);
  K.inst(
    new THREE.CylinderGeometry(0.22, 0.22, 0.01, 12),
    M.velvet,
    cl.map(([x, z]) => [x, 0.012, z])
  );
  // thảm tròn giữa phòng + hai ghế dài nhung dọc tường
  K.cyl(2.4, 2.4, 0.012, 30, M.velvet, 0, 0.01, 0);
  K.cyl(2.5, 2.5, 0.01, 30, M.brass, 0, 0.005, 0);
  K.cyl(0.5, 0.6, 0.9, 14, M.mahog, 0, 0, 0);
  K.cyl(0.62, 0.62, 0.05, 14, M.marble, 0, 0.9, 0);
  [[-1], [1]].forEach(([n]) => {
    K.box(2.6, 0.5, 0.75, M.velvet, 1.5 * n + 1.5, 0, n * 10.8);
    K.box(2.6, 0.55, 0.15, M.velvet, 1.5 * n + 1.5, 0.5, n * 11.15);
  });
  // cọ trong chậu đồng
  const leaf = [],
    pot = [
      [new THREE.CylinderGeometry(0.28, 0.2, 0.55, 10), 0, 0.28, 0],
      [new THREE.CylinderGeometry(0.05, 0.07, 0.9, 6), 0, 0.95, 0]
    ];
  for (let k = 0; k < (low ? 5 : 8); k++) {
    const g = new THREE.BoxGeometry(0.16, 0.015, 1.25);
    g.translate(0, 0, 0.62);
    g.rotateX(-0.55);
    g.rotateY((k / 8) * 6.283);
    g.translate(0, 1.4, 0);
    leaf.push([g, 0, 0, 0]);
  }
  K.inst(K.merge(pot), M.brass, [
    [-8.1, 0, 10.6],
    [-8.1, 0, -10.6],
    [8.1, 0, 10.6],
    [8.1, 0, -10.6],
    [-8.1, 0, 3.8],
    [-8.1, 0, -3.8]
  ]);
  K.inst(K.merge(leaf), M.green, [
    [-8.1, 0, 10.6],
    [-8.1, 0, -10.6],
    [8.1, 0, 10.6],
    [8.1, 0, -10.6],
    [-8.1, 0, 3.8],
    [-8.1, 0, -3.8]
  ]);
  // piano cánh (thân + nắp mở + chân + ghế)
  const px = 6.6,
    pz = -10.4;
  K.box(2.4, 0.22, 1.5, M.mahog, px, 0.7, pz);
  [
    [-1, -0.6],
    [-1, 0.6],
    [1, 0]
  ].forEach(([dx, dz]) => K.cyl(0.05, 0.06, 0.7, 8, M.mahog, px + dx, 0, pz + dz));
  K.box(2.2, 0.03, 1.3, M.iron, px, 0.92, pz).rotation.z = 0.35;
  K.box(0.5, 0.45, 1.2, M.mahog, px - 1.6, 0, pz);
  K.box(0.5, 0.06, 1.2, M.velvet, px - 1.6, 0.45, pz);
  // tranh khung vàng trên các tường (khung đồng + toan tối)
  [
    [-6, HZ - 0.15, -1],
    [0, HZ - 0.15, -1],
    [6, HZ - 0.15, -1],
    [-6, -HZ + 0.15, 1],
    [0, -HZ + 0.15, 1]
  ].forEach(([x, z, n]) => {
    K.box(1.6, 1.0, 0.06, M.brass, x, 1.6, z, 0);
    K.box(1.4, 0.82, 0.08, M.green, x, 1.69, z + n * 0.0, 0);
  });
  [-6, 6].forEach((x) =>
    [-7, 7].forEach((z) => {
      K.chandelier(x * 0.5, 2.45, z * 0.75, 0.55, 8, 2);
      K.lamp(x * 0.5, 2.3, z * 0.75, 38, 12, 4);
    })
  );
  K.people(
    [
      [-1, 0, 2, 0.5, 'm'],
      [0.8, 0, 3, 2.6, 'f'],
      [-6, 0, -2, 1, 'f'],
      [4, 0, 1, 4, 'm'],
      [3.6, 0, -2, 1.2, 'f'],
      [-3, 0, -3, 2, 'm']
    ].slice(0, low ? 3 : 6)
  );
  K.walk(-HX + 0.7, -5.5, HX - 0.7, 5.5);
  [-3, 3].forEach((c) =>
    [
      [5.5, 11.4],
      [-11.4, -5.5]
    ].forEach(([a, b]) => K.walk(c - 1.4, a, c + 1.4, b))
  );
  K.walk(-HX + 0.7, 9.8, HX - 0.7, 11.4);
  K.walk(-HX + 0.7, -11.4, 4.6, -9.8);
  K.spawn(-6.5, 0, 0, 0);
  return K.finish();
}
