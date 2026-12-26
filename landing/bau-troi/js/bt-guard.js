// Giữ loài trong cảnh khỏi che giao diện/người chơi: (1) đẩy ra khỏi hình trụ quanh máy quay/người bay theo cỡ con vật, (2) không cho nằm sau vùng UI trên cùng
// (chiếu lên màn hình, nếu cao hơn giới hạn thì hạ y xuống; mép dưới của vùng UI tính bằng px).
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';

const _n = new THREE.Vector3(), _c = new THREE.Vector3(), UI_TOP = 132;
export function keepClear(p, camera, anchor, unit) {
  if (anchor) { const R = 22 + unit * 5, dx = p.x - anchor.x, dz = p.z - anchor.z, d = Math.hypot(dx, dz); if (d < R) { const k = R / Math.max(d, 0.01); p.x = anchor.x + dx * k; p.z = anchor.z + dz * k; } }
  clampTop(p, camera, unit);
}
export function clampTop(p, camera, unit) {
  _n.copy(p).project(camera); const lim = 1 - (2 * UI_TOP) / Math.max(innerHeight, 300);
  if (_n.z < 1 && _n.y > lim) { const dist = Math.max(4, camera.getWorldPosition(_c).distanceTo(p)); p.y -= (_n.y - lim) * Math.tan((camera.fov * Math.PI) / 360) * dist + unit * 0.8; }
}
