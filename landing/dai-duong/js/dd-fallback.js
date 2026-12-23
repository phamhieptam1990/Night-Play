// Sinh vật dự phòng khi loài chưa có mô hình .glb: thể tích mềm (thân thon, vây, đuôi) có đổ bóng mịn (pháp tuyến trơn, lưng tối bụng sáng),
// màu theo loài, uốn đuôi bằng shader chung (kp-motion 'swim'). Có .glb thật thì dd-crowd tự dùng .glb, không đi qua đây.
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';
import { makeMotionMaterial } from '../../kham-pha/engine/fauna/kp-motion.js';

const cache = {};
function blob(rx, ry, rz, px, py, pz, seg, taper) {
  const g = new THREE.SphereGeometry(1, seg, Math.max(6, seg >> 1)), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (taper && x < -0.2) { const k = 1 - 0.72 * Math.pow((-0.2 - x) / 0.8, 1.2); y *= k; z *= k; }
    p.setXYZ(i, x * rx + px, y * ry + py, z * rz + pz);
  }
  g.deleteAttribute('uv'); return g.toNonIndexed();
}
// thân dài 2 đơn vị (x từ -1 đến 1), mũi +x; low = ít mặt cho đàn
export function softFishGeo(low = false) {
  const key = low ? 'lo' : 'hi'; if (cache[key]) return cache[key];
  const seg = low ? 10 : 22, parts = [blob(1, 0.3, 0.22, 0, 0, 0, seg, true), blob(0.2, 0.32, 0.03, -1.12, 0, 0, 8, false)];
  if (!low) parts.push(blob(0.3, 0.2, 0.025, -0.1, 0.3, 0, 10, false), blob(0.2, 0.03, 0.11, 0.25, -0.08, 0.2, 8, false), blob(0.2, 0.03, 0.11, 0.25, -0.08, -0.2, 8, false));
  let n = 0; for (const g of parts) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  for (const g of parts) {
    g.computeVertexNormals();   // toNonIndexed => mỗi mặt riêng; dựng lại pháp tuyến trơn bằng cách gộp đỉnh trùng bên dưới
    const a = g.attributes.position.array; pos.set(a, o * 3);
    for (let i = 0; i < g.attributes.position.count; i++) { const y = a[i * 3 + 1], s = Math.max(0.55, Math.min(1.15, 0.85 + y * 0.9)); col.set([s, s, s], (o + i) * 3); }
    o += g.attributes.position.count;
  }
  let geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo = weld(geo); geo.computeVertexNormals();
  return (cache[key] = geo);
}
// gộp đỉnh trùng toạ độ để pháp tuyến trơn (không cần BufferGeometryUtils)
function weld(g) {
  const p = g.attributes.position.array, c = g.attributes.color.array, map = new Map(), P = [], C = [], idx = [];
  for (let i = 0; i < p.length / 3; i++) {
    const k = Math.round(p[i * 3] * 1e4) + ',' + Math.round(p[i * 3 + 1] * 1e4) + ',' + Math.round(p[i * 3 + 2] * 1e4); let j = map.get(k);
    if (j === undefined) { j = P.length / 3; map.set(k, j); P.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); C.push(c[i * 3], c[i * 3 + 1], c[i * 3 + 2]); }
    idx.push(j);
  }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); r.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); r.setIndex(idx); return r;
}
export const FALLBACK_TRIS = 760;
// viền sáng (rim) theo góc nhìn: thân tối vẫn hiện hình khối ở vùng không có nắng; uRim điều khiển độ mạnh theo độ sâu
export function softFishMaterial(color, emissive) {
  const m = makeMotionMaterial('swim', { color, emissive }); m.flatShading = false; m.vertexColors = true;
  const base = m.onBeforeCompile, rim = { value: 0.6 }, rc = { value: new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.45) };
  m.userData.rim = rim;
  m.onBeforeCompile = (sh) => {
    base(sh); sh.uniforms.uRim = rim; sh.uniforms.uRimCol = rc;
    sh.fragmentShader = 'uniform float uRim; uniform vec3 uRimCol;\n' + sh.fragmentShader.replace('#include <aomap_fragment>',
      '#include <aomap_fragment>\ntotalEmissiveRadiance += uRimCol * pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.0) * uRim;');
  };
  m.customProgramCacheKey = () => 'dd-soft'; m.needsUpdate = true; return m;
}
export function softFish(color, emissive, phase) {
  const m = new THREE.Mesh(softFishGeo(false), softFishMaterial(color, emissive)); m.material.userData.motion.uPhase.value = phase || 0; m.frustumCulled = false; m.userData.kind = 'swim'; return m;
}
