// Dựng hình dùng chung: lưới địa hình (dày ở gần, thưa ở xa), đá tảng từ nhiễu, InstancedMesh, bóng tiếp xúc.
import { noise3, ridge } from './noise.js';
import { smoothNormals } from './assets.js';

export const CAM = { z: 16, tan: Math.tan((55 * Math.PI) / 360) };
// nửa bề ngang khung hình tại z (nới thêm cho máy quay xoay nhẹ)
export const halfW = (z, aspect) => CAM.tan * Math.max(2, CAM.z - z) * aspect;
export const inView = (x, z, aspect, r = 0) => Math.abs(x) - r < halfW(z, Math.max(aspect, 0.75)) * 1.2 + 5;

// trục lưới hai đoạn: phần trong chiếm `frac` số ô, chia đều tới `inner`; phần còn lại to dần tới `outer`
const axis = (t, inner, outer, frac) => (t <= frac ? (t / frac) * inner : inner + (outer - inner) * ((t - frac) / (1 - frac)) ** 1.7);
// h(x,z) → độ cao; rock(x,z,y) → 0..1 (đá hay cát). Ô nhỏ ở giữa/gần (để vật đáy không hụt/nổi), to dần ra xa.
// Trả về nhóm 3×3 mảnh dùng chung đỉnh, mỗi mảnh có hình cầu bao riêng để three tự cắt mảnh ngoài khung (kể cả khi máy quay xoay quanh loài).
export function terrain(THREE, mat, { nx, nz, width = 160, inner = 24, near = 34, deep = 42, far = -190, h, rock }) {
  const pos = new Float32Array((nx + 1) * (nz + 1) * 3), rk = new Float32Array((nx + 1) * (nz + 1)), zs = [], idx = [];
  for (let j = 0, i3 = 0; j <= nz; j++) {
    const z = near - axis(j / nz, near + deep, near - far, 0.78); zs.push(z);
    for (let i = 0; i <= nx; i++, i3++) {
      const u = (i / nx) * 2 - 1, x = Math.sign(u) * axis(Math.abs(u), inner, width, 0.72), y = h(x, z);
      pos.set([x, y, z], i3 * 3); rk[i3] = rock ? rock(x, z, y) : 0;
    }
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const whole = new THREE.BufferGeometry(); whole.setAttribute('position', new THREE.BufferAttribute(pos, 3)); whole.setIndex(idx); whole.computeVertexNormals();
  const attrs = { position: whole.attributes.position, normal: whole.attributes.normal, aRock: new THREE.BufferAttribute(rk, 1) };
  const behind = zs.findIndex((z) => z < 16), mid = zs.findIndex((z) => z < -16), rows = [0, behind, mid, nz], cols = [0, Math.round(nx * 0.3), Math.round(nx * 0.7), nx];
  const group = new THREE.Group(), v = new THREE.Vector3();
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const part = [], box = new THREE.Box3();
    for (let j = rows[r]; j < rows[r + 1]; j++) for (let i = cols[c]; i < cols[c + 1]; i++) part.push(...idx.slice((j * nx + i) * 6, (j * nx + i) * 6 + 6));
    if (!part.length) continue;
    for (const k of part) box.expandByPoint(v.fromArray(pos, k * 3));
    const g = new THREE.BufferGeometry(); for (const [n, a] of Object.entries(attrs)) g.setAttribute(n, a);
    g.setIndex(part); g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    group.add(new THREE.Mesh(g, mat));
  }
  return group;
}
// đá: khối icosa gộp đỉnh, đẩy theo nhiễu nhiều tầng, đáy phẳng ở y = -0.25; bán kính ~1
export function rockGeometry(THREE, seed, detail = 3) {
  const base = new THREE.IcosahedronGeometry(1, detail), p = base.attributes.position, map = new Map(), verts = [], idx = [];
  for (let i = 0; i < p.count; i++) {
    const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    if (!map.has(k)) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const d = 0.72 + 0.34 * ridge(x * 1.3 + seed, z * 1.3 + y * 1.1) + 0.22 * noise3(x * 2.6 + seed, y * 2.6, z * 2.6) + 0.1 * noise3(x * 6.3, y * 6.3 + seed, z * 6.3);
      map.set(k, verts.length / 3); verts.push(x * d, Math.max(-0.25, y * d * 0.85), z * d);
    }
    idx.push(map.get(k));
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3)); g.setIndex(idx);
  smoothNormals(THREE, g);
  g.setAttribute('aRock', new THREE.BufferAttribute(new Float32Array(verts.length / 3).fill(1), 1));
  base.dispose();
  return g;
}
// list: { x, y, z, s, sx?, sy?, sz?, ry?, tx?, tz?, color? }
export function instanced(THREE, geo, mat, list) {
  if (!list.length) return null;
  const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D(), c = new THREE.Color();
  list.forEach((t, i) => {
    o.position.set(t.x, t.y, t.z); o.rotation.set(t.tx || 0, t.ry || 0, t.tz || 0, 'YXZ'); o.scale.set(t.s * (t.sx || 1), t.s * (t.sy || 1), t.s * (t.sz || 1)); o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
    if (t.color !== undefined) m.setColorAt(i, c.set(t.color).multiplyScalar(t.lum || 1));
  });
  m.frustumCulled = false;
  return m;
}
// đĩa bóng nằm theo dốc nền
export function blobs(THREE, mat, list, h) {
  const geo = new THREE.PlaneGeometry(2, 2); geo.rotateX(-Math.PI / 2);
  const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), n = new THREE.Vector3();
  list.forEach((t, i) => {
    const e = 0.5; n.set(h(t.x - e, t.z) - h(t.x + e, t.z), 2 * e, h(t.x, t.z - e) - h(t.x, t.z + e)).normalize();
    o.position.set(t.x, h(t.x, t.z) + 0.05, t.z); o.quaternion.setFromUnitVectors(up, n); o.scale.setScalar(t.r); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
  });
  m.frustumCulled = false; m.renderOrder = -1;
  return m;
}
// dọn một nhóm vùng: hình học + vật liệu (ảnh do assets quản)
export function disposeGroup(group) {
  group.removeFromParent();
  group.traverse((o) => { if (!o.isMesh && !o.isPoints) return; o.geometry.dispose(); for (const m of [].concat(o.material)) { m.userData.tex?.dispose(); m.dispose();
    } o.isInstancedMesh && o.dispose(); });
}
