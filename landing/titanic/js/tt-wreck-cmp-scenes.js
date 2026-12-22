// So sánh 1912/2026 — Mũi tàu, Chân vịt/bánh lái, Đài chỉ huy. Mỗi hàm trả {a: nhóm 1912, b: nhóm 2026, cam}. Toạ độ mô hình tàu (m, mực nước y = 0, +x mũi).
import { GLTFLoader } from '../lib/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../lib/libs/meshopt_decoder.module.js';
import { loadHull, splitHull, sampleSurface } from './tt-wreck-model.js';
import { rustMat } from './tt-wreck-mat.js';
import { buildProps } from './tt-wreck-props.js';
import { rng } from './tt-wreck-debris.js';

const MODELS = new URL('../models/', import.meta.url).href;
const mud = (T, y, x = 0) => { const m = new T.Mesh(new T.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#4a4338', roughness: 1 })); m.position.set(x, y, 0);
  return m; };
const water = (T, y, color, x = 0) => { const m = new T.Mesh(new T.PlaneGeometry(2500, 2500).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color, roughness: 0.25, metalness: 0.1 }));
  m.position.set(x, y, 0); return m; };
function rusticles(T, grp, n, seed, near, rad = 1) {
  const items = sampleSurface(T, grp, n, rng(seed), near[0], near[1]), g = new T.ConeGeometry(1, 1, 5, 1, true).rotateX(Math.PI).translate(0, -0.5, 0);
  const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: '#5a2a10', roughness: 1, side: T.DoubleSide }), items.length), D = new T.Object3D(), r = rng(seed + 1);
  items.forEach((it, i) => { const len = 0.4 + Math.pow(r(), 2) * 3.6; D.position.copy(it.p); D.rotation.set((r() - 0.5) * 0.25, r() * 6, 0); D.scale.set((0.05 + r() * 0.12) * rad, len,
    (0.05 + r() * 0.12) * rad); D.updateMatrix(); m.setMatrixAt(i, D.matrix); });
  m.frustumCulled = false; return m;
}
export async function buildBow(T, q) {
  const parts = await loadHull(T), A = new T.Group(), B = new T.Group();
  A.add(splitHull(T, parts, 'clean', { minX: -40 }), water(T, 0.02, '#1f5f86', 100));
  const bow = splitHull(T, parts, 'bow'); B.add(bow, mud(T, -2.2, 100), rusticles(T, bow, q.mobile ? 500 : 1100, 21, [-5, 140]));
  return { a: A, b: B, cam: { pos: [184, 26, 50], look: [112, 12, 0], sway: 0.08, fov: 56 }, sea: true, bgA: '#a9cbe6' };
}
export async function buildProps2(T, q) {
  const parts = await loadHull(T), A = new T.Group(), B = new T.Group();
  A.add(splitHull(T, parts, 'clean', { minX: -140, maxX: -88 }), buildProps(T, 'clean'));
  const floor = new T.Mesh(new T.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#8b8d90', roughness: 0.9 })); floor.position.set(-120, -11.2, 0); A.add(floor);
  const st = splitHull(T, parts, 'stern'); B.add(st, buildProps(T, 'wreck'), mud(T, -7.2, -120), rusticles(T, st, q.mobile ? 260 : 600, 33, [-140, -80]));
  return { a: A, b: B, cam: { pos: [-166, 1.5, -44], look: [-124, -4.5, 0], sway: 0.08, fov: 58 }, sea: false, bgA: '#b9c4cd' };
}
export async function buildBridge(T, q) {
  const g = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(MODELS + 'bridge-helm.glb'), A = new T.Group(), B = new T.Group();
  A.add(g.scene);
  const teak = new T.MeshStandardMaterial({ color: '#7b5a35', roughness: 0.7 }), paint = new T.MeshStandardMaterial({ color: '#e8e4da', roughness: 0.6 });
  const bx = (w, h, d, m, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
  A.add(bx(9, 0.2, 7, teak, 80.5, 16.9, 0.6), bx(9, 3.2, 0.3, paint, 80.5, 18.6, -2.9), bx(0.3, 1.1, 7, paint, 84.6, 17.5, 0.6), bx(0.3, 0.9, 7, paint, 84.6, 20.0, 0.6), ...[-2.7, 0.6,
    3.9].map((z) => bx(0.3, 3.2, 0.5, paint, 84.6, 18.6, z)), bx(9, 0.25, 7, teak, 80.5, 20.5, 0.6));
  const wr = g.scene.clone(true); wr.traverse((o) => { if (o.isMesh) { const nm = o.material.name || ''; o.material = rustMat(T, o.material,
    { brass: /brass/i.test(nm) || /Telegraph|Helm/.test(nm), holes: false, part: 'plain' }); } });
  B.add(wr, mud(T, 16.5, 80));
  const plate = new T.Mesh(new T.BoxGeometry(5, 0.14, 3.5), rustMat(T, { color: new T.Color('#666') }, { holes: true })); plate.position.set(80.6, 16.95, 0.2); plate.rotation.set(0.05, 0.3,
    0.04); B.add(plate);
  const r = rng(5), cg = new T.ConeGeometry(1, 1, 5, 1, true).rotateX(Math.PI).translate(0, -0.5, 0), cm = new T.InstancedMesh(cg, new T.MeshStandardMaterial({ color: '#5a2a10', roughness: 1,
    side: T.DoubleSide }), 90), D = new T.Object3D();
  for (let i = 0; i < 90; i++) { D.position.set(80.6 + (r() - 0.5) * 4, 16.9 + r() * 1.6, 0.6 + (r() - 0.5) * 3); D.rotation.set((r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3);
    D.scale.set(0.02 + r() * 0.04, 0.15 + r() * 0.5, 0.02 + r() * 0.04); D.updateMatrix(); cm.setMatrixAt(i, D.matrix); }
  B.add(cm);
  return { a: A, b: B, cam: { pos: [76.4, 19.7, 3.4], look: [82, 18.2, 0.6], sway: 0.07, fov: 62 }, sea: true, bgA: '#a9cbe6' };
}
