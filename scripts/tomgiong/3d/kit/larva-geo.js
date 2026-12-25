// Ấu trùng theo giai đoạn. Khác biệt lấy từ FAO 428, Phụ lục 1, Bảng 1 (mắt, chuỳ, râu, đuôi, chân bơi, chân ngực).
import { builder } from '/tomgionghuyhoang/js/tom3d/geo.js';

const ORANGE = [0.9, 0.38, 0.12, 0.95], GUT = [0.52, 0.2, 0.06, 0.95], EYE = [0.015, 0.02, 0.02, 1];

/** s: { cuong: mắt có cuống, rang: số răng lưng chuỳ, rau: độ dài râu, quat: có chân đuôi (uropod), telson: nửa bề rộng,
 *       chanBoi: 0 chưa có | 1 mới nhú | 2 hai nhánh có lông, kep: chân 1-2 có kẹp, bung: độ dài bụng } */
const AXIS = [[0.05, 0], [-0.1, 0.04], [-0.23, 0.065], [-0.35, 0.03], [-0.46, -0.03]];
function axisY(x) {
  const i = Math.max(1, AXIS.findIndex(([ax]) => ax <= x)), [a, ya] = AXIS[i - 1], [b, yb] = AXIS[i];
  return ya + ((x - a) / (b - a)) * (yb - ya);
}

export function larvaStageGeo(s) {
  const b = builder(), glass = [0.7, 0.8, 0.66, 0.3], limb = [0.72, 0.8, 0.62, 0.6];
  const L = s.bung, X = (x) => 0.05 - (0.05 - x) * L;
  b.tube([[0.2, 0.02, 0], [0.02, 0.01, 0], [X(-0.23), 0.062, 0], [X(-0.46), -0.03, 0]], 0.016, 0.007, GUT, undefined, 8, 20);
  b.ball([0.2, 0.02, 0], 0.052, [0.86, 0.58, 0.14, 0.85], [0, 0, 0], 2, 0.8);
  for (const [x, y] of [[0.33, -0.03], [-0.12, -0.005], [X(-0.46), -0.06], [0.09, -0.06]]) b.ball([x, y, 0], 0.018, ORANGE, [0, 0, 0], 1);
  b.loft([[0.02, 0.0, 0], [0.14, 0.035, 0], [0.28, 0.04, 0], [0.4, 0.02, 0]], (t) => { const k = Math.sin(Math.PI * (0.12 + t * 0.8)); return [0.1 * k, 0.082 * k]; }, () => glass, undefined, 24, 24);
  const tipY = 0.05 + s.rang * 0.003;
  b.tube([[0.34, 0.06, 0], [0.5, 0.078, 0], [s.chuy, tipY, 0]], 0.027, 0.003, [0.74, 0.62, 0.38, 0.86], undefined, 10, 18);
  for (let i = 0; i < s.rang; i++) {
    // răng mọc từ sống lưng chuỳ
    const x = 0.38 + i * (s.rang > 3 ? (s.chuy - 0.44) / s.rang : 0.08), u = (x - 0.34) / (s.chuy - 0.34), y = 0.078 + (tipY - 0.078) * Math.max(0, u - 0.4) / 0.6 + 0.012;
    b.tube([[x, y, 0], [x + 0.036, y + 0.034, 0]], 0.009, 0.001, [0.66, 0.46, 0.2, 0.95], undefined, 4, 3);
  }
  for (const z of [1, -1]) {
    // mắt: giai đoạn I dính sát đầu, từ giai đoạn II có cuống
    const e = s.cuong ? [0.445, 0.022, 0.118 * z] : [0.37, 0.022, 0.068 * z];
    if (s.cuong) b.tube([[0.34, 0.02, 0.035 * z], [0.42, 0.02, 0.09 * z]], 0.022, 0.028, glass, undefined, 8);
    b.ball(e, 0.066, EYE, [0, 0, 0], 3);
    b.ball([e[0] + 0.028, e[1] + 0.032, e[2] + 0.047 * z], 0.009, [0.9, 1, 0.85, 1], [0, 0, 0], 1);
    const k = s.rau;
    b.tube([[0.4, -0.01, 0.03 * z], [0.4 + 0.15 * k, -0.03 * k, 0.06 * z], [0.4 + 0.3 * k, -0.08 * k, 0.09 * z]], 0.009, 0.002, limb, undefined, 4, 14);
    b.tube([[0.38, -0.035, 0.035 * z], [0.38 + 0.12 * k, -0.035 - 0.08 * k, 0.11 * z], [0.38 + 0.2 * k, -0.035 - 0.2 * k, 0.19 * z]], 0.008, 0.002, limb, undefined, 4, 14);
    for (let i = 0; i < 5; i++) {
      const x = 0.31 - i * 0.062, knee = [x + 0.02, -0.16, 0.085 * z], end = [x + 0.1 - i * 0.04, -0.3 + i * 0.012, 0.1 * z];
      b.tube([[x, -0.06, 0.035 * z], knee, end], 0.012, 0.0035, limb, undefined, 6, 10);
      if (s.kep && i < 2) for (const d of [0.02, -0.02]) b.tube([end, [end[0] + 0.045 + d * 0.3, end[1] - 0.05, end[2] + d * z]], 0.008, 0.0012, [0.66, 0.5, 0.24, 0.9], undefined, 4, 3);
      const ex = [x - 0.09, -0.19, 0.19 * z];
      b.tube([[x, -0.085, 0.055 * z], ex], 0.007, 0.002, limb, undefined, 4, 4);
      for (let j = 0; j < 5; j++) {
        const u = 0.45 + j * 0.13, q = [x - 0.09 * u, -0.085 - 0.105 * u, (0.055 + 0.135 * u) * z];
        b.tube([q, [q[0] - 0.05, q[1] - 0.015 + j * 0.008, q[2] + 0.028 * z]], 0.0026, 0.0009, [0.8, 0.88, 0.66, 0.7], undefined, 3, 2);
      }
    }
    // chân bơi ở bụng (bụng quay xuống theo trục -y của hình)
    if (s.chanBoi) for (let i = 0; i < 5; i++) {
      // gốc chân bám mặt bụng: nội suy đường trục bụng
      const u0 = -0.04 - i * 0.08, x = X(u0), root = [x, axisY(u0) - 0.038, 0.024 * z];
      if (s.chanBoi === 1) { b.tube([root, [x - 0.015, root[1] - 0.035, 0.032 * z], [x - 0.035, root[1] - 0.062, 0.038 * z]], 0.019, 0.011, [0.72, 0.8, 0.56, 0.75], undefined, 10, 8);
        b.ball([x - 0.035, root[1] - 0.062, 0.038 * z], 0.011, [0.72, 0.8, 0.56, 0.75], [0, 0, 0], 2); continue; }
      for (const dx of [-0.075, -0.02]) {
        const tip = [x + dx, root[1] - 0.13, 0.062 * z];
        b.leaf(root, tip, [0.018, 0, 0], [0.7, 0.78, 0.55, 0.65]);
        if (s.chanBoi === 3) for (let j = 1; j < 6; j++) { const u = 0.4 + j * 0.12, q = root.map((v, n) => v + (tip[n] - v) * u); b.tube([q, [q[0] - 0.04, q[1] - 0.022, q[2]]], 0.0022, 0.0008,
          limb, undefined, 3, 2); }
      }
    }
  }
  const ab = [[0.05, 0.0, 0], [X(-0.1), 0.04, 0], [X(-0.23), 0.065, 0], [X(-0.35), 0.03, 0], [X(-0.46), -0.03, 0], [X(-0.55), -0.085, 0]];
  b.loft(ab, (t) => { const r = (0.058 - 0.032 * t) * (1 - 0.2 * Math.pow(Math.abs(Math.sin(t * Math.PI * 6)), 8)); return [r, r * 0.82]; }, () => glass, undefined, 20, 60);
  // telson: rộng hình tam giác lúc mới nở, hẹp và dài dần
  const t0 = [X(-0.55), -0.085, 0], len = s.dai;
  for (const k of [-1, -0.5, 0, 0.5, 1]) b.leaf(t0, [t0[0] - len, -0.085 - len * 0.45, k * s.telson], [0, 0.006, s.telson * 0.36], [0.72, 0.8, 0.6, 0.55]);
  for (const k of [-1, -0.6, -0.2, 0.2, 0.6, 1]) b.tube([[t0[0] - len * 0.95, -0.085 - len * 0.43, k * s.telson], [t0[0] - len - 0.05, -0.085 - len * 0.62, k * s.telson * 1.25]], 0.0025, 0.0008,
    limb, undefined, 3, 2);
  if (s.quat) for (const z of [1, -1]) {
    b.leaf(t0, [t0[0] - 0.14, -0.13, (s.telson + 0.07) * z], [0.012, 0.004, 0.028], [0.74, 0.78, 0.5, 0.7]);
    b.leaf(t0, [t0[0] - 0.1, -0.11, (s.telson + 0.12) * z], [0.012, 0.004, 0.022], [0.74, 0.78, 0.5, 0.7]);
    b.ball([t0[0] - 0.11, -0.12, (s.telson + 0.05) * z], 0.014, ORANGE, [0, 0, 0], 1);
  }
  return b.build();
}
