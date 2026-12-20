// Lưới địa hình kiểu clipmap: 4 vòng vuông lồng nhau (ô 1,5 / 3 / 6 / 12 m... nhân đôi mỗi vòng), vòng trong lỗ rỗng, viền có váy chống nứt. Chỉ dịch tâm (uniform), không dựng lại đỉnh.
import * as THREE from 'three';
import { TERRAIN_VS, TERRAIN_FS } from './shaders/vt-terrain-glsl.js';

function ringGeo(n, hole) { // lưới n x n ô, toạ độ ô nguyên từ -n/2..n/2; position = (gx, váy, gz)
  const w = n + 1, pos = [], idx = [], at = (x, z) => (z + n / 2) * w + (x + n / 2);
  for (let z = -n / 2; z <= n / 2; z++) for (let x = -n / 2; x <= n / 2; x++) pos.push(x, 0, z);
  for (let z = -n / 2; z < n / 2; z++) for (let x = -n / 2; x < n / 2; x++) {
    if (hole && x >= -hole && x < hole && z >= -hole && z < hole) continue;
    idx.push(at(x, z), at(x, z + 1), at(x + 1, z), at(x + 1, z), at(x, z + 1), at(x + 1, z + 1));
  }
  const edge = (a, b) => { const base = pos.length / 3; pos.push(pos[a * 3], 1, pos[a * 3 + 2], pos[b * 3], 1, pos[b * 3 + 2]); idx.push(a, b, base, b, base + 1, base); };
  for (let i = -n / 2; i < n / 2; i++) { edge(at(i, -n / 2), at(i + 1, -n / 2)); edge(at(i + 1, n / 2), at(i, n / 2)); edge(at(-n / 2, i + 1), at(-n / 2, i)); edge(at(n / 2, i), at(n / 2, i + 1)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}
export function createRings(terrain, shade, tier) {
  const n = [64, 96, 128, 160][tier] || 96, cs0 = tier === 0 ? 2.2 : 1.4, rings = [], group = new THREE.Group();
  const shared = { tH: { value: terrain.texH }, tN: { value: terrain.texN }, tC: { value: terrain.texC }, uSize: { value: terrain.size }, ...shade };
  for (let k = 0; k < 5; k++) {
    const cs = cs0 * Math.pow(2, k), g = ringGeo(n, k ? n / 4 : 0);
    const m = new THREE.ShaderMaterial({ vertexShader: TERRAIN_VS, fragmentShader: TERRAIN_FS, uniforms: { ...shared, uC: { value: new THREE.Vector2() }, uCell: { value: cs } }, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; group.add(mesh); rings.push({ mesh, cs });
  }
  return { group, rings, shared, update(x, z) { for (const r of rings) { const s = r.cs * 2; r.mesh.material.uniforms.uC.value.set(Math.round(x / s) * s, Math.round(z / s) * s); } },
    dispose() { rings.forEach((r) => { r.mesh.geometry.dispose(); r.mesh.material.dispose(); }); } };
}
