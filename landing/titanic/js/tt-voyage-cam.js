// Đường camera điện ảnh: hai đường cong Catmull-Rom (vị trí, điểm nhìn) theo các điểm trong data/voyage.json; u ∈ [0,1] có làm mượt đầu/cuối.
// Màn dọc (aspect < 1) kéo camera xa hơn một chút để thân tàu dài vẫn đọc được.
import * as THREE from 'three';

const ease = (u) => { const s = u * u * (3 - 2 * u); return u * 0.55 + s * 0.45; };
export function makeShot(spec) {
  const crv = (a) => new THREE.CatmullRomCurve3(a.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  const pos = crv(spec.pos.length > 1 ? spec.pos : [spec.pos[0], spec.pos[0]]), look = crv(spec.look.length > 1 ? spec.look : [spec.look[0], spec.look[0]]);
  const p = new THREE.Vector3(), l = new THREE.Vector3();
  return {
    apply(cam, u, aspect) {
      const k = ease(Math.min(1, Math.max(0, u)));
      pos.getPoint(k, p); look.getPoint(k, l);
      const far = aspect < 1 ? 1 + (1 - aspect) * 1.1 : 1;
      cam.position.copy(l).addScaledVector(p.sub(l), far); cam.position.y = Math.max(3.5, cam.position.y);
      cam.lookAt(l);
    }
  };
}
