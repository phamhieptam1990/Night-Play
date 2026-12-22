// Mũi tàu (forecastle): boong mũi nâng cao ~ 24 m dài thu nhọn, tời neo + hai tang xích, hai cột tời (capstan), xích neo chạy ra hai ống luồn xích, neo Hall hai bên mạn, cọc bích, cột cờ mũi,
// cột chống + cần cẩu hàng phía sau. Đây là chỗ gần tảng băng nhất lúc va chạm (places.json). Dựng thủ tục; biển/trời do cảnh ngoài vẽ.
import { make3 } from './tt-int-kit3.js';

const OX = 108,
  FY = 10.2,
  HW = 11;
const hwAt = (x) => (x <= 6 ? HW : HW * Math.pow(Math.max(0.001, 1 - (x - 6) / 20), 0.62) * (1 - 0.25 * ((x - 6) / 20)));
export function build(THREE, ctx) {
  const K = make3(THREE, ctx, OX, FY),
    M = K.mats,
    X = K.X,
    low = K.low,
    T = THREE;
  K.bowDeck(-18, 6, HW, 20, M.pine);
  // tời neo: hộp máy hơi gang + hai tang xích (wildcat) + trục
  K.box(3.4, 1.5, 2.6, X.cast, -3.5, 0, 0);
  K.hcyl(0.18, 8.4, 'z', X.castLight, -3.5, 1.1, 0, 12);
  [-1, 1].forEach((s) => {
    K.hcyl(0.75, 0.9, 'z', X.cast, -3.5, 1.1, s * 3.1, 20);
    K.hcyl(0.82, 0.12, 'z', X.castLight, -3.5, 1.1, s * 2.6, 20);
    K.hcyl(0.82, 0.12, 'z', X.castLight, -3.5, 1.1, s * 3.6, 20);
    K.box(0.9, 1.0, 0.7, X.cast, -3.5, 0, s * 4.6);
  });
  K.cyl(0.08, 0.08, 1.2, 6, M.brass, -4.9, 1.5, 0);
  K.box(0.5, 0.06, 0.5, M.brass, -4.9, 2.7, 0);
  // xích neo: mắt xích (torus nằm) chạy từ tang tới ống luồn xích mạn
  const links = [];
  [-1, 1].forEach((s) => {
    for (let i = 0; i < (low ? 14 : 30); i++) {
      const u = i / 29,
        x = -3.5 + u * 14.5,
        z = s * (3.1 - u * 0.6);
      links.push([x, 0.06, z, i % 2 ? 0 : 1.57, 1]);
    }
  });
  const lk = new T.TorusGeometry(0.1, 0.028, 5, 10);
  lk.scale(1.35, 1, 1);
  lk.rotateX(Math.PI / 2);
  K.inst(lk, X.steelBlack, links);
  // ống luồn xích (hawse) ở thành tàu + neo treo bên ngoài thành
  const anchor = K.merge([
    [new T.BoxGeometry(0.28, 3.4, 0.3), 0, 0, 0],
    [new T.BoxGeometry(2.6, 0.36, 0.4), 0, -1.7, 0],
    [new T.BoxGeometry(1.0, 0.14, 0.8), -1.05, -1.5, 0],
    [new T.BoxGeometry(1.0, 0.14, 0.8), 1.05, -1.5, 0],
    [new T.BoxGeometry(0.9, 0.3, 0.3), 0, 1.6, 0]
  ]);
  [-1, 1].forEach((s) => {
    const x = 11.5,
      z = s * (hwAt(11.5) - 0.2);
    K.box(0.9, 1.1, 0.5, X.cast, x, 0, z - s * 0.2);
    K.hcyl(0.34, 0.8, 'z', X.castLight, x, 0.7, z + s * 0.1, 14);
    const a = K.mesh(anchor, X.steelBlack, x, -2.4, z + s * 0.75);
    a.rotation.z = 0.04;
    K.mesh(new T.TorusGeometry(0.3, 0.06, 6, 14), X.steelBlack, x, -0.55, z + s * 0.6).rotation.y = Math.PI / 2;
  });
  // cột tời (capstan) hai chiếc + cọc bích + lỗ dẫn cáp
  [-1, 1].forEach((s) => {
    K.cyl(0.7, 0.8, 0.4, 16, X.cast, 3.5, 0, s * 4.8);
    K.cyl(0.46, 0.52, 1.1, 16, X.castLight, 3.5, 0.4, s * 4.8);
    K.cyl(0.62, 0.62, 0.08, 16, M.brass, 3.5, 1.5, s * 4.8);
    K.cyl(0.07, 0.07, 0.5, 6, X.cast, 3.5, 1.58, s * 4.8);
  });
  const bt = [];
  for (let i = 0; i < 10; i++) {
    const x = -14 + i * 2.3;
    bt.push([x, 0, (i % 2 ? 1 : -1) * (HW - 1.0), 0, 1]);
  }
  K.inst(K.merge([[new T.CylinderGeometry(0.17, 0.22, 0.75, 10), -0.28, 0.37, 0], [new T.CylinderGeometry(0.17, 0.22, 0.75, 10), 0.28, 0.37, 0], [new T.BoxGeometry(1.0, 0.12, 0.5), 0, 0.04, 0]]), X.steelBlack, bt);
  // cột cờ mũi
  K.cyl(0.05, 0.08, 4.2, 8, M.oak, 22.5, 0, 0);
  K.mesh(new T.SphereGeometry(0.09, 8, 6), M.brass, 22.5, 4.3, 0);
  // phía sau: cột chống + cần cẩu hàng, miệng hầm hàng số 1
  K.box(5.4, 0.3, 4.2, M.oak, -12.5, 0, 0);
  K.box(5.0, 0.18, 3.8, X.green, -12.5, 0.3, 0);
  K.cyl(0.3, 0.34, 6.4, 12, X.paintCream, -14.8, 0, 0);
  K.pipe([-14.8, 6.2, 0], [-9.4, 2.4, 6.4], 0.12, X.paintCream, 8);
  K.pipe([-14.8, 6.2, 0], [-9.4, 2.4, -6.4], 0.12, X.paintCream, 8);
  // đèn lồng boong (đèn hiệu đỏ/xanh hai mạn ở thành tàu) + đèn làm việc
  K.box(0.3, 0.4, 0.3, X.steelBlack, -1, 1.1, -HW + 0.4);
  K.mesh(new T.SphereGeometry(0.14, 8, 6), X.lampRed, -1, 1.6, -HW + 0.4);
  K.box(0.3, 0.4, 0.3, X.steelBlack, -1, 1.1, HW - 0.4);
  K.mesh(new T.SphereGeometry(0.14, 8, 6), X.lampGreen, -1, 1.6, HW - 0.4);
  K.lamp(-1, 3.2, 0, 40, 22, 0);
  K.lamp(10, 3.0, 0, 24, 18, 0);
  K.figures([[-8, 0, 3.4, 4], [-6, 0, -3.4, 2]], 'c', X.crew);
  // đi lại trên boong mũi (hình chữ nhật xấp xỉ theo đường viền)
  K.walk(-18 + 0.8, -HW + 0.9, 6, HW - 0.9);
  for (let i = 0; i < 7; i++) {
    const xa = 6 + i * 2.8,
      xb = xa + 2.8,
      w = Math.max(0.5, hwAt(xb) - 0.8);
    if (xb < 24) K.walk(xa, -w, xb, w);
  }
  K.R.doors.push({ id: 'fc-nest', to: 'to-chim', x: -13 + OX, y: FY, z: 4.8 });
  K.spawn(-9, 0, 5.6, 0.32);
  return K.finish3({ outdoor: true });
}
