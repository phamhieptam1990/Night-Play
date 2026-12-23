// Chi tiết thượng tầng RMS Carpathia (W6) theo ảnh lịch sử docs/titanic-ref/carpathia-*.jpg (Malta, New York, mạn trái): hàng cửa sổ boong dạo và boong thuyền, ống thông gió cổ ngỗng,
// cột cẩu chống (samson post), cầu mở hai bên có mái, giá xuồng có cần quay, và đường nối tấm tôn + đinh tán nhẹ trên thân. Tỉ lệ vẫn là ƯỚC TÍNH từ ảnh (bản tái dựng minh hoạ).
import * as THREE from 'three';

const WHITE = '#e4e0d3', WIN = '#1b2230', DARK = '#232833', VENT = '#d9d4c6', VENT_IN = '#171a20', SEAM = '#0e1014';
export function addDetail(K, { dm, deckY, L, low }) {
  const T1 = dm + 3.3, T2 = T1 + 3.1, cyl = new THREE.CylinderGeometry(1, 1, 1, 8), cone = new THREE.CylinderGeometry(0.62, 0.42, 1, 8);
  const win = (x0, x1, step, y, zs, h = 0.95, w = 1.05) => { for (let x = x0; x <= x1; x += step) for (const s of zs) K.box(w, h, 0.12, WIN, x, y, s); };
  win(-30, 40, 2.3, dm + 1.25, [-5.58, 5.58], 1.0, 1.1);                                              // cửa sổ nhà boong dạo (hai mạn)
  if (!low) win(-26, 25, 2.6, T1 + 1.1, [-5.78, 5.78], 0.95, 1.1);                                    // nhà boong thuyền
  K.box(0.12, 1.2, 6.2, WIN, 42.3, T2 + 0.7, 0); K.box(0.12, 1.0, 3.8, WIN, 40.75, T2 + 3.3, 0); K.box(0.12, 1.4, 11, WIN, 43.55, T1 + 0.9, 0);       // mặt trước buồng lái: dải cửa sổ nhiều tầng
  // cánh cầu: mái che + tay vịn
  for (const s of [-1, 1]) { K.box(5.5, 0.12, 0.3, DARK, 40, T2 - 0.1, s * 9.7); K.box(0.12, 1.0, 0.12, DARK, 42.7, T2 + 0.4, s * 9.7); K.box(4, 0.1, 3,
    WHITE, 40, T2 + 1.6, s * 8.6); }
  const vents = [[-36, 3.2, 'a'], [-22, -4.6, 'a'], [-12, 4.6, 'a'], [0, -4.8, 'a'], [8, 4.8, 'a'], [30, -4.6, 'a'], [34, 4.6, 'a'], [46, -4, 'a'], [-12, 2.6, 'b'], [4, -2.6, 'b'], [-20, -2.8, 'b']];
  vents.forEach(([x, z, lv], i) => {                                                                  // ống thông gió cổ ngỗng: thân trụ + cổ cong ngang + miệng loe quay ra sau
    const y = lv === 'a' ? dm + 0.1 : T1 + 0.1, h = 2 + (i % 3) * 0.35;
    K.add(cyl, VENT, x, y + h / 2, z, 0, 0, 0, 0.42, h, 0.42);
    K.add(cyl, VENT, x - 0.35, y + h, z, 0, 0, Math.PI / 2, 0.38, 0.9, 0.38);
    K.add(cone, VENT_IN, x - 0.95, y + h - 0.1, z, 0, 0, Math.PI / 2 * 1.2, 1, 0.5, 1);
  });
  // cột cẩu đôi (samson post)
  [[62, 0], [-46, 0]].forEach(([x]) => { for (const s of [-1, 1]) K.add(cyl, WHITE, x, dm + 3.2, s * 1.8, 0, 0, 0, 0.34, 6.4, 0.34); K.box(0.4, 0.4, 4.2,
    WHITE, x, dm + 6.2, 0); });
  // cần quay xuồng (davit)
  if (!low) for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const x = -23 + i * 6; K.box(0.14, 0.14, 1.5, DARK, x, T2 + 1.15, s * 5.5); K.box(0.12,
    1.6, 0.12, DARK, x - 1.8, T2 + 0.1, s * 5.9); }
  K.box(0.8, 5.4, 0.8, '#3a3a3a', 20.4, T2 + 1.2, 0);                                                    // ống hơi + còi sau ống khói
}
// đường nối tấm tôn (ngang/đứng) và đinh tán trên thân; dùng cùng công thức mặt cắt với hullGeo
export function hullSeams({ deckY, prof, xOf, N, L, B, low }) {
  const seg = [], dot = [], hp = (u) => B * prof(u);
  const ring = (y, f) => { for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const u0 = (xOf(i) + L / 2) / L, u1 = (xOf(i + 1) + L / 2) / L; seg.push(xOf(i),
    y, s * hp(u0) * f * 1.003, xOf(i + 1), y, s * hp(u1) * f * 1.003); } };
  [4, 6.6, 9].forEach((y) => ring(y, 1));                                                              // dải tôn ngang
  // mối nối đứng
  for (let x = -L / 2 + 4; x < L / 2 - 4; x += 6.3) { const u = (x + L / 2) / L, d = deckY(u); for (const s of [-1, 1]) seg.push(x, 0.6, s * hp(u) * 1.003,
    x, d - 0.4, s * hp(u) * 1.003); }
  if (!low) for (let x = -L / 2 + 3; x < L / 2 - 3; x += 1.8) { const u = (x + L / 2) / L; for (const s of [-1, 1]) for (const y of [4.1, 6.7, 9.1]) dot.push(x, y, s * hp(u) * 1.006); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
  const g = new THREE.Group(); g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: SEAM, transparent: true, opacity: 0.28 })));
  if (dot.length) { const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(dot, 3)); g.add(new THREE.Points(dg,
    new THREE.PointsMaterial({ color: '#15171c', size: 1.1, sizeAttenuation: false, transparent: true, opacity: 0.55 }))); }
  return g;
}
