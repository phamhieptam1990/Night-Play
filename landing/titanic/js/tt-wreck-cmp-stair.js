// So sánh 1912/2026 — Cầu thang lớn (dựng thủ tục, minh hoạ theo mô tả: gỗ sồi, mái vòm kính, đồng hồ; 2026: gỗ mục, còn khung kim loại và khoảng trống). Toạ độ m, mặt sàn y = 0.
import { rustMat } from './tt-wreck-mat.js';
import { rng } from './tt-wreck-debris.js';

const box = (T, w, h, d, mat, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return m; };
export function buildStair(T, q) {
  const A = new T.Group(), B = new T.Group(), r = rng(3);
  const oak = new T.MeshStandardMaterial({ color: '#4d2c15', roughness: 0.5 }), gold = new T.MeshStandardMaterial({ color: '#c9a24a', metalness: 0.8, roughness: 0.35 }),
    iron = new T.MeshStandardMaterial({ color: '#17140f', roughness: 0.5, metalness: 0.6 });
  const carpet = new T.MeshStandardMaterial({ color: '#561a1d', roughness: 0.95 }), marble = new T.MeshStandardMaterial({ color: '#cfc7b6', roughness: 0.4 });
  const glow = new T.MeshBasicMaterial({ color: '#fff0c8' }), dome = new T.MeshBasicMaterial({ color: '#9fd0ff', transparent: true, opacity: 0.9, side: T.DoubleSide });
  const rust = rustMat(T, { color: new T.Color('#777') }, { holes: false }), rustD = rustMat(T, { color: new T.Color('#555') }, { holes: true });
  const N = 16, rise = 3.2, run = 0.34, sx0 = -7;
  // ---- 1912 ----
  A.add(box(T, 20, 0.2, 17, carpet, 0, -0.1, 0), box(T, 0.4, 14, 17, oak, 9.7, 5.5, 0), box(T, 20, 0.4, 0.4, oak, 0, 0.1, -8.3));
  [-8.2, 8.2].forEach((z) => A.add(box(T, 20, 14, 0.4, oak, 0, 6, z)));
  for (let k = 0; k < 6; k++) [-8, 8].forEach((z) => A.add(box(T, 0.5, 14, 0.5, gold, -8 + k * 3.4, 6, z * 0.985)));
  [-1, 1].forEach((sg) => {                                                           // hai vế thang lên chiếu nghỉ phía sau
    for (let i = 0; i < N; i++) A.add(box(T, run + 0.02, 0.16, 3.2, i % 4 ? carpet : marble, sx0 + i * run * 1.8, (i + 1) * (rise / N), sg * 5.2));
    for (let i = 0; i < N; i += 1) A.add(box(T, 0.04, 0.95, 0.04, iron, sx0 + i * run * 1.8, (i + 1) * (rise / N) + 0.5, sg * 6.85));
    A.add(box(T, N * run * 1.8, 0.06, 0.08, gold, sx0 + (N - 1) * run * 0.9, rise / 2 + 1, sg * 6.85).rotateZ(Math.atan(rise / (N * run * 1.8))));
  });
  A.add(box(T, 2.6, 0.3, 16, marble, 8.3, rise, 0), box(T, 0.12, 1, 15, iron, 7.1, rise + 0.5, 0));
  const clock = new T.Mesh(new T.CircleGeometry(0.9, 24), glow); clock.position.set(9.45, 6.2, 0); clock.rotation.y = -Math.PI / 2; A.add(clock, new T.Mesh(new T.TorusGeometry(0.95, 0.07, 6, 24),
    gold).translateX(9.45).translateY(6.2).rotateY(Math.PI / 2));
  const ring = new T.Mesh(new T.TorusGeometry(6.2, 0.2, 8, 36), gold); ring.rotation.x = Math.PI / 2; ring.position.set(0, 12.4, 0); const glass = new T.Mesh(new T.CircleGeometry(6.1, 28), dome);
    glass.rotation.x = Math.PI / 2; glass.position.set(0, 12.55, 0); A.add(ring, glass);
  for (let i = 0; i < 9; i++) { const l = new T.Mesh(new T.SphereGeometry(0.2, 8, 6), glow); l.position.set(Math.cos(i * 0.7) * 0.9, 9.6 + (i % 3) * 0.25, Math.sin(i * 0.7) * 0.9); A.add(l); }
  [[-2, 6, 0], [6, 4.5, -5], [6, 4.5, 5]].forEach(([x, y, z]) => { const l = new T.PointLight('#ffb866', 14, 30, 1.4); l.position.set(x, y, z); A.add(l); });
  // ---- 2026 ----
  B.add(box(T, 24, 0.5, 20, new T.MeshStandardMaterial({ color: '#3d362d', roughness: 1 }), 0, -0.3, 0));
  [-8, 8].forEach((z) => [-7, -1, 5, 9.5].forEach((x) => B.add(box(T, 0.55, 14.4, 0.55, rust, x, 6.9, z))));         // cột thép còn lại
  [-1, 1].forEach((sg) => {
    [-0.7, 0.7].forEach((o) => { const st = box(T, N * run * 1.8 + 0.4, 0.18, 0.22, rust, sx0 + (N - 1) * run * 0.9, rise / 2 + 0.2, sg * 5.2 + o * 2.0);
      st.rotation.z = Math.atan(rise / (N * run * 1.8)); B.add(st); });
    for (let i = 0; i < N; i += 2) if (r() < 0.42) B.add(box(T, 0.5, 0.06, 0.4, rust, sx0 + i * run * 1.8, (i + 1) * (rise / N) - 0.1, sg * 5.2 + (r() - 0.5) * 3));
    for (let i = 0; i < N; i++) if (r() < 0.3) { const p = box(T, 0.04, 0.95, 0.04, rust, sx0 + i * run * 1.8, (i + 1) * (rise / N) + 0.4, sg * 6.85);
      p.rotation.set((r() - 0.5) * 0.8, 0, (r() - 0.5) * 0.8); B.add(p); }
  });
  // dầm gãy lơ lửng
  [[3.2, 10.8, 0], [-4, 12.2, 6], [-5, 11.6, -5]].forEach(([x, y, z], i) => { const b = box(T, 7 + i, 0.3, 0.3, rustD, x, y, z); b.rotation.set(0.1 * i, i * 0.6, 0.18); B.add(b); });
  const rg = new T.ConeGeometry(0.06, 1, 5, 1, true).rotateX(Math.PI).translate(0, -0.5, 0), rm = new T.MeshStandardMaterial({ color: '#5a2a10', roughness: 1, side: T.DoubleSide });
  const rs = new T.InstancedMesh(rg, rm, q.mobile ? 160 : 300), D = new T.Object3D();
  for (let i = 0; i < rs.count; i++) {                                              // nhũ gỉ: nửa treo dầm trần, nửa dọc tường
    const hi = r() < 0.5, wall = [-8, 8][i % 2] * 0.97;
    D.position.set(hi ? (r() - 0.5) * 18 : (r() - 0.5) * 18, hi ? 10.5 + r() * 2 : 4 + r() * 10, hi ? (r() - 0.5) * 14 : wall);
    D.scale.set(1 + r(), 0.5 + r() * 2.6, 1 + r()); D.updateMatrix(); rs.setMatrixAt(i, D.matrix);
  }
  B.add(rs);
  return { a: A, b: B, cam: { pos: [-9.6, 1.7, 0], look: [3, 5.2, 0], sway: 0.05, fov: 76 }, ambB: 0.45, sea: false, bgA: '#1d130c' };
}
