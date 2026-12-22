// Bộ dựng chung cho phông bến cảng/xưởng: hộp có màu theo từng thể hiện (InstancedMesh), vật liệu phẳng, nhiễu băm. Dùng cho tt-ports.js, tt-yard*.js.
import * as THREE from 'three';

export const GY = -10.5;                                               // mặt đất xưởng Belfast (đáy tàu ở -10,5 m so với mực nước khi nổi)
export const mat = (o = {}) => new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0.02, flatShading: true, ...o });
export const hash = (n) => { const s = Math.sin(n * 91.7) * 43758.5; return s - Math.floor(s); };
const UNIT = new THREE.BoxGeometry(1, 1, 1), tmpO = new THREE.Object3D(), tmpC = new THREE.Color();
// it = {p:[x,y,z], s:[w,h,d], r: xoay quanh y, rx, rz, c: màu}
export function boxes(items, m = mat(), geo = UNIT) {
  const im = new THREE.InstancedMesh(geo, m, Math.max(1, items.length));
  items.forEach((it, i) => {
    tmpO.position.set(...it.p); tmpO.scale.set(...it.s); if (it.q) tmpO.quaternion.copy(it.q); else tmpO.rotation.set(it.rx || 0, it.r || 0, it.rz || 0); tmpO.updateMatrix();
      im.setMatrixAt(i, tmpO.matrix);
    im.setColorAt(i, tmpC.set(it.c || '#8a8d92'));
  });
  im.count = items.length; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.frustumCulled = false; return im;
}
// thanh nối hai điểm a→b có tiết diện t×t (cho giàn giáo, thanh chéo): trả mục cho boxes() với trục x của hộp dọc theo thanh
export function bar(a, b, t, c) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.normalize());
  return { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], s: [len, t, t], q, c };
}
