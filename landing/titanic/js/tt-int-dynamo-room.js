// Phòng phát điện: bốn tổ máy phát điện chạy hơi nước (động cơ hai xi lanh đứng + bánh đà quay chậm + máy phát tang đồng) xếp thành hàng trên bệ gang, bảng điện đá cẩm thạch lớn dọc vách sau
// (đồng hồ đo, cầu dao đồng, đèn báo), ống hơi trần, sàn thép nhám, đèn điện vàng. Theo places.json: bốn máy phát phục vụ đèn và thiết bị, điện duy trì đến khoảng 02:18. Dựng thủ tục.
import { make3 } from './tt-int-kit3.js';

const OX = 14,
  FY = -3.4,
  HX = 9.4,
  HZ = 7.2,
  H = 6.2;
export function build(THREE, ctx) {
  const T = THREE,
    K = make3(T, ctx, OX, FY),
    M = K.mats,
    X = K.X,
    low = K.low;
  K.room(-HX, -HZ, HX, HZ, H, { floor: X.tread, wall: X.paintCream, ceil: X.steelBlack, tile: 2.4, wains: 1.0, wmat: M.pine });
  for (let x = -HX + 3; x < HX; x += 3.2) K.box(0.3, 0.4, HZ * 2, X.steelBlack, x, H - 0.4, 0);               // dầm trần
  K.sdoor('khoang-may', 'engine', -HX + 0.05, 0, 3.4, 1, 0, true);
  K.sdoor('noi-hoi', 'boiler', HX - 0.05, 0, -3.4, -1, 0, true);
  // bốn tổ máy: bệ, hai xi lanh + đầu trượt, bánh đà (quay chậm), máy phát (tang + đai đồng + vành chổi than)
  const wheels = [];
  [-6.6, -2.2, 2.2, 6.6].forEach((x, i) => {
    K.box(2.6, 0.35, 6.4, X.cast, x, 0, 0.6);
    K.box(2.2, 0.15, 6.0, X.castLight, x, 0.35, 0.6);
    [-0.5, 0.5].forEach((o) => {
      K.cyl(0.3, 0.3, 1.5, 14, X.castLight, x + o, 0.5, -1.7);
      K.cyl(0.34, 0.34, 0.1, 14, M.brass, x + o, 1.9, -1.7);
      K.cyl(0.05, 0.05, 1.3, 6, X.steelBlack, x + o, 1.9, -1.7);
      K.cyl(0.03, 0.03, 1.1, 5, M.brass, x + o + 0.36, 0.8, -1.7);
    });
    K.box(1.8, 0.14, 0.7, X.cast, x, 2.4, -1.7);
    K.hcyl(0.09, 5.3, 'z', X.steelBlack, x, 1.15, 0.7, 10);                                                  // trục
    const wg = new T.Group();
    wg.position.set(x, 1.15, -0.2);
    K.g.add(wg);
    const rim = new T.Mesh(new T.TorusGeometry(0.95, 0.09, 8, low ? 20 : 32), X.cast);
    wg.add(rim);
    for (let k = 0; k < 6; k++) {
      const sp = new T.Mesh(new T.BoxGeometry(0.07, 0.95, 0.07), X.castLight);
      sp.position.set(0, 0, 0);
      sp.geometry.translate(0, 0.48, 0);
      sp.rotation.z = (k / 6) * 6.283;
      wg.add(sp);
    }
    wg.add(new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.3, 12).rotateX(Math.PI / 2), M.brass));
    rim.onBeforeRender = () => {
      wg.rotation.z = -performance.now() / 1000 * (1.1 + i * 0.07);
    };
    wheels.push(wg);
    K.hcyl(0.82, 1.7, 'z', X.castLight, x, 1.15, 2.7, low ? 14 : 24);
    [2.1, 2.7, 3.3].forEach((z) => K.hcyl(0.85, 0.06, 'z', M.brass, x, 1.15, z, 24));
    K.mesh(new T.TorusGeometry(0.72, 0.03, 6, 22), M.brass, x, 1.15, 3.62, 0);
    K.box(0.5, 0.3, 0.4, X.steelBlack, x, 2.05, 2.7);
    K.box(0.14, 0.12, 0.14, M.brass, x + 0.2, 2.35, 2.7);
    K.sign('No. ' + (i + 1), x, 1.9, -3.04, 0, 1, 0.6, 0.18);
    K.lamp(x, 3.9, 0.4, 34, 13, 0);
  });
  // ống hơi trần dọc phòng + ống rẽ xuống từng xi lanh
  K.hcyl(0.18, HX * 2 - 0.6, 'x', X.steelBlack, 0, H - 1.0, -1.7, 12);
  K.hcyl(0.1, HX * 2 - 0.6, 'x', X.paintCream, 0, H - 1.3, -2.4, 10);
  [-6.6, -2.2, 2.2, 6.6].forEach((x) => K.pipe([x, H - 1.0, -1.7], [x, 2.2, -1.7], 0.1, X.steelBlack, 8));
  // bảng điện đá cẩm thạch (vách -z... đặt dọc vách +z sau máy phát): 6 tấm + đồng hồ + cầu dao đồng + đèn báo
  const pz = HZ - 0.5;
  for (let i = 0; i < 6; i++) {
    const x = -7.2 + i * 2.9;
    K.box(2.5, 3.2, 0.14, M.marble, x, 0.5, pz);
    K.box(2.6, 0.12, 0.2, M.walnut, x, 3.7, pz - 0.02);
    K.box(2.6, 0.5, 0.35, X.steelBlack, x, 0, pz);
    [-0.6, 0.6].forEach((o) => {
      K.mesh(new T.CylinderGeometry(0.28, 0.28, 0.05, 20).rotateX(Math.PI / 2), M.linen, x + o, 2.9, pz - 0.1);
      K.mesh(new T.TorusGeometry(0.28, 0.025, 5, 18), M.brass, x + o, 2.9, pz - 0.12);
      K.box(0.02, 0.2, 0.01, X.steelBlack, x + o, 2.86, pz - 0.14, 0.4 * (i % 3 - 1));
    });
    for (let k = 0; k < 3; k++) {
      K.box(0.5, 0.06, 0.06, M.brass, x, 2.0 - k * 0.45, pz - 0.12);
      K.box(0.08, 0.28, 0.08, M.walnut, x - 0.3, 1.95 - k * 0.45, pz - 0.14);
      K.box(0.08, 0.28, 0.08, M.walnut, x + 0.3, 1.95 - k * 0.45, pz - 0.14);
    }
    K.mesh(new T.SphereGeometry(0.06, 8, 6), i % 2 ? X.lampRed : X.lampGreen, x, 1.05, pz - 0.13);
  }
  K.R.emissiveMats.push(X.lampRed, X.lampGreen);
  K.lamp(0, 3.6, pz - 1.2, 30, 14, 0);
  K.lamp(-6, 3.0, -5.2, 22, 12, 0);
  K.figures([[-3, 0, 5.0, 3.6], [5.0, 0, 4.8, 3.1]], 's', X.stoker);
  K.figures([[0, 0, 4.2, 1.2]], 'c', X.crew);
  K.walkAuto(-HX + 0.6, -HZ + 0.7, HX - 0.6, pz - 0.9);
  K.spawn(-8.0, 0, -5.0, 0.28);
  return K.finish3({ hemiK: 1.7 });
}
