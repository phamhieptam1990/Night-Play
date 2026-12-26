// Đá vùng sâu: khối lệch, bị chém vài mặt phẳng, pháp tuyến gần phẳng nên nhám và góc cạnh (không tròn bóng như ổ bánh).
import { rng, noise3, ridge } from './noise.js';

export function roughRock(THREE, seed, detail = 2) {
  const rnd = rng(seed * 97 + 5), base = new THREE.IcosahedronGeometry(1, detail), p = base.attributes.position, n = base.attributes.normal;
  const sc = [1.05 + rnd() * 0.45, 0.6 + rnd() * 0.4, 0.75 + rnd() * 0.35], v = new THREE.Vector3(), c = new THREE.Vector3();
  const cuts = Array.from({ length: 6 }, () => ({ n: new THREE.Vector3(rnd() - 0.5, rnd() - 0.35, rnd() - 0.5).normalize(), k: 0.52 + rnd() * 0.3 }));
  const soft = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {   // cùng vị trí cho cùng kết quả nên khối không hở
    v.fromBufferAttribute(p, i);
    const d = 0.66 + 0.34 * ridge(v.x * 1.4 + seed, v.z * 1.4 + v.y * 1.2) + 0.3 * noise3(v.x * 2.4 + seed, v.y * 2.4, v.z * 2.4) + 0.14 * noise3(v.x * 6 + seed, v.y * 6, v.z * 6);
    v.multiplyScalar(d);
    for (const q of cuts) { const over = v.dot(q.n) - q.k; if (over > 0) v.addScaledVector(q.n, -over * 0.92); }
    v.set(v.x * sc[0], Math.max(-0.22, v.y * sc[1]), v.z * sc[2]);
    p.setXYZ(i, v.x, v.y, v.z); c.copy(v).normalize(); soft.set([c.x, c.y, c.z], i * 3);
  }
  base.computeVertexNormals();   // hình không chỉ mục → pháp tuyến phẳng từng mặt
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(n, i).multiplyScalar(0.72).add(c.fromArray(soft, i * 3).multiplyScalar(0.28)).normalize(); n.setXYZ(i, v.x, v.y, v.z); }
  base.deleteAttribute('uv');
  base.setAttribute('aRock', new THREE.BufferAttribute(new Float32Array(p.count).fill(1), 1));
  return base;
}
