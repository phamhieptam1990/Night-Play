// Vòng viền so sánh trong cảnh trăng: trăng tròn trung bình (nét đứt vàng) và trăng tròn xa nhất năm (nét liền xanh), đúng tỉ lệ góc nhìn từ Trái Đất.
import { THREE } from './vt-fx-view.js';

const MOON_KM = 1737.4;
function ring(color, dashes) {
  const g = new THREE.Group();
  const layer = (half, col, opacity, order) => {
    const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity, side: THREE.DoubleSide, depthTest: false });
    const n = dashes || 1,
      arc = (Math.PI * 2) / n;
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(new THREE.RingGeometry(1 - half, 1 + half, dashes ? 5 : 160, 1, i * arc, dashes ? arc * 0.62 : arc), mat);
      m.renderOrder = order;
      g.add(m);
    }
  };
  layer(0.016, 0x000000, 0.6, 5);
  layer(0.008, color, 1, 6);
  return g;
}
export function createCompare(scene, avgKm, farKm) {
  const group = new THREE.Group(),
    list = [
      { km: avgKm, obj: ring(0xffd60a, 44) },
      { km: farKm, obj: ring(0x40e0ff, 0) }
    ];
  list.forEach((r) => group.add(r.obj));
  scene.add(group);
  return {
    group,
    // M = vị trí Mặt Trăng (bán kính Trái Đất); máy quay ở gốc. Cỡ góc của vòng không đổi theo thời gian.
    set(M) {
      group.position.copy(M);
      group.lookAt(0, 0, 0);
      const d = M.length();
      list.forEach((r) => r.obj.scale.setScalar(d * Math.tan(Math.asin(MOON_KM / r.km))));
    }
  };
}
