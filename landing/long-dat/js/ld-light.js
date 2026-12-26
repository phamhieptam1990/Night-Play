// Đèn đội đầu: điểm rọi trên mặt phẳng trong hang theo ngón tay/chuột; không chạm thì tự lia chậm (tắt khi "Giảm chuyển động"). Trả điểm rọi 3D cho look, nước, cảnh sống dậy.
import { S } from '../../kham-pha/engine/js/kp-state.js';

export const LAMP_Z = -3.4;
export function createLight(THREE, camera) {
  let tx = 0.5, ty = 0.55, lx = 0.5, ly = 0.55, idle = 99, held = false;
  const point = new THREE.Vector3(), ray = new THREE.Vector3(), cv = document.getElementById('kp-canvas');
  const aim = (e) => {
    tx = e.clientX / innerWidth;
    ty = e.clientY / innerHeight;
    idle = 0;
  };
  cv.addEventListener('pointerdown', (e) => {
    held = true;
    aim(e);
  });
  cv.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' || e.buttons) aim(e);
  });
  addEventListener('pointerup', () => {
    held = false;
  });
  return {
    point,
    get screen() {
      return [lx * innerWidth, ly * innerHeight];
    },
    get held() {
      return held;
    },
    // rest = chỗ đèn nghỉ (uv màn hình) khi không ai điều khiển: chủ thể hoặc chỗ bên cạnh
    update(dt, t, rest) {
      idle += dt;
      if (idle > 5 && !held) {
        const move = S.reduceMotion ? 0 : 1;
        tx = rest[0] + Math.sin(t * 0.31) * rest[2] * move;
        ty = rest[1] + Math.sin(t * 0.47 + 1) * 0.07 * move;
      }
      const k = 1 - Math.exp(-dt * 5);
      lx += (tx - lx) * k;
      ly += (ty - ly) * k;
      ray.set(lx * 2 - 1, -ly * 2 + 1, 0.5).unproject(camera).sub(camera.position).normalize();
      point.copy(camera.position).addScaledVector(ray, (LAMP_Z - camera.position.z) / ray.z);
      return point;
    }
  };
}
