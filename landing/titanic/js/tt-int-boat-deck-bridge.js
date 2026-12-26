// Đài chỉ huy (boong thuyền): buồng lái ốp gỗ tếch/kem, 5 cửa sổ nhìn ra mũi tàu, hai cánh cầu mở hai bên (lan can + tấm chắn vải), bánh lái/điện báo máy/la bàn từ models/bridge-helm.glb
// (cắt từ bridge.glb, "RMS Titanic [remastered]" của Horizon, CC-BY-4.0; scripts/titanic/build-bridge-helm.js). Toạ độ tuyệt đối hệ tàu (sàn y=17.3 theo mô hình). group.userData.panes = các ô "trời" (ẩn đi để thấy cảnh ngoài thật).
import { markPost } from './tt-int-seats.js';
import { make } from './tt-int-kit.js';
import { GLTFLoader } from '../lib/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../lib/libs/meshopt_decoder.module.js';

const X0 = 77,
  X1 = 84.4,
  HZ = 5.2,
  FLOOR = 17.3,
  H = 2.45;
export function build(THREE, ctx) {
  const K = make(THREE, ctx, 0, 0),
    M = K.mats,
    Y = FLOOR;
  const planks = M.pine.clone();
  planks.map = M.rep(M.pine.map, 3, 2);
  K.floor(X0, -HZ, X1, HZ, planks, Y, 2);
  K.ceiling(X0, -HZ, X1, HZ, Y + H, M.ceil);
  K.floor(X0 + 2, HZ, X1 - 1, HZ + 3.2, planks, Y - 0.02, 2);
  K.floor(X0 + 2, -HZ - 3.2, X1 - 1, -HZ, planks, Y - 0.02, 2);
  // tường: sau (cửa ra boong + phòng hải đồ), trước (cửa sổ), hai bên (cửa ra cánh cầu)
  K.wall(X0, -HZ, X0, HZ, H, M.plaster, 1.0, M.pine, Y);
  K.wall(X1, -HZ, X1, HZ, 1.0, M.pine, 0, M.pine, Y);
  K.box(0.25, 0.28, HZ * 2, M.pine, X1, Y + 2.1, 0);
  K.box(0.25, 0.08, HZ * 2, M.walnut, X1, Y + 1.0, 0);
  [-1, 1].forEach((sg) => {
    K.wall(X0, sg * HZ, 79.2, sg * HZ, H, M.plaster, 1.0, M.pine, Y);
    K.wall(81.8, sg * HZ, X1, sg * HZ, H, M.plaster, 1.0, M.pine, Y);
    K.box(2.6, 0.5, 0.2, M.pine, 80.5, Y + 1.95, sg * HZ);
  });
  for (let z = -4; z <= 4.1; z += 2) {
    K.window(X1 - 0.12, Y + 1.0, z, 1.5, 1.1, -1, 0);
    K.box(0.2, 1.1, 0.12, M.walnut, X1, Y + 1.0, z + 1, 0);
  }
  K.door('br-aft', 'boong-thuyen', X0 + 0.05, Y, 0, 1, 0);
  K.door('br-chart', 'phong-thuyen-truong', X0 + 0.05, Y, 3.6, 1, 0);
  // cánh cầu: lan can đồng + tấm chắn vải; đèn mạn đỏ (trái) / xanh (phải)
  [-1, 1].forEach((sg) => {
    const z = sg * (HZ + 3.2);
    K.box(5.4, 0.06, 0.06, M.brass, 80.7, Y + 1.0, z);
    K.box(5.4, 0.9, 0.04, M.linen, 80.7, Y + 0.1, z, 0);
    K.box(0.06, 1.0, 3.3, M.brass, 83.4, Y, sg * (HZ + 1.6));
    K.box(0.06, 1.0, 3.3, M.brass, 78.0, Y, sg * (HZ + 1.6));
    K.box(0.25, 0.3, 0.25, sg > 0 ? new THREE.MeshBasicMaterial({ color: 0x20ff60 }) : new THREE.MeshBasicMaterial({ color: 0xff2a20 }), 80.7, Y + 1.05, z);
  });
  // đồ nội thất thủ tục: tủ hải đồ, đồng hồ, ống nói, bàn quan sát (kính viễn vọng)
  K.box(0.7, 1.0, 2.4, M.walnut, X0 + 0.55, Y, -2.5);
  K.box(0.7, 0.05, 2.4, M.pine, X0 + 0.55, Y + 1.0, -2.5);
  K.cyl(0.3, 0.3, 0.08, 20, M.brass, X0 + 0.15, Y + 1.7, 3.0).rotation.z = Math.PI / 2;
  [-1.4, 1.2].forEach((z) => K.cyl(0.05, 0.05, 0.5, 8, M.brass, 83.6, Y + 1.15, z));
  K.cyl(0.04, 0.05, 0.7, 6, M.brass, 82.8, Y + 1.0, -4.2).rotation.z = 0.9;
  markPost(K, 79.86, Y, 0.66, Math.PI / 2, 'c', 'wheel');                          // người lái sau bánh lái
  K.lamp(79.5, Y + 2.1, 0, 20, 10);
  K.lamp(82.3, Y + 2.1, -2.2, 12, 8);
  K.lamp(82.3, Y + 2.1, 2.2, 12, 8);
  K.walk(X0 + 1.4, -HZ + 0.6, X1 - 1.2, HZ - 0.6, Y);
  K.walk(X0 + 2.3, HZ - 0.6, X1 - 1.3, HZ + 2.9, Y - 0.02);
  K.walk(X0 + 2.3, -HZ - 2.9, X1 - 1.3, -HZ + 0.6, Y - 0.02);
  K.spawn(78.45, Y, 0, 0);                                                     // lùi để người lái không chắn khung lúc đáp xuống
  K.hemiK = 1.2;
  K.R.ready = new Promise((ok) => {
    // bánh lái + điện báo đã ở đúng toạ độ tàu (đỉnh dựng sẵn)
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(
      new URL('../models/bridge-helm.glb', import.meta.url).href,
      (gl) => {
        gl.scene.traverse((o) => {
          if (o.isMesh && o.material) {
            o.material.envMapIntensity = 0;
            if (o.material.metalness > 0.5) o.material.metalness = 0.5;
            o.frustumCulled = false;
          }
        });
        K.g.add(gl.scene);
        ok();
      },
      undefined,
      () => ok()
    );
  });
  return K.finish();
}
