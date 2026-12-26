// Chặng 3: hoá tôm con (PL): lật lại, sấp bụng xuống, bám đáy và cành giá thể.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { plGeo, critterMat } from './critter.js';
import { U, patch, rng, smooth } from './shared.js';
import { mudTex } from './tex.js';

export function branch(points, r0, mat) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const g = new THREE.TubeGeometry(curve, 60, r0, 9, false), p = g.attributes.position, uv = g.attributes.uv, v = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const t = uv.getX(i);
    curve.getPointAt(t, c); v.fromBufferAttribute(p, i).sub(c);
    v.multiplyScalar((1 - t * 0.6) * (1 + Math.sin(t * 53 + uv.getY(i) * 19) * 0.09 + Math.sin(t * 17) * 0.1)).add(c);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return { mesh: new THREE.Mesh(g, mat), curve };
}

export function* makePL(fade) {
  const group = new THREE.Group(), r = rng(53), mat = critterMat(fade);
  const mud = mudTex(23, '#574d30');
  mud.repeat.set(4, 3);
  yield;
  const bedG = new THREE.PlaneGeometry(22, 16, 80, 60).rotateX(-Math.PI / 2), bp = bedG.attributes.position;
  const hAt = (x, z) => Math.sin(x * 1.1 + Math.sin(z)) * 0.08 + Math.sin(z * 1.7 + x * 0.6) * 0.06 - Math.max(0, -z - 3) * 0.02;
  for (let i = 0; i < bp.count; i++) bp.setY(i, hAt(bp.getX(i), bp.getZ(i) - 2));
  bedG.computeVertexNormals();
  const bed = new THREE.Mesh(bedG, patch(new THREE.MeshStandardMaterial({ map: mud, bumpMap: mud, bumpScale: 3, roughness: 0.95, color: 0x8e8c70 }), fade, { key: 'bed', rim: 0, caustic: 0.45, tint: true }));
  bed.position.set(0, -1.25, -2);
  group.add(bed);
  yield;
  const bark = mudTex(61, '#3c2c16');
  bark.repeat.set(5, 2);
  const wood = patch(new THREE.MeshStandardMaterial({ map: bark, bumpMap: bark, bumpScale: 4, roughness: 0.85 }), fade, { key: 'wood', rim: 0.35, caustic: 0.8 });
  const main = branch([[-3.6, -1.3, -0.7], [-1.5, -0.83, -0.05], [0, -0.76, 0.12], [1.3, -0.84, -0.1], [2.8, -0.45, -1.1], [4, 0.2, -2.2]], 0.15, wood);
  group.add(main.mesh,
    branch([[1.2, -0.86, -0.15], [1.9, -0.2, -0.7], [2.1, 0.55, -1.2]], 0.07, wood).mesh,
    branch([[-1.4, -0.86, -0.1], [-2.0, -0.55, -0.9], [-2.9, -0.45, -1.6]], 0.08, wood).mesh,
    branch([[-0.4, -1.3, -2.4], [0.8, -0.7, -2.8], [2.6, -0.9, -3.4]], 0.14, wood).mesh);

  yield;
  const hero = new THREE.Mesh(plGeo(true), mat);
  hero.scale.setScalar(2.2); hero.renderOrder = 2;
  yield;
  const N = 84, many = new THREE.InstancedMesh(plGeo(false), mat, N);
  many.frustumCulled = false; many.renderOrder = 1;
  const items = [], v = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const s = 0.24 + r() * 0.2, a = { s, yaw: r() * 6.28, ph: r() * 6.28, speed: 0.05 + r() * 0.1, swim: false };
    if (i < 16) {
      main.curve.getPointAt(0.05 + r() * 0.9, v);
      a.x = v.x; a.y = v.y + 0.14 * (1 - 0.4) + 0.26 * s; a.z = v.z;
      if (Math.abs(a.x) < 1.2) a.x += a.x < 0 ? -1.3 : 1.3, a.y -= 0.2;
    } else if (i < 66) {
      a.x = (r() - 0.5) * 9; a.z = 1.2 - r() * 6.5; a.y = -1.25 + hAt(a.x, a.z) + 0.27 * s;
    } else {
      a.swim = true; a.x = (r() - 0.5) * 8; a.z = -1.5 - r() * 5; a.y = -0.4 + r() * 2.2;
    }
    items.push(a);
  }
  group.add(many, hero);
  const d = new THREE.Object3D();
  return {
    group,
    update(dt, p, show, portrait) {
      const t = U.uTime.value;
      for (let i = 0; i < N; i++) {
        const a = items[i], step = Math.sin(t * a.speed * 6 + a.ph);
        d.position.set(a.x + step * (a.swim ? 0.4 : 0.07) * Math.cos(a.yaw), a.y + (a.swim ? Math.sin(t * 0.9 + a.ph) * 0.12 : 0), a.z - step * 0.07 * Math.sin(a.yaw));
        d.rotation.set(0, a.yaw, a.swim ? Math.sin(t + a.ph) * 0.2 : 0);
        d.scale.setScalar(a.s); d.updateMatrix(); many.setMatrixAt(i, d.matrix);
      }
      many.instanceMatrix.needsUpdate = true;
      // lật: từ bơi ngửa (giống ấu trùng) sang sấp bụng bám cành
      const flip = 1 - smooth(2.55, 2.98, p);
      hero.position.set(0.1 + Math.sin(t * 0.21) * 0.08, -0.08 + flip * 0.65 + Math.sin(t * 1.7) * 0.008, 0.18);
      hero.rotation.set(flip * Math.PI + Math.sin(t * 0.7) * 0.02, Math.PI + (portrait ? 0.72 : 0.42) + Math.sin(t * 0.19) * 0.12, -flip * 0.5 - 0.03, 'YZX');
    },
  };
}
