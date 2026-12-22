// Khoang kín nước + cửa kín (Tank Top): hai khoang nối bằng vách ngăn dày có cửa kín trượt thẳng đứng (rãnh, bánh xe quay tay, cần dẫn lên đài chỉ huy), đèn đỏ báo đóng, biển số khoang.
// facts.json: 16 khoang, 15 vách ngăn; cửa kín được đóng từ đài chỉ huy sau va chạm. Dựng thủ tục.
import { make3 } from './tt-int-kit3.js';

const OX = 22,
  FY = -8.6,
  HX = 11,
  HZ = 5,
  H = 6.4;
export function build(THREE, ctx) {
  const K = make3(THREE, ctx, OX, FY),
    M = K.mats,
    X = K.X,
    T = THREE;
  K.room(-HX, -HZ, HX, HZ, H, { floor: X.tread, wall: X.paintCream, ceil: X.steelBlack, tile: 2, skipE: false });
  for (let x = -9; x <= 9; x += 6) {
    [-1, 1].forEach((s) => K.box(0.3, H, 0.3, X.steelBlack, x, 0, s * (HZ - 0.3)));
    K.box(0.3, 0.45, HZ * 2, X.steelBlack, x, H - 0.45, 0);
  }
  // vách ngăn kín nước ở x=0: dày, có ô cửa 1,0 x 2,0 m ở giữa; hai bên đóng đinh tán
  K.box(0.6, H, HZ - 0.9 - 0.7, X.steel, 0, 0, -(HZ + 0.9 + 0.7) / 2 + 0.0 - 0.0 + 0);
  const zc = 0;
  K.box(0.6, H, HZ - 0.9, X.steel, 0, 0, -(HZ + 0.9) / 2);
  K.box(0.6, H, HZ - 0.9, X.steel, 0, 0, (HZ + 0.9) / 2);
  K.box(0.6, H - 2.4, 1.8, X.steel, 0, 2.4, zc);
  // khung cửa kín + cánh cửa trượt đứng (đã mở, nâng cao trong hộp) + bánh xe quay tay hai phía
  [-1, 1].forEach((s) => {
    K.box(0.24, 2.4, 0.2, X.steelBlack, s * 0.42, 0, 0.9);
    K.box(0.24, 2.4, 0.2, X.steelBlack, s * 0.42, 0, -0.9);
    K.box(0.24, 0.3, 1.9, X.steelBlack, s * 0.42, 2.3, 0);
    K.box(0.18, 2.0, 1.5, X.steelBlack, s * 0.5, 2.7, zc);
    K.mesh(new T.TorusGeometry(0.3, 0.035, 6, 20), M.brass, s * 0.5, 1.15, 1.1, Math.PI / 2);
    K.box(0.05, 0.04, 0.5, M.brass, s * 0.5, 1.13, 1.1);
    K.box(0.05, 0.5, 0.04, M.brass, s * 0.5, 0.9, 1.1);
    K.box(0.16, 0.5, 0.24, X.cast, s * 0.5, 1.0, 1.1);
    K.mesh(new T.CylinderGeometry(0.15, 0.15, 0.1, 12), X.lampRed, s * 0.34, 2.9, 0, 0).rotation.z = Math.PI / 2;
    K.sign(s > 0 ? 'KHOANG · COMPARTMENT' : 'COMPARTMENT', s * 0.34, 3.35, 0, s, 0, 1.4, 0.28, '#dcd4b8');
  });
  // cần dẫn dọc lên trần (đóng từ đài chỉ huy) + hộp điện, ống
  K.cyl(0.07, 0.07, H, 8, M.brass, 0.0, 0, 1.45);
  K.box(0.5, 0.7, 0.25, X.cast, 0.0, 1.4, 1.55);
  K.cyl(0.07, 0.07, H, 8, M.brass, 0.0, 0, -1.45);
  [-0.7, 0.7].forEach((z) => K.hcyl(0.12, HX * 2, 'x', X.steelBlack, 0, H - 1.0, z * 3, 10));
  // thùng/hộp thiết bị hai khoang
  [-7, 7].forEach((x) => {
    K.box(1.6, 1.0, 1.0, X.cast, x, 0, -HZ + 0.9);
    K.box(1.4, 0.8, 0.9, X.cast, x + 1.6, 0, HZ - 0.9);
  });
  K.light(0, 3.0, 0, 0xff2a18, 42, 13, 1.6);
  K.pool(0, 0.04, 0, 3.4, 0.35, '#ff3018');
  [-6.5, 6.5].forEach((x) => K.lamp(x, H - 1.0, 0, 30, 12, 0));
  K.sdoor('wt-boiler', 'noi-hoi', -HX + 0.12, 0, 0, 1, 0, true);
  K.sdoor('wt-engine', 'khoang-may', HX - 0.12, 0, 0, -1, 0, true);
  K.walk(-HX + 1.2, -HZ + 1.0, -1.0, HZ - 1.0);
  K.walk(-1.0, -0.55, 1.0, 0.55);
  K.walk(1.0, -HZ + 1.0, HX - 1.2, HZ - 1.0);
  K.spawn(-6, 0, 0, 0);
  return K.finish3({ hemiK: 0.5 });
}
