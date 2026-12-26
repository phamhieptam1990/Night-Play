// Phòng phân loại thư (Sorting room, boong G): ~10 x 8 m, kệ ô thư hai tường (hàng trăm ô nhỏ), bàn phân loại, bao thư (bao tải) xếp trên pallet, nhân viên bưu điện, đèn vàng yếu. Dựng thủ tục.
import { markPost } from './tt-int-seats.js';
import { make3 } from './tt-int-kit3.js';

const OX = 70,
  FY = -1.9,
  HX = 5.5,
  HZ = 4.2,
  H = 2.7;
export function build(THREE, ctx) {
  const K = make3(THREE, ctx, OX, FY),
    M = K.mats,
    X = K.X,
    low = K.low,
    T = THREE;
  K.room(-HX, -HZ, HX, HZ, H, { floor: X.linoGrey, wall: X.whitePine, ceil: M.ceil, wains: 0.9, wmat: M.pine, tile: 2.5 });
  [-1, 1].forEach((s) => K.box(HX * 2, 0.12, 0.2, X.steelBlack, 0, H - 0.3, s * (HZ - 0.15)));
  // kệ ô thư (pigeonholes): khung gỗ + lưới ô + phong bì (InstancedMesh)
  const env = [];
  [-1, 1].forEach((s) => {
    const z = s * (HZ - 0.3);
    K.box(HX * 1.6, 2.1, 0.32, M.walnut, 0, 0.4, z);
    for (let r = 0; r <= 7; r++) K.box(HX * 1.6, 0.03, 0.34, M.oak, 0, 0.4 + r * 0.3, z + s * 0.0);
    for (let c = 0; c <= 22; c++) K.box(0.03, 2.1, 0.34, M.oak, -HX * 0.8 + c * ((HX * 1.6) / 22), 0.4, z);
    for (let r = 0; r < 7; r++) for (let c = 0; c < 22; c++) if ((r * 7 + c * 3) % 4) env.push([-HX * 0.8 + 0.18 + c * ((HX * 1.6) / 22), 0.42 + r * 0.3 + 0.07, z - s * 0.05, 0, 1]);
  });
  K.inst(new T.BoxGeometry(0.2, 0.12, 0.18), X.paper, env);
  // bàn phân loại + thư trên bàn, ghế đẩu
  [-2.2, 2.2].forEach((x) => {
    K.box(2.8, 0.06, 1.2, M.oak, x, 0.78, 0);
    [-1.2, 1.2].forEach((dx) => [-0.5, 0.5].forEach((dz) => K.box(0.08, 0.78, 0.08, M.oak, x + dx, 0, dz)));
    K.box(2.4, 0.1, 0.4, X.paper, x, 0.84, 0.1);
    K.box(0.5, 0.25, 0.4, M.leather, x + 0.9, 0.84, -0.3);
  });
  const st = [];
  [-3, -1.4, 1.4, 3].forEach((x) => st.push([x, 0, 1.05, 0, 1], [x, 0, -1.05, 0, 1]));
  K.inst(K.merge([[new T.CylinderGeometry(0.2, 0.2, 0.05, 10), 0, 0.46, 0], [new T.CylinderGeometry(0.03, 0.03, 0.44, 6), 0, 0.22, 0]]), M.oak, st);
  // bao thư xếp trên pallet (hai đống)
  const sk = [];
  for (let i = 0; i < 18; i++) sk.push([-HX + 1.3 + (i % 3) * 0.7, 0.09 + ((i / 3) | 0) * 0.28, 2.5 - ((i / 3) | 0) * 0.07 - (i % 2) * 0.1, (i % 4) * 0.3, 1]);
  K.inst(new T.CylinderGeometry(0.3, 0.3, 0.55, 8), X.sack, sk.map((p) => [p[0], p[1] + 0.2, p[2], p[3], 1]).slice(0, 18));
  K.box(2.4, 0.14, 1.8, M.pine, -HX + 1.9, 0, 2.55);
  [[-2.2, 0.82, 3.14], [2.2, -0.82, 0], [-2.6, -0.82, 0]].slice(0, low ? 2 : 3).forEach(([x, z, ry]) => markPost(K, x, 0, z, ry, 'c', 'cook'));
  K.door('ml-up', 'boong-hang-ba', HX - 0.05, 0, 0, -1, 0, M.pine);
  K.sdoor('ml-wt', 'khoang-kin', -HX + 0.12, 0, 0.5, 1, 0, true);
  K.sign('SORTING ROOM', HX - 0.2, 2.15, 0, -1, 0, 0.9, 0.22, '#e6dcc0');
  [-3, 0, 3].forEach((x) => K.lamp(x, H - 0.35, 0, 20, 8, 1.4));
  K.walkAuto(-HX + 0.7, -HZ + 1.0, HX - 0.7, HZ - 0.9);
  K.spawn(HX - 1.5, 0, 0, Math.PI);
  return K.finish3({ hemiK: 0.7 });
}
