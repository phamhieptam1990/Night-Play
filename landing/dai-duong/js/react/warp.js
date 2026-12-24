// Đàn né ngón tay kiểu "vòi phun": tách làm hai quanh chỗ chạm, lượn vòng rồi nhập lại. Tính trên vị trí gốc mỗi khung nên không tích luỹ, không giật.
import { curve } from '../../../kham-pha/engine/fauna/kp-react.js';

const KEYS = [[0, 0], [0.12, -0.08], [0.5, 1], [1.3, 0.85], [2.9, 0]];
export function splitWarp(THREE, camera, cx, cy) {
  let t = 0;
  const v = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3();
  const R = Math.max(115, Math.min(innerWidth, innerHeight) * 0.3);
  return {
    step(dt) { t += dt; return t < 3.3; },
    apply(o) {
      v.copy(o.position).project(camera);
      const dx = (v.x * 0.5 + 0.5) * innerWidth - cx, dy = (-v.y * 0.5 + 0.5) * innerHeight - cy, d = Math.hypot(dx, dy), near = Math.exp(-((d / (R * 1.35)) ** 2));
      if (near < 0.02) return;
      const k = curve(KEYS, t - d / 900) * near;   // lan thành sóng từ chỗ chạm ra
      if (!k) return;
      const px = (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.distanceTo(o.position)) / innerHeight;
      const side = Math.tanh(dx / 14), lift = Math.tanh(dy / 30);
      right.setFromMatrixColumn(camera.matrixWorld, 0); up.setFromMatrixColumn(camera.matrixWorld, 1);
      o.position.addScaledVector(right, side * R * 1.25 * k * px).addScaledVector(up, -lift * R * 0.8 * k * px);
      o.rotation.y += side * 0.7 * k;
    }
  };
}
