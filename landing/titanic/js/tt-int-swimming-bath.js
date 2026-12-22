// Bể bơi nước mặn hạng nhất (boong F): bể sâu ~1,8 m dài ~9 m ở giữa, ốp gạch men trắng viền lam, tường gạch, thang đồng xuống bể, ghế mây nghỉ, đèn trần chụp kín. Dựng thủ tục (kích thước ước theo bản vẽ).
import { make } from './tt-int-kit.js';
import { extra } from './tt-int-kit2.js';

const OX = 24,
  FY = 0.6,
  HX = 7.4,
  HZ = 5,
  H = 2.7,
  PX = 4.55,
  PZ = 2.15,
  D = 1.8;
export function build(THREE, ctx) {
  const K = make(THREE, ctx, OX, FY),
    M = K.mats,
    low = K.low,
    E = extra(THREE, K),
    X = E.M,
    floor = X.tileGreen.clone(),
    wall = X.tileWall.clone();
  floor.map = M.rep(X.tileGreen.map, 6, 4);
  wall.map = M.rep(X.tileWall.map, 6, 2);
  const g = (x0, z0, x1, z1) => K.floor(x0, z0, x1, z1, floor, 0, 1.6);
  g(-HX, -HZ, HX, -PZ);
  g(-HX, PZ, HX, HZ);
  g(-HX, -PZ, -PX, PZ);
  g(PX, -PZ, HX, PZ);
  K.ceiling(-HX, -HZ, HX, HZ, H);
  [HZ, -HZ].forEach((z) => K.wall(-HX, z, HX, z, H, M.plaster, 1.9, wall));
  [HX, -HX].forEach((x) => K.wall(x, -HZ, x, HZ, H, M.plaster, 1.9, wall));
  K.door('phong-tam-tho', 'turkish-bath', HX - 0.05, 0, 3.4, -1, 0);
  K.door('cabin-hang-nhat', 'cabin-first', -HX + 0.05, 0, -3.4, 1, 0);
  // lòng bể: 4 vách + đáy ốp gạch, nước, gờ đá
  const pw = X.tilePool.clone();
  pw.map = M.rep(X.tilePool.map, 8, 1.2);
  K.plane(PX * 2, PZ * 2, X.tilePool, 0, -D, 0, -Math.PI / 2);
  K.plane(PX * 2, D, pw, 0, -D / 2, PZ, 0, Math.PI);
  K.plane(PX * 2, D, pw, 0, -D / 2, -PZ, 0, 0);
  K.plane(PZ * 2, D, pw, PX, -D / 2, 0, 0, -Math.PI / 2);
  K.plane(PZ * 2, D, pw, -PX, -D / 2, 0, 0, Math.PI / 2);
  K.plane(PX * 2, PZ * 2, X.water, 0, -0.22, 0, -Math.PI / 2);
  [[0, PZ + 0.07, PX * 2 + 0.3, 0.14], [0, -PZ - 0.07, PX * 2 + 0.3, 0.14]].forEach(([x, z, w, d]) => K.box(w, 0.06, d, M.marble, x, -0.02, z));
  [[PX + 0.07, 0], [-PX - 0.07, 0]].forEach(([x, z]) => K.box(0.14, 0.06, PZ * 2, M.marble, x, -0.02, z));
  // thang đồng (2 bên mép bể), ghế mây, khăn, ván nhảy thấp
  [-1, 1].forEach((s) => {
    [-1, 1].forEach((t) => {
      K.cyl(0.025, 0.025, 1.2, 8, M.brass, s * 1.2 + t * 0.2, -0.4, PZ - 0.08);
      K.cyl(0.025, 0.025, 0.2, 8, M.brass, s * 1.2 + t * 0.2, 0.7, PZ - 0.08);
    });
    K.box(0.4, 0.03, 0.03, M.brass, s * 1.2, 0.95, PZ - 0.08);
  });
  const ch = [[-5.6, -3.7, 0.2], [-3.4, -3.7, 0.1], [3.4, 3.8, Math.PI], [5.4, 3.7, Math.PI + 0.1], [-6.3, 1.5, Math.PI / 2], [6.3, -1.4, -Math.PI / 2]].map(([x, z, ry]) => [x, 0, z, ry]);
  K.inst(E.wickerChairG(), X.wicker, ch);
  K.inst(E.wickerTableG(), X.wicker, [[-4.5, 0, -3.8], [4.4, 0, 3.8]]);
  K.inst(new THREE.BoxGeometry(0.5, 0.08, 0.3), M.linen, [[-5.6, 0.62, -3.7, 0.2, 1], [3.4, 0.62, 3.8, 0.2, 1]]);
  // đèn kín chụp thuỷ tinh dọc trần + vũng sáng; sóng sáng phản lên trần
  [-4.5, 0, 4.5].forEach((x) =>
    [-3.3, 3.3].forEach((z) => {
      K.mesh(new THREE.SphereGeometry(0.17, 8, 6), M.bulb, x, H - 0.25, z);
      K.cyl(0.19, 0.19, 0.04, 8, M.brass, x, H - 0.1, z);
      if (z > 0) K.lamp(x, H - 0.4, 0, 20, 12, 0);
    })
  );
  K.pool(0, 0.05, 0, 5, 0.3, '#7fe0f0');
  K.people([[-3.2, 0, 3.8, 3, 'f'], [5.0, 0, -3.8, 2, 'm']].slice(0, low ? 1 : 2));
  K.walk(-HX + 0.6, -HZ + 0.6, HX - 0.6, -PZ - 0.35);
  K.walk(-HX + 0.6, PZ + 0.35, HX - 0.6, HZ - 0.6);
  K.walk(-HX + 0.6, -PZ - 0.35, -PX - 0.35, PZ + 0.35);
  K.walk(PX + 0.35, -PZ - 0.35, HX - 0.6, PZ + 0.35);
  K.spawn(6.0, 0, -3.0, Math.PI);
  return K.finish();
}
