// Năm giai đoạn ấu trùng, cùng tư thế bơi ngửa (đầu chúc xuống) và cùng tỷ lệ vẽ.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { larvaStageGeo } from './larva-geo.js';
import { glassMat } from './mat.js';

// tiLe: cỡ hình so với giai đoạn XI. mm chỉ ghi nơi FAO có số (mới nở < 2 mm, XI và PL khoảng 7,7 mm)
const STAGES = [
  { ma: 'I', tiLe: 0.26, mm: 'dưới 2', moTa: 'Mới nở (giai đoạn I): mắt dính sát đầu, đuôi hình tam giác rộng, chưa có chân bơi ở bụng',
    s: { cuong: false, rang: 0, chuy: 0.6, rau: 0.6, quat: false, telson: 0.11, dai: 0.1, chanBoi: 0, kep: false, bung: 0.86 } },
  { ma: 'IV', tiLe: 0.42, moTa: 'Giai đoạn IV: mắt có cuống, chuỳ có 2 răng, đã có chân đuôi hai nhánh mang lông',
    s: { cuong: true, rang: 2, chuy: 0.66, rau: 0.8, quat: true, telson: 0.08, dai: 0.12, chanBoi: 0, kep: false, bung: 0.94 } },
  { ma: 'VI', tiLe: 0.58, moTa: 'Giai đoạn VI: chân bơi ở bụng mới nhú, đuôi hẹp lại, râu dài thêm',
    s: { cuong: true, rang: 2, chuy: 0.68, rau: 1.05, quat: true, telson: 0.052, dai: 0.14, chanBoi: 1, kep: false, bung: 1 } },
  { ma: 'VIII', tiLe: 0.75, moTa: 'Giai đoạn VIII: chân bơi ở bụng hai nhánh có lông',
    s: { cuong: true, rang: 2, chuy: 0.7, rau: 1.35, quat: true, telson: 0.044, dai: 0.15, chanBoi: 3, kep: false, bung: 1.06 } },
  { ma: 'XI', tiLe: 1, mm: 'khoảng 7,7', moTa: 'Giai đoạn XI, sắp hoá tôm con: chuỳ nhiều răng, râu dài, hai đôi chân đầu có kẹp',
    s: { cuong: true, rang: 10, chuy: 0.76, rau: 1.8, quat: true, telson: 0.036, dai: 0.16, chanBoi: 3, kep: true, bung: 1.14 } },
];

function shoot(K, st) {
  const W = 2000, H = 2000, { scene } = K.stage(W, H);
  const m = new THREE.Mesh(larvaStageGeo(st.s), glassMat(0.12));
  const q = (axis, a) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...axis), a);
  m.quaternion.copy(q([0, 1, 0], Math.PI + 0.3)).multiply(q([0, 0, 1], -0.62)).multiply(q([1, 0, 0], Math.PI));
  scene.add(m); scene.updateMatrixWorld(true);
  const cam = K.camera(W, H, { hw: 1.15, hh: 1.15, pitch: 0.04, target: [0, 0, 0] });
  const P = (x, y, z) => m.localToWorld(new THREE.Vector3(x, y, z));
  const X = (x) => 0.05 - (0.05 - x) * st.s.bung;
  const points = { mat: P(st.s.cuong ? 0.45 : 0.37, 0.02, st.s.cuong ? 0.17 : 0.13), chuy: P(st.s.chuy - 0.06, 0.07, 0), rau: P(0.38 + 0.2 * st.s.rau, -0.035 - 0.2 * st.s.rau, 0.19),
    chanNguc: P(0.2, -0.24, 0.095), duoi: P(X(-0.55) - st.s.dai * 0.7, -0.085 - st.s.dai * 0.31, 0) };
  if (st.s.chanBoi) points.chanBoi = P(X(-0.2) - 0.03, st.s.chanBoi === 1 ? -0.03 : -0.1, 0.05);
  return K.finish(K.grab(scene, cam), { cam, points, out: 900, small: 420, kb: 110, kbS: 40, moTa: st.moTa,
    extra: { giaiDoan: st.ma, tiLe: st.tiLe, ...(st.mm ? { mm: st.mm } : {}) } });
}

export const items = {
  'au-trung': async (K) => Object.fromEntries(STAGES.map((st, i) => [`au-${i + 1}`, shoot(K, st)])),
};
