// Bãi vật dụng dựng bằng khối thủ tục nhỏ, bố trí theo MÔ TẢ công khai của NOAA/Ballard (giày, tách, đĩa, chai, bồn tắm, than, nồi hơi, mảnh thép); kích thước ước tính, không phải bản quét.
// Không có hình hài cốt: nơi giày nằm cạnh nhau chỉ là đôi giày. Danh mục và mức chắc chắn: data/wreck.json (objects).
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { rustMat } from './tt-wreck-mat.js';

const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
export const rng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const paint = (g, hex, THREE) => { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g.index ? g.toNonIndexed() : g; };
const geos = (THREE) => {
  const T = THREE, M = (g, x = 0, y = 0, z = 0) => { g.translate(x, y, z); return g; };
  const shoe = mergeGeometries([paint(M(new T.BoxGeometry(0.27, 0.025, 0.095), 0, 0.012, 0), '#1c1612', T), paint(M(new T.BoxGeometry(0.17, 0.06, 0.085), -0.03, 0.055, 0), '#2a2018', T),
    paint(M(new T.BoxGeometry(0.06, 0.025, 0.09), -0.11, 0.0, 0), '#14100c', T), paint(M(new T.BoxGeometry(0.07, 0.04, 0.08), 0.08, 0.04, 0), '#241b14', T)]);
  const cupP = [[0, 0], [0.032, 0], [0.04, 0.01], [0.05, 0.07], [0.047, 0.075], [0.0, 0.01]].map(([x, y]) => new T.Vector2(x, y));
  const cup = mergeGeometries([paint(new T.LatheGeometry(cupP, 10), '#cfc7b4', T), paint(M(new T.TorusGeometry(0.02, 0.006, 5, 8, Math.PI).rotateZ(-Math.PI / 2), 0.06, 0.04, 0), '#cfc7b4', T)]);
  const plate = paint(new T.LatheGeometry([[0, 0], [0.07, 0], [0.12, 0.018], [0.125, 0.02], [0.0, 0.004]].map(([x, y]) => new T.Vector2(x, y)), 12), '#d2cab8', T);
  const bottle = paint(new T.LatheGeometry([[0, 0], [0.04, 0], [0.042, 0.04], [0.04, 0.17], [0.018, 0.21], [0.016, 0.26], [0.02, 0.265], [0.0, 0.265]].map(([x, y]) => new T.Vector2(x, y)), 8),
    '#1f3a2a', T);
  const coal = paint(new T.DodecahedronGeometry(0.07, 0), '#0e0e10', T);
  return { shoe, cup, plate, bottle, coal };
};
export function buildDebris(THREE, q, seed = 7) {
  const r = rng(seed), g = new THREE.Group(), G = geos(THREE), D = new THREE.Object3D(), spots = {};
  const std = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0.05 });
  const inst = (geo, n, place) => {
    const m = new THREE.InstancedMesh(geo, std, n);
    for (let i = 0; i < n; i++) { place(D, i); D.updateMatrix(); m.setMatrixAt(i, D.matrix); }
    m.instanceMatrix.needsUpdate = true; m.frustumCulled = false; g.add(m); return m;
  };
  const gx = () => (r() + r() + r() - 1.5) * 2, F = { x: -260, z: 50, sx: 105, sz: 55 };
  const fieldXZ = () => [F.x + gx() * F.sx * 0.6, F.z + gx() * F.sz * 0.6];
  const k = q.mobile ? 0.6 : 1, sz = (n) => Math.round(n * k);
  const nShoe = sz(36);                                                                 // đôi giày: 2 chiếc nằm cạnh nhau, hướng gần song song
  inst(G.shoe, nShoe * 2, (d, i) => { if (i % 2 === 0) { d.userData = { x: 0, z: 0, a: 0 }; const [x, z] = fieldXZ(); d.userData = { x, z, a: r() * 6.28 }; } const u = d.userData;
    d.position.set(u.x + (i % 2) * 0.17 * Math.cos(u.a + 1.57), 0.0, u.z + (i % 2) * 0.17 * Math.sin(u.a + 1.57)); d.rotation.set((r() - 0.5) * 0.2, u.a + (r() - 0.5) * 0.25, (r() - 0.5) * 0.15);
    d.scale.setScalar(1); });
  inst(G.cup, sz(34), (d) => { const [x, z] = fieldXZ(); d.position.set(x, 0, z); d.rotation.set(r() < 0.35 ? Math.PI / 2 : 0, r() * 6.28, 0); d.scale.setScalar(0.9 + r() * 0.3); });
  inst(G.plate, sz(52), (d) => { const [x, z] = fieldXZ(); d.position.set(x, 0.0, z); d.rotation.set((r() - 0.5) * 0.3, r() * 6.28, (r() - 0.5) * 0.3); d.scale.setScalar(0.8 + r() * 0.5); });
  inst(G.bottle, sz(40), (d) => { const [x, z] = fieldXZ(); d.position.set(x, 0.035, z); d.rotation.set(Math.PI / 2 * (r() < 0.8 ? 1 : 0), 0, r() * 6.28); d.scale.setScalar(1); });
  inst(G.coal, sz(420), (d) => { const [x, z] = [F.x + gx() * F.sx * 0.9, F.z + gx() * F.sz * 1.1]; d.position.set(x, 0.02, z); d.rotation.set(r() * 6, r() * 6, r() * 6);
    d.scale.set(0.5 + r() * 1.3, 0.5 + r(), 0.5 + r() * 1.3); });
  const bt = new THREE.Group();                                                          // bồn tắm: vỏ sứ + lòng tối + 4 chân, nằm nghiêng (hạng nhất có bồn riêng)
  const porc = new THREE.MeshStandardMaterial({ color: '#a8a496', roughness: 0.8 });
  bt.add(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.55, 0.78), porc), at(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.3, 0.6), new THREE.MeshStandardMaterial({ color: '#17140f', roughness: 1 })),
    0, 0.2, 0));
  [[-0.7, -0.3], [0.7, -0.3], [-0.7, 0.3], [0.7, 0.3]].forEach(([x, z]) => bt.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.16, 6), porc), x, -0.33, z)));
  bt.position.set(F.x + 6, 0.35, F.z - 3); bt.rotation.set(0.12, 0.7, 0.28); g.add(bt); spots.bathtub = bt.position.clone();
  const steel = rustMat(THREE, { color: new THREE.Color('#777') }, { holes: false });                  // mảnh thép, ống, nồi hơi
  const plateG = new THREE.BoxGeometry(1, 0.12, 1), pipeG = new THREE.CylinderGeometry(0.18, 0.18, 1, 7), boilerG = new THREE.CylinderGeometry(2.35, 2.35, 5.4, 14);
  inst(plateG, sz(70), (d) => { const x = -60 - r() * 420, z = (r() - 0.5) * 140; d.position.set(x, 0.3 + r() * 0.6, z); d.rotation.set((r() - 0.5) * 0.7, r() * 6.28, (r() - 0.5) * 0.7);
    d.scale.set(2 + r() * 9, 1, 1.5 + r() * 6); }).material = steel;
  inst(pipeG, sz(30), (d) => { d.position.set(-40 - r() * 360, 0.35, (r() - 0.5) * 120); d.rotation.set(Math.PI / 2, r() * 6.28, (r() - 0.5) * 0.2); d.scale.set(1, 3 + r() * 12, 1);
    d.rotation.order = 'YXZ'; }).material = steel;
  const nb = 6, boil = inst(boilerG, nb, (d, i) => { d.position.set(-70 - r() * 160, 1.3, (r() - 0.5) * 70); d.rotation.set(Math.PI / 2, 0, r() * 6.28); d.rotation.order = 'ZXY';
    d.scale.setScalar(1); }); boil.material = steel;
  return { group: g, spots: { field: new THREE.Vector3(F.x, 0, F.z), bathtub: spots.bathtub, boiler: new THREE.Vector3(-110, 1.3, 0) }, steel };
}
