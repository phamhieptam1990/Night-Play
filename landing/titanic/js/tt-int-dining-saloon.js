// Phòng ăn hạng nhất (boong D): ~34 x 27 m. Theo ảnh 1912: trần thạch cao trắng hoa văn cuộn + đèn ốp trần, cột ốp có đầu cột, ghế bành da tựa cong,
// bàn mặt tối không khăn, sàn linoleum tối, cửa sổ vòm chì hai mạn, ánh sáng trắng sáng. Dựng thủ tục (InstancedMesh cho bàn/ghế/cột/đèn).
import { make } from './tt-int-kit.js';
import { mats4 } from './tt-int-tex4.js';
import { tone, win, cove, ceilOrn, parts } from './tt-int-w0b.js';
import { diamondCeiling, rugBig } from './tt-int-r4.js';
import { ribsGeo } from './tt-int-w0b2.js';

const FY = 6.4,
  OX = -9,
  HX = 17,
  HZ = 13.4,
  H = 3.05;
export function build(THREE, ctx) {
  const K = make(THREE, ctx, OX, FY),
    M = K.mats,
    N = mats4(THREE),
    low = K.low;
  tone(K, { hemi: 0xffffff, k: 1.9, lamp: 0xfff6ea, pk: 1.1 });
  const lino = N.linoDark.clone();
  lino.color.setScalar(0.72);
  K.floor(-HX, -HZ, HX, HZ, lino, 0, 2.4);
  K.floor(-HX, -HZ, HX, HZ, rugBig(THREE, 0.8), 0.02, 3.4);                         // thảm tối hoa-lá lớn phủ sàn (phá lặp ô nhỏ)
  ceilOrn(K, -HX, -HZ, HX, HZ, H, N.ceilOrn, 8.5);
  cove(K, HX, HZ, H, N.plasterWhite, 0.45);
  const dm = N.plasterWhite.clone();
  dm.color.set('#cfc2a4');
  diamondCeiling(K, dm, -HX + 0.5, -HZ + 0.4, HX - 0.5, HZ - 0.4, H - 0.05, 8.5);   // mảng nổi hình thoi kiểu Jacobean
  const side = (z, nz) => {
    K.wall(-HX, z, HX, z, H, N.wallWhite, 1.0, M.oak);
    for (let x = -14; x <= 14.1; x += 3.5) win(K, x, 0.55, z + nz * 0.14, 1.35, 2.15, 0, nz, N.archLead, 1.6, 2.4, 0.01);
  };
  side(HZ, -1);
  side(-HZ, 1);
  K.wall(HX, -HZ, HX, HZ, H, N.wallWhite, 1.0, M.oak);
  K.wall(-HX, -HZ, -HX, HZ, H, N.carvedOak, 0);
  K.door('phong-tiep-khach', 'reception', HX - 0.05, 0, 0, -1, 0);
  K.door('nha-bep', 'nha-bep', -HX + 0.05, 0, -6, 1, 0);
  K.door('nha-bep', 'nha-bep', -HX + 0.05, 0, 6, 1, 0);
  // bàn mặt tối + ghế bành da: lưới 7 x 6 nhóm, một nửa bàn vuông 6 chỗ một nửa chữ nhật 4 chỗ
  const cols = [],
    rows = [-10.6, -6.6, -2.4, 2.4, 6.6, 10.6];
  for (let x = -13.5; x <= 13.6; x += 4.5) cols.push(x);
  const tb = [],
    ch = [],
    pl = [],
    lp = [];
  cols.forEach((cx, ci) =>
    rows.forEach((cz, ri) => {
      tb.push([cx, 0, cz, (ci + ri) % 2 ? 0 : Math.PI / 2]);
      lp.push([cx, 0.76, cz]);
      const ry = (ci + ri) % 2 ? 0 : Math.PI / 2,
        c = Math.cos(ry),
        s = Math.sin(ry);
      [-0.38, 0.38].forEach((u) =>
        [-1, 1].forEach((v) => {
          const lx = u,
            lz = v * 0.78,
            wx = cx + lx * c + lz * s,
            wz = cz - lx * s + lz * c;
          ch.push([wx, 0, wz, ry + (v > 0 ? Math.PI : 0) + ((ci * 7 + ri * 3) % 5) * 0.06]);
          pl.push([cx + lx * 1.0 * c + v * 0.28 * s, 0.77, cz - lx * s + v * 0.28 * c]);
        })
      );
    })
  );
  Object.assign(K.inst(parts.diningChair(K), N.leatherDark, ch), { name: 'tt-seat', userData: { seat: 0.515, dine: true } });   // người ngồi (tt-crowd-cast.js)
  K.inst(parts.rectTable(K, 1.5, 0.95), N.tableDark, tb);
  K.inst(new THREE.CylinderGeometry(0.1, 0.08, 0.015, 10), M.cream, pl);
  if (!low) K.inst(new THREE.SphereGeometry(0.05, 6, 5), M.bulb, lp);
  // cột ốp có đầu cột + chia ô trần: cột dọc hai bức tường dài và hai hàng giữa phòng
  const cg = parts.column(K, H),
    cp = [];
  for (let x = -14; x <= 14.1; x += 3.5) cp.push([x + 1.75 - 0.0, 0, HZ - 0.3], [x + 1.75, 0, -HZ + 0.3]);
  const CZ = [-9.7, -3, 3, 9.7];
  for (let i = 1; i < cols.length; i++) CZ.forEach((z) => cp.push([cols[i] - 2.25, 0, z]));
  K.inst(cg, N.plasterWhite, cp);
  // đèn ốp trần lớn (bát + khung + bóng) tại tâm các ô trần
  const fx = [];
  for (let x = -12; x <= 12.1; x += 6) [-9, -4.5, 0, 4.5, 9].forEach((z) => fx.push([x, H - 0.05, z]));
  K.inst(parts.plafond(K, 0.5), M.brass, fx);
  K.inst(parts.bulbRing(K, 0.36, 5), M.bulb, fx);
  [-12, -4, 4, 12].forEach((x) => [-6.7, 0, 6.7].forEach((z) => K.lamp(x, 2.5, z, 34, 14, 3.2)));
  // tủ gỗ chạm khắc cao dọc tường cuối (3 khối giữa các cửa bếp) + mặt bàn phục vụ + gờ trên có đồng
  [[-9.6, 4.2], [0, 6.4], [9.6, 4.2]].forEach(([z, d]) => {
    K.box(0.5, 2.45, d, N.carvedOak, -HX + 0.37, 0, z);
    K.box(0.62, 0.08, d + 0.14, M.mahog, -HX + 0.4, 2.45, z);
    K.box(0.62, 0.06, d + 0.1, M.oak, -HX + 0.4, 0.95, z);
  });
  // sườn vòm nông nối đầu cột (cả hai chiều) tạo nhịp vòm trần
  const rp = [],
    cx = cols.slice(1).map((x) => x - 2.25);
  cx.forEach((x) => [[-9.7, -3], [-3, 3], [3, 9.7]].forEach(([a, b]) => rp.push([x, a, x, b])));
  CZ.forEach((z) => cx.slice(1).forEach((x, i) => rp.push([cx[i], z, x, z])));
  K.mesh(ribsGeo(K, rp, H - 0.3, 0.2, 0.035), N.plasterWhite);
  [-1.3, 1.3].forEach((z) => {
    K.cyl(0.18, 0.2, 2.9, 12, N.plasterWhite, HX - 0.35, 0, z);
    K.cyl(0.26, 0.26, 0.14, 12, M.brass, HX - 0.35, 2.76, z);
  });
  const pts = [];
  for (let i = 0; i < 14; i++) pts.push([-15 + ((i * 2.31) % 30), 0, [-12, -8.5, -4.5, 0, 4.5, 8.5, 12][i % 7], (i * 0.9) % 6.28, i % 3 === 0 ? 'f' : 'm']);
  K.people(pts.filter((p, i) => i < (low ? 6 : 14)));
  // vùng đi được: hành lang giữa + các lối giữa hàng bàn
  K.walk(-HX + 0.7, -1.25, HX - 0.7, 1.25);
  for (let i = 0; i <= cols.length; i++) {
    const x = i === 0 ? -16.1 : i === cols.length ? 16.1 : cols[i] - 2.25;
    if (i === 0 || i === cols.length) {
      K.walk(x - 0.7, -HZ + 0.6, x + 0.7, HZ - 0.6);
      continue;
    }
    K.walk(x - 0.95, -HZ + 0.6, x - 0.4, HZ - 0.6);                            // hai dải bên cột
    K.walk(x + 0.4, -HZ + 0.6, x + 0.95, HZ - 0.6);
    let z0 = -HZ + 0.6;
    CZ.forEach((z) => {                                                         // dải giữa, chừa chỗ cột
      K.walk(x - 0.4, z0, x + 0.4, z - 0.38);
      z0 = z + 0.38;
    });
    K.walk(x - 0.4, z0, x + 0.4, HZ - 0.6);
  }
  [-8.6, -4.5, 4.5, 8.6].forEach((z) => K.walk(-HX + 0.7, z - 0.9, HX - 0.7, z + 0.9));
  K.spawn(14.5, 0, 0, Math.PI);
  return K.finish();
}
