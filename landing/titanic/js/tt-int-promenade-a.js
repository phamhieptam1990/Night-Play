// Boong dạo hạng nhất (boong A, mạn phải): ván tếch dài, tường thượng tầng có cửa sổ sáng đèn và cửa vào, trần là đáy boong thuyền, ghế xếp có khăn kẻ sọc, bóng đèn tường, phao tròn, lan can mở nhìn ra biển. Dựng thủ tục.
import { make } from './tt-int-kit.js';
import { extra } from './tt-int-kit2.js';
import { proMats } from './tt-int-promat.js';
import { neutralLights } from './tt-int-props.js';
import { archWindows, slatChairs } from './tt-int-w0c.js';

const OX = 4,
  FY = 15.4,
  HX = 24,
  Z0 = 9.6,
  Z1 = 13.2,
  H = 3.0;
export function build(THREE, ctx) {
  const K = make(THREE, ctx, OX, FY),
    M = K.mats,
    low = K.low,
    E = extra(THREE, K),
    X = E.M,
    zc = (Z0 + Z1) / 2,
    deck = X.teak.clone(),
    P = proMats(THREE),
    white = P.plasterWhite.clone();
  white.color.set('#e8e6e0');
  deck.color.set('#a39a8c');
  deck.map = M.rep(X.teak.map, (Z1 - Z0) / 1.1, (HX * 2) / 1.1);
  const fl = K.mesh(new THREE.PlaneGeometry(Z1 - Z0 + 0.4, HX * 2), deck, 0, 0, zc, 0);
  fl.rotation.x = -Math.PI / 2;
  fl.rotation.z = Math.PI / 2;
  fl.material.map.rotation = 0;
  K.ceiling(-HX, Z0 - 0.2, HX, Z1 + 0.3, H, white);
  K.wall(-HX, Z0, HX, Z0, H, white, 0, M.pine);
  // W0c: ống thép lớn sơn trắng chạy dọc trần, dầm trần ngang, trụ trắng mép mở (như ảnh boong dạo A 1912)
  const pg = new THREE.CylinderGeometry(0.16, 0.16, HX * 2, 10);
  pg.rotateZ(Math.PI / 2);
  K.mesh(pg, white, 0, H - 0.32, Z0 + 1.5);
  for (let x = -HX + 1; x <= HX; x += 2.4) K.box(0.16, 0.3, Z1 - Z0 + 0.5, white, x, H - 0.3, zc);
  // vách đầu/cuối + cửa
  [-HX, HX].forEach((x) => K.wall(x, Z0, x, Z1 + 0.3, H, M.plaster, 1.0, M.pine));
  K.door('cafe-parisien', 'cafe-parisien', HX - 0.05, 0, Z0 + 1.3, -1, 0);
  K.door('verandah', 'verandah', -HX + 0.05, 0, Z0 + 1.3, 1, 0);
  // cửa sổ sáng đèn (kính lớn có song) + cửa vào phòng
  const glow = new THREE.MeshStandardMaterial({ color: '#2a1c10', emissive: '#ffb060', emissiveIntensity: 1.5, roughness: 0.6 });
  K.R.emissiveMats.push(glow);
  const wins = [];
  for (let x = -21; x <= 21.1; x += 3) {
    if (Math.abs(x % 12) < 0.01) {
      K.door('cau-thang-lon', 'grand-staircase', x, 0, Z0 + 0.12, 0, 1);
      continue;
    }
    wins.push([x, 0.95, Z0 + 0.12]);
  }
  archWindows(K, wins, 1, 1.0, 1.9, glow, M.oak);
  // lan can mở: trụ đồng + tay vịn gỗ + hai thanh ngang; bục chân thấp (cao 0,25m) ngoài cùng
  const stan = [];
  for (let x = -HX; x <= HX + 0.1; x += 1.4) stan.push([x, 0, Z1, 0, 1]);
  K.inst(new THREE.CylinderGeometry(0.025, 0.03, 1.1, 6).translate(0, 0.55, 0), M.brass, stan);
  K.box(HX * 2, 0.07, 0.1, M.teak || M.oak, 0, 1.1, Z1);
  K.box(HX * 2, 0.025, 0.025, M.brass, 0, 0.55, Z1);
  K.box(HX * 2, 0.025, 0.025, M.brass, 0, 0.82, Z1);
  K.box(HX * 2, 0.025, 0.025, M.brass, 0, 0.28, Z1);
  K.box(HX * 2, 0.3, 0.06, M.oak, 0, 0, Z1 + 0.04);
  // ghế xếp dọc tường (gấp theo hàng) + chăn len; phao tròn treo tường; đèn tường đồng
  const dc = [];
  for (let x = -20; x <= 20.1; x += 4.4) if (Math.abs(((x + 21) % 12) - 3) > 1.6) dc.push([x, 0, Z0 + 1.45, Math.PI / 2, 1]);
  slatChairs(K, M.walnut, dc.slice(0, low ? 8 : 99).map(([x, y, z, ry, sc]) => [x, 0, Z0 + 0.5, 0, 1]));
  for (let x = -20; x <= 20; x += 8) {
    K.mesh(new THREE.TorusGeometry(0.34, 0.07, 8, 18), M.linen, x, 1.5, Z0 + 0.13, 0).rotation.y = 0;
    K.mesh(new THREE.TorusGeometry(0.34, 0.075, 4, 18, 0.8), X.redLeather, x + 0.0, 1.5, Z0 + 0.135);
  }
  const lights = [];
  for (let x = -22.5; x <= 22.6; x += 3) lights.push([x, 2.35, Z0 + 0.25]);
  K.inst(new THREE.SphereGeometry(0.09, 6, 5), M.bulb, lights);
  K.inst(new THREE.CylinderGeometry(0.04, 0.05, 0.12, 6), M.brass, lights.map(([x, y, z]) => [x, y + 0.05, z - 0.05]));
  [-16, -6, 6, 16].forEach((x) => K.lamp(x, 2.5, Z0 + 0.9, 20, 12, 3));
  // bóng người dạo boong
  neutralLights(K);
  K.people([[-8, 0, zc + 0.5, 0.2, 'f'], [-7.4, 0, zc + 0.6, 0.1, 'm'], [-16, 0, zc - 0.4, 3.1, 'f'], [-15, 0, zc, 3, 'm']].slice(0, low ? 2 : 4));
  K.walkAuto(-HX + 0.6, Z0 + 0.5, HX - 0.6, Z1 - 0.4);
  K.spawn(-3, 0, zc, 0);
  return K.finish();
}
