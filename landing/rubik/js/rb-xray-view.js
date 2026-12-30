/* rb-xray-view.js - "nhìn từ phía sau" mà không dời camera: quay khối ngược lại đúng phép quay đưa camera sang điểm đối xứng (phương vị +180°, độ cao đảo dấu).
 * Hình trên màn y hệt, nhưng đèn và môi trường đứng yên so với người xem nên mặt sau sáng như mặt trước. Một chỗ dùng chung cho lật (flip) và ô nhìn sau (pip).
 * API: createBackView(scene) -> { turn(k) } k = 0 góc thường … 1 phía sau. Chỉ đổi cube.group.quaternion (mọi mảnh, mũi tên, lõi kính đi theo). */
import * as THREE from 'three';

const FILL = 1.6;

export function createBackView(scene) {
  const cam = scene.camera, group = scene.cube.group, pivot = scene.pivot, UP = new THREE.Vector3(0, 1, 0), O = new THREE.Vector3();
  const m = new THREE.Matrix4(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), p = new THREE.Vector3();
  const look = (pos, q) => q.setFromRotationMatrix(m.lookAt(pos, O, UP));
  // quay ra sau thì một mặt nằm ở ĐÁY màn (mặt D): đèn chính chiếu từ trên không tới, nên thêm đèn bù từ dưới-trước theo người xem, chỉ sáng khi đang nhìn sau.
  // Luôn có sẵn (cường độ 0) để không phải dịch lại shader lúc bật.
  const fill = new THREE.DirectionalLight(0xffffff, 0), up = new THREE.Vector3(), to = new THREE.Vector3(); scene.scene.add(fill);
  let floor = [];   // bóng sàn: khối đã quay thò xuống dưới sàn nên phải ẩn trong lúc nhìn sau
  return {
    turn(k) {
      fill.intensity = k ? FILL * k : 0;
      if (k && !floor.length) { floor = scene.scene.children.filter((o) => o !== pivot && o.isMesh && o.visible); floor.forEach((o) => { o.visible = false; }); }
      if (!k && floor.length) { floor.forEach((o) => { o.visible = true; }); floor = []; }
      if (k) { up.set(0, 1, 0).applyQuaternion(cam.quaternion); to.set(0, 0, 1).applyQuaternion(cam.quaternion); fill.position.copy(up).multiplyScalar(-1).addScaledVector(to, 0.55); }
      if (!k) group.quaternion.identity();
      else {
        const e = k * k * (3 - 2 * k), r = cam.position.length(), az = Math.atan2(cam.position.x, cam.position.z) + Math.PI * e, el = Math.asin(cam.position.y / r) * (1 - 2 * e);
        look(cam.position, q0); look(p.set(r * Math.cos(el) * Math.sin(az), r * Math.sin(el), r * Math.cos(el) * Math.cos(az)), q1);
        const turn = q1.multiply(q0.invert()).invert();   // phép quay của KHỐI trong hệ thế giới
        group.quaternion.copy(pivot.quaternion).invert().multiply(turn).multiply(pivot.quaternion);
      }
      group.updateMatrixWorld(true);
    }
  };
}
