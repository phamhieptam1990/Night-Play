// Phòng ăn hạng nhất (boong D): ~34 x 27 m, trần gờ phào, ghế/bàn InstancedMesh, đèn chùm sợi đốt, hai hàng cửa sổ hai mạn. Dựng thủ tục, không dùng tài sản ngoài.
import { make } from './tt-int-kit.js';

const FY = 6.4,
  OX = -9,
  HX = 17,
  HZ = 13.4,
  H = 3.05;
export function build(THREE, ctx) {
  const K = make(THREE, ctx, OX, FY),
    M = K.mats,
    low = K.low;
  K.floor(-HX, -HZ, HX, HZ, M.carpetRed, 0, 3);
  K.ceiling(-HX, -HZ, HX, HZ, H);
  const side = (z, nz) => {
    K.wall(-HX, z, HX, z, H, M.plaster, 1.1, M.oak);
    for (let x = -14; x <= 14.1; x += 3.5) K.window(x, 0.95, z + nz * 0.1, 1.3, 1.5, 0, nz);
  };
  side(HZ, -1);
  side(-HZ, 1);
  K.wall(HX, -HZ, HX, HZ, H, M.plaster, 1.1, M.oak);
  K.wall(-HX, -HZ, -HX, HZ, H, M.plaster, 1.1, M.oak);
  K.door('phong-tiep-khach', 'reception', HX - 0.05, 0, 0, -1, 0);
  K.door('nha-bep', 'nha-bep', -HX + 0.05, 0, -6, 1, 0);
  K.door('nha-bep', 'nha-bep', -HX + 0.05, 0, 6, 1, 0);
  for (let x = -14; x <= 14.1; x += 4) K.box(0.22, 0.2, HZ * 2, M.cream, x, H - 0.2, 0); // dầm trần: ô gờ phào
  for (let z = -12; z <= 12.1; z += 4) K.box(HX * 2, 0.2, 0.22, M.cream, 0, H - 0.2, z);
  [HZ - 0.05, -HZ + 0.05].forEach((z) => K.box(HX * 2, 0.16, 0.3, M.cream, 0, H - 0.16, z));
  [HX - 0.05, -HX + 0.05].forEach((x) => K.box(0.3, 0.16, HZ * 2, M.cream, x, H - 0.16, 0));
  // ghế (hợp nhất 1 geometry) + bàn tròn phủ khăn + đĩa + đèn bàn
  const chairG = K.merge([
    [new THREE.BoxGeometry(0.46, 0.06, 0.46), 0, 0.46, 0],
    [new THREE.BoxGeometry(0.46, 0.5, 0.04), 0, 0.76, -0.21],
    [new THREE.BoxGeometry(0.04, 0.46, 0.04), -0.2, 0.23, -0.2],
    [new THREE.BoxGeometry(0.04, 0.46, 0.04), 0.2, 0.23, -0.2],
    [new THREE.BoxGeometry(0.04, 0.46, 0.04), -0.2, 0.23, 0.2],
    [new THREE.BoxGeometry(0.04, 0.46, 0.04), 0.2, 0.23, 0.2]
  ]);
  const tableG = K.merge([
    [new THREE.CylinderGeometry(0.62, 0.62, 0.04, low ? 12 : 20), 0, 0.74, 0],
    [new THREE.CylinderGeometry(0.06, 0.08, 0.72, 8), 0, 0.37, 0],
    [new THREE.CylinderGeometry(0.3, 0.34, 0.04, low ? 10 : 16), 0, 0.02, 0]
  ]);
  const clothG = K.merge([
    [new THREE.CylinderGeometry(0.66, 0.66, 0.02, low ? 12 : 20), 0, 0.77, 0],
    [new THREE.CylinderGeometry(0.67, 0.78, 0.3, low ? 12 : 20, 1, true), 0, 0.62, 0]
  ]);
  const cols = [],
    rows = [-10.6, -6.6, -2.4, 2.4, 6.6, 10.6];
  for (let x = -13.5; x <= 13.6; x += 4.5) cols.push(x);
  const tb = [],
    ch = [],
    pl = [],
    lp = [];
  cols.forEach((cx, ci) =>
    rows.forEach((cz) => {
      tb.push([cx, 0, cz]);
      lp.push([cx, 0.79, cz]);
      for (let k = 0; k < 4; k++) {
        const a = k * 1.5708 + 0.785 + (ci % 2) * 0.2;
        ch.push([cx + Math.cos(a) * 0.86, 0, cz + Math.sin(a) * 0.86, Math.atan2(-Math.cos(a), -Math.sin(a))]);
        pl.push([cx + Math.cos(a) * 0.4, 0.79, cz + Math.sin(a) * 0.4]);
      }
    })
  );
  K.inst(chairG, M.walnut, ch);
  K.inst(tableG, M.walnut, tb);
  K.inst(clothG, M.linen, tb);
  K.inst(new THREE.CylinderGeometry(0.11, 0.09, 0.015, 10), M.cream, pl);
  K.inst(new THREE.SphereGeometry(0.06, 6, 5), M.bulb, lp);
  K.inst(
    new THREE.CylinderGeometry(0.05, 0.07, 0.07, 6),
    M.brass,
    lp.map(([x, y, z]) => [x, y - 0.06, z])
  );
  // cột ốp tường giữa các cửa sổ + rèm nhung hai bên cửa sổ
  const pil = [],
    cur = [],
    pilG = K.merge([
      [new THREE.BoxGeometry(0.5, 2.9, 0.22), 0, 1.45, 0],
      [new THREE.BoxGeometry(0.62, 0.16, 0.3), 0, 2.8, 0],
      [new THREE.BoxGeometry(0.62, 0.2, 0.3), 0, 0.1, 0]
    ]),
    curG = new THREE.BoxGeometry(0.3, 2.2, 0.1);
  for (let x = -14; x <= 14.1; x += 3.5)
    [HZ, -HZ].forEach((z) => {
      const n = z > 0 ? -1 : 1;
      cur.push([x - 0.95, 0.5, z + n * 0.18], [x + 0.95, 0.5, z + n * 0.18]);
      if (x < 14) pil.push([x + 1.75, 0, z + n * 0.1]);
    });
  K.inst(pilG, M.cream, pil);
  K.inst(curG, M.velvet, cur);
  // tủ phục vụ dọc tường cuối + cột trang trí hai bên cửa
  [-9, 9].forEach((z) => {
    K.box(0.6, 1.0, 5, M.mahog, -HX + 0.45, 0, z);
    K.box(0.7, 0.06, 5.1, M.oak, -HX + 0.45, 1.0, z);
  });
  [-1.3, 1.3].forEach((z) => {
    K.cyl(0.18, 0.2, 2.9, 12, M.cream, HX - 0.35, 0, z);
    K.cyl(0.26, 0.26, 0.14, 12, M.brass, HX - 0.35, 2.76, z);
  });
  // đèn chùm 2 hàng x 4 + vũng sáng sàn
  [-12, -4, 4, 12].forEach((x) =>
    [-6.7, 6.7].forEach((z) => {
      K.chandelier(x, 2.45, z, 0.5, 8, 2);
      K.cyl(0.015, 0.015, 0.6, 5, M.brass, x, 2.45, z);
      K.lamp(x, 2.3, z, 38, 13, 4.2);
    })
  );
  const pts = [];
  for (let i = 0; i < 14; i++) pts.push([-15 + ((i * 2.31) % 30), 0, [-12, -8.5, -4.5, 0, 4.5, 8.5, 12][i % 7], (i * 0.9) % 6.28, i % 3 === 0 ? 'f' : 'm']);
  K.people(pts.filter((p, i) => i < (low ? 6 : 14)));
  // vùng đi được: hành lang giữa + các lối giữa hàng bàn
  K.walk(-HX + 0.7, -1.25, HX - 0.7, 1.25);
  for (let i = 0; i <= cols.length; i++) {
    const x = i === 0 ? -16.1 : i === cols.length ? 16.1 : cols[i] - 2.25;
    K.walk(x - (i === 0 || i === cols.length ? 0.7 : 0.95), -HZ + 0.6, x + (i === 0 || i === cols.length ? 0.7 : 0.95), HZ - 0.6);
  }
  [-8.6, -4.5, 4.5, 8.6].forEach((z) => K.walk(-HX + 0.7, z - 0.9, HX - 0.7, z + 0.9));
  K.spawn(14.5, 0, 0, Math.PI);
  return K.finish();
}
