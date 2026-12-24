// Đàn hậu cảnh (rất nhiều cá nhỏ xoáy như một khối, loé bạc theo sóng đổi hướng) và đàn giáp xác tí hon quanh đáy.
import { fishGeometry, shrimpGeometry } from '../dd-fallback.js';

const rnd = (a, b) => a + Math.random() * (b - a);

function instanced(THREE, geo, mat, n) {
  const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.setColorAt(0, new THREE.Color(1, 1, 1));
  return m;
}
// khối cá: mỗi con chạy trên một quỹ đạo vòng riêng quanh tâm; không gắn loài nào nên không chạm được
// shade = true: bóng đen ngược sáng; glow = true: kèm chấm phát quang bụng (cá đèn lồng) đi theo từng con
export function makeShoal(THREE, { count, center, radius, size, light, shade = false, glow = false }) {
  const mat = shade ? new THREE.MeshBasicMaterial({ color: 0x06182e, side: THREE.DoubleSide })
    : new THREE.MeshStandardMaterial({ color: 0x9fb4bc, roughness: 0.38, metalness: 0.35, emissive: 0x0b1c24, side: THREE.DoubleSide });
  const mesh = instanced(THREE, fishGeometry(), mat, count), o = new THREE.Object3D(), c = new THREE.Color(), mid = center.clone();
  o.rotation.order = 'YZX';
  const fish = Array.from({ length: count }, () => ({ r: Math.pow(Math.random(), 0.6), a: rnd(0, 6.28), y: (Math.random() + Math.random() - 1), w: rnd(0.85, 1.15), s: rnd(0.75, 1.2),
    j: rnd(0, 6.28) }));
  let dots = null, dp = null;
  if (glow) {
    const g = new THREE.BufferGeometry(); dp = new THREE.BufferAttribute(new Float32Array(count * 3), 3); g.setAttribute('position', dp);
    const dm = new THREE.PointsMaterial({ color: 0x6fd8ff, size: size * 0.24, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending });
    dots = new THREE.Points(g, dm); dots.frustumCulled = false; mesh.add(dots);
  }
  return {
    mesh, center: mid, tris: count * (mesh.geometry.attributes.position.count / 3), calls: glow ? 2 : 1,
    update(dt, t, still) {
      const T = t * (still ? 0.06 : 1);
      mid.set(center.x + Math.sin(T * 0.09) * radius * 0.7, center.y + Math.sin(T * 0.13) * radius * 0.18, center.z + Math.sin(T * 0.06) * radius * 0.35);
      for (let i = 0; i < count; i++) {
        const f = fish[i], a = f.a + T * 0.28 * f.w / (0.45 + f.r), squash = 0.55 + 0.25 * Math.sin(T * 0.21 + a);
        const x = Math.cos(a) * radius * (0.3 + f.r), z = Math.sin(a) * radius * squash * (0.3 + f.r), y = f.y * radius * 0.34 + Math.sin(a * 2 + T * 0.5) * radius * 0.1;
        o.position.set(mid.x + x, mid.y + y, mid.z + z);
        o.rotation.set(0, Math.atan2(-Math.cos(a) * squash, -Math.sin(a)), Math.cos(a * 2 + T * 0.5) * 0.18 + Math.sin(T * 3 + f.j) * 0.03);
        this.warp?.(o, i);   // đàn né ngón tay (react)
        o.scale.setScalar(size * f.s); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
        const flash = Math.pow(Math.max(0, Math.sin(a - T * 1.1 + f.y * 1.5)), 14) * light;
        mesh.setColorAt(i, c.setScalar(0.55 + flash * 2.6));
        if (dp) dp.setXYZ(i, o.position.x, o.position.y - size * 0.1, o.position.z);
      }
      if (dp) dp.needsUpdate = true;
      mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
    },
    dispose() { mesh.removeFromParent(); mesh.geometry.dispose(); mat.dispose(); dots?.geometry.dispose(); dots?.material.dispose(); }
  };
}
// đàn tôm/amphipod: chấm cong tí hon giật nhẹ trong đèn tàu, sát đáy
export function makeSwarm(THREE, { count, center, radius, size, floorAt }) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xc0a488, roughness: 0.55, emissive: 0x3a2a1c });
  const mesh = instanced(THREE, shrimpGeometry(), mat, count), o = new THREE.Object3D(), pos = [];
  const bugs = Array.from({ length: count }, () => ({ x: rnd(-1, 1), y: Math.random(), z: rnd(-1, 1), j: rnd(0, 6.28), w: rnd(0.6, 1.6), s: rnd(0.6, 1.25) }));
  return {
    mesh, center, pos, tris: count * (mesh.geometry.attributes.position.count / 3), calls: 1,
    update(dt, t, still) {
      const T = t * (still ? 0.08 : 1);
      bugs.forEach((b, i) => {
        const hop = Math.pow(Math.abs(Math.sin(T * b.w + b.j)), 8);
        o.position.set(center.x + b.x * radius + Math.sin(T * 0.3 * b.w + b.j) * radius * 0.2, center.y + b.y * b.y * radius * 0.7 - radius * 0.25 + hop * 0.04,
          center.z + b.z * radius * 0.7 + Math.cos(T * 0.23 * b.w + b.j) * radius * 0.15);
        const f = floorAt(o.position.x, o.position.z); if (f != null) o.position.y = Math.max(o.position.y, f + size);
        o.rotation.set(Math.sin(T * b.w + b.j) * 0.6, b.j + T * 0.25 * (b.w - 1), Math.sin(T * 0.7 + b.j) * 0.5 + hop * 0.5);
        this.warp?.(o, i);
        o.scale.setScalar(size * b.s); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
        (pos[i] ||= new THREE.Vector3()).copy(o.position);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
    dispose() { mesh.removeFromParent(); mesh.geometry.dispose(); mat.dispose(); }
  };
}
