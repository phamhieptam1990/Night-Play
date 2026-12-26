// Nền rừng: đất lá mục (ảnh quét + pháp tuyến), lá rụng nổi khối, nấm, khúc gỗ đổ, đá rêu, rễ bò. Khoảng giữa (chỗ con vật đi) phẳng ở y = 0.
import { rng, noise, placer } from './util.js';
import { cardGeometry, makeLeafMaterial, CELL } from './cards.js';
import { woodBuffer, knot } from './wood.js';

const flat = (x, z) => Math.min(1, Math.max(0, Math.max(Math.abs(x) - 7, -z - 3, z - 5) / 5));
export const groundAt = (x, z) => flat(x, z) * (noise(x * 0.17 + 3, z * 0.17) * 2.4 + noise(x * 0.6, z * 0.6) * 0.5 - 0.9);

export function createGround(THREE, scene, A, quality, trees) {
  const mob = quality.mobile, R = rng(77), set = placer(THREE), col = new THREE.Color(), group = new THREE.Group(); scene.add(group);
  const g = new THREE.PlaneGeometry(90, 70, mob ? 46 : 72, mob ? 40 : 60); g.rotateX(-Math.PI / 2); g.translate(0, 0, -22);
  const p = g.attributes.position, uv = g.attributes.uv, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i); p.setY(i, groundAt(x, z)); uv.setXY(i, x / 5.5, -z / 5.5);
    const k = 0.55 + noise(x * 0.3, z * 0.3) * 0.75; c.set([k, k * (0.94 + noise(x * 0.12 + 7, z * 0.12) * 0.16), k * 0.88], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals();
  const soilMat = new THREE.MeshLambertMaterial({ map: A.soil, normalMap: A.soilN, vertexColors: true, color: 0xb4ac9e }); soilMat.normalScale.set(1.8, 1.8);
  group.add(new THREE.Mesh(g, soilMat));
  // lá rụng nằm nghiêng ngả, chụm ở tiền cảnh
  const litterMat = makeLeafMaterial(THREE, A.leaves); litterMat.userData.leaf = false;
  const NL = mob ? 420 : 1100, lg = cardGeometry(THREE, 0.35), cells = new Float32Array(NL), lit = new THREE.InstancedMesh(lg, litterMat, NL);
  const tints = [[1.1, 0.95, 0.7], [0.9, 0.62, 0.4], [1.5, 1.2, 0.55], [0.7, 0.55, 0.42], [1, 1, 1]];
  for (let i = 0; i < NL; i++) {
    const near = i < NL * 0.65, x = R(-1, 1) * (near ? 7 : 16), z = near ? R(-3, 7) : R(-12, 2), k = R(0.22, 0.55);
    set(lit, i, x, groundAt(x, z) + R(0.02, 0.09), z, -Math.PI / 2 + R(-0.3, 0.3), R(0, 6.28), R(-0.3, 0.3), k);
    cells[i] = R() < 0.82 ? CELL.dead : R() < 0.5 ? CELL.blade : CELL.litter; lit.setColorAt(i, col.setRGB(...tints[Math.floor(R(0, 4.99))]));
  }
  lg.setAttribute('aCell', new THREE.InstancedBufferAttribute(cells, 1)); group.add(lit);
  // nấm: cuống + mũ, mọc thành cụm quanh rễ và khúc gỗ
  const prof = [[0.001, 0], [0.13, 0], [0.09, 0.45], [0.1, 0.62], [0.46, 0.58], [0.5, 0.66], [0.4, 0.82], [0.2, 0.93], [0.001, 0.97]].map(([x, y]) => new THREE.Vector2(x, y));
  const shroomMat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x000000 }), NS = 36, shroom = new THREE.InstancedMesh(new THREE.LatheGeometry(prof, 9), shroomMat, NS);
  const spots = [[-2.6, 2.4], [2.7, 1.6], [-1.2, 3.4], [3.6, -1.4], [-4.2, 0.6]];
  for (let i = 0; i < NS; i++) {
    const [sx, sz] = spots[i % spots.length], t = R(0, 6.28), d = R(0, 0.55) * R(0.3, 1), x = sx + Math.cos(t) * d, z = sz + Math.sin(t) * d, k = R(0.07, 0.3) * (1 - d * 0.7);
    set(shroom, i, x, groundAt(x, z), z, R(-0.25, 0.25), R(0, 6.28), R(-0.25, 0.25), k, k * R(0.8, 1.5), k);
    shroom.setColorAt(i, col.set([0xa8743c, 0xcfc2a0, 0x8a4a30, 0xab9060][i % spots.length % 4]).multiplyScalar(R(0.7, 1.15)));
  }
  group.add(shroom);
  // đá rêu và khúc gỗ đổ (mô hình quét)
  const scan = (list, places, moss) => list.forEach((v, n) => {
    const mine = places.filter((_, i) => i % list.length === n); if (!mine.length) return;
    const mat = new THREE.MeshLambertMaterial({ map: v.map, color: 0xd8d2c0 }); mat.userData.moss = moss ? A.moss : null;
    const m = new THREE.InstancedMesh(v.geo, mat, mine.length);
    mine.forEach(([x, z, ry, k, rz = 0], i) => set(m, i, x, groundAt(x, z) - k * 0.04, z, 0, ry, rz, k)); group.add(m);
  });
  scan(A.models.rocks.slice(0, 3), [[-3.6, 3.2, 1, 1.1], [4.2, 0.4, 2.4, 1.7], [-6, -3, 4, 2.4], [6.4, -5, 0.4, 2.8], [2.6, 4.6, 3, 0.55], [-2.4, 5.2, 5, 0.4],
    [8.5, 1, 1.5, 2], [-9, -8, 2, 3.4], [1.2, -7, 0.8, 1.6]], true);
  scan(A.models.log.slice(0, 1), [[4.6, -3.2, 0.35, 6.5], [-7, -9, 2.6, 8]], true);
  // rễ bò ngoằn ngoèo từ gốc cây (đi theo thân khi đổi bề rộng màn hình)
  const w = woodBuffer(THREE);
  for (let i = 0; i < 9; i++) {
    const a = [0.2, 0.8, 1.35, 1.9, 2.6, 3.3, 4.2, 5.2, 5.9][i], len = R(2.5, 5.5), ph = R(0, 6);
    w.tube((u) => { const d = 1.2 + u * len, b = a + Math.sin(u * 5 + ph) * 0.16;
      return new THREE.Vector3(Math.cos(b) * d, 0.26 * (1 - u) * (1 - u) + Math.sin(u * 9 + ph) * 0.05, Math.sin(b) * d - 0.25); },
    (u, ang) => R(0.93, 1) * (0.24 * (1 - u * 0.85)) * (1 + knot(ang, u * 6) * 0.4), 18, 7, { uRep: 1 });
  }
  const roots = new THREE.Mesh(w.build(), trees.bark); trees.group.add(roots);
  return { group, roots, shroomMat, litter: lit };
}
