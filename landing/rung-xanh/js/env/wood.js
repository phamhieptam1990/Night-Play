// Dựng gỗ: ống uốn theo đường cong, bán kính thay đổi theo chiều dài và góc (gờ, rễ bạnh), nhiễu sần; gộp nhiều ống vào một hình học.
import { noise } from './util.js';

export function woodBuffer(THREE) {
  const P = [], UV = [], I = [];
  const T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), v = new THREE.Vector3();
  return {
    // path(u) → Vector3; radius(u, góc, điểm) → m; segs đoạn dọc, sides cạnh quanh; spacing(u) dồn vòng về đầu
    tube(path, radius, segs, sides, { spacing = (u) => u, uRep = 2, vScale = 0.28 } = {}) {
      const base = P.length / 3; let len = 0; const prev = new THREE.Vector3();
      N.set(0, 0, 0);
      for (let i = 0; i <= segs; i++) {
        const u = spacing(i / segs), c = path(u);
        T.copy(path(Math.min(1, u + 0.004))).sub(path(Math.max(0, u - 0.004))).normalize();
        if (!i) { N.set(Math.abs(T.z) < 0.9 ? 0 : 1, 0, Math.abs(T.z) < 0.9 ? 1 : 0); prev.copy(c); }
        N.addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N);
        len += c.distanceTo(prev); prev.copy(c);
        for (let j = 0; j <= sides; j++) {
          const a = (j / sides) * Math.PI * 2, r = radius(u, a, c);
          v.copy(c).addScaledVector(N, Math.cos(a) * r).addScaledVector(B, Math.sin(a) * r);
          P.push(v.x, v.y, v.z); UV.push((j / sides) * uRep, len * vScale);
        }
      }
      const w = sides + 1;
      for (let i = 0; i < segs; i++) for (let j = 0; j < sides; j++) { const a = base + i * w + j, b = a + w; I.push(a, a + 1, b, a + 1, b + 1, b); }
    },
    build() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I);
      g.computeVertexNormals(); g.computeBoundingSphere(); return g;
    }
  };
}
// độ sần: nhiễu theo góc (khép kín) và chiều cao
export const knot = (a, y, s = 1) => (noise(Math.cos(a) * 2.6 * s + 9, y * 1.3 * s) + noise(Math.sin(a) * 3.1 * s + 4, y * 0.7 * s) - 1) * 0.5;
