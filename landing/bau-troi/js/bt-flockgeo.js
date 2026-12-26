// Hình học chim tĩnh từ .glb thật: gộp mọi mesh (tư thế hiện tại) thành một BufferGeometry, mũi +x, sải dọc z = 3,6 đơn vị, giữ uv/màu đỉnh,
// aM.x = trọng số vỗ cánh theo độ xa thân. Mỗi vật liệu một nhóm (surfaces) để thân và cánh giữ đúng ảnh của mình. Dùng cho đàn InstancedMesh và cho mô hình không có xương (để vẫn vỗ cánh được).
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';

const ROT = { '+x': 0, '-x': Math.PI, '+z': Math.PI / 2, '-z': -Math.PI / 2 }, SPAN = 3.6;
export function flockGeometry(gltf, forward = '+x') {
  gltf.scene.updateMatrixWorld(true);
  const P = [], U = [], C = [], parts = new Map(), rot = new THREE.Matrix4().makeRotationY(ROT[forward] ?? 0), v = new THREE.Vector3();
  // makeModel đã bọc gltf.scene trong nhóm xoay/thu phóng: bỏ phần đó đi, chỉ giữ biến đổi bên trong tệp
  const unwrap = gltf.scene.parent ? gltf.scene.parent.matrixWorld.clone().invert() : new THREE.Matrix4(), M4 = new THREE.Matrix4();
  let tris = 0;
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry, pos = g.attributes.position, uv = g.attributes.uv, col = g.attributes.color, m = [].concat(o.material)[0], base = P.length / 3;
    let skin = o.isSkinnedMesh; if (skin) { try { o.skeleton.update(); o.getVertexPosition(0, v); } catch (e) { skin = false; } }   // thiếu xương → dùng tư thế gốc
    for (let i = 0; i < pos.count; i++) {
      if (skin) o.getVertexPosition(i, v); else v.fromBufferAttribute(pos, i);
      v.applyMatrix4(M4.multiplyMatrices(unwrap, o.matrixWorld)).applyMatrix4(rot); P.push(v.x, v.y, v.z);
      U.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
      const c = m.color; C.push((col ? col.getX(i) : 1) * c.r, (col ? col.getY(i) : 1) * c.g, (col ? col.getZ(i) : 1) * c.b);
    }
    const n = g.index ? g.index.count : pos.count;
    if (!parts.has(m)) parts.set(m, []);
    const I = parts.get(m); for (let k = 0; k < n; k++) I.push(base + (g.index ? g.index.getX(k) : k));
    tris += n / 3;
  });
  if (!P.length) return null;
  const g = new THREE.BufferGeometry(), all = [], surfaces = [];
  for (const [m, I] of parts) { g.addGroup(all.length, I.length, surfaces.length); for (const i of I) all.push(i); surfaces.push({ map: m.map || null, alpha: m.transparent || m.alphaTest > 0 }); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(all); g.computeBoundingBox();
  const b = g.boundingBox, c = b.getCenter(new THREE.Vector3()), s = SPAN / Math.max(b.max.z - b.min.z, 1e-6), half = (b.max.z - b.min.z) / 2;
  g.translate(-c.x, -c.y, -c.z); g.scale(s, s, s);
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
  const p = g.attributes.position, M = new Float32Array(p.count * 3), h = half * s;
  for (let i = 0; i < p.count; i++) M[i * 3] = THREE.MathUtils.smoothstep(Math.abs(p.getZ(i)) / h, 0.12, 0.6);
  g.setAttribute('aM', new THREE.BufferAttribute(M, 3)); return { geometry: g, surfaces, tris };
}
