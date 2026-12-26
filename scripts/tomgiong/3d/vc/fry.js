// Bản thay pond-fry.js riêng cho ảnh bước 5 trang Vận chuyển (vc-ao.js tráo lúc chụp): tôm con dáng mới, toả đều ra từ dưới bao.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { U, rng } from './shared.js';
import { plGeoK } from './vc-pl-geo.js';
import { glassMat } from './vc-mat.js';

const SO = 56, VANG = 2.39996;   // góc vàng: rải không trùng hàng, không chụm

export function makeFry() {
  const r = rng(29);
  const items = Array.from({ length: SO }, (_, i) => {
    const k = (i + 0.5) / SO;
    return { a: -0.06 - (((i * VANG) % 6.283) / 6.283) * 3.02, d: 0.34 + Math.pow(k, 0.8) * 1.55 + (r() - 0.5) * 0.16, z: (r() - 0.5) * 0.8,
      s: 0.23 - k * 0.06 + r() * 0.03, lech: (r() - 0.5) * 0.9, ph: r() * 6.28 };
  });
  const mesh = new THREE.InstancedMesh(plGeoK({ day: true, lod: 0 }), glassMat(1.25), SO);
  mesh.frustumCulled = false; mesh.renderOrder = 10;
  const o = new THREE.Object3D();
  return {
    mesh,
    update(floor, shift, sy) {
      const doc = shift > 0, bx = doc ? 0.14 : 0.3, bz = doc ? -1.25 : -1.35, t = U.uTime.value;
      items.forEach((it, i) => {
        const x = bx + Math.cos(it.a) * it.d * (doc ? 0.8 : 1.25);
        const y = Math.max(floor(x) + 0.06, -0.66 + Math.sin(it.a) * it.d * 0.7 * sy) + Math.sin(t * 1.3 + it.ph) * 0.02;
        o.position.set(x, y, bz + 0.5 + it.z);
        // đầu hướng ra xa bao, chúc nhẹ theo hướng bơi
        const phai = Math.cos(it.a) >= 0, doc_ = Math.max(-0.6, Math.min(0.6, Math.asin(Math.sin(it.a)) * 0.6 + it.lech));
        o.rotation.set(0, (phai ? 0 : Math.PI) + it.lech * 0.7, doc_);
        o.scale.setScalar(it.s);
        o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
