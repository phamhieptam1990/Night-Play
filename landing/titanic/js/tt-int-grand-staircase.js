// Cầu thang lớn hạng nhất: sảnh 17 x 16 m từ boong D đến mái vòm kính (trên boong A), bốn đợt thang zích-zắc bậc gỗ sồi + thảm, tay vịn sắt uốn/đồng, tường ốp sồi chạm,
// khung đồng hồ ở tường mũi (đồng hồ khung chung), đèn chùm đồng, mái vòm kính + sườn sắt. Dựng thủ tục theo mô tả lịch sử, không dùng đồ hoạ phim.
import { make } from './tt-int-kit.js';
import { proMats } from './tt-int-promat.js';
import { stairMats, stairSkin } from './tt-int-promat2.js';
import { archDoor } from './tt-int-props2.js';
import { stairBalcony } from './tt-int-r4.js';
import { cherubLamps, scrollRails, fanSteps, panelWall, neutralLights } from './tt-int-props.js';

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
    P = proMats(THREE),
    SM = stairMats(THREE),
    low = K.low,
    R = K.R;
  SM.tread.color.setScalar(0.6);                                                    // bậc đá sẫm hơn: tương phản với tay vịn/thảm
  SM.riser.color.setScalar(0.66);
  const stone = P.stoneStep.clone();
  stone.color.setScalar(0.62);
  K.hemiK = 0.55;                                                                   // tương phản cao hơn: ít sáng phẳng
  const soffit = P.mahoganyDark.clone();
  soffit.side = THREE.DoubleSide;
  const slab = (x0, x1, y, mat, tile) => {
    K.box(x1 - x0, 0.3, HZ * 2, M.cream, (x0 + x1) / 2, y - 0.3, 0);
    K.floor(x0, -HZ, x1, HZ, mat, y + 0.002, tile);
    K.walk(x0 === -HX ? x0 + 0.4 : x0, -HZ + 0.4, x1 === HX ? x1 - 0.4 : x1, HZ - 0.4, y);   // chừa lề ở tường; mép phía thang không chừa để nối liền bậc đầu (engine sửa)
  };
  slab(3.5, HX, LV.A, P.tileMinton, 2.4);
  slab(-HX, -1.8, LV.B, P.tileMinton, 2.4);
  slab(3.5, HX, LV.C, P.tileMinton, 2.4);
  slab(-HX, -1.8, LV.D, P.tileMinton, 2.4);
  // đáy giếng thang (x -1,8 .. mép sau) ở boong D: lát đá cẩm thạch hai bên đợt thang để không hở xuống biển (chỉ để nhìn, không thêm bề mặt đi bộ)
  K.box(HX + 1.8, 0.3, HZ * 2, M.cream, (HX - 1.8) / 2, LV.D - 0.3, 0);
  K.floor(-1.8, -HZ, HX, HZ, P.tileMinton, LV.D + 0.002, 2.4);
  // bốn đợt thang: [x đầu trên, y trên, hướng (-1 xuống phía đuôi), z giữa, bề rộng]
  const flights = [
    [3.5, LV.A, -1, 0, 6],
    [-1.8, LV.B, 1, 5.2, 4],
    [-1.8, LV.B, 1, -5.2, 4],
    [3.5, LV.C, -1, 0, 6]
  ];
  flights.forEach((fl) => {
    const [x, y, d, z, w] = fl,
      geo = flightGeo(THREE, d, w, z);
    geo.translate(x, y, 0);
    K.mesh(geo, stone);
    const sk = stairSkin(THREE, x, y, d, z, w, N, TREAD, RISE);
    K.mesh(sk.tread, SM.tread);
    K.mesh(sk.riser, SM.riser);
    // mặt dưới thang ốp gỗ gụ panel (thay mảng xám trống): quad dốc theo mặt dưới bậc
    const bx = x + d * RUN, L = Math.hypot(RUN, 3), sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute([x, y - 0.32, z - w / 2, bx, y - 3.32, z - w / 2, bx, y - 3.32, z + w / 2, x, y - 0.32, z + w / 2], 3));
    sg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, L / 2.4, 0, L / 2.4, w / 2.9, 0, w / 2.9], 2));
    sg.setAttribute('normal', new THREE.Float32BufferAttribute([0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0], 3));
    sg.setIndex([0, 1, 2, 0, 2, 3]);
    K.mesh(sg, soffit);
    for (let k = 1; k < N; k++) K.walk(x + d * (k - 1) * TREAD, z - w / 2 + 0.2, x + d * k * TREAD, z + w / 2 - 0.2, y - k * RISE);   // mỗi bậc một hình chữ nhật có bề rộng TREAD (engine sửa: bản cũ rộng 0)
  });
  // lan can sắt uốn cuộn + tay vịn gỗ (dốc theo từng đợt thang), trụ đầu có tượng cherub cầm đèn, bậc bầu ở chân thang
  const rl = [];
  flights.forEach(([x, y, d, z, w]) => [z - w / 2, z + w / 2].forEach((zz) => rl.push([x, y, zz, x + d * RUN, y - 3 + RISE, zz])));
  [[-8, -3.2], [3.2, 8]].forEach(([z0, z1]) => rl.push([3.5, LV.A, z0, 3.5, LV.A, z1]));
  scrollRails(K, P, rl);
  cherubLamps(K, P, [[-2.3, 0, -3.3, 0.5, 1.25], [-2.3, 0, 3.3, -0.5, 1.25], [3.8, LV.C, -3.2, -0.3, 1.1]]);
  K.lamp(-2.6, 2.7, -3.3, 60, 11);
  K.lamp(-2.6, 2.7, 3.3, 60, 11);
  fanSteps(K, P, -1.75, LV.D, 0, -1, 6, 3);
  stairBalcony(K, P, [[3.5, LV.A, -5.6, 1.5, -1], [3.5, LV.A, 5.6, 1.5, -1]]);              // ban công cong tầng trên
  // cửa gỗ tối + hai cột phía sau (tường z=-HZ), có song gió
  K.box(1.3, 2.5, 0.1, P.mahoganyDark, 7.2, 0, -HZ + 0.05);
  K.box(0.7, 0.4, 0.04, M.brass, 7.2, 0.35, -HZ + 0.12);
  [5.9, 8.3].forEach((cx) => K.cyl(0.2, 0.24, 3.4, 12, P.mahoganyDark, cx, 0, -HZ + 0.6));
  // tường ốp sồi chạm cao WALL_H, cột ốp, cửa các tầng
  panelWall(K, P, -HX, -HZ, HX, -HZ, WALL_H, P.oakCarved, 2.4, 2.9);
  panelWall(K, P, -HX, HZ, HX, HZ, WALL_H, P.oakCarved, 2.4, 2.9);
  panelWall(K, P, HX, -HZ, HX, HZ, WALL_H, P.oakCarved, 2.4, 2.9);
  panelWall(K, P, -HX, -HZ, -HX, HZ, WALL_H, P.oakCarved, 2.4, 2.9);
  const pil = [],
    sc = [];
  for (let x = -HX + 0.3; x <= HX; x += 2.8) [HZ - 0.2, -HZ + 0.2].forEach((z) => pil.push([x, 0, z]));
  K.inst(
    K.merge([
      [new THREE.BoxGeometry(0.5, WALL_H, 0.26), 0, WALL_H / 2, 0],
      [new THREE.BoxGeometry(0.7, 0.3, 0.36), 0, 0.15, 0],
      [new THREE.BoxGeometry(0.7, 0.3, 0.36), 0, WALL_H - 0.15, 0]
    ]),
    P.mahoganyDark,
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
  archDoor(K, P, 0.8, -HZ + 0.06, 0, 1, 1.8, 2.7);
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
  K.box(3.6, 4.7, 0.3, P.mahoganyDark, 0, -3.4, -0.05, 0, cl);
  K.box(2.9, 4.1, 0.2, P.oakCarved, 0, -3.1, 0.08, 0, cl);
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
  K.lamp(1, 12.6, 0, 70, 30);   // ánh sáng mái vòm kính: trắng lạnh dịu rơi xuống
  neutralLights(K);
  K.R.lights.slice(-2).forEach((l) => l.color.setHex(0xf0f4ff));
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
