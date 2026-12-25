// Tôm con thả trước đó: vài đàn thưa, lượn chậm gần đáy và quanh giá thể.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { U, rng } from './shared.js';
import { plGeo, critterMat } from './critter.js';

const TINT = [0.66, 0.47, 0.27];
// [x, z (theo ao), số con, bán kính đàn, cao trên đáy]; ba đàn đầu quanh bó chà
const SCHOOLS = [[-1.15, -0.45, 16, 0.55, 0.42], [1.2, -0.8, 15, 0.5, 0.48], [0.2, -2.2, 10, 0.55, 0.55], [-0.15, -0.35, 9, 0.7, 0.14], [2.0, -0.3, 6, 0.3, 0.3]];

export function makeFry(fade) {
  const r = rng(83), items = [];
  for (const [cx, cz, n, rad, lift] of SCHOOLS) {
    for (let i = 0; i < n; i++) {
      items.push({
        cx, cz, lift: lift * (0.25 + r() * 1.3), rx: rad * (0.3 + r() * 0.9), rz: rad * (0.15 + r() * 0.35),
        v: (0.09 + r() * 0.13) * (r() < 0.5 ? -1 : 1), a: r() * 6.28, s: 0.13 + r() * 0.08, ph: r() * 6.28,
      });
    }
  }
  const mesh = new THREE.InstancedMesh(plGeo(false), critterMat(fade, 0.95, TINT), items.length);
  mesh.frustumCulled = false; mesh.renderOrder = 10;   // vẽ sau mặt cắt để con ở sâu vẫn thấy
  const d = new THREE.Object3D();
  d.rotation.order = 'YZX';

  return {
    mesh,
    /** floor(x): cao độ thấp nhất được bơi; shift, sy: ao dời ngang và kéo sâu theo màn */
    update(floor, shift, sy) {
      const t = U.uTime.value;
      items.forEach((it, i) => {
        const a = it.a + t * it.v;
        const x = it.cx + shift + Math.cos(a) * it.rx;
        const y = floor(x) + it.lift * sy + Math.sin(t * 1.3 + it.ph) * 0.035;
        d.position.set(x, y, it.cz + Math.sin(a) * it.rz);
        // đầu quay theo hướng lượn
        d.rotation.set(0, Math.atan2(-Math.cos(a) * it.rz * it.v, -Math.sin(a) * it.rx * it.v), Math.sin(t * 2 + it.ph) * 0.12);
        d.scale.setScalar(it.s);
        d.updateMatrix(); mesh.setMatrixAt(i, d.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
