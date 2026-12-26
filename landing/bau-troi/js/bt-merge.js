// Gộp các mảnh cứng của một .glb không xương (đại bàng có ~300 mảnh) thành một SkinnedMesh cho mỗi vật liệu: mỗi đỉnh bám 100% vào nút hoạt ảnh
// gần nhất của nó, nên hình và chuyển động giữ nguyên mà chỉ còn vài lệnh vẽ. Thuộc tính lượng tử hoá (Int16) đổi sang Float32 trước khi gộp.
// Trả số mesh trước/sau.
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';
import { mergeGeometries } from '../../kham-pha/engine/lib/utils/BufferGeometryUtils.js';

const flat = (g) => {
  const out = new THREE.BufferGeometry();
  for (const [n, k] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = g.attributes[n]; if (!a) continue; const f = new Float32Array(a.count * k);
    for (let i = 0; i < a.count; i++) { f[i * k] = a.getX(i); f[i * k + 1] = a.getY(i); if (k > 2) f[i * k + 2] = a.getZ(i); } out.setAttribute(n, new THREE.BufferAttribute(f, k)); }
  if (g.index) out.setIndex(g.index.count > 65535 ? new THREE.Uint32BufferAttribute(g.index.array, 1) : new THREE.Uint16BufferAttribute(g.index.array, 1));
  if (!out.attributes.normal) out.computeVertexNormals(); return out;
};
// Cánh là tấm mỏng hai mặt, nhiều mảnh có pháp tuyến ngược chiều mặt (nhất là mảnh lật gương) nên đen kịt: xoay pháp tuyến cho khớp chiều mặt. Hình không đổi.
const align = (g) => {
  const p = g.attributes.position, nr = g.attributes.normal, ix = g.index ? g.index.array : null, count = ix ? ix.length : p.count, sum = new Float32Array(p.count);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < count; i += 3) {
    const t = [0, 1, 2].map((k) => (ix ? ix[i + k] : i + k));
    a.fromBufferAttribute(p, t[0]); b.fromBufferAttribute(p, t[1]); c.fromBufferAttribute(p, t[2]); c.sub(b).cross(a.sub(b));
    for (const v of t) sum[v] += c.dot(n.fromBufferAttribute(nr, v));
  }
  for (let v = 0; v < p.count; v++) if (sum[v] < 0) nr.setXYZ(v, -nr.getX(v), -nr.getY(v), -nr.getZ(v));
};
export function mergeStatic(gltf) {
  const root = gltf.scene, anim = new Set(), v = new THREE.Vector3(); let before = 0;
  for (const c of gltf.animations || []) for (const t of c.tracks) anim.add(t.name.split('.')[0]);
  root.updateMatrixWorld(true); const groups = new Map(), gone = [], bones = [];
  const boneOf = (node) => { let i = bones.indexOf(node); if (i < 0) i = bones.push(node) - 1; return i; };
  root.traverse((o) => {
    if (!o.isMesh) return; before++; if (o.isSkinnedMesh || Array.isArray(o.material) || !o.geometry.attributes.position) return;
    let anchor = o; while (anchor.parent && !anim.has(anchor.name) && !anim.has(anchor.uuid)) anchor = anchor.parent;
    const g = flat(o.geometry).applyMatrix4(o.matrixWorld);
    g.computeVertexNormals(); align(g);
    const n = g.attributes.position.count, idx = new Uint16Array(n * 4), w = new Float32Array(n * 4), bone = boneOf(anchor);
    for (let i = 0; i < n; i++) { idx[i * 4] = bone; w[i * 4] = 1; }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(idx, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4));
    const key = o.material.uuid + (g.attributes.uv ? 'u' : 'n') + (g.index ? 'i' : '');
    (groups.get(key) || groups.set(key, { mat: o.material, list: [] }).get(key)).list.push(g); gone.push(o);
  });
  const skeleton = new THREE.Skeleton(bones, bones.map((b) => b.matrixWorld.clone().invert()));
  let after = before - gone.length;
  for (const o of gone) { if (o.children.length || bones.includes(o)) { o.geometry = new THREE.BufferGeometry(); o.visible = true; o.isMesh = false; o.type = 'Object3D'; } else o.removeFromParent(); }
  for (const { mat, list } of groups.values()) {
    const g = mergeGeometries(list, false); if (!g) continue;
    const m = new THREE.SkinnedMesh(g, mat); m.frustumCulled = false; root.add(m); m.updateMatrixWorld(true); m.bind(skeleton, m.matrixWorld); after++; list.forEach((x) => x.dispose());
  }
  return { before, after };
}
