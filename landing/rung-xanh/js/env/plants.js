// Tầng thấp: dương xỉ và lá to (mô hình quét, InstancedMesh), cây non và cọ thân gỗ dựng từ tấm lá, lá dây leo, lá trên cành và tán phía sau.
import { rng, placer } from './util.js';
import { cardBands, makeLeafMaterial, CELL } from './cards.js';
import { groundAt } from './ground.js';
import { woodBuffer } from './wood.js';
import { PERCHES } from './perch.js';

export function createPlants(THREE, scene, A, quality, trees) {
  const mob = quality.mobile, R = rng(123), set = placer(THREE), col = new THREE.Color(), group = new THREE.Group(); scene.add(group);
  const meshes = [];
  // mô hình quét: rải theo vành quanh chỗ con vật, chừa lối giữa
  const scatter = (list, n, kmin, kmax, tint) => list.forEach((v, j) => {
    const m = new THREE.MeshLambertMaterial({ map: v.map, color: tint, side: THREE.DoubleSide, alphaTest: 0.35 }); m.userData.leaf = true;
    const c = Math.max(1, Math.round(n / list.length)), im = new THREE.InstancedMesh(v.geo, m, c);
    for (let i = 0; i < c; i++) {
      const front = i % 5 === 0, side = (i + j) % 2 ? 1 : -1, x = side * (front ? R(2.6, 6) : R(1.2, 13)), z = front ? R(3, 6) : Math.abs(x) < 3.5 ? R(-10, -3) : R(-10, 2);
      const k = R(kmin, kmax) * (front ? 0.75 : 1);
      set(im, i, x, groundAt(x, z) - 0.05, z, R(-0.12, 0.12), R(0, 6.28), R(-0.12, 0.12), k); im.setColorAt(i, col.setRGB(R(0.75, 1.15), R(0.85, 1.2), R(0.6, 0.95)));
    }
    im.userData.full = c; im.computeBoundingSphere(); im.userData.band = [-10, 8]; group.add(im); meshes.push(im);
  });
  scatter(A.models.fern.slice(0, mob ? 3 : 4), mob ? 18 : 44, 1.5, 3.1, 0xc8e0a0);
  scatter(A.models.broad.slice(0, mob ? 2 : 4), mob ? 12 : 26, 1.1, 2.4, 0xb4d890);

  const leafMat = makeLeafMaterial(THREE, A.leaves), cards = cardBands(THREE, group, leafMat);
  const tint = (lo = 0.65, hi = 1.15) => { const k = R(lo, hi); return [k * R(0.85, 1.15), k, k * R(0.7, 1)]; };
  // cây bụi và cọ (tầng bụi): thân mảnh + vương miện lá dài toả tròn
  const stems = woodBuffer(THREE);
  const palms = mob ? 14 : 26;
  for (let i = 0; i < palms; i++) {
    const side = i % 2 ? 1 : -1, z = R(-11, -2.2), x = side * R(z > -5 ? 3 : 0.8, 11), h = R(1.6, 5.6), lean = R(-0.5, 0.5);
    const top = new THREE.Vector3(x + lean, h, z);
    stems.tube((u) => new THREE.Vector3(x + lean * u * u, groundAt(x, z) - 0.2 + (h + 0.2) * u, z), (u) => 0.11 - u * 0.05, 7, 6, { uRep: 1, vScale: 0.5 });
    const n = 9, big = R(1.5, 2.7);
    for (let k = 0; k < n; k++) cards.add(top.x, top.y, top.z, R(0.75, 1.45), (k / n) * 6.28 + R(-0.3, 0.3), 0, big * R(0.8, 1.1), i % 3 ? CELL.lance : CELL.blade, tint());
  }
  group.add(new THREE.Mesh(stems.build(), trees.bark));
  // tầng bụi: phiến lá to (chuối rừng, ráy) vươn cao 2–6 m ở hai bên chủ thể
  for (let i = 0; i < (mob ? 22 : 44); i++) {
    const side = i % 2 ? 1 : -1, z = i % 4 < 2 ? R(-3.4, -1.6) : R(-8, -4), x = side * R(z > -3.5 ? 2.4 : 1, 8), y = R(1.3, 3.3);
    stems.tube((u) => new THREE.Vector3(x, groundAt(x, z) - 0.2 + (y + 0.2) * u, z), (u) => 0.11 - u * 0.05, 5, 6, { uRep: 1, vScale: 0.5 });
    for (let k = 0; k < 4; k++) cards.add(x, y, z,
      R(0.25, 1.1), k * 1.6 + R(-0.5, 0.5), R(-0.5, 0.5), R(1.2, 2.3), k % 3 ? CELL.blade : CELL.heart, tint(0.6, 1.05));
  }
  // dương xỉ thân gỗ: nét riêng của tầng bụi, vương miện lá dương xỉ ở 2–5 m
  const fern = A.models.fern[0];
  if (fern) {
    const n = mob ? 7 : 14, m = new THREE.MeshLambertMaterial({ map: fern.map, color: 0xd4e8a8, side: THREE.DoubleSide, alphaTest: 0.35 }); m.userData.leaf = true;
    const im = new THREE.InstancedMesh(fern.geo, m, n);
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1, z = i < 4 ? R(-3.6, -2) : R(-9, -5), x = side * (i < 4 ? R(2, 3.6) : R(0.8, 9)), h = R(4.1, 5.7);
      stems.tube((u) => new THREE.Vector3(x + Math.sin(u * 3) * 0.12, groundAt(x, z) - 0.2 + (h + 0.3) * u, z), (u) => 0.2 - u * 0.07, 7, 7, { uRep: 1, vScale: 0.6 });
      const k = R(3.4, 4.6); set(im, i, x, h - k * 0.1, z, R(-0.1, 0.1), R(0, 6.28), R(-0.1, 0.1), k); im.setColorAt(i, col.setRGB(R(0.8, 1.15), R(0.9, 1.2), R(0.6, 0.9)));
    }
    im.computeBoundingSphere(); im.userData.band = [-10, 8]; group.add(im); meshes.push(im);
  }
  // cành non sát đất
  for (let i = 0; i < (mob ? 70 : 180); i++) {
    const side = i % 2 ? 1 : -1, z = R(-12, 1), x = side * R(z > -3 ? 2.8 : 0.5, 13);
    for (let k = 0; k < 3; k++) cards.add(x, groundAt(x, z) - 0.1, z, R(-0.5, 0.35), R(-1.2, 1.2), R(-0.7, 0.7), R(0.55, 1.5), [CELL.broad, CELL.heart, CELL.lance][i % 3], tint(0.55, 1));
  }
  // chùm lá ở đầu cành (đi theo thân)
  const tipCards = cardBands(THREE, trees.group, leafMat);
  trees.tips.forEach(({ p }, i) => {
    const n = mob ? 7 : 11, cell = [CELL.broad, CELL.lance, CELL.clump][i % 3];
    for (let k = 0; k < n; k++) {
      const x = p.x + R(-0.8, 0.8), y = p.y + R(-0.3, 0.8), z = p.z + R(-0.8, 0.35);
      tipCards.add(x, y, Math.min(z, p.z > -0.6 ? -0.55 : z), R(-0.9, 0.9), R(-0.9, 0.9), R(-2.4, 2.4), R(0.7, 1.5), cell, tint(0.7, 1.2));
    }
  });
  // cây sống bám (ổ lá) ở chạc cành
  PERCHES.forEach((y, i) => { for (let k = 0; k < 10; k++) tipCards.add(1.15 + R(-0.2, 0.3), y - 0.25, -0.65, R(-0.5, 0.9), R(-2.4, 2.4), R(-1.2, 1.2), R(0.6, 1.15),
    i % 2 ? CELL.blade : CELL.lance, tint(0.6, 1)); });
  // lá mọc dọc dây leo
  trees.vines.forEach(({ curve }, i) => {
    if (i % 3 === 2) return;
    for (let k = 0; k < 7; k += 1) { const q = curve.getPoint(0.08 + k * 0.13); tipCards.add(q.x, q.y + 0.4, q.z + 0.03, 0, R(-0.8, 0.8), Math.PI + R(-0.3, 0.3), R(0.7, 1.15),
      CELL.vine, tint(0.6, 1.1)); }
  });
  // tán phía sau, từng cụm theo băng cao: dày ở dưới tán và trong tán
  const density = (y) => (y < 5 ? 0.35 : y < 15 ? 0.34 : y < 34 ? 1.25 : 0);
  const clumps = mob ? 210 : 420, limbs = new Map();
  for (let i = 0; i < clumps; i++) {
    const y = R(3.5, 34); if (R(0, 1.25) > density(y)) continue;
    const z = R(-19, -3.5), side = i % 2 ? 1 : -1, x = side * R(0, 6 - z * 0.75), cell = [CELL.clump, CELL.broad, CELL.lance, CELL.heart, CELL.clump][i % 5];
    // cành đỡ chùm lá: vươn ra từ phía ngoài, chìm dần vào sương (không để chùm lá lơ lửng)
    const from = new THREE.Vector3(x + side * R(2.5, 5), y - R(1, 3), z - R(0.8, 2)), to = new THREE.Vector3(x, y, z), mid = from.clone().lerp(to, 0.5); mid.y += R(0.3, 1);
    const arm = new THREE.QuadraticBezierCurve3(from, mid, to), band = Math.floor(y / 12);
    if (!limbs.has(band)) limbs.set(band, woodBuffer(THREE));
    limbs.get(band).tube((t) => arm.getPoint(t), (t) => 0.13 * (1 - t * 0.8), 5, 4, { uRep: 1 });
    for (let k = 0; k < 7; k++) cards.add(x + R(-1.1, 1.1), y + R(-0.8, 0.8), z + R(-0.6, 0.6), R(-0.8, 0.8), R(-1, 1), R(-3.14, 3.14), R(1, 2.1), cell, tint(0.5, 1.15));
  }
  // mái lá rủ từ trên xuống ở hai mép (khung cho chủ thể)
  for (let y = 7; y < 34; y += 3.1) for (const side of [-1, 1]) for (let k = 0; k < 5; k++) {
    cards.add(side * R(4.2, 8), y + R(-1, 1), R(-4, -1.8), R(-0.6, 0.6), R(-0.8, 0.8), Math.PI + side * R(0, 1.1), R(1, 1.9), k % 2 ? CELL.lance : CELL.broad, tint(0.5, 0.95));
  }
  for (const [k, w] of limbs) { const m = new THREE.Mesh(w.build(), trees.bark); m.userData.band = [k * 12 - 5, k * 12 + 15]; group.add(m); meshes.push(m); }
  meshes.push(...cards.build(), ...tipCards.build());
  return { group, meshes, leafMat };
}
