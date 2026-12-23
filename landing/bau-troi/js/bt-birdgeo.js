// Hình học chim dự phòng đẹp hơn khối mặc định của engine: thân + đầu + mỏ + đuôi + hai cánh hình chéo nhiều đoạn (cong lên ở đầu cánh).
// Quy ước của kp-motion 'fly': mũi +x, đỉnh +y, sải cánh dọc z (±1,8 = 3,6 đơn vị); thuộc tính aM.x = 1 cho phần cánh để shader vỗ.
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';

let cache = null;
const ell = (sx, sy, sz, x, y, z) => new THREE.SphereGeometry(1, 9, 6).scale(sx, sy, sz).translate(x, y, z);
function wing(s) {   // 4 dải: gốc → mút, thon và xuôi về sau (như cánh chim thật), cong lên ở mút; hai lớp (trên/dưới) lệch 0,05 để có độ dày
  const rows = [[0.55, -0.62, 0.1, 0], [0.45, -0.7, 0.7, 0.05], [0.15, -0.68, 1.3, 0.13], [-0.4, -0.78, 1.85, 0.28]], v = [];
  for (const dy of [0.05, -0.05]) for (let i = 0; i < 3; i++) { const a = rows[i], b = rows[i + 1];
    const A = [a[0], a[3] + dy, a[2] * s], B = [a[1], a[3] + dy, a[2] * s], C = [b[0], b[3] + dy, b[2] * s], D = [b[1], b[3] + dy, b[2] * s]; v.push(...A, ...B, ...C, ...B, ...D, ...C); }
  return v;
}
export function birdGeometry() {
  if (cache) return cache;
  const P = [], M = [];
  const add = (g, mask) => { const ng = g.index ? g.toNonIndexed() : g, p = ng.attributes.position.array; for (let i = 0; i < p.length; i++) P.push(p[i]); for (let i = 0; i < p.length / 3;
    i++) M.push(mask, 0, 0); };
  add(ell(0.95, 0.34, 0.32, 0, 0, 0), 0); add(ell(0.3, 0.24, 0.24, 1.05, 0.14, 0), 0);
  add(new THREE.ConeGeometry(0.07, 0.3, 5).rotateZ(-Math.PI / 2).translate(1.35, 0.08, 0), 0); add(new THREE.ConeGeometry(0.3, 0.8, 4).rotateZ(Math.PI / 2).scale(1, 1, 0.25).translate(-1.15,
    0, 0), 0);
  for (const s of [1, -1]) { const w = wing(s); for (let i = 0; i < w.length; i++) P.push(w[i]); for (let i = 0; i < w.length / 3; i++) M.push(1, 0, 0); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aM', new THREE.Float32BufferAttribute(M, 3)); g.computeVertexNormals();
  return (cache = g);
}
