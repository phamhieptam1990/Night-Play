// Khoang máy (Tank Top): hai động cơ pittông ba lần giãn nở (cao áp, trung áp, hai xi lanh hạ áp mỗi máy) cho chân vịt ngoài, tuabin áp thấp ở giữa cho chân vịt giữa (facts.json).
// Mỗi máy: bệ gang, trục khuỷu, cột chống, xi lanh có đai đồng, thanh truyền/đầu trượt, ống hơi trên đỉnh, sàn lưới + lan can; đèn điện vàng, hơi nước mờ. Dựng thủ tục.
import { make3 } from './tt-int-kit3.js';

const OX = -4,
  FY = -8.6,
  HX = 17,
  HZ = 11,
  H = 11.5;
export function build(THREE, ctx) {
  const K = make3(THREE, ctx, OX, FY),
    M = K.mats,
    X = K.X,
    low = K.low,
    T = THREE;
  K.room(-HX, -HZ, HX, HZ, H, { floor: X.tread, wall: X.paintCream, ceil: X.steelBlack, tile: 2 });
  // vách thép + dầm trần
  for (let x = -HX + 4; x < HX; x += 6) {
    K.box(0.45, H, 0.45, X.steelBlack, x, 0, -HZ + 0.4);
    K.box(0.45, H, 0.45, X.steelBlack, x, 0, HZ - 0.4);
    K.box(0.4, 0.55, HZ * 2, X.steelBlack, x, H - 0.55, 0);
  }
  // hai động cơ (z=±5.8), mỗi máy 4 xi lanh theo trục x: HP, IP, LP, LP
  const CY = [
      [-7.2, 0.78, 3.4],
      [-3.4, 1.15, 4.2],
      [1.4, 1.6, 4.8],
      [6.4, 1.6, 4.8]
    ],
    ring = new T.TorusGeometry(1, 0.045, 6, low ? 18 : 30);
  [-5.8, 5.8].forEach((ez, ei) => {
    // bệ gang + trục khuỷu
    K.box(HX * 1.75, 0.9, 3.6, X.cast, 0, 0, ez);
    K.hcyl(0.26, HX * 1.8, 'x', X.castLight, 0, 1.45, ez, 14);
    CY.forEach(([cx, r, top], i) => {
      const bot = 3.6;
      // cột chống hai bên, xi lanh (thân + nắp + đai đồng), đầu trượt, thanh pít tông, thanh truyền
      [-1, 1].forEach((s) => K.cyl(0.2, 0.26, bot - 0.9, 10, X.green, cx, 0.9, ez + s * (r + 0.55)));
      K.box(r * 2 + 1.5, 0.5, r * 2 + 1.5, X.cast, cx, bot - 0.5, ez);
      K.cyl(r, r, top, 28, X.green, cx, bot, ez);
      K.cyl(r * 1.12, r * 1.12, 0.35, 28, X.cast, cx, bot + top, ez);
      K.cyl(r * 0.55, r * 0.7, 0.35, 16, X.cast, cx, bot + top + 0.35, ez);
      [0.18, 0.5, 0.85].forEach((u) => {
        const rg = K.mesh(ring, M.brass, cx, bot + top * u, ez);
        rg.scale.set(r * 1.01, r * 1.01, r * 1.01);
        rg.rotation.x = Math.PI / 2;
        rg.scale.z = 1;
      });
      K.box(r * 0.7, top * 0.5, 0.7, X.cast, cx - r - 0.3, bot + top * 0.2, ez + (i % 2 ? 0.6 : -0.6)); // hộp van
      K.cyl(0.07, 0.07, 1.2, 8, X.steelBlack, cx, bot - 1.2, ez);
      K.box(0.5, 0.35, 0.4, X.cast, cx, bot - 1.6, ez); // đầu trượt
      K.pipe([cx, bot - 1.5, ez], [cx + 0.7, 1.5, ez], 0.09, X.steelBlack); // thanh truyền
      K.box(0.14, 0.9, 0.4, X.cast, cx + 0.7, 1.05, ez); // má khuỷu
    });
    // ống hơi đồng nối các xi lanh phía trên + ống thoát về tuabin
    CY.slice(0, 3).forEach((c, i) => K.pipe([c[0], 3.6 + c[2] + 0.5, ez + 0.4], [CY[i + 1][0], 3.6 + CY[i + 1][2] + 0.5, ez + 0.4], 0.17, X.copper));
    K.hcyl(0.3, 18, 'x', X.copper, 3, 3.6 + 5.5, ez + (ei ? -1.3 : 1.3), 10);
    // sàn lưới + lan can ở hai độ cao
    [4.2, 7.4].forEach((y) => {
      K.box(HX * 1.6, 0.08, 1.0, X.tread, 0, y, ez + (ei ? -3.6 : 3.6));
      K.box(HX * 1.6, 0.05, 0.05, M.brass, 0, y + 1.0, ez + (ei ? -3.9 : 3.9));
    });
    K.pool(0, 0.04, ez, 4.5, 0.25, '#ffcf88');
  });
  // tuabin áp thấp ở giữa (trục giữa): vỏ tuabin nằm dọc tàu, ống hơi thoát lớn từ hai máy
  K.hcyl(1.35, 5.8, 'x', X.castLight, -13, 2.6, 0, 28);
  [-14.8, -11.2].forEach((x) => K.hcyl(1.45, 0.4, 'x', X.cast, x, 2.6, 0, 28));
  K.box(6.2, 1.1, 2.6, X.cast, -13, 0, 0);
  K.hcyl(0.7, 4, 'z', X.copper, -9.8, 4.2, 3.2, 14);
  K.hcyl(0.7, 4, 'z', X.copper, -9.8, 4.2, -3.2, 14);
  K.hcyl(0.32, 2.5, 'x', X.cast, -16.1, 2.6, 0, 12); // trục ra chân vịt giữa
  // bảng đồng hồ + điện báo máy trên vách phía mũi
  for (let i = 0; i < 6; i++) {
    const z = -7 + i * 2.8;
    K.box(1.9, 2.1, 0.12, M.walnut, HX - 0.25, 1.3, z);
    [0, 1].forEach((k) => (K.cyl(0.22, 0.22, 0.05, 18, M.brass, HX - 0.4, 0.9 + k * 0.8, z).rotation.z = Math.PI / 2));
  }
  K.box(0.5, 1.1, 1.4, M.walnut, HX - 1, 0, 0);
  K.cyl(0.3, 0.3, 0.06, 20, M.brass, HX - 1, 1.1, 0);
  // thợ máy
  K.figures(
    [
      [-9, 0, 3, 3],
      [3, 0, -2.5, 1],
      [10, 0, 9.4, 2.5]
    ].slice(0, low ? 2 : 3),
    'c',
    X.crew
  );
  K.sdoor('en-boiler', 'noi-hoi', HX - 0.12, 0, 8.5, -1, 0, true, 1.2, 2.0);
  K.sdoor('en-wt', 'khoang-kin', -HX + 0.12, 0, 7, 1, 0, true);
  [-11, -3.5, 4, 11].forEach((x) => [-1, 1].forEach((s) => K.lamp(x, H - 3.2, s * 3.2, 110, 18, 0)));
  K.light(-13, 4.2, 0, 0xffe3b0, 40, 14, 1.4);
  K.walk(-HX + 2.2, -3.3, HX - 1.4, 3.3);
  K.walk(-HX + 2.2, -HZ + 0.8, HX - 1.4, -8.3);
  K.walk(-HX + 2.2, 8.3, HX - 1.4, HZ - 0.8);
  K.walk(HX - 3.6, -HZ + 0.8, HX - 1.4, HZ - 0.8);                                  // lối ngang phía cửa nối ba dải (engine thêm)
  K.walk(-HX + 0.9, 5.6, -HX + 2.4, 9.2);                                           // chỗ đứng trước cửa khoang kín
  K.spawn(HX - 3, 0, 0, Math.PI);
  const hemi = K.R.lights[0];
  return K.finish3({
    onTod: () => {
      hemi.color.setHex(0xc8c0b0);
      hemi.groundColor.setHex(0x3a2e24);
      hemi.intensity = 1.5;
    }
  });
}
