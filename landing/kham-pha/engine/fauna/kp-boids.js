// Đàn (boids) vẽ bằng một InstancedMesh: tách, căn hàng, hợp đàn + giữ trong hộp + bơi quanh một điểm đến + tránh mối đe doạ.
// O(n²) với n ≤ 140 là đủ nhẹ. Hạ n theo bậc chất lượng (quality.fish).
import * as THREE from '../lib/three.module.min.js';
import { makeInstanced } from './kp-motion.js';
import { basis } from './kp-behavior.js';

const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _v = new THREE.Vector3(), _c = new THREE.Color();
const rnd = (a, b) => a + Math.random() * (b - a);
// opts: { sep (bình phương khoảng tách, mặc định 0.35), coh (lực hợp đàn, mặc định 0.6), count, bounds:{min,max}, scale, speed, colors:[hex…], fleeR, geometry (hình học riêng thay mô hình mẫu), map }
export function makeSchool(kind, opts) {
  const sepK = opts.sepK || 0.5, sep2 = opts.sep || 0.35, coh = opts.coh ?? 0.6, n = opts.count, b = opts.bounds, speed = opts.speed || 1.6, scale = opts.scale || 0.35, fleeR = opts.fleeR || 3.5;
  const mesh = makeInstanced(kind, n, { freq: 2.6, geometry: opts.geometry, map: opts.map });
  const pos = [], vel = [];
  const cx = (b.min[0] + b.max[0]) / 2, cy = (b.min[1] + b.max[1]) / 2, cz = (b.min[2] + b.max[2]) / 2;
  for (let i = 0; i < n; i++) {
    pos.push(new THREE.Vector3(cx + rnd(-1.5, 1.5), cy + rnd(-1, 1), cz + rnd(-1.5, 1.5)));
    vel.push(new THREE.Vector3(rnd(-1, 1), rnd(-0.2, 0.2), rnd(-1, 1)).normalize().multiplyScalar(speed));
    mesh.setColorAt(i, _c.set(opts.colors ? opts.colors[i % opts.colors.length] : 0xffffff));
  }
  const goal = new THREE.Vector3(cx, cy, cz);
  let gT = 0;
  const school = {
    mesh, pos, goal, scale, n,
    update(dt, threats = []) {
      gT -= dt;
      if (gT <= 0) { goal.set(rnd(b.min[0], b.max[0]), rnd(b.min[1], b.max[1]), rnd(b.min[2], b.max[2])); gT = rnd(4, 8); }
      for (let i = 0; i < n; i++) {
        const p = pos[i], v = vel[i]; let sx = 0, sy = 0, sz = 0, ax = 0, ay = 0, az = 0, qx = 0, qy = 0, qz = 0, cnt = 0;
        for (let j = 0; j < n; j++) {
          if (j === i) continue; const o = pos[j], dx = p.x - o.x, dy = p.y - o.y, dz = p.z - o.z, d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > 5) continue; cnt++;
          ax += vel[j].x; ay += vel[j].y; az += vel[j].z; qx += o.x; qy += o.y; qz += o.z;
          if (d2 < sep2) { const k = 1 / (d2 + 0.05); sx += dx * k; sy += dy * k; sz += dz * k; }
        }
        if (cnt) { ax /= cnt; ay /= cnt; az /= cnt; v.x += (ax - v.x) * 0.8 * dt + (qx / cnt - p.x) * coh * dt; v.y += (ay - v.y) * 0.8 * dt + (qy / cnt - p.y) * coh * dt;
          v.z += (az - v.z) * 0.8 * dt + (qz / cnt - p.z) * coh * dt; }
        v.x += sx * sepK * dt; v.y += sy * sepK * dt; v.z += sz * sepK * dt;
        v.x += (goal.x - p.x) * 0.25 * dt; v.y += (goal.y - p.y) * 0.25 * dt; v.z += (goal.z - p.z) * 0.25 * dt;
        let boost = 1;
        for (const t of threats) { const d = p.distanceTo(t); if (d < fleeR) { _v.copy(p).sub(t).normalize().multiplyScalar((fleeR - d) * 3 * dt); v.add(_v); boost = 1.8; } }
        if (p.x < b.min[0] || p.x > b.max[0]) v.x -= Math.sign(p.x - (b.min[0] + b.max[0]) / 2) * 3 * dt;
        if (p.y < b.min[1] || p.y > b.max[1]) v.y -= Math.sign(p.y - (b.min[1] + b.max[1]) / 2) * 3 * dt;
        if (p.z < b.min[2] || p.z > b.max[2]) v.z -= Math.sign(p.z - (b.min[2] + b.max[2]) / 2) * 3 * dt;
        const sp = v.length(), lim = speed * boost; if (sp > lim) v.multiplyScalar(lim / sp); else if (sp < speed * 0.6) v.multiplyScalar((speed * 0.6) / Math.max(sp, 0.01));
        p.addScaledVector(v, dt);
        basis(_v.copy(v), p, scale * (0.85 + (i % 5) * 0.08), _m); mesh.setMatrixAt(i, _m);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
    center() { _p.set(0, 0, 0); for (const p of pos) _p.add(p); return _p.multiplyScalar(1 / n).clone(); }
  };
  return school;
}
