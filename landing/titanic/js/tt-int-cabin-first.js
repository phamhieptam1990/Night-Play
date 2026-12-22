// Cabin hạng nhất tiêu chuẩn (boong C): giường đồng, ghế sofa-giường, bồn rửa gập có mặt đá, tủ áo, bàn viết gập, gương, thảm đỏ, hai ô tròn ra mạn. Dựng thủ tục (cabin 4,6 x 3,8 m, nhỏ hơn suite B-52).
import { make } from './tt-int-kit.js';
import { extra } from './tt-int-kit2.js';

const OX = -2,
  FY = 9.4,
  HX = 2.4,
  HZ = 1.95,
  H = 2.6;
export function build(THREE, ctx) {
  const K = make(THREE, ctx, OX, FY, 6),
    M = K.mats,
    low = K.low,
    E = extra(THREE, K),
    X = E.M;
  E.room(HX, HZ, H, M.carpetRed, M.plaster, 1.0, M.walnut, { tile: 1.6 });
  // ô tròn ra mạn phải (z+): 2 ô; đặt trên tường
  [-0.9, 0.9].forEach((x) => E.porthole(x, 1.55, HZ - 0.4, 0.22, 0, -1));
  K.door('cau-thang-lon', 'grand-staircase', -HX + 0.05, 0, -0.9, 1, 0);
  // giường đồng dọc tường -z, sofa-giường dọc tường +z (dưới ô tròn)
  E.brassBed(0.4, -HZ + 1.25, Math.PI / 2, 1.0, 2.0);
  const sofa = (x, z, ry) => {
    const gg = new THREE.Group();
    gg.position.set(x, 0, z);
    gg.rotation.y = ry;
    K.g.add(gg);
    K.box(1.9, 0.42, 0.75, M.velvet, 0, 0, 0, 0, gg);
    K.box(1.9, 0.5, 0.16, M.velvet, 0, 0.42, -0.3, 0, gg);
    [-1, 1].forEach((s) => K.box(0.14, 0.28, 0.75, M.velvet, s * 0.88, 0.42, 0, 0, gg));
  };
  sofa(0.9, HZ - 0.55, Math.PI);
  // bồn rửa + tủ đồ + bàn viết + gương, dọc tường cuối (+x)
  const wx = HX - 0.35;
  K.box(0.5, 0.82, 0.9, M.mahog, wx, 0, -1.0);
  K.box(0.52, 0.04, 0.92, M.marble, wx, 0.82, -1.0);
  K.cyl(0.18, 0.12, 0.08, 10, X.ivory, wx, 0.86, -1.0);
  K.cyl(0.015, 0.015, 0.16, 5, M.brass, wx + 0.15, 0.86, -1.0);
  E.mirror(wx + 0.22, 1.2, -1.0, 0.55, 0.75, -Math.PI / 2);
  K.box(0.55, 1.95, 0.9, M.mahog, wx, 0, 0.25);
  K.box(0.02, 1.7, 0.36, M.walnut, wx - 0.28, 0.12, 0.25 - 0.22);
  K.box(0.02, 1.7, 0.36, M.walnut, wx - 0.28, 0.12, 0.25 + 0.22);
  K.box(0.12, 0.12, 0.04, M.brass, wx - 0.3, 1.0, 0.25);
  K.box(0.5, 0.75, 0.9, M.mahog, wx, 0, 1.3);
  K.box(0.52, 0.02, 0.92, M.leather, wx, 0.75, 1.3);
  K.cyl(0.02, 0.02, 0.2, 5, M.brass, wx, 0.77, 1.3);
  K.box(0.2, 0.14, 0.2, new THREE.MeshStandardMaterial({ color: '#d9c9a0', emissive: '#ffb060', emissiveIntensity: 0.7 }), wx, 0.95, 1.3);
  K.box(0.4, 0.4, 0.4, M.wicker, 0.4, 0, 0.5);
  K.lamp(0, 2.2, 0.3, 17, 8, 2.4);
  K.lamp(-1.6, 1.8, 0, 6, 5);
  K.mesh(new THREE.SphereGeometry(0.11, 8, 6), M.bulb, 0, H - 0.2, 0);
  K.cyl(0.1, 0.1, 0.03, 8, M.brass, 0, H - 0.03, 0);
  K.walkAuto(-HX + 0.5, -HZ + 0.5, HX - 0.9, HZ - 0.9);
  K.spawn(-1.7, 0, 0.5, 0.2);
  return K.finish();
}
