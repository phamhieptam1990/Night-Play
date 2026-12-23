// Gộp các mesh TĨNH của một .glb (không có xương) theo (nút hoạt ảnh gần nhất, vật liệu): mesh cùng một nút chuyển động gộp được vì cùng di chuyển với nhau để giảm lệnh vẽ (đại bàng đầu trắng có ~300 mesh). Mesh có xương hoặc nằm dưới nút có
// hoạt ảnh giữ nguyên. Thuộc tính lượng tử hoá (Int16) đổi sang Float32 trước khi gộp. Trả số mesh trước/sau.
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';
import { mergeGeometries } from '../../kham-pha/engine/lib/utils/BufferGeometryUtils.js';

const flat = (g) => {
  const out = new THREE.BufferGeometry();
  for (const [n, k] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = g.attributes[n]; if (!a) continue; const f = new Float32Array(a.count * k);
    for (let i = 0; i < a.count; i++) { f[i * k] = a.getX(i); f[i * k + 1] = a.getY(i); if (k > 2) f[i * k + 2] = a.getZ(i); } out.setAttribute(n, new THREE.BufferAttribute(f, k)); }
  if (g.index) out.setIndex(g.index.count > 65535 ? new THREE.Uint32BufferAttribute(g.index.array, 1) : new THREE.Uint16BufferAttribute(g.index.array, 1));
  if (!out.attributes.normal) out.computeVertexNormals(); return out;
};
export function mergeStatic(gltf) {
  const root = gltf.scene, anim = new Set(); let before = 0;
  for (const c of gltf.animations || []) for (const t of c.tracks) anim.add(t.name.split('.')[0]);
  root.updateMatrixWorld(true); const groups = new Map(), gone = [];
  root.traverse((o) => {
    if (!o.isMesh) return; before++; if (o.isSkinnedMesh || Array.isArray(o.material)) return;
    let anchor = o; while (anchor.parent && !anim.has(anchor.name) && !anim.has(anchor.uuid)) anchor = anchor.parent;
    if (!o.geometry.attributes.position) return;
    const g = flat(o.geometry).applyMatrix4(new THREE.Matrix4().copy(anchor.matrixWorld).invert().multiply(o.matrixWorld)), key = anchor.uuid + o.material.uuid + (g.attributes.uv ? 'u' : 'n');
    (groups.get(key) || groups.set(key, { mat: o.material, anchor, list: [] }).get(key)).list.push(g); gone.push(o);
  });
  let after = before - gone.length;
  for (const o of gone) o.removeFromParent();
  for (const { mat, anchor, list } of groups.values()) { const g = mergeGeometries(list, false); if (!g) continue; const m = new THREE.Mesh(g, mat); m.frustumCulled = false; anchor.add(m); after++; list.forEach((x) => x.dispose()); }
  return { before, after };
}
