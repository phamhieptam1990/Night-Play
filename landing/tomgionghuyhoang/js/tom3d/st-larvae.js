// Chặng 2: ấu trùng bơi ngửa, đầu chúc xuống, đuôi hướng lên; vài trăm con và một con cận cảnh.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { larvaGeo, critterMat } from './critter.js';
import { U, rng } from './shared.js';

const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);

function pose(q, yaw, dive) {
  const a = new THREE.Quaternion().setFromAxisAngle(Y, yaw);
  const b = new THREE.Quaternion().setFromAxisAngle(Z, -dive), c = new THREE.Quaternion().setFromAxisAngle(X, Math.PI);
  return q.copy(a).multiply(b).multiply(c);
}

export function* makeLarvae(fade) {
  const group = new THREE.Group(), r = rng(41), mat = critterMat(fade);
  const hero = new THREE.Mesh(larvaGeo(true), mat);
  hero.scale.setScalar(2.15); hero.renderOrder = 2;
  yield;
  const N = 230, swarm = new THREE.InstancedMesh(larvaGeo(false), mat, N);
  swarm.frustumCulled = false; swarm.renderOrder = 1;
  const items = [];
  for (let i = 0; i < N; i++) {
    // phần lớn ở xa (mờ dần trong sương), tránh che con cận cảnh
    let x = (r() - 0.5) * 9, y = (r() - 0.5) * 6;
    const z = 0.6 - Math.pow(r(), 0.7) * 9;
    if (z > -1.6 && Math.abs(x) < 1.7 && Math.abs(y) < 1.3) x += x < 0 ? -1.8 : 1.8;
    items.push({ x, y, z, s: 0.2 + r() * 0.2, yaw: Math.PI + (r() - 0.5) * 2.6, dive: 0.45 + r() * 0.6, ph: r() * 6.28, v: 0.04 + r() * 0.1 });
  }
  group.add(swarm, hero);
  const d = new THREE.Object3D();
  return {
    group,
    update() {
      const t = U.uTime.value;
      for (let i = 0; i < N; i++) {
        const a = items[i];
        // ấu trùng bơi giật lùi: trôi về phía đuôi từng nhịp
        const hop = Math.sin(t * 2.3 + a.ph) * 0.05;
        d.position.set(((a.x + t * a.v + 4.5) % 9) - 4.5 + hop, a.y + Math.sin(t * 0.7 + a.ph) * 0.14 + hop, a.z);
        pose(d.quaternion, a.yaw + Math.sin(t * 0.4 + a.ph) * 0.2, a.dive);
        d.scale.setScalar(a.s); d.updateMatrix(); swarm.setMatrixAt(i, d.matrix);
      }
      swarm.instanceMatrix.needsUpdate = true;
      hero.position.set(0.05 + Math.sin(t * 0.33) * 0.1, Math.sin(t * 0.8) * 0.07 + Math.sin(t * 2.3) * 0.015, 0.2);
      pose(hero.quaternion, Math.PI + 0.42 + Math.sin(t * 0.27) * 0.16, 0.72 + Math.sin(t * 0.5) * 0.08);
    },
  };
}
