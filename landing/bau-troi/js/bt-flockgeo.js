// Hình học đàn chim từ .glb thật: gộp MỌI mesh (tư thế xương hiện tại) thành một BufferGeometry không chỉ mục, mũi +x, sải cánh dọc z = 3,6 đơn vị (cùng cỡ chim dự phòng),
// aM.x = trọng số vỗ cánh theo độ xa thân (thân đứng yên, đầu cánh vỗ mạnh). Dùng cho InstancedMesh đàn chữ V để mỗi con là một con chim thật, không phải tấm phẳng.
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';

const ROT = { '+x': 0, '-x': Math.PI, '+z': Math.PI / 2, '-z': -Math.PI / 2 }, SPAN = 3.6;
export function flockGeometry(gltf, forward = '+x') {
  gltf.scene.updateMatrixWorld(true);
  const P = [], rot = new THREE.Matrix4().makeRotationY(ROT[forward] ?? 0), v = new THREE.Vector3();
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry, pos = g.attributes.position, V = [];
    let skin = o.isSkinnedMesh; if (skin) { try { o.skeleton.update(); o.getVertexPosition(0, v); } catch (e) { skin = false; } }   // thiếu xương → dùng tư thế gốc
    for (let i = 0; i < pos.count; i++) { if (skin) o.getVertexPosition(i, v); else v.fromBufferAttribute(pos, i); v.applyMatrix4(o.matrixWorld).applyMatrix4(rot); V.push(v.x, v.y, v.z); }
    const n = g.index ? g.index.count : pos.count;
    for (let k = 0; k < n; k++) { const i = (g.index ? g.index.getX(k) : k) * 3; P.push(V[i], V[i + 1], V[i + 2]); }
  });
  if (!P.length) return null;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeBoundingBox();
  const b = g.boundingBox, c = b.getCenter(new THREE.Vector3()), s = SPAN / Math.max(b.max.z - b.min.z, 1e-6), half = (b.max.z - b.min.z) / 2;
  g.translate(-c.x, -c.y, -c.z); g.scale(s, s, s); g.computeVertexNormals();
  const p = g.attributes.position, M = new Float32Array(p.count * 3), h = half * s;
  for (let i = 0; i < p.count; i++) M[i * 3] = THREE.MathUtils.smoothstep(Math.abs(p.getZ(i)) / h, 0.12, 0.6);
  g.setAttribute('aM', new THREE.BufferAttribute(M, 3)); return { geometry: g, tris: P.length / 9 };
}
