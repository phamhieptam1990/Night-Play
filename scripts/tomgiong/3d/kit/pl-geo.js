// Tôm con (PL) chi tiết cao cho cận cảnh, chọn được ruột đầy / đứt quãng và độ cong đuôi. Đầu hướng +x, lưng +y.
// FAO 428: trong, vùng đầu cam hồng nhạt; bơi và bò như tôm lớn.
import { builder } from '/tomgionghuyhoang/js/tom3d/geo.js';
import * as THREE from '/vu-tru/lib/three.module.min.js';

const EYE = [0.015, 0.02, 0.02, 1], GUT = [0.66, 0.3, 0.05, 0.98], ORANGE = [0.86, 0.36, 0.12, 0.95];

export function plGeoK({ day = true, lod = 1, gon = false } = {}) {
  const b = builder(), hi = lod > 0;
  const glass = [0.66, 0.74, 0.6, 0.21], head = gon ? [0.7, 0.66, 0.56, 0.26] : [0.86, 0.62, 0.46, 0.28], limb = [0.66, 0.72, 0.54, gon ? 0.42 : 0.66];
  const stripe = gon ? glass : [0.42, 0.28, 0.11, 0.6], chan = gon ? 0.5 : 1;   // chan: hệ số dài và dày của chân
  // nội tạng vẽ trước để nhìn xuyên qua vỏ
  const path = new THREE.CatmullRomCurve3([[0.2, 0.035, 0], [0.06, 0.02, 0], [-0.1, 0.035, 0], [-0.25, 0.055, 0], [-0.39, 0.018, 0], [-0.53, -0.048, 0]].map((p) => new THREE.Vector3(...p)));
  const part = (u0, u1, r0, r1, c) => b.tube([0, 0.25, 0.5, 0.75, 1].map((t) => path.getPoint(u0 + (u1 - u0) * t).toArray()), r0, r1, c, undefined, hi ? 10 : 4, hi ? 16 : 4);
  if (day) {
    part(0, 1, gon ? 0.014 : 0.022, gon ? 0.009 : 0.012, gon ? [0.5, 0.25, 0.08, 1] : GUT);
    for (let i = 0; i < 16 && hi && !gon; i++) b.ball(path.getPoint(0.04 + i * 0.058).toArray(), 0.0235 - i * 0.0007, i % 2 ? GUT : [0.56, 0.26, 0.04, 0.98], [0, 0, 0], 1);
    b.ball([0.215, 0.012, 0], gon ? 0.038 : 0.062, gon ? [0.62, 0.3, 0.1, 1] : [0.82, 0.42, 0.05, 0.96], [0, 0, 0], 2, 0.76);
  } else {
    // ruột đứt quãng: vài khúc mảnh rời nhau, gan tuỵ nhỏ và nhạt
    for (const [u0, u1] of [[0.05, 0.14], [0.34, 0.41], [0.63, 0.67], [0.86, 0.92]]) part(u0, u1, 0.008, 0.006, GUT);
    b.ball([0.215, 0.012, 0], 0.03, [0.7, 0.55, 0.3, 0.6], [0, 0, 0], 2, 0.76);
  }
  for (const [x, y, z] of [[0.31, 0.045, 0.06], [0.16, 0.08, 0.04], [0.08, -0.025, 0.06], [-0.12, 0.08, 0.035], [-0.26, 0.012, 0.045], [-0.43, -0.022, 0.028], [0.25, -0.042, 0.055]].slice(gon ? 7 : 0)) {
    for (const s of [1, -1]) b.ball([x, y, z * s], 0.0075, [0.58, 0.2, 0.04, 0.9], [0, 0, 0], 1);
  }
  const sides = hi ? 28 : 7;
  const banded = (t, a) => { const v = Math.abs(Math.sin(a)); if ((v > 0.985) || (v > 0.55 && v < 0.62 && Math.cos(a) > 0)) return stripe; const k = Math.min(1, Math.max(0, (t - 0.25) / 0.45));
    return glass.map((g, i) => g + (head[i] - g) * k); };
  b.loft([[-0.02, 0.0, 0], [0.12, 0.03, 0], [0.28, 0.035, 0], [0.42, 0.025, 0]], (t) => { const k = Math.sin(Math.PI * (0.22 + t * 0.64)); return [0.098 * k, 0.072 * k]; }, banded, undefined,
    sides, hi ? 36 : 6);
  b.loft([[0.38, 0.068, 0], [0.56, 0.076, 0], [0.76, 0.118, 0]], (t) => [0.031 * (1 - t) + 0.003, 0.009 * (1 - t) + 0.001], () => [0.7, 0.42, 0.18, 0.88], undefined, hi ? 10 : 4, hi ? 16 : 5);
  if (hi) for (let i = 0; i < 9; i++) { const x = 0.42 + i * 0.033, up = Math.max(0, i - 5) * 0.008; b.tube([[x, 0.097 - i * 0.0013 + up, 0], [x + 0.022, 0.116 + up, 0]], 0.0048, 0.0005, stripe,
    undefined, 4, 2); }
  for (const z of [1, -1]) {
    b.tube([[0.36, 0.045, 0.04 * z], [0.43, 0.05, 0.082 * z]], 0.018, 0.022, glass, undefined, hi ? 10 : 4);
    b.ball([0.448, 0.052, 0.102 * z], 0.044, EYE, [0, 0, 0], hi ? 4 : 1);
    if (hi) b.ball([0.468, 0.074, 0.138 * z], 0.0065, [0.95, 1, 0.9, 1], [0, 0, 0], 2);
    b.tube(gon ? [[0.44, 0.04, 0.03 * z], [0.7, 0.13 + 0.03 * z, 0.1 * z], [0.62, 0.3 + 0.05 * z, 0.2 * z], [0.15, 0.3 + 0.07 * z, 0.24 * z], [-0.45, 0.22 + 0.08 * z, 0.2 * z]]
      : [[0.41, 0.0, 0.05 * z], [0.6, -0.03, 0.16 * z], [0.45, 0.01, 0.36 * z], [0.0, 0.06, 0.4 * z], [-0.55, 0.05, 0.33 * z]], 0.0062, 0.0013, limb, undefined, hi ? 5 : 3, hi ? 70 : 10);
    b.tube([[0.43, 0.035, 0.03 * z], [0.62, 0.1, 0.07 * z], [0.82, 0.19, 0.1 * z]], 0.0068, 0.0012, limb, undefined, 4, hi ? 20 : 5);
    b.tube([[0.43, 0.025, 0.03 * z], [0.62, 0.05, 0.11 * z], [0.74, 0.05, 0.2 * z]], 0.006, 0.0012, limb, undefined, 4, hi ? 20 : 5);
    for (let i = 0; i < 5; i++) {
      const x = 0.34 - i * 0.07, long = i === 1;
      const knee = [x + (long ? 0.15 : 0.08 - i * 0.012), long ? -0.1 : -0.112, (0.085 + i * 0.006) * z];
      const end = [x + (long ? 0.34 : 0.15 - i * 0.025), long ? -0.13 : -0.158, (0.1 + i * 0.007) * z];
      for (const q of [knee, end]) { q[0] = x + (q[0] - x) * chan; q[1] = -0.07 + (q[1] + 0.07) * chan; }
      b.tube([[x, -0.07, 0.04 * z], knee, end], (long ? 0.014 : 0.011) * chan, (long ? 0.009 : 0.003) * chan, limb, undefined, hi ? 8 : 3, hi ? 18 : 4);
      if (hi && !gon) b.ball(knee, long ? 0.013 : 0.009, limb, [0, 0, 0], 1);
      if (long && !gon) for (const dy of [0.014, -0.014]) b.tube([end, [end[0] + 0.07, end[1] + dy - 0.012, end[2]]], 0.006, 0.001, [0.6, 0.48, 0.24, 0.85], undefined, 4, 3);
    }
    for (let i = 0; i < 5; i++) {
      const x = -0.04 - i * 0.085, y = -0.035 + (i < 3 ? i * 0.012 : 0.036 - (i - 2) * 0.03);
      if (gon) { b.leaf([x, y - 0.03, 0.03 * z], [x - 0.06, y - 0.062, 0.035 * z], [0.005, -0.006, 0], limb); continue; }
      b.leaf([x, y - 0.035, 0.03 * z], [x - 0.108, y - 0.092, 0.042 * z], [0.0095, -0.01, 0], limb);
      if (hi) for (let k = 1; k < 6; k++) { const u = k / 6, q = [x - 0.1 * u, y - 0.035 - 0.055 * u, (0.03 + 0.012 * u) * z]; b.tube([q, [q[0] - 0.03, q[1] - 0.006, q[2]]], 0.0018, 0.0006,
        limb, undefined, 3, 2); }
    }
  }
  const ab = [[0.02, 0.0, 0], [-0.13, 0.045, 0], [-0.27, 0.055, 0], [-0.38, 0.015, 0], [-0.47, -0.035, 0], [-0.55, -0.055, 0]];
  b.loft(ab, (t) => { const r = (0.087 - 0.056 * t) * (1 - 0.14 * Math.pow(Math.abs(Math.sin(t * Math.PI * 6)), 6)); return gon ? [r * 0.8, r * 0.62] : [r, r * 0.76]; },
    (t, a) => (Math.abs(Math.sin(t * Math.PI * 6)) < 0.13 && !gon ? [0.56, 0.5, 0.28, 0.5] : Math.cos(a) > 0.93 ? stripe : glass), undefined, sides, hi ? 84 : 12);
  for (const [z, w, len] of [[-0.14, 0.04, 0.17], [-0.06, 0.032, 0.18], [0, 0.018, 0.2], [0.06, 0.032, 0.18], [0.14, 0.04, 0.17]]) {
    // quạt đuôi xoè nghiêng để nhìn ngang vẫn thấy bản quạt
    b.leaf([-0.54, -0.055, z * 0.18], [-0.54 - len, -0.08 + z * 0.33, z * 0.7], [0, w * (gon ? 1.1 : 0.6), w * 0.7], [0.68, 0.66, 0.42, gon ? 0.85 : 0.55]);
    if (!gon) b.ball([-0.54 - len * 0.82, -0.076 + z * 0.27, z * 0.6], 0.01, ORANGE, [0, 0, 0], 1, 0.5);
  }
  return b.build();
}

/** cong phần đuôi (x < 0.05) lên (k>0) hoặc xuống (k<0) */
export function bend(geo, k) {
  const g = geo.clone(), p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), d = 0.05 - x;
    if (d <= 0) continue;
    const a = -k * d, c = Math.cos(a), s = Math.sin(a), px = x - 0.05;
    p.setXY(i, 0.05 + px * c - y * s, px * s + y * c);
    const nx = n.getX(i), ny = n.getY(i);
    n.setXY(i, nx * c - ny * s, nx * s + ny * c);
  }
  return g;
}
