// Đá rải quanh người đi: lưới ô 9 m quanh người, mỗi ô sinh đá theo băm cố định (cùng chỗ luôn cùng đá). Chỉ dịch/đặt lại khi người qua ô mới. Đá nằm trên độ cao thật.
import * as THREE from 'three';

const hash = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function rockGeo() { // đá góc cạnh: khối 20 mặt bị cắt bởi vài mặt phẳng gãy ngẫu nhiên + méo nhẹ, dẹt đáy, pháp tuyến phẳng (mặt gãy rõ nét)
  let g = new THREE.IcosahedronGeometry(1, 2); const p = g.attributes.position, pl = [];
  for (let k = 0; k < 6; k++) { const a = hash(k, 3, 11) * 6.28, e = (hash(k, 5, 12) - 0.3) * 1.5, n = new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); pl.push([n, 0.55 + hash(k, 7, 13) * 0.3]); }
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiply(new THREE.Vector3(1 + 0.15 * hash(1, 1, 20), 0.8, 1 - 0.1 * hash(2, 2, 21)));
    for (const [n, d] of pl) { const t = v.dot(n) - d; if (t > 0) v.addScaledVector(n, -t); }
    p.setXYZ(i, v.x, Math.max(v.y, -0.3), v.z); }
  g = g.toNonIndexed(); g.computeVertexNormals(); return g;
}
export function createRocks(terrain, tint, tier) {
  const R = [0, 5, 9, 12][tier] || 5, CELL = 9, per = 3, max = (2 * R + 1) * (2 * R + 1) * per;
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff }), mesh = new THREE.InstancedMesh(rockGeo(), mat, max); mesh.frustumCulled = false; mesh.count = 0;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
  let cx = 1e9, cz = 1e9;
  function update(x, z) {
    const gx = Math.floor(x / CELL), gz = Math.floor(z / CELL); if (gx === cx && gz === cz) return; cx = gx; cz = gz; let n = 0;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) for (let k = 0; k < per; k++) {
      const X = gx + i, Z = gz + j, r1 = hash(X, Z, k * 3 + 1); if (r1 > 0.7) continue;
      const px = (X + hash(X, Z, k * 3 + 2)) * CELL, pz = (Z + hash(X, Z, k * 3 + 3)) * CELL, big = Math.pow(hash(X, Z, k + 40), 5), sz = 0.1 + big * 2.6; // phần lớn nhỏ, vài tảng lớn
      if (Math.abs(px) > terrain.size / 2 - 6 || Math.abs(pz) > terrain.size / 2 - 6) continue;
      p.set(px, terrain.heightAt(px, pz) - sz * 0.12, pz); e.set(hash(X, Z, k + 50) * 0.5, hash(X, Z, k + 60) * 6.28, hash(X, Z, k + 70) * 0.5); q.setFromEuler(e); s.set(sz * (0.8 + hash(X, Z, k + 80) * 0.7), sz, sz * (0.8 + hash(X, Z, k + 90) * 0.7));
      m4.compose(p, q, s); mesh.setMatrixAt(n, m4); const v = 0.7 + hash(X, Z, k + 100) * 0.5; mesh.setColorAt(n, c.copy(tint).multiplyScalar(v)); n++;
    }
    mesh.count = n; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }
  return { mesh, update, dispose() { mesh.geometry.dispose(); mat.dispose(); mesh.dispose(); } };
}
