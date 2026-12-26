// Cây thật từ .glb (CC BY) làm nền: cổ thụ xa (nhân bản), chuối rừng, dương xỉ + lá lớn (InstancedMesh). Nạp một lần khi vào trang, đặt theo bề rộng màn hình (fit).
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';
import { loadGLB, makeModel, staticGeometry } from '../../kham-pha/engine/fauna/kp-gltf.js';

const rnd = (a, b) => a + Math.random() * (b - a), BASE = 'models/';
const cloneG = (gltf) => ({ scene: gltf.scene.clone(true), animations: [] });
function instanced(gltf, forward, n, place, tint) {
  const sg = staticGeometry(gltf, forward); if (!sg) return null;
  const mat = new THREE.MeshLambertMaterial({ map: sg.map, color: tint || 0xffffff, side: THREE.DoubleSide, alphaTest: 0.4 }), im = new THREE.InstancedMesh(sg.geometry, mat, n);
  const b = sg.geometry.boundingBox, half = (b.max.y - b.min.y) / 2, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color(), list = [];
  for (let i = 0; i < n; i++) { const s = place(i); list.push(s); im.setColorAt(i, col.setHSL(rnd(0.22, 0.32), rnd(0.4, 0.6), rnd(0.42, 0.6))); }
  const fit = (half_w) => list.forEach((s, i) => { m4.compose(new THREE.Vector3(s.fx * half_w, s.y ?? half * s.k, s.z), q.setFromEuler(e.set(s.rx || 0, s.ry, s.rz || 0)), new THREE.Vector3(s.k, s.k, s.k));
    im.setMatrixAt(i, m4); im.instanceMatrix.needsUpdate = true; });
  im.frustumCulled = false; return { im, fit, tris: sg.tris * n, n };
}
export async function createPlants(scene, meta, quality, stats) {
  const mob = quality.mobile, fits = [], cuts = [], load = (id) => loadGLB(BASE + meta[id].file).catch(() => null), [tree, fern, leaf, banana] = await Promise.all(['cay-co-thu',
    'cay-duong-xi', 'cay-la-lon', 'cay-chuoi-rung'].map(load));
  let tris = 0;
  if (tree) {   // cổ thụ xa: cao 26–42 m, rải sau thân chính
    const n = mob ? 2 : 6;
    for (let i = 0; i < n; i++) {
      const m = makeModel(cloneG(tree), { forward: meta['cay-co-thu'].forward }), H = rnd(26, 42), z = -rnd(9, 20), fx = (i / (n - 1) - 0.5) * 2 * rnd(0.85, 1.15);
      m.holder.scale.setScalar(H); m.holder.rotation.y = rnd(0, 6.28); scene.add(m.holder); tris += m.tris;
      fits.push((w) => { m.holder.position.set(fx * Math.max(w * 1.8, 14) + 2, (H * m.size.y) / 2 - 0.5, z); }); cuts.push((d) => { m.holder.visible = i < n - d; });
    }
  }
  if (banana) {
    const n = mob ? 3 : 5;
    for (let i = 0; i < n; i++) {
      const m = makeModel(cloneG(banana), { forward: meta['cay-chuoi-rung'].forward }), H = rnd(4, 6), side = i % 2 ? 1 : -1, fx = side * rnd(0.75, 1.15), z = rnd(-4, 3.5);
      m.holder.scale.setScalar(H); m.holder.rotation.y = rnd(0, 6.28); scene.add(m.holder); tris += m.tris;
      fits.push((w) => { m.holder.position.set(fx * w, (H * m.size.y) / 2, z); });
    }
  }
  const mk = (gltf, id, n, kmin, kmax, zmin, zmax) => { if (!gltf) return;
    const r = instanced(gltf, meta[id].forward, n, () => ({ fx: rnd(-1.2, 1.2), z: rnd(zmin, zmax), ry: rnd(0, 6.28), k: rnd(kmin, kmax) })); if (!r) return;
    scene.add(r.im); fits.push((w) => r.fit(w)); cuts.push((d) => { r.im.count = Math.max(3, Math.round(r.n * (1 - 0.25 * d))); }); tris += r.tris; };
  mk(fern, 'cay-duong-xi', mob ? 12 : 30, 0.6, 1.1, -3, 8);
  mk(leaf, 'cay-la-lon', mob ? 8 : 20, 0.7, 1.4, -4, 7);
  // lá tán thật (glb lá lớn) treo ở các tầng cao, sau cành: thay cho khối đa giác xanh
  if (leaf) {
    const n = mob ? 14 : 30, r = instanced(leaf, meta['cay-la-lon'].forward, n, (i) => ({ fx: rnd(-1.15, 1.15), y: rnd(13, 58), z: -rnd(2, 8), ry: rnd(0, 6.28), rx: rnd(-0.7, 0.7), rz: rnd(-0.7, 0.7), k: rnd(2.2, 4.2) }));
    if (r) { scene.add(r.im); fits.push((w) => r.fit(w)); cuts.push((d) => { r.im.count = Math.max(4, Math.round(r.n * (1 - 0.3 * d))); }); tris += r.tris; }
  }
  if (stats) stats.plantTris = tris;
  return { fit: (halfW) => fits.forEach((f) => f(halfW)), degrade: (d) => cuts.forEach((c) => c(d)), tris };
}
