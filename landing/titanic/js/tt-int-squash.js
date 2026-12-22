// Sân squash (boong G, cao hai tầng): sân ~9,8 x 6,4 m, tường vữa trắng cao 5,6 m, sàn gỗ thích có vạch đỏ (vạch phát bóng, vạch nửa sân, ô phát), vạch "tin" đỏ chân tường trước,
// ban công quan sát phía sau ở độ cao boong F có lan can đồng và cầu thang gỗ dọc tường, kệ vợt, ghế dài, người hướng dẫn (places.json: có người hướng dẫn). Đèn trần sáng trắng ấm. Dựng thủ tục.
import { make3 } from './tt-int-kit3.js';

const OX = 15,
  FY = 1.5,
  HX = 4.9,
  HZ = 3.2,
  H = 5.6,
  GY = 2.9;
export function build(THREE, ctx) {
  const T = THREE,
    K = make3(T, ctx, OX, FY),
    M = K.mats,
    X = K.X,
    low = K.low,
    S = (o) => new T.MeshStandardMaterial(o),
    red = S({ color: '#b3302a', roughness: 0.7 }),
    maple = M.pine.clone();
  maple.map = M.rep(M.pine.map, 2, 3);
  maple.color.set('#e6cf9c');
  K.room(-HX, -HZ, HX, HZ, H, { floor: maple, ceil: M.ceil, tile: 2.4, skipN: 1, skipS: 1, skipW: 1, skipE: 1 });
  const wm = S({ color: '#f1ede0', roughness: 0.85 });
  K.box(HX * 2 + 0.3, H, 0.2, wm, 0, 0, HZ + 0.1);
  K.box(HX * 2 + 0.3, H, 0.2, wm, 0, 0, -HZ - 0.1);
  K.box(0.2, H, HZ * 2, wm, HX + 0.1, 0, 0);
  K.box(0.2, H, HZ * 2, wm, -HX - 0.1, 0, 0);
  K.box(HX * 2, 0.08, 0.04, M.walnut, 0, 0, HZ - 0.02);
  // vạch sân (nằm trên sàn): vạch phát bóng, vạch nửa sân (dọc), hai ô phát; tin đỏ + vạch phát bóng + vạch ngoài trên tường trước (x = +HX)
  const line = (x, z, w, d) => K.box(w, 0.012, d, red, x, 0.003, z);
  line(0.9, 0, 0.06, HZ * 2);
  line(-1.8, 0, 3.4, 0.06);
  line(-0.9 - 1.5, -0.8, 0.06, 1.6);
  line(-0.9 - 1.5, 0.8, 0.06, 1.6);
  line(HX - 2.3, -HZ + 0.8, 1.5, 0.06);
  K.box(0.02, 0.48, HZ * 2 - 0.1, red, HX - 0.01, 0, 0);
  K.box(0.02, 0.05, HZ * 2 - 0.1, red, HX - 0.01, 1.78, 0);
  K.box(0.02, 4.3, 0.05, red, HX - 0.01, 0, 0 + HZ - 0.06);
  // ban công quan sát phía sau: sàn + lan can đồng + cột đỡ; cầu thang gỗ dọc tường +z từ giữa sân lên ban công
  const BX = -HX + 2.4;
  K.box(2.4, 0.16, HZ * 2, M.walnut, -HX + 1.2, GY - 0.16, 0);
  K.box(0.12, 0.12, HZ * 2, M.brass, BX, GY + 1.0, 0);
  K.box(0.04, 0.9, HZ * 2, M.glass, BX, GY + 0.1, 0);
  [-HZ + 0.15, -1.6, 0, 1.6, HZ - 0.15].forEach((z) => K.cyl(0.04, 0.04, 1.05, 6, M.brass, BX, GY, z));
  K.cyl(0.14, 0.14, GY - 0.16, 8, X.steelBlack, BX, 0, -2.0);
  K.cyl(0.14, 0.14, GY - 0.16, 8, X.steelBlack, BX, 0, 2.0);
  const sx0 = 0.9,
    NS = 12,
    run = (sx0 - BX - 0.4) / NS;
  for (let k = 0; k < NS; k++) {
    const x = sx0 - run * (k + 0.5),
      y = (GY * (k + 1)) / NS;
    K.box(run + 0.02, 0.1, 1.0, M.oak, x, y - 0.1, HZ - 0.55);
    K.walk(x - run / 2, HZ - 1.05, x + run / 2, HZ - 0.05, y);
  }
  K.pipe([sx0, 0.05, HZ - 0.02], [BX + 0.4, GY - 0.12, HZ - 0.02], 0.08, M.walnut, 6);
  K.box(sx0 - BX - 0.4, 0.06, 0.06, M.brass, (sx0 + BX + 0.4) / 2, GY + 0.5, HZ - 1.05, 0);
  K.walk(-HX + 0.2, -HZ + 0.4, BX - 0.35, HZ - 0.1, GY);
  K.walk(BX - 0.4, HZ - 1.05, sx0 - run * 11 + 0.0, HZ - 0.05, GY);
  // cửa: sân (sàn) và ban công
  K.door('swimming-bath', 'swimming-bath', -2.0, 0, -HZ + 0.05, 0, 1);
  K.door('turkish-bath', 'turkish-bath', -HX + 0.05, GY, -2.2, 1, 0);
  K.sign('SQUASH RACQUETS COURT', -2.0, 2.45, -HZ + 0.15, 0, 1, 1.5, 0.28);
  // kệ vợt + ghế dài + bóng; người hướng dẫn và hai người chơi (bóng người tĩnh)
  const rk = [];
  for (let i = 0; i < 5; i++) {
    K.mesh(new T.TorusGeometry(0.13, 0.015, 5, 12), M.oak, 3.2 + i * 0.28 - 3.4 + 0, 1.55, -HZ + 0.12, 0).scale.set(1, 1.35, 1);
    K.box(0.025, 0.28, 0.02, M.oak, -0.2 + i * 0.28, 1.0, -HZ + 0.12);
    rk.push(i);
  }
  K.box(1.8, 0.05, 0.22, M.walnut, 0.5, 0.88, -HZ + 0.16);
  K.inst(K.benchGeo(1.8, 0.45, 0.4), M.pine, [[2.6, 0, -HZ + 0.4, 0, 1]]);
  K.inst(new T.SphereGeometry(0.03, 6, 5), X.stoker, [[1.2, 0.03, -1.0, 0, 1], [-1.0, 0.03, 1.4, 0, 1]]);
  K.people([[1.0, 0, 1.6, 2.4, 'm'], [-1.4, 0, -1.0, 0.6, 'm']].slice(0, low ? 1 : 2));
  K.figures([[2.8, 0, 2.0, 3.6]], 'c', X.crew);
  K.people([[-HX + 1.0, GY, 1.0, 0, 'm'], [-HX + 1.0, GY, -1.0, 0, 'f']].slice(0, low ? 0 : 2));
  [[-2.5, -1.4], [2.5, 1.4], [2.5, -1.4], [-2.5, 1.4]].forEach(([x, z]) => {
    K.box(0.8, 0.12, 0.5, M.brass, x, H - 0.4, z);
    K.mesh(new T.CylinderGeometry(0.04, 0.04, 0.4, 5), M.brass, x, H - 0.2, z);
    K.lamp(x, H - 0.6, z, 34, 13, 0);
  });
  K.lamp(-HX + 1.0, GY + 1.6, 0, 14, 8, 0);
  K.walkAuto(-HX + 0.5, -HZ + 0.4, HX - 0.5, HZ - 0.4, 0, 0.15, [[BX + 0.2, HZ - 1.1, sx0 + 0.05, HZ]]);
  K.spawn(-1.6, 0, -0.4, 0);
  return K.finish3({ hemiK: 1.1 });
}
