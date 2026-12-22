// Boong dạo boong B (mạn phải): lối dạo có mái là đáy boong A, tường ngoài các phòng hạng nhất (cửa sổ đôi có rèm sáng đèn), đoạn "nửa gỗ" kiểu Tudor của boong dạo riêng hai suite (ước
// tính), cửa tới nhà hàng à la carte,
// Café Parisien và suite B52, lối lên boong A ở đầu mũi; cuối đuôi có song chắn và cổng ngăn sang phần hạng nhì (biển "SECOND CLASS"). Lan can mở nhìn ra biển. Dựng thủ tục.
import { make3 } from './tt-int-kit3.js';
import { extra } from './tt-int-kit2.js';

const OX = -2,
  FY = 12.4,
  HX = 28,
  Z0 = 9.6,
  Z1 = 13.2,
  H = 3.0;
export function build(THREE, ctx) {
  const T = THREE,
    K = make3(T, ctx, OX, FY),
    M = K.mats,
    X = K.X,
    low = K.low,
    E = extra(T, K),
    zc = (Z0 + Z1) / 2,
    deck = E.M.teak.clone();
  deck.map = M.rep(E.M.teak.map, (Z1 - Z0) / 1.1, (HX * 2) / 1.1);
  const fl = K.mesh(new T.PlaneGeometry(Z1 - Z0 + 0.4, HX * 2), deck, 0, 0, zc, 0);
  fl.rotation.x = -Math.PI / 2;
  fl.rotation.z = Math.PI / 2;
  K.ceiling(-HX, Z0 - 0.2, HX, Z1 + 0.3, H, M.ceil);
  for (let x = -HX + 2; x < HX; x += 4) K.box(0.22, 0.3, Z1 - Z0 + 0.5, X.steelBlack, x, H - 0.3, zc);         // dầm đáy boong A
  K.wall(-HX, Z0, HX, Z0, H, M.plaster, 1.0, M.pine);
  K.wall(HX, Z0, HX, Z1 + 0.3, H, M.plaster, 1.0, M.pine);
  // cửa sổ đôi có rèm (sáng đèn) dọc tường; đoạn giữa nửa gỗ
  const glow = new T.MeshStandardMaterial({ color: '#2a1c10', emissive: '#ffb060', emissiveIntensity: 1.4, roughness: 0.6 });
  K.R.emissiveMats.push(glow);
  const doors = [[-25, 'cafe-parisien'], [-7, 'a-la-carte'], [22, 'cabin-b52']];
  for (let x = -25; x <= 25.1; x += 3) {
    if (doors.some((d) => Math.abs(d[0] - x) < 1.6)) continue;
    K.plane(1.3, 1.25, glow, x, 1.7, Z0 + 0.14, 0, 0);
    K.box(1.45, 0.1, 0.12, M.oak, x, 2.3, Z0 + 0.16);
    K.box(1.45, 0.1, 0.16, M.oak, x, 1.05, Z0 + 0.17);
    [-0.7, 0, 0.7].forEach((o) => K.box(0.06, 1.3, 0.1, M.oak, x + o, 1.08, Z0 + 0.16));
    K.box(0.4, 1.3, 0.04, M.velvet, x - 0.45, 1.1, Z0 + 0.12);
    K.box(0.4, 1.3, 0.04, M.velvet, x + 0.45, 1.1, Z0 + 0.12);
  }
  doors.forEach(([x, to]) => K.door(to, to, x, 0, Z0 + 0.12, 0, 1));
  K.door('promenade-a', 'promenade-a', HX - 0.05, 0, zc, -1, 0);
  // đoạn nửa gỗ (Tudor): trụ/xà gỗ tối + chéo trên nền vữa, giữa hai suite
  const tim = M.walnut;
  for (let x = 10.6; x <= 19.5; x += 1.5) K.box(0.14, 2.9, 0.12, tim, x, 0, Z0 + 0.1);
  [0.35, 1.5, 2.85].forEach((y) => K.box(9, 0.14, 0.12, tim, 15, y, Z0 + 0.1));
  for (let x = 10.6; x < 19; x += 3) K.pipe([x, 0.45, Z0 + 0.09], [x + 1.5, 1.45, Z0 + 0.09], 0.05, tim, 5);
  // lan can mở + trụ đồng + bục chân thấp
  const stan = [];
  for (let x = -HX; x <= HX + 0.1; x += 1.4) stan.push([x, 0, Z1, 0, 1]);
  K.inst(new T.CylinderGeometry(0.025, 0.03, 1.1, 6).translate(0, 0.55, 0), M.brass, stan);
  K.box(HX * 2, 0.07, 0.1, M.pine, 0, 1.1, Z1);
  [0.28, 0.55, 0.82].forEach((y) => K.box(HX * 2, 0.025, 0.025, M.brass, 0, y, Z1));
  K.box(HX * 2, 0.3, 0.06, M.oak, 0, 0, Z1 + 0.04);
  // cổng ngăn hạng ở đuôi: song sắt + biển
  [-1, 0, 1].forEach((i) => K.box(0.05, 2.1, 0.05, X.steelBlack, -HX + 0.6, 0, zc + i * 1.4));
  K.box(0.05, 0.05, 4.4, X.steelBlack, -HX + 0.6, 2.1, zc);
  K.box(0.05, 1.1, 0.05, X.steelBlack, -HX + 0.6, 0, zc - 2.1);
  K.sign('SECOND CLASS', -HX + 0.7, 2.4, zc, 1, 0, 1.2, 0.3);
  K.wall(-HX, Z0, -HX, Z1 + 0.3, H, M.plaster, 1.0, M.pine);
  K.door('cafe-parisien', 'cafe-parisien', -HX + 0.3, 0, Z0 + 0.4, 1, 0);
  // ghế xếp có chăn, phao tròn, đèn tường
  const dc = [];
  for (let x = -22; x <= 22; x += 2.4) if (!doors.some((d) => Math.abs(d[0] - x) < 2.2)) dc.push([x, 0, Z0 + 1.4, Math.PI / 2, 1]);
  E.deckChair(dc.slice(0, low ? 8 : 99));
  for (let x = -16; x <= 16; x += 11) K.mesh(new T.TorusGeometry(0.34, 0.07, 8, 18), M.linen, x, 1.5, Z0 + 0.13, 0);
  const lights = [];
  for (let x = -26; x <= 26.1; x += 3.5) lights.push([x, 2.45, Z0 + 0.25]);
  K.inst(new T.SphereGeometry(0.09, 6, 5), M.bulb, lights);
  [-18, -4, 10, 20].forEach((x) => K.lamp(x, 2.5, Z0 + 0.9, 20, 12, 3));
  K.people([[-6, 0, zc + 0.6, 0.2, 'f'], [-5.4, 0, zc + 0.7, 0.1, 'm'], [13, 0, zc - 0.4, 3.1, 'f']].slice(0, low ? 2 : 3));
  K.walkAuto(-HX + 1.0, Z0 + 0.5, HX - 0.6, Z1 - 0.4);
  K.spawn(3.3, 0, 12.2, 0);
  return K.finish();
}
