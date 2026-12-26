// Cầu lên tàu ở Southampton: tàu cập mạn trái vào bến đá, thân tàu sơn đen cao vút với hàng cửa sổ tròn và dải trắng phía trên, cầu gỗ dốc có dây thừng làm tay vịn đi từ mặt bến lên cửa mạn boong E,
// dây neo buộc vào cọc bích bến, đệm chống va, hòm hành lý, người khuân vác và hành khách, nhà kho gạch + đường ray phía sau. Cửa mạn dẫn vào khu cabin hạng nhất. Vị trí chính xác: ước
// tính (places.json).
import { make3 } from './tt-int-kit3.js';
import { deckKit } from './tt-int-deckkit.js';

const FY = 3.0,
  ZH = -14.1,
  ZQ = -16.2,
  DY = 6.4,
  XL = 130;
export function build(THREE, ctx) {
  const T = THREE,
    K = make3(T, ctx, 36, FY),
    M = K.mats,
    X = K.X,
    low = K.low,
    D = deckKit(T, K),
    blk = [],
    S = (o) => new T.MeshStandardMaterial(o);
  // mặt bến: đá lát (texture gạch xám) + gờ đá mép bến
  const cob = S({ color: '#8c8982', roughness: 0.95, map: M.rep(M.plaster.map, 90, 40) });
  const q = K.mesh(new T.PlaneGeometry(XL * 2, 60), cob, 0, 0, ZQ - 30);
  q.rotation.x = -Math.PI / 2;
  K.box(XL * 2, 0.3, 0.9, S({ color: '#6a675f', roughness: 0.8 }), 0, -0.3, ZQ - 0.4);
  // thân tàu: dải đen (đến mép boong C) + dải trắng thượng tầng, cửa sổ tròn ba hàng
  K.box(XL * 2, 17, 0.4, D.rep(X.steelBlack, 60, 2), 0, -3, ZH - 0.2);
  K.box(XL * 2, 9, 0.4, D.rep(X.paintCream, 60, 1), 0, 14, ZH - 0.1);
  K.box(XL * 2, 0.35, 0.5, D.m.white, 0, 13.6, ZH - 0.3);
  const ring = new T.TorusGeometry(0.2, 0.035, 6, low ? 10 : 14),
    disc = new T.CircleGeometry(0.19, 10),
    rt = [],
    dt = [];
  [[4.6, 2.3], [8.3, 3.1], [11.0, 2.3]].forEach(([y, st], r) => {
    for (let x = -XL + 3; x < XL - 2; x += st) {
      if (r === 1 && Math.abs(x) < 3.0) continue;
      rt.push([x, y, ZH - 0.44, 0, 1]);
      dt.push([x, y, ZH - 0.43, Math.PI, 1]);
    }
  });
  K.inst(ring, M.brass, rt);
  D.m.glow.emissiveIntensity = 0.5;
  K.R.emissiveMats.push(D.m.glow);
  K.inst(disc, D.m.glow, dt);
  // lỗ cửa mạn (E deck) + bậc cầu thang lên đó
  K.box(2.6, 3.0, 0.5, X.steelBlack, 0, DY - 0.6, ZH - 0.4);
  K.door('cua-man', 'cabin-first', 0, DY, ZH - 0.7, 0, -1);
  K.box(3.2, 0.25, 2.2, M.pine, 0, DY - 0.28, ZH - 1.5);
  // cầu gỗ dốc: 20 bậc, hai dây thừng, trụ đứng; walk theo từng bậc
  const N = 20,
    z0 = -33,
    z1 = ZH - 0.6,
    dz = (z1 - z0) / N;
  for (let k = 0; k < N; k++) {
    const z = z0 + dz * (k + 0.5),
      y = (DY * (k + 1)) / N;
    K.walk(-1.35, z - dz / 2, 1.35, z + dz / 2, y);
    K.box(2.7, 0.1, dz + 0.02, M.pine, 0, y - 0.1, z);
    if (k % 3 === 0) {
      K.box(0.08, 0.08, 0.05, X.steelBlack, -1.4, y - 0.08, z);
      [-1.4, 1.4].forEach((x) => K.cyl(0.04, 0.04, 1.05, 6, M.oak, x, y, z));
    }
    if (k % 4 === 0) K.box(2.7, 0.04, 0.06, X.steelBlack, 0, y - 0.04, z);
  }
  K.walk(-1.35, z0 - 0.3, 1.35, z0 + 0.05, 0);                                     // chân cầu nối liền mặt bến (vùng đi tự loang hở 3 cm ở đây)
  [-1.4, 1.4].forEach((x) => K.pipe([x, 1.05, z0], [x, DY + 1.1, z1], 0.03, M.linen, 5));
  [-1.4, 1.4].forEach((x) => K.pipe([x, 0.55, z0], [x, DY + 0.6, z1], 0.025, M.linen, 5));
  [-1.35, 1.35].forEach((x) => K.box(0.12, DY, dz * N, M.oak, x, 0, (z0 + z1) / 2));
  blk.push([-1.6, z0 + 0.3, 1.6, ZQ]);
  K.walk(-1.6, ZH - 1.5, 1.6, ZH - 0.5, DY);   // sàn đỉnh chỉ từ bậc trên cùng: phủ lùi xuống bậc thấp hơn thì không đi xuống được
  K.walk(-1.4, z1 - 0.1, 1.4, ZH - 0.5, DY);
  // cọc bích bến, đệm chống va (bó thừng), dây neo tới thân tàu
  const bt = [];
  for (let x = -40; x <= 40; x += 12) bt.push([x, 0, ZQ - 1.4, Math.PI / 2, 1.6]);
  K.inst(K.merge([[new T.CylinderGeometry(0.17, 0.22, 0.75, 10), -0.28, 0.37, 0], [new T.CylinderGeometry(0.17, 0.22, 0.75, 10), 0.28, 0.37, 0],
     [new T.BoxGeometry(1.0, 0.12, 0.5), 0, 0.04, 0]]), X.steelBlack, bt);
  for (let x = -40; x <= 40; x += 12) K.pipe([x + (x < 0 ? 4 : -4), 11.6, ZH - 0.1], [x, 0.6, ZQ - 1.4], 0.07, M.linen, 5);
  bt.forEach(([x, , z]) => blk.push([x - 0.5, z - 0.5, x + 0.5, z + 0.5]));
  // hòm hành lý, người khuân vác (xe đẩy), hành khách
  const tr = [];
  [[-12, -22], [-10.4, -22.4], [-11.2, -22.2], [14, -26], [15.2, -26.4], [-24, -30], [22, -22], [8, -38]].forEach(([x, z], i) => {
    K.box(1.0, 0.55 + (i % 3) * 0.1, 0.6, i % 2 ? M.walnut : M.oak, x, 0, z, i * 0.7);
    blk.push([x - 0.6, z - 0.6, x + 0.6, z + 0.6]);
  });
  void tr;
  K.box(1.8, 0.1, 0.8, M.pine, -6, 0.5, -26);
  [-6.7, -5.3].forEach((x) => K.cyl(0.35, 0.35, 0.06, 12, M.iron, x, 0.1, -25.6).rotation.z = Math.PI / 2);
  blk.push([-7.0, -26.6, -5.0, -25.2]);
  K.people([[-4, 0, -30, 0.6, 'f'], [-3.3, 0, -30.4, 0.5, 'm'], [4, 0, -35, 1.5, 'f'], [5, 0, -36, 1.4, 'm'], [9, 0, -30, 2.8, 'm']].slice(0, low ? 3 : 5));
  K.figures([[-8, 0, -24.2, 1.2], [18, 0, -28, 2.8]], 'c', X.crew);
  // nhà kho gạch phía sau + đường ray + đèn bến
  const wall = K.box(XL * 2, 9, 1.0, D.rep(X.brick, 80, 3), 0, 0, -58);
  void wall;
  blk.push([-XL, -58.6, XL, -56.8]);
  const wt = [];
  for (let x = -XL + 6; x < XL - 5; x += 6) wt.push([x, 5.2, -57.45, Math.PI, 1]);
  K.inst(new T.PlaneGeometry(2.2, 3.0), D.m.glow, wt);
  [-1, 1].forEach((s) => K.box(XL * 2, 0.06, 0.08, X.steelBlack, 0, 0.0, -44 + s * 0.72));
  for (let x = -XL; x < XL; x += 1.1) K.box(0.18, 0.04, 2.2, M.oak, x, 0, -44);
  [[-26, -20], [-8, -20], [26, -20], [44, -34]].forEach(([x, z]) => {
    K.cyl(0.07, 0.09, 4.2, 7, X.steelBlack, x, 0, z);
    K.mesh(new T.SphereGeometry(0.3, 8, 6), M.bulb, x, 4.4, z);
    K.lamp(x, 4.3, z, 28, 22, 0);
  });
  K.walkAuto(-60, -57, 60, ZQ - 0.2, 0, 0.15, blk);
  K.spawn(7, 0, -38, Math.PI / 2 - 0.25);
  K.R.spawn.pitch = 0.2;
  return K.finish3({
    outdoor: true,
    onTod: (t) => {
      D.m.glow.emissiveIntensity = t === 'day' ? 0.4 : t === 'dusk' ? 1.1 : 2.2;
      const sun = K.R.lights.find((l) => l.isDirectionalLight);
      if (sun) sun.position.set(...(t === 'dusk' ? [-60, 12, -40] : t === 'night' ? [30, 36, -30] : [-30, 50, -20]));
    }
  });
}
