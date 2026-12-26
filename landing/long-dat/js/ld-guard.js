// Giữ loài khỏi nằm sau vùng giao diện trên cùng (chiếu lên màn hình; cao hơn giới hạn thì hạ y xuống).
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';

const _n = new THREE.Vector3(),
  _c = new THREE.Vector3(),
  UI_TOP = 132;
export function clampTop(p, camera, unit) {
  _n.copy(p).project(camera);
  const lim = 1 - (2 * UI_TOP) / Math.max(innerHeight, 300);
  if (_n.z < 1 && _n.y > lim) {
    const dist = Math.max(4, camera.getWorldPosition(_c).distanceTo(p));
    p.y -= (_n.y - lim) * Math.tan((camera.fov * Math.PI) / 360) * dist + unit * 0.8;
  }
}
