// So sánh 1912/2026 — Boong thuyền và Ống khói số 1 (dùng lại thân tàu hull-far.glb: bản sạch có ống khói, bản xác tàu bỏ ống khói và phủ rusticle). Toạ độ mô hình tàu (m, +x mũi).
import { loadHull, splitHull, sampleSurface } from './tt-wreck-model.js';
import { rng } from './tt-wreck-debris.js';

const mud = (T, y, x = 0) => { const m = new T.Mesh(new T.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#4a4338', roughness: 1 }));
  m.position.set(x, y, 0); return m; };
const sea = (T, y, x = 0) => { const m = new T.Mesh(new T.PlaneGeometry(2500, 2500).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#1f5f86', roughness: 0.25, metalness: 0.1 }));
  m.position.set(x, y, 0); return m; };
function rust(T, grp, n, seed, near) {
  const items = sampleSurface(T, grp, n, rng(seed), near[0], near[1]), g = new T.ConeGeometry(1, 1, 5, 1, true).rotateX(Math.PI).translate(0, -0.5, 0), r = rng(seed + 1);
  const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: '#5a2a10', roughness: 1, side: T.DoubleSide }), items.length), D = new T.Object3D();
  items.forEach((it, i) => { const len = 0.4 + Math.pow(r(), 2) * 3.2; D.position.copy(it.p); D.rotation.set((r() - 0.5) * 0.25, r() * 6, 0); D.scale.set(0.05 + r() * 0.1, len, 0.05 + r() * 0.1); D.updateMatrix(); m.setMatrixAt(i, D.matrix); });
  m.frustumCulled = false; return m;
}
async function deck(T, q, cam, range, seed) {
  const parts = await loadHull(T), A = new T.Group(), B = new T.Group();
  A.add(splitHull(T, parts, 'clean', { minX: range[0], maxX: range[1] }), sea(T, 0.02, 40));
  const bow = splitHull(T, parts, 'bow'); B.add(bow, mud(T, -2.2, 40), rust(T, bow, q.mobile ? 420 : 900, seed, range));
  return { a: A, b: B, cam, sea: true, bgA: '#a9cbe6' };
}
export const buildBoat = (T, q) => deck(T, q, { pos: [70, 45, 80], look: [45, 18, 0], sway: 0.08, fov: 58 }, [-10, 110], 41);
export const buildFunnel = (T, q) => deck(T, q, { pos: [110, 50, 75], look: [60, 28, 0], sway: 0.08, fov: 58 }, [-10, 110], 43);
