// Bóng sinh vật ít mặt cho đàn ở xa (không bao giờ vẽ sát máy quay): cá bạc thon và giáp xác cong tí hon.
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';

// thân dài 1 đơn vị, mũi +x, khoảng 40 tam giác
export function fishGeometry() {
  const body = new THREE.SphereGeometry(0.5, 7, 5).scale(0.82, 0.24, 0.11).translate(0.09, 0, 0).toNonIndexed();
  const tail = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-0.28, 0, 0, -0.5, 0.14, 0, -0.43, 0, 0, -0.28, 0, 0, -0.43, 0, 0, -0.5, -0.14, 0], 3));
  tail.computeVertexNormals();
  return merge([body, tail]);
}
// amphipod/tôm: thân cong chia đốt, dài 1 đơn vị
export function shrimpGeometry() {
  const parts = [];
  for (let i = 0; i < 4; i++) {
    const a = (i - 1.5) * 0.55, r = 0.16 - Math.abs(i - 1) * 0.028;
    parts.push(new THREE.SphereGeometry(1, 5, 4).scale(0.17, r, r * 0.7).rotateZ(-a).translate(Math.sin(a) * 0.45, Math.cos(a) * 0.32 - 0.26, 0).toNonIndexed());
  }
  return merge(parts);
}
function merge(list) {
  const P = [], N = [];
  for (const g of list) { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  return out;
}
