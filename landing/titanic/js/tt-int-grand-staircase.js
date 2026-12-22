// Cầu thang lớn hạng nhất: sảnh 17 x 16 m từ boong D đến mái vòm kính (trên boong A), bốn đợt thang zích-zắc bậc gỗ sồi + thảm, tay vịn sắt uốn/đồng, tường ốp sồi chạm,
// khung đồng hồ ở tường mũi (đồng hồ khung chung), đèn chùm đồng, mái vòm kính + sườn sắt. Dựng thủ tục theo mô tả lịch sử, không dùng đồ hoạ phim.
import { make } from './tt-int-kit.js';

const OX = 36.5,
  FY = 6.4,
  HX = 8.5,
  HZ = 8,
  WALL_H = 14.4,
  LV = { A: 9, B: 6, C: 3, D: 0 },
  N = 16,
  RISE = 3 / N,
  TREAD = 0.35,
  RUN = TREAD * (N - 1);

function flightGeo(THREE, dir, width, zc) {
  // bậc lát: profile răng cưa đùn theo bề rộng; gốc ở đầu trên (x=0,y=0 = mặt sàn trên), đi xuống theo dir
  const sh = new THREE.Shape(),
    H = 3;
  sh.moveTo(0, H);
  for (let k = 1; k < N; k++) {
    sh.lineTo(dir * (k - 1) * TREAD, H - k * RISE);
    sh.lineTo(dir * k * TREAD, H - k * RISE);
  }
  sh.lineTo(dir * RUN, 0);
  sh.lineTo(dir * RUN, -0.3);
  sh.lineTo(0, H - 0.3);
  sh.lineTo(0, H);
  const g = new THREE.ExtrudeGeometry(sh, { depth: width, bevelEnabled: false });
  g.translate(0, -H, zc - width / 2);
  return g;
}
export function build(THREE, ctx) {
  const K = make(THREE, ctx, OX, FY),
    M = K.mats,
    low = K.low,
    R = K.R;
  K.hemiK = 1.5;
  const slab = (x0, x1, y, mat, tile) => {
    K.box(x1 - x0, 0.3, HZ * 2, M.cream, (x0 + x1) / 2, y - 0.3, 0);
    K.floor(x0, -HZ, x1, HZ, mat, y + 0.002, tile);
    K.walk(x0 === -HX ? x0 + 0.4 : x0, -HZ + 0.4, x1 === HX ? x1 - 0.4 : x1, HZ - 0.4, y);   // chừa lề ở tường; mép phía thang không chừa để nối liền bậc đầu (engine sửa)
  };
  slab(3.5, HX, LV.A, M.carpetRed, 3);
  slab(-HX, -1.8, LV.B, M.marble, 2);
  slab(3.5, HX, LV.C, M.carpetRed, 3);
  slab(-HX, -1.8, LV.D, M.marble, 2);
  // đáy giếng thang (x -1,8 .. mép sau) ở boong D: lát đá cẩm thạch hai bên đợt thang để không hở xuống biển (chỉ để nhìn, không thêm bề mặt đi bộ)
  K.box(HX + 1.8, 0.3, HZ * 2, M.cream, (HX - 1.8) / 2, LV.D - 0.3, 0);
  K.floor(-1.8, -HZ, HX, HZ, M.marble, LV.D + 0.002, 2);
  // bốn đợt thang: [x đầu trên, y trên, hướng (-1 xuống phía đuôi), z giữa, bề rộng]
  const flights = [
    [3.5, LV.A, -1, 0, 6],
    [-1.8, LV.B, 1, 5.2, 4],
    [-1.8, LV.B, 1, -5.2, 4],
    [3.5, LV.C, -1, 0, 6]
  ];
  const runner = (fl) => {
    const [x, y, d, z, w] = fl;
    const rg = flightGeo(THREE, d, w * 0.55, z);
    rg.translate(x, y + 0.012, 0);
    K.mesh(rg, M.carpetRed);
  };
  flights.forEach((fl) => {
    const [x, y, d, z, w] = fl,
      geo = flightGeo(THREE, d, w, z);
    geo.translate(x, y, 0);
    K.mesh(geo, M.oak);
    runner(fl);
    for (let k = 1; k < N; k++) K.walk(x + d * (k - 1) * TREAD, z - w / 2 + 0.2, x + d * k * TREAD, z + w / 2 - 0.2, y - k * RISE);   // mỗi bậc một hình chữ nhật có bề rộng TREAD (engine sửa: bản cũ rộng 0)
  });
  // tay vịn: con tiện sắt (instanced) + thanh đồng nghiêng
  const bal = [],
    rail = (x0, y0, x1, y1, z) => {
      const len = Math.hypot(x1 - x0, y1 - y0),
        n = Math.max(2, Math.round(len / 0.2));
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        bal.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 0.04, z, 0, 1]);
      }
      const m = K.box(len, 0.07, 0.09, M.brass, (x0 + x1) / 2, (y0 + y1) / 2 + 0.95, z);
      m.rotation.z = Math.atan2(y1 - y0, x1 - x0);
      m.position.y += 0.035;
    };
  rail(3.5, LV.A, -1.8, LV.B, 3);
  rail(3.5, LV.A, -1.8, LV.B, -3);
  rail(3.5, LV.C, -1.8, LV.D, 3);
  rail(3.5, LV.C, -1.8, LV.D, -3);
  [
    [7.2, 3.2],
    [-3.2, -7.2]
  ].forEach(([zo, zi]) => {
    rail(-1.8, LV.B, 3.5, LV.C, zo);
    rail(-1.8, LV.B, 3.5, LV.C, zi);
  });
  [
    [3.5, LV.A, -8, -3.2],
    [3.5, LV.A, 3.2, 8]
  ].forEach(([x, y, z0, z1]) => {
    for (let z = z0; z <= z1; z += 0.2) bal.push([x, y + 0.04, z, 0, 1]);
    K.box(0.09, 0.07, z1 - z0, M.brass, x, y + 0.99, (z0 + z1) / 2);
  });
  K.inst(
    new THREE.BoxGeometry(0.025, 0.92, 0.025),
    M.iron,
    bal.map((b) => [b[0], b[1] + 0.46, b[2]])
  );
  // tường ốp sồi chạm cao WALL_H, cột ốp, cửa các tầng
  K.wall(-HX, -HZ, HX, -HZ, WALL_H, M.oakPanel);
  K.wall(-HX, HZ, HX, HZ, WALL_H, M.oakPanel);
  K.wall(HX, -HZ, HX, HZ, WALL_H, M.oakPanel);
  K.wall(-HX, -HZ, -HX, HZ, WALL_H, M.oakPanel);
  const pil = [],
    sc = [];
  for (let x = -HX + 0.3; x <= HX; x += 2.8) [HZ - 0.2, -HZ + 0.2].forEach((z) => pil.push([x, 0, z]));
  K.inst(
    K.merge([
      [new THREE.BoxGeometry(0.5, WALL_H, 0.26), 0, WALL_H / 2, 0],
      [new THREE.BoxGeometry(0.7, 0.3, 0.36), 0, 0.15, 0],
      [new THREE.BoxGeometry(0.7, 0.3, 0.36), 0, WALL_H - 0.15, 0]
    ]),
    M.walnut,
    pil
  );
  Object.values(LV).forEach((y) => {
    for (let x = -6.5; x <= 6.6; x += 4.3)
      [HZ - 0.3, -HZ + 0.3].forEach((z) => {
        const n = z > 0 ? -1 : 1;
        sc.push([x, y + 2.2, z + n * 0.2]);
      });
  });
  K.inst(new THREE.SphereGeometry(0.1, 7, 6), M.bulb, sc);
  K.inst(
    new THREE.CylinderGeometry(0.03, 0.05, 0.3, 6),
    M.brass,
    sc.map(([x, y, z]) => [x, y - 0.18, z])
  );
  K.door('gs-A-n', 'boong-dao-a', 6, LV.A, HZ - 0.05, 0, -1);
  K.door('gs-A-s', 'boong-dao-a', 6, LV.A, -HZ + 0.05, 0, 1);
  K.door('gs-B-aft', 'nha-hang-a-la-carte', -HX + 0.05, LV.B, 0, 1, 0);
  K.door('gs-C-n', 'cabin-hang-nhat', 6, LV.C, HZ - 0.05, 0, -1);
  K.door('gs-C-s', 'cabin-hang-nhat', 6, LV.C, -HZ + 0.05, 0, 1);
  K.door('gs-D-aft', 'reception', -HX + 0.05, LV.D, 0, 1, 0);
  K.door('gs-D-n', 'phong-an-hang-nhat', -6, LV.D, HZ - 0.05, 0, -1);
  // đồng hồ + khung chạm ở tường mũi trên chiếu nghỉ A (đồng hồ khung chung, mặt số vẽ canvas, kim chỉ 2:17)
  const cl = new THREE.Group();
  cl.position.set(HX - 0.2, LV.A + 3.4, 0);
  cl.rotation.y = -Math.PI / 2;
  K.g.add(cl);
  K.box(3.6, 4.7, 0.3, M.walnut, 0, -3.4, -0.05, 0, cl);
  K.box(2.9, 4.1, 0.2, M.oakPanel, 0, -3.1, 0.08, 0, cl);
  K.box(4.0, 0.3, 0.5, M.walnut, 0, 1.3, 0, 0, cl);
  const fc = document.createElement('canvas');
  fc.width = fc.height = 256;
  const f = fc.getContext('2d');
  f.fillStyle = '#efe6cc';
  f.beginPath();
  f.arc(128, 128, 124, 0, 7);
  f.fill();
  f.strokeStyle = '#2a1a08';
  f.lineWidth = 6;
  f.stroke();
  f.fillStyle = '#2a1a08';
  f.font = 'bold 30px serif';
  f.textAlign = 'center';
  f.textBaseline = 'middle';
  ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => {
    const a = i * 0.5236;
    f.fillText(t, 128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96);
  });
  f.lineWidth = 8;
  f.beginPath();
  f.moveTo(128, 128);
  f.lineTo(128 + Math.sin(1.1) * 55, 128 - Math.cos(1.1) * 55);
  f.stroke();
  f.lineWidth = 5;
  f.beginPath();
  f.moveTo(128, 128);
  f.lineTo(128 + Math.sin(1.43) * 88, 128 - Math.cos(1.43) * 88);
  f.stroke();
  const ft = new THREE.CanvasTexture(fc);
  ft.colorSpace = THREE.SRGBColorSpace;
  K.cyl(0.7, 0.7, 0.12, 28, M.brass, 0, -0.06, 0.14, cl).rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.6, 28), new THREE.MeshStandardMaterial({ map: ft, roughness: 0.6 }));
  face.position.set(0, 0, 0.22);
  cl.add(face);
  [-1, 1].forEach((s) => {
    K.box(0.4, 3.6, 0.3, M.walnut, s * 1.55, -3.2, 0.15, 0, cl);
    K.cyl(0.22, 0.22, 0.34, 10, M.brass, s * 1.55, 0.5, 0.15, cl);
  });
  K.pool(HX - 1.2, LV.A + 0.03, 0, 3.2, 0.5);
  // mái vòm kính: thùng bán elip (nền trời đổi theo giờ) + sườn sắt ngang/dọc, ép dẹt theo y
  const dg = new THREE.Group();
  dg.position.y = WALL_H;
  dg.scale.y = 0.45;
  K.g.add(dg);
  const dgeo = new THREE.CylinderGeometry(HZ, HZ, HX * 2, low ? 20 : 36, 1, true, 0, Math.PI);
  dgeo.rotateZ(Math.PI / 2);
  dg.add(new THREE.Mesh(dgeo, M.sky));
  [-HX, HX].forEach((x) => {
    const cap = new THREE.Mesh(new THREE.CircleGeometry(HZ, low ? 20 : 36, 0, Math.PI), M.sky);
    cap.rotation.y = Math.PI / 2;
    cap.position.x = x;
    dg.add(cap);
  });
  for (let x = -HX + 0.3; x <= HX; x += 2.1) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(HZ - 0.03, 0.08, 5, low ? 18 : 30, Math.PI), M.iron);
    t.position.x = x;
    t.rotation.y = Math.PI / 2;
    dg.add(t);
  }
  for (let a = 0.3; a < 3.1; a += 0.45) K.box(HX * 2, 0.12, 0.12, M.iron, 0, Math.sin(a) * (HZ - 0.03) - 0.06, Math.cos(a) * (HZ - 0.03), 0, dg);
  R.windows.push({ x: OX, y: FY + WALL_H + 1.5, z: 0, w: HX * 2, h: HZ * 2, nx: 0, nz: 0 });
  const chain = K.cyl(0.02, 0.02, 3.6, 6, M.brass, 0, 8.6, 0);
  K.chandelier(0, 8.4, 0, 1.1, 12, 3);
  void chain;
  K.lamp(0, 8.2, 0, 90, 24);
  K.lamp(6, 11.2, 0, 40, 14, 2.5);
  K.lamp(-5, 8, 0, 40, 14, 2.5);
  K.lamp(6, 5.2, 0, 40, 14, 2.5);
  K.lamp(-5, 2.2, 0, 36, 14, 2.5);
  K.lamp(0, 13, 0, 50, 26);
  const people = [
    [5.5, LV.A, 4.5, 4.2, 'm'],
    [6.2, LV.A, -3, 2, 'f'],
    [-6, LV.B, 2, 1, 'f'],
    [-4.5, LV.B, -3, 5, 'm'],
    [6.5, LV.C, 1, 3.5, 'f'],
    [-4, LV.D, 3, 5.4, 'm'],
    [-6.5, LV.D, -2, 0.5, 'f']
  ];
  K.people(people.map(([x, y, z, ry, t]) => [x, y, z, ry, t]));
  K.spawn(-6, 0, 0, 0);
  return K.finish();
}
