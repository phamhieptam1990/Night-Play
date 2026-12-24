// Cổ thụ chính (rễ bạnh, gờ dọc thân), cành ngang đúng độ cao chỗ đứng, cành con, dây leo, và các thân cây lùi dần vào sương.
import { woodBuffer, knot } from './wood.js';
import { PERCHES } from './perch.js';
import { rng, placer } from './util.js';

export function createTrees(THREE, scene, A, quality) {
  const mob = quality.mobile, R = rng(41), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const bark = new THREE.MeshLambertMaterial({ map: A.bark, normalMap: A.barkN, color: 0xd6cab8 }); bark.userData.moss = A.moss; bark.normalScale.set(1.6, 1.6);
  const group = new THREE.Group(), meshes = []; scene.add(group);
  const add = (w, parent = group, mat = bark) => { const m = new THREE.Mesh(w.build(), mat); parent.add(m); return m; };
  // thân chính: rễ bạnh là các gờ mỏng xoè dài sát đất
  const fins = [0.35, 1.35, 2.45, 3.6, 4.55, 5.6], trunk = woodBuffer(THREE);
  trunk.tube((u) => V(Math.sin(u * 9) * 0.14, u * 66 - 0.3, -0.25 - Math.sin(u * 5) * 0.1), (u, a, c) => {
    const y = Math.max(0, c.y), body = 1.2 - 0.55 * u + knot(a, c.y) * 0.16 + Math.abs(Math.sin(a * 5 + y * 0.12)) * 0.09;
    let root = 0;
    fins.forEach((f, i) => { const d = Math.max(0, Math.cos(a - f - Math.sin(y * 2 + i) * 0.09)); root = Math.max(root, Math.pow(d, 26) * (1.7 + (i % 3) * 0.55)); });
    return body + root * Math.exp(-y / 0.95) + 0.25 * Math.exp(-y / 0.5);
  }, mob ? 54 : 80, mob ? 44 : 64, { spacing: (u) => Math.pow(u, 1.7), uRep: 3, vScale: 0.3 });
  add(trunk);
  // cành: mặt trên đúng y = PERCHES ở đoạn con vật đứng (x cục bộ 2..9), mọc từ thân hơi chếch lên
  const tips = [];
  PERCHES.forEach((y, i) => {
    const w = woodBuffer(THREE);
    for (const s of [1, -1]) {
      const len = s > 0 ? 14 - (i % 3) : 6, r = (x) => Math.max(0.04, (s > 0 ? 0.55 : 0.36) * (1 - (x / (len + 0.5)) * 0.93));
      const at = (u) => {
        const x = u * len, bend = Math.max(0, x - 7.5);
        return V(s * (x + 0.45), y - r(x) - 0.85 * Math.exp(-x / 0.75) + bend * bend * (i % 2 ? 0.035 : -0.025), -0.05 - bend * 0.38 - (s < 0 ? x * 0.2 : 0));
      };
      w.tube(at, (u, a, c) => r(u * len) * (1 + knot(a, c.x * 0.7) * 0.2) + 0.34 * Math.exp(-u * len / 0.7), mob ? 18 : 28, mob ? 10 : 14, { uRep: 2 });
      tips.push({ p: at(1), y }, { p: at(0.62), y });
      // cành con vươn ra sau, mang lá
      for (let k = 0; k < 2; k++) {
        const u = 0.35 + k * 0.33 + R(-0.06, 0.06), from = at(u), end = from.clone().add(V(s * R(0.3, 1.6), R(0.5, 2.2), R(-2.6, -1.3)));
        const mid = from.clone().lerp(end, 0.5).add(V(0, R(0.1, 0.6), 0));
        const curve = new THREE.QuadraticBezierCurve3(from, mid, end);
        w.tube((t) => curve.getPoint(t), (t) => r(u * len) * 0.55 * (1 - t * 0.75), 7, 6, { uRep: 1 }); tips.push({ p: end, y });
      }
    }
    const m = add(w); m.userData.band = [y - 8, y + 8]; meshes.push(m);
  });
  // dây leo: thả từ cành xuống, võng nhẹ
  const vineMat = new THREE.MeshLambertMaterial({ color: 0xc4c0a0, map: A.bark }), vines = []; vineMat.userData.moss = A.moss;
  // dây xoắn, gợn không đều
  const wig = (c, t, ph) => c.getPoint(t).add(V(Math.sin(t * 23 + ph) * 0.09 + Math.sin(t * 9 + ph * 2) * 0.16, 0, Math.cos(t * 19 + ph) * 0.09));
  for (let b = 0; b < 5; b++) {
    const w = woodBuffer(THREE), y0 = b * 11 + 4;
    for (let k = 0; k < (mob ? 4 : 7); k++) {
      const x = k % 2 ? R(2.5, 9) : R(-3, 1.5), top = y0 + R(6, 11), z = R(-4.5, -0.9), r = R(0.02, 0.055), sway = R(-1.4, 1.4);
      const curve = new THREE.CatmullRomCurve3([V(x, top, z), V(x + sway * 0.7, top - 4, z + 0.3), V(x + sway, top - 7, z), V(x + sway * 0.3 + R(-1, 1), top - R(9, 13), z - 0.2)]);
      const ph = R(0, 6); w.tube((t) => wig(curve, t, ph), (t) => r * (1 + 0.35 * Math.sin(t * 40 + ph)), 34, 5, { uRep: 1 }); vines.push({ curve, y: top - 5, z });
    }
    // dây đu ngang giữa hai cành
    const a = V(R(-1, 0.5), y0 + 9, -1.6), c = V(R(8, 12), y0 + 7, -3), sag = new THREE.QuadraticBezierCurve3(a, V((a.x + c.x) / 2, y0 + 1.5, -2.6), c);
    w.tube((t) => wig(sag, t, b), (t) => 0.045 * (1 + 0.35 * Math.sin(t * 50)), 40, 5, { uRep: 1 });
    const m = add(w, group, vineMat); m.userData.band = [y0 - 6, y0 + 16]; meshes.push(m);
  }
  // thân cây xa: một hình học dùng chung
  const far = woodBuffer(THREE);
  far.tube((u) => V(Math.sin(u * 7) * 0.35, u * 64, Math.sin(u * 3) * 0.2), (u, a, c) => (1 - 0.55 * u) * (1 + knot(a, c.y * 0.5) * 0.25)
    + Math.pow(Math.max(0, Math.cos(a * 4)), 8) * 1.6 * Math.exp(-c.y / 1.4), 22, 10, { spacing: (u) => Math.pow(u, 1.6), uRep: 2, vScale: 0.25 });
  const N = mob ? 26 : 48, im = new THREE.InstancedMesh(far.build(), bark, N), set = placer(THREE), col = new THREE.Color(), bg = [];
  for (let i = 0; i < N; i++) {
    const z = i < N * 0.35 ? R(-13, -8) : R(-30, -14), side = i % 2 ? 1 : -1, x = side * R(z > -13 ? 3.6 : 1, z > -13 ? 14 : 24), k = R(0.22, 0.75) * (z < -14 ? 1.15 : 0.85);
    set(im, i, x, -0.2, z, R(-0.03, 0.03), R(0, 6.28), R(-0.05, 0.05), k, i % 4 === 0 ? R(0.3, 0.5) : R(0.6, 0.95), k);
    im.setColorAt(i, col.setScalar(R(0.55, 1))); bg.push({ x, z, k });
  }
  im.computeBoundingSphere(); scene.add(im);
  return { group, meshes, far: im, tips, vines, bg, bark, setX: (x) => { group.position.x = x; } };
}
