// Phòng vô tuyến Marconi (boong thuyền): phòng điều hành ~4,4 x 3,6 m + buồng ngủ hai giường (Phillips và Bride, places.json), tủ cách âm "silent cabinet" chứa máy phát tia lửa (hai cầu đồng + tia xanh),
// bàn Morse (khoá đồng, tai nghe, máy thu hộp gỗ nút đồng), đồng hồ, đèn bàn, giấy điện văn, dây ăng ten kéo lên trần. Gỗ sồi sáng + sơn kem, đèn điện 2400K. Dựng thủ tục.
import { make3 } from './tt-int-kit3.js';
import { proMats } from './tt-int-promat.js';
import { wallClock } from './tt-int-props2.js';
import { neutralLights } from './tt-int-props.js';

const OX = 50,
  FY = 17.3,
  H = 2.5;
export function build(THREE, ctx) {
  const K = make3(THREE, ctx, OX, FY),
    M = K.mats,
    X = K.X,
    T = THREE,
    P = proMats(THREE);
  // phòng điều hành x∈[-2.4,2.4] z∈[-1.9,1.9] + buồng ngủ z∈[1.9,5.1]
  K.room(-2.4, -1.9, 2.4, 1.9, H, { floor: M.pine, wall: P.plasterWhite, wains: 0.8, wmat: M.oak, tile: 2, skipN: true });
  K.room(-2.4, 1.9, 2.4, 5.1, H, { floor: M.pine, wall: P.plasterWhite, wains: 0.8, wmat: M.oak, tile: 2, skipS: true });
  K.wall(-2.4, 1.9, -0.8, 1.9, H, M.plaster, 1.0, M.oak);
  K.wall(0.8, 1.9, 2.4, 1.9, H, M.plaster, 1.0, M.oak);
  K.box(1.6, 0.35, 0.25, M.oak, 0, H - 0.35, 1.9);
  // cửa sổ hai bên (mạn) + cửa ra boong
  K.window(0, 1.1, -1.82, 1.1, 0.9, 0, 1);
  K.window(0, 1.1, 5.02, 1.1, 0.9, 0, -1);
  K.door('mc-deck', 'boong-thuyen', 2.35, 0, -0.1, -1, 0);
  K.door('mc-bunk', 'phong-si-quan', -2.35, 0, 3.5, 1, 0);
  // bàn Morse dọc tường sau (x=-2.1): mặt gỗ, khoá đồng, máy thu, tai nghe, giấy điện văn
  K.box(0.8, 0.82, 3.0, M.oak, -2.0, 0, 0);
  K.box(0.9, 0.05, 3.1, M.walnut, -2.0, 0.82, 0);
  K.box(0.35, 0.05, 0.2, M.brass, -1.85, 0.87, -0.9);
  K.box(0.05, 0.12, 0.05, M.brass, -1.85, 0.87, -0.9);
  K.mesh(new T.SphereGeometry(0.045, 8, 6), M.leather, -1.85, 1.0, -0.9);
  [0.25, 1.0].forEach((z) => {
    K.box(0.4, 0.28, 0.55, M.walnut, -2.05, 0.87, z);
    [-0.12, 0.12].forEach((dz) => K.cyl(0.035, 0.035, 0.06, 8, M.brass, -1.85, 1.03, z + dz));
    K.box(0.02, 0.1, 0.3, M.brass, -1.84, 1.05, z);
  });
  K.box(0.35, 0.01, 0.25, X.paper, -1.7, 0.87, -0.3);
  K.mesh(new T.TorusGeometry(0.1, 0.018, 6, 14), X.steelBlack, -1.7, 1.0, 1.45).rotation.x = 1.2;
  K.mesh(new T.TorusGeometry(0.1, 0.018, 6, 14), X.steelBlack, -1.7, 1.0, 1.8).rotation.x = 1.2;
  // đồng hồ hai mặt trên tường sau + dây ăng ten lên trần
  K.cyl(0.26, 0.26, 0.06, 20, M.brass, -2.35, 2.0, 0).rotation.z = Math.PI / 2;
  K.plane(0.44, 0.44, M.linen, -2.31, 2.0, 0, 0, Math.PI / 2);
  K.pipe([-2.0, 1.5, -1.2], [-2.0, H, -1.2], 0.012, M.brass, 4);
  K.pipe([-2.0, H - 0.05, -1.2], [1.6, H - 0.05, -1.2], 0.01, M.brass, 4);
  // W0c: đồng hồ tròn lớn trên tường sau (khung đồng), kệ máy thu đen + dây điện, loa kèn đồng đứng bên phải, lồng lưới
  wallClock(K, P, -2.24, 2.0, -0.6, 1, 0, 0.42);
  K.box(0.3, 0.05, 1.0, M.walnut, -2.2, 1.45, 0.35);
  K.box(0.3, 0.34, 0.5, X.steelBlack, -2.2, 1.5, 0.2);
  K.box(0.3, 0.3, 0.4, X.steelBlack, -2.2, 1.5, 0.75);
  [[-2.05, 1.5, 0.2, -2.05, 1.0, -0.2], [-2.05, 1.6, 0.75, -2.0, 1.15, 0.6], [-2.1, 1.7, 0.4, -2.0, 1.9, -0.9]].forEach(([a, b, c, d, e, f]) => K.pipe([a, b, c], [d, e, f], 0.008, X.steelBlack, 4));
  [-1.0, -0.8].forEach((z) => K.cyl(0.04, 0.09, 0.9, 8, M.brass, -2.25, 0.9, z + 0.05 * 0));
  K.cyl(0.02, 0.02, 0.7, 5, X.steelBlack, -2.1, 0.8, -1.5);
  // tủ cách âm (silent cabinet) cạnh cửa sổ: thân gỗ, cửa kính hé, bên trong hai cầu đồng + tia xanh phát sáng
  K.box(1.0, 1.7, 0.9, M.walnut, 1.7, 0, -1.4);
  K.box(0.9, 1.0, 0.04, M.glass, 1.7, 0.5, -0.94);
  [-0.12, 0.12].forEach((dx) => K.mesh(new T.SphereGeometry(0.05, 10, 8), M.brass, 1.7 + dx * 2, 1.0, -1.38));
  const arc = new T.Mesh(new T.PlaneGeometry(0.2, 0.05), new T.MeshBasicMaterial({ color: 0xaad4ff, fog: false, blending: T.AdditiveBlending }));
  arc.position.set(1.7, 1.0, -1.37);
  K.g.add(arc);
  K.R.emissiveMats.push(arc.material);
  K.light(1.7, 1.0, -1.3, 0x7fb4ff, 5, 3.5, 1.6);
  // ghế xoay hai chiếc + bàn nhỏ giữa phòng
  const st = K.merge([[new T.CylinderGeometry(0.04, 0.04, 0.45, 6), 0, 0.22, 0], [new T.CylinderGeometry(0.2, 0.2, 0.05, 10), 0, 0.47, 0], [new T.BoxGeometry(0.36, 0.3, 0.04), 0, 0.72, -0.2]]);
  K.inst(st, M.leather, [[-1.3, 0, 0.3, Math.PI / 2], [-1.3, 0, -0.7, Math.PI / 2]]);
  K.box(0.6, 0.04, 0.6, M.oak, 0.3, 0.7, 0.3);
  K.box(0.06, 0.7, 0.06, M.oak, 0.3, 0, 0.3);
  // buồng ngủ: hai giường tầng gỗ + tủ nhỏ + chậu rửa
  K.bunks([[-1.9, 0, 4.1, 0, 1], [-1.9, 0, 2.9, 0, 1]], 1, 1.95, 0.76);
  K.box(0.8, 1.9, 0.6, M.oak, 1.9, 0, 4.7);
  K.box(0.7, 0.9, 0.5, M.walnut, 1.9, 0, 3.5);
  K.box(0.5, 0.04, 0.4, M.linen, 1.9, 0.95, 3.5);
  // đèn bàn đồng + đèn trần
  K.box(0.2, 0.04, 0.2, M.brass, -1.95, 0.87, 1.0 + 0.9);
  K.cyl(0.02, 0.02, 0.3, 6, M.brass, -1.95, 0.9, 1.9);
  K.mesh(new T.SphereGeometry(0.09, 8, 6), M.bulb, -1.95, 1.3, 1.9);
  K.lamp(-1.9, 1.35, 1.9, 6, 4);
  K.lamp(0, H - 0.3, 0, 12, 8, 1.6);
  K.lamp(0, H - 0.3, 3.5, 14, 7);
  // người điều hành ngồi quay lưng (áo tối, tai nghe) như ảnh Browne 1912
  const cloth = new T.MeshStandardMaterial({ color: '#1d1c20', roughness: 0.9 });
  K.box(0.28, 0.62, 0.5, cloth, -1.2, 0.5, -0.2);
  K.mesh(new T.SphereGeometry(0.12, 10, 8), M.leather, -1.28, 1.28, -0.2);
  K.mesh(new T.TorusGeometry(0.125, 0.012, 5, 14), X.steelBlack, -1.28, 1.3, -0.2).rotation.y = Math.PI / 2;
  K.mesh(new T.SphereGeometry(0.045, 6, 5), X.steelBlack, -1.33, 1.28, -0.07);
  K.mesh(new T.SphereGeometry(0.045, 6, 5), X.steelBlack, -1.33, 1.28, -0.33);
  K.walk(-1.7, -1.5, 2.0, 1.5);
  K.walk(-0.8, 1.5, 0.8, 2.3);
  K.walk(-1.7, 2.3, 2.0, 4.7);
  K.spawn(1.8, 0, 0.7, Math.PI);
  neutralLights(K);
  return K.finish3({ hemiK: 1.0 });
}
