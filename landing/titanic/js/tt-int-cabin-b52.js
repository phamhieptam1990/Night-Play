// Suite hạng nhất B-52 (boong B): phòng ngủ 2 giường dùng mô hình "Titanic Titanicpart 22 1st Class Cabin" (mega1912, CC-BY-4.0; giảm tam giác bằng scripts/titanic/build-cabin.js, bỏ thảm vẽ đỉnh
// thay bằng thảm texture) + phòng khách dựng thủ tục (lò sưởi điện, ghế dài nhung, bàn viết) + tường mạn ngoài có cửa sổ. Hệ cục bộ: phòng ngủ x∈[0,3.875], z∈[0,4.37]; phòng khách x∈[-6.4,0].
import { make } from './tt-int-kit.js';
import { proMats } from './tt-int-promat.js';
import { ceilingLamps, neutralLights } from './tt-int-props.js';
import { sconces } from './tt-int-w0c.js';
import { GLTFLoader } from '../lib/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../lib/libs/meshopt_decoder.module.js';

const OX = 20.1,
  OZ = 8.63,
  FY = 12.4,
  H = 2.77,
  BX = 3.875,
  BZ = 4.37,
  SX = -6.4;
export function build(THREE, ctx) {
  const K = make(THREE, ctx, OX, FY, OZ),
    M = K.mats,
    P = proMats(THREE);
  const dk = M.carpetRed.clone();
  dk.color.set('#8b7a72');
  K.floor(0, 0, BX, BZ, dk, 0.014, 1.4);
  K.floor(SX, 0, 0, BZ, M.carpetRed, 0.005, 1.8);
  K.ceiling(SX, 0, BX, BZ, H);
  K.wall(SX, BZ + 0.1, BX, BZ + 0.1, H, M.plaster, 0.9, M.walnut); // tường mạn ngoài (đối diện hai bức tường của mô hình)
  K.wall(SX, 0, 0, 0, H, M.plaster, 0.9, M.walnut);
  K.wall(SX, 0, SX, BZ, H, M.plaster, 0.9, M.walnut);
  K.box(BX + 6.4, 0.18, 0.25, M.cream, (BX + SX) / 2, H - 0.18, 0.1);
  K.box(BX + 6.4, 0.18, 0.25, M.cream, (BX + SX) / 2, H - 0.18, BZ);
  [1.9, -1.6, -4.4].forEach((x) => K.window(x, 0.85, BZ - 0.02, 0.95, 1.05, 0, -1));
  K.door('b52-corr', 'grand-staircase', SX + 0.05, 0, 2.2, 1, 0);
  // lò sưởi điện + gương + ghế dài + ghế bành + bàn viết (phòng khách)
  const fx = -3.2;
  K.box(1.7, 1.1, 0.3, M.marble, fx, 0, 0.2);
  K.box(1.9, 0.08, 0.4, M.walnut, fx, 1.1, 0.22);
  K.box(0.9, 0.55, 0.12, M.iron, fx, 0.15, 0.37);
  const bars = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshBasicMaterial({ color: 0xff7a2a, fog: false }));
  bars.position.set(fx, 0.42, 0.44);
  K.g.add(bars);
  K.R.emissiveMats.push(bars.material);
  K.box(1.0, 1.1, 0.06, M.brass, fx, 1.35, 0.09);
  K.box(0.88, 0.98, 0.08, new THREE.MeshStandardMaterial({ color: '#a8b8c4', metalness: 0.6, roughness: 0.15 }), fx, 1.41, 0.1);
  const sofa = (x, z, ry) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    K.g.add(g);
    K.box(2.0, 0.42, 0.8, M.velvet, 0, 0, 0, 0, g);
    K.box(2.0, 0.55, 0.18, M.velvet, 0, 0.42, -0.31, 0, g);
    [-1, 1].forEach((s) => K.box(0.16, 0.3, 0.8, M.velvet, s * 0.92, 0.42, 0, 0, g));
    [-0.9, 0.9].forEach((s) => K.cyl(0.04, 0.04, 0.12, 6, M.walnut, s, -0.1, 0.3, g));
  };
  sofa(-3.2, 3.0, Math.PI);
  sofa(-5.5, 1.5, Math.PI / 2);
  sofa(-1.0, 1.4, -Math.PI / 2);
  K.cyl(0.5, 0.5, 0.04, 16, M.walnut, -3.2, 0.68, 1.7);
  K.cyl(0.07, 0.1, 0.68, 8, M.walnut, -3.2, 0, 1.7);
  K.cyl(0.3, 0.3, 0.02, 12, M.velvet, -3.2, 0.005, 1.7);
  K.box(1.3, 0.75, 0.6, M.mahog, -4.4, 0, BZ - 0.45);
  K.box(0.35, 0.45, 0.35, M.leather, -4.4, 0, BZ - 1.15);
  K.box(0.2, 0.2, 0.2, M.bulb, -4.0, 0.75, BZ - 0.45);
  K.lamp(-3.2, 2.35, 2.2, 9, 10, 2.2);
  K.lamp(1.9, 2.35, 2.2, 8, 8, 2.0);
  K.lamp(-0.3, 2.35, 0.4, 4, 7);
  // W0c theo ảnh B-57: bàn gỗ nhỏ + đèn bàn chụp vải, ghế bành gỗ tay vịn, đèn ốp trần thuỷ tinh, đèn tường 2 nhánh, nệm gối họa tiết
  K.box(0.9, 0.04, 0.55, M.oak, 0.55, 0.72, BZ - 0.45);
  [[0.15, 0.15], [0.95, 0.15], [0.15, 0.85], [0.95, 0.85]].forEach(([a, b]) => K.box(0.04, 0.72, 0.04, M.oak, 0.1 + a * 0.9 - 0.05, 0, BZ - 0.7 + b * 0.5));
  K.cyl(0.015, 0.03, 0.3, 6, P.goldMetal, 0.55, 0.74, BZ - 0.45);
  K.mesh(new THREE.CylinderGeometry(0.1, 0.17, 0.2, 10, 1, true), new THREE.MeshStandardMaterial({ color: '#d8c6a6', emissive: '#ffb060', emissiveIntensity: 0.7, side: THREE.DoubleSide }), 0.55, 1.14, BZ - 0.45);
  K.box(0.5, 0.06, 0.5, M.leather, 1.3, 0.45, BZ - 1.05);
  K.box(0.5, 0.55, 0.06, M.oak, 1.3, 0.45, BZ - 1.3);
  [[1.08, -0.9], [1.52, -0.9], [1.08, -1.25], [1.52, -1.25]].forEach(([a, b]) => K.box(0.04, 0.45, 0.04, M.oak, a, 0, BZ + b + 0.1));
  ceilingLamps(K, P, [[1.9, H - 0.02, 2.2, 0, 0.6]]);
  sconces(K, P, [[1.2, 1.9, 0.12, 0]]);
  K.walk(0.6, 0.7, BX - 0.5, BZ - 0.6);
  K.walk(SX + 0.5, 0.6, 0.6, BZ - 0.5);
  K.spawn(-2.0, 0, 2.6, -2.0);                                                        // nhìn về lò sưởi, không úp mặt vào ghế dài
  K.R.ready = new Promise((ok) => {
    // nạp phòng ngủ (glb) rồi đặt vào, không chặn cảnh
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(
      new URL('../models/cabin-b52.glb', import.meta.url).href,
      (gl) => {
        const m = gl.scene;
        m.scale.setScalar(0.01);
        m.position.set(2.14, 0, 2.21);
        m.traverse((o) => {
          if (o.isMesh && o.material) {
            o.material.side = THREE.DoubleSide;
            o.material.roughness = 0.75;
            o.material.metalness = 0;
          }
        });
        K.g.add(m);
        ok();
      },
      undefined,
      () => ok()
    );
  });
  neutralLights(K);
  return K.finish();
}
