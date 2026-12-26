// Boong giếng phía đuôi (boong C, hạng ba) và cần cẩu hàng: sàn thông, thành tàu thép thấp, hầm hàng có nắp bạt xanh + thanh chằng gỗ, hai cặp cột cẩu (kingpost) với cần cẩu và tời hơi, cột buồm sau,
// vách trước boong đuôi cao 3,6 m có cầu thang sắt lên boong đuôi, vách sau là nhà hạng ba (cửa vào phòng chung và cổng ngăn hạng). Khu boong ngoài trời hạng ba theo places.json (ước
// tính). Dựng thủ tục.
import { make3 } from './tt-int-kit3.js';
import { deckKit } from './tt-int-deckkit.js';

const FY = 9.4,
  XA = -103.8,
  XB = -80,
  ZW = 11.2;
export function build(THREE, ctx) {
  const T = THREE,
    K = make3(T, ctx, 0, FY),
    M = K.mats,
    X = K.X,
    low = K.low,
    D = deckKit(T, K),
    blk = [];
  const dm = M.pine.clone();
  dm.map = M.rep(M.pine.map, 5, 3);
  dm.color.set('#b99c6e');
  const fl = K.mesh(new T.PlaneGeometry(XB - XA, ZW * 2), dm, (XA + XB) / 2, 0, 0, 0);
  fl.rotation.x = -Math.PI / 2;
  D.hullSides(XA - 3, XB + 1, ZW + 0.5, FY);
  // thành tàu thép thấp (bulwark) + tay vịn gỗ
  [-1, 1].forEach((s) => {
    K.box(XB - XA, 1.25, 0.14, D.rep(X.steelBlack, 6, 0.4), (XA + XB) / 2, 0, s * ZW);
    K.box(XB - XA, 0.09, 0.26, M.pine, (XA + XB) / 2, 1.25, s * ZW);
    for (let x = XA + 3; x < XB - 2; x += 5.5) K.box(0.7, 0.18, 0.2, X.steelBlack, x, 0.5, s * (ZW - 0.02));      // lỗ thoát nước / khe
  });
  // vách trước = vách boong đuôi (cao 3,6 m) + cầu thang sắt dọc vách lên cửa ở đầu thang
  K.box(0.3, 3.6, ZW * 2, D.rep(X.paintCream, 6, 1), XA - 0.1, 0, 0);
  K.box(0.4, 0.3, ZW * 2, M.pine, XA - 0.1, 3.6, 0);
  const steps = [];
  for (let k = 0; k < 12; k++) {
    const z = -9.4 + 0.5 * k + 0.25;
    steps.push([XA + 0.55, 0.3 * (k + 1) - 0.12, z, 0, 1]);
    K.walk(XA + 0.0, z - 0.25, XA + 1.35, z + 0.25, 0.3 * (k + 1));   // nối liền mép sàn (XA+1,35), không để khe hở
  }
  K.inst(new T.BoxGeometry(1.2, 0.08, 0.5), X.tread, steps);
  K.box(0.06, 0.08, 6.4, X.steelBlack, XA + 1.2, 2.1, -6.2, 0.0);
  [-9.4, -3.4].forEach((z) => K.cyl(0.04, 0.04, 1.0, 5, X.steelBlack, XA + 1.2, 0.3 * (z < -5 ? 1 : 12), z));
  K.pipe([XA + 1.2, 1.3, -9.4], [XA + 1.2, 4.7, -3.4], 0.035, M.brass, 5);
  K.walk(XA + 0.0, -3.4, XA + 1.3, -1.6, 3.6);
  K.box(1.4, 0.12, 1.8, X.tread, XA + 0.6, 3.5, -2.5);
  K.door('len-boong-duoi', 'poop-deck', XA + 0.08, 3.6, -2.5, 1, 0);
  // cột buồm sau (thân ống) ngay trước vách
  K.cyl(0.4, 0.46, 24, 16, X.paintCream, XA + 1.6, 0, 3.4);
  blk.push([XA + 1.1, 2.9, XA + 2.1, 3.9]);
  // hầm hàng số 6: miệng gỗ + nắp bạt xanh + thanh chằng
  K.box(6.6, 0.4, 5.0, M.pine, -92, 0, 0);
  K.box(6.0, 0.2, 4.4, X.green, -92, 0.4, 0);
  for (let i = -2; i <= 2; i++) K.box(0.08, 0.08, 4.6, X.steelBlack, -92 + i * 1.2, 0.6, 0);
  [-1, 1].forEach((s) => K.box(6.4, 0.08, 0.08, X.steelBlack, -92, 0.62, s * 1.5));
  blk.push([-95.4, -2.7, -88.6, 2.7]);
  // hai cần cẩu: cột + cần xiên + tời hơi + dây cáp + móc; cẩu hàng lên/xuống hầm (places: cần cẩu hàng)
  [-1, 1].forEach((s) => {
    const px = -89.5,
      pz = s * 4.4;
    K.cyl(0.3, 0.36, 7.6, 12, X.paintCream, px, 0, pz);
    K.cyl(0.4, 0.4, 0.14, 12, X.steelBlack, px, 7.6, pz);
    K.pipe([px, 7.4, pz], [px - 5.4, 3.0, pz + s * 3.6], 0.1, X.paintCream, 8);
    K.pipe([px - 5.4, 3.0, pz + s * 3.6], [px - 5.4, 0.9, pz + s * 3.6], 0.012, X.steelBlack, 4);
    K.mesh(new T.TorusGeometry(0.18, 0.04, 5, 10, 4.7), X.steelBlack, px - 5.4, 0.78, pz + s * 3.6);
    K.pipe([px, 7.4, pz], [px, 6.0, pz + s * 6.0], 0.012, X.steelBlack, 4);
    K.box(1.4, 0.9, 1.0, X.cast, px + 1.8, 0, pz + s * 1.4);
    K.hcyl(0.34, 1.3, 'z', X.castLight, px + 1.8, 1.1, pz + s * 1.4, 12);
    K.cyl(0.05, 0.05, 1.3, 6, X.steelBlack, px + 2.2, 0.9, pz + s * 1.4 - s * 0.4);
    blk.push([px - 0.45, pz - 0.45, px + 0.45, pz + 0.45], [px + 1.0, pz + s * 1.4 - 0.6, px + 2.7, pz + s * 1.4 + 0.6]);
  });
  // cọc bích, thùng gỗ, ghế dài, hành lý hạng ba
  const bt = [];
  for (let i = 0; i < 6; i++) bt.push([-101 + i * 3.0, 0, (i % 2 ? 1 : -1) * (ZW - 1.0), 0, 1]);
  K.inst(K.merge([[new T.CylinderGeometry(0.17, 0.22, 0.75, 10), -0.28, 0.37, 0], [new T.CylinderGeometry(0.17, 0.22, 0.75, 10), 0.28, 0.37, 0],
     [new T.BoxGeometry(1.0, 0.12, 0.5), 0, 0.04, 0]]), X.steelBlack, bt);
  K.inst(K.benchGeo(2.8, 0.45, 0.45), M.pine, [[-99, 0, 8.4, Math.PI, 1], [-99, 0, -8.4, 0, 1], [-84.5, 0, 8.8, Math.PI, 1], [-84.5, 0, -8.8, 0, 1], [-97, 0, 6.6, Math.PI, 1]]);
  [[-98, 6.6, 0.4], [-86, 6.8, 1.2], [-86.5, -6.5, 0.1], [-99.5, -6.2, 0.7]].forEach(([x, z, r]) => K.box(0.9, 0.7, 0.6, X.crate, x, 0, z, r));
  K.figures([[-96, 0, 9.1, 3.6], [-88.5, 0, 9.3, 4.9], [-97, 0, -9.0, 1.7], [-85, 0, -9.2, 0.5], [-91.5, 0, 6.4, 2.6]].slice(0, low ? 3 : 5), 'p', M.person);
  // vách sau: nhà hạng ba, cửa tới phòng chung và cổng ngăn hạng
  K.box(0.35, 4.6, ZW * 2, D.rep(M.plaster, 6, 1.3), XB + 0.18, 0, 0);
  K.box(0.5, 0.25, ZW * 2, M.pine, XB + 0.2, 4.6, 0);
  for (let z = -9; z <= 9.1; z += 3) K.box(0.08, 1.0, 0.9, D.m.glow, XB - 0.0, 1.9, z);
  K.R.emissiveMats.push(D.m.glow);
  K.door('phong-chung-hang-ba', 'general-3', XB - 0.12, 0, -2.2, -1, 0);
  K.door('cua-chan-hang-ba', 'gates-3', XB - 0.12, 0, 4.2, -1, 0);
  blk.push([XB - 0.1, -ZW, XB + 0.5, ZW]);
  [[-96, 3.4, 3], [-83, 3.4, -3], [-92, 3.0, 9]].forEach(([x, y, z]) => K.lamp(x, y, z, 24, 18, 0));
  K.walkAuto(XA + 1.35, -ZW + 0.7, XB - 0.2, ZW - 0.7, 0, 0.15, [...blk, [XA, -10, XA + 1.3, 10]]);
  K.spawn(-91, 0, 8, Math.PI * 0.9);
  K.R.spawn.pitch = 0.08;
  return K.finish3({
    outdoor: true,
    onTod: (t) => {
      D.m.glow.emissiveIntensity = t === 'day' ? 0.2 : t === 'dusk' ? 1 : 2.2;
      const sun = K.R.lights.find((l) => l.isDirectionalLight);
      if (sun) sun.position.set(...(t === 'dusk' ? [30, 12, -40] : t === 'night' ? [40, 36, -26] : [-30, 50, 20]));
    }
  });
}
