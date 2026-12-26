// Sửa sau duyệt B3: gà lôi trắng, nhện hang, cá mù. Toạ độ đo trên mô hình gốc.
const { req, prims, noise, lum, mix, smooth, cut } = require('./lib.js'), { snapshot, bake } = require('./bake.js'), { paint } = require('./paint.js');
const { shade, warp, drop, normals, addMesh } = require('./b3-geo.js');

// --- Gà lôi trắng từ gà trống: đầu +z, mào đen vuốt ra sau, mặt đỏ, lưng trắng vằn đen mảnh, bụng xanh đen, đuôi trắng rất dài ---
const YAW = -2.263, C = Math.cos(YAW), S = Math.sin(YAW);
const turn = ([x, y, z]) => [x * C + z * S, y, -x * S + z * C];
const PITCH = 0.42, HIP = [-0.1, -0.02];   // thân gà trống dựng đứng → gà lôi nằm ngang hơn
const lean = ([x, y, z]) => {
  const k = smooth(-0.17, -0.02, y), a = PITCH * k, dy = y - HIP[0], dz = z - HIP[1];
  return [x, HIP[0] + dy * Math.cos(a) - dz * Math.sin(a), HIP[1] + dz * Math.cos(a) + dy * Math.sin(a)];
};
const linear = (c) => c.map((v) => Math.pow(v / 255, 2.2));
// mông: khối trứng bịt chỗ cắt đuôi, lưng trắng bụng xanh đen
function rump(doc) {
  const V = [], K = [], I = [], R = 20, S = 28, c = [-0.035, -0.06], r = [0.105, 0.125, 0.12];
  for (let i = 0; i <= R; i++) {
    const t = (i / R) * Math.PI;
    for (let k = 0; k < S; k++) {
      const a = (k / S) * Math.PI * 2, y = c[0] + r[1] * Math.sin(t) * Math.sin(a), z = c[1] + r[2] * Math.cos(t);
      V.push(r[0] * Math.sin(t) * Math.cos(a), y, z);
      K.push(...linear(y < -0.015 ? [24, 28, 52] : Math.sin(z * 420 + a * 3) > 0.86 ? [90, 94, 108] : [228, 230, 234]));
    }
    if (i) for (let k = 0; k < S; k++) {
      const a = (i - 1) * S + k, b = (i - 1) * S + ((k + 1) % S);
      I.push(a, a + S, b, b, a + S, b + S);
    }
  }
  addMesh(doc, 'mong', V, I, { colors: K, rough: 0.85 });
}
// đuôi mới: nhiều lông dài dẹp xếp lớp, thon và rủ nhẹ; trắng kẻ vân đen mảnh chéo, hai lông giữa trắng tinh và dài nhất
function pheasantTail(doc) {
  const V = [], K = [], I = [];
  // một lông: dải dẹp dựng đứng; side = lệch sang bên, len = dài, lift = cao hơn trục, h = nửa bề rộng
  const feather = (side, len, lift, h, plain) => {
    const N = 110, M = 8, at0 = V.length / 3;
    for (let i = 0; i <= N; i++) {
      const u = i / N, s = u * len, z = -0.02 - 1.1 * s, y = -0.005 + lift * (1 - 0.6 * u) + 0.025 * Math.sin(s * 2.4) - 0.2 * s * s;
      const half = 1.15 * h * Math.min(1, 0.6 + 2 * u) * Math.pow(Math.max(0, 1 - u), 0.45) + 0.002;
      for (let k = 0; k < M; k++) {
        const a = (k / M) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
        V.push(side * (1 - 0.8 * u) + c * 0.007 * (1 - u) + c * 0.0015, y + sn * half, z);
        const edge = sn < -0.6, vein = !plain && Math.sin(u * len * 170 + sn * 6) > 0.6;
        K.push(...linear(edge ? [96, 100, 114] : vein ? [52, 56, 70] : [238, 240, 242]));
      }
      if (i) for (let k = 0; k < M; k++) {
        const a = at0 + (i - 1) * M + k, b = at0 + (i - 1) * M + ((k + 1) % M);
        I.push(a, b, a + M, b, b + M, a + M);
      }
    }
  };
  for (const s of [-1, 1]) {
    feather(s * 0.012, 0.96, 0.035, 0.05, true);
    feather(s * 0.034, 0.82, -0.005, 0.058);
    feather(s * 0.05, 0.68, -0.045, 0.055);
    feather(s * 0.062, 0.52, -0.078, 0.048);
  }
  addMesh(doc, 'duoi', V, I, { colors: K, rough: 0.7 });
}
async function silverPheasant(doc) {
  for (const pr of prims(doc)) { const N = pr.getAttribute('NORMAL'), q = [0, 0, 0]; for (let i = 0; i < N.getCount(); i++) { N.getElement(i, q); N.setElement(i, turn(q)); } }
  warp(doc, turn);
  await cut(doc, (c) => c[2] < -0.13 && c[1] > -0.12);                                                                  // bỏ đuôi gà trống
  const snap = await snapshot(doc);
  warp(doc, ([x, y, z]) => {
    if (y > 0.36 && z > 0.08) { const h = y - 0.36; y = 0.36 + h * 0.35; z -= h * 1.3; x *= 0.8; }                      // mào gà → mào lông
    if (y > 0.2 && y < 0.3 && z > 0.17) y = 0.3 - (0.3 - y) * 0.4;                                                       // yếm ngắn lại
    if (z < -0.07 && y > 0.06) y = 0.06 + (y - 0.06) * 0.2;                                                            // chỏm lông dựng ở gốc đuôi cũ
    return lean([x, y, z]);
  });
  await bake(doc, snap, (p, orig, d) => {
    const [x, y, z] = p, w = noise(p, 30), white = [234, 236, 238], black = [20, 22, 40];
    if (y < -0.2 && Math.abs(z) < 0.19) return shade([190, 50, 50], d, p, 40, 0.6);                                       // chân đỏ
    if (y > 0.19 && z > 0.06) {
      if (y > 0.37) return shade(black, d, p);                                                                            // mào
      if (z > 0.21 && y > 0.29 && orig[0] > 150 && orig[1] > 140 && orig[2] < 120) return shade([214, 206, 160], d, p);   // mỏ
      if (y > 0.31 && z > 0.14 && lum(orig) < 45) return [30, 14, 8];                                                     // mắt
      if (y > 0.345) return shade(black, d, p);                                                                           // chỏm đầu
      if (y > 0.27 && z > 0.125) return shade([208, 26, 32], d, p, 60, 0.35);                                             // mặt đỏ
      if (y < 0.29 && z > 0.14 && Math.abs(x) < 0.04) return shade(black, d, p);                                          // cổ họng đen
      return shade(white, 1, p, 60, 0.3);
    }
    const under = y < 0.03 && z > -0.1 || (z > 0.09 && y < 0.2 && Math.abs(x) < 0.1);
    if (under) return shade(mix(black, [40, 54, 104], Math.max(0, w)), d, p);
    const vein = Math.sin((y * 1.0 + z * 0.45 + 0.012 * w) * 230) > 0.72;
    return shade(vein ? [70, 74, 86] : white, 0.75 + 0.25 * d, p, 60, 0.4);
  }, { size: 1024 });
  rump(doc);
  pheasantTail(doc);
}

// --- Nhện hang Meta menardi từ nhện vàng (cùng tổng họ Araneoidea): nâu đỏ bóng, bụng tròn to, chân dày và ngắn hơn. Đầu -x ---
const BODY = [0.004, -0.004, -0.002];
const abdomen = ([x, y, z]) => x > 0.002 && x < 0.05 && Math.hypot(y + 0.004, z + 0.002) < 0.0125;
const thorax = ([x, y, z]) => x > -0.022 && x <= 0.002 && Math.hypot(y + 0.004, z + 0.002) < 0.011;
async function caveSpider(doc) {
  drop(doc, 'Material.001');
  const snap = await snapshot(doc), nrm = normals(doc, 4000);
  warp(doc, ([x, y, z], i, n) => {
    if (abdomen([x, y, z])) {
      const k = smooth(0.002, 0.014, x);
      return [0.002 + (x - 0.002) * (1 - 0.12 * k), -0.004 + (y + 0.004) * (1 + 0.8 * k), -0.002 + (z + 0.002) * (1 + 0.8 * k)];
    }
    const m = nrm(n, i), fat = thorax([x, y, z]) ? 0.0012 : 0.00125;
    const q = [x + m[0] * fat, y + m[1] * fat, z + m[2] * fat], d = q.map((v, k) => v - BODY[k]), r = Math.hypot(...d);
    return r > 0.018 ? d.map((v, k) => BODY[k] + v * (0.018 + (r - 0.018) * 0.7) / r) : q;                              // chân ngắn lại
  });
  await bake(doc, snap, (p, orig, d) => {
    const L = lum(orig), k = 0.75 + 0.25 * d;
    if (abdomen(p)) {
      const [x, y, z] = p, stripe = Math.abs(z + 0.002) < 0.0025 && y > -0.004, spot = noise(p, 420) > 0.38 && y > -0.006;
      return shade(stripe || spot ? [226, 176, 120] : L > 100 ? [196, 110, 70] : [150, 58, 32], k, p, 900);
    }
    if (thorax(p)) return shade([160, 70, 34], k, p, 900);
    const band = Math.sin(Math.hypot(p[0] + 0.006, p[2]) * 520) > 0.45;
    return shade(band ? [92, 40, 22] : [204, 104, 48], k, p, 900);
  }, { size: 1024, rough: 0.28 });
}

// --- Cá mù hang Mexico từ cá neon (cùng họ Characidae): hồng nhạt, không còn hốc mắt. Toạ độ xương: đầu -y, trên +z ---
const EYE = [-0.38, -0.085];
// bỏ nhãn cầu, rồi là phẳng gờ hốc mắt: khớp mặt cong x = f(y, z) từ vành ngoài và đặt các đỉnh trong vùng mắt lên đó
function fillSockets(doc) {
  const ball = (pr) => pr.getIndices().getCount() === 224 * 3, pts = [];   // hai nhãn cầu: ép phẳng thành da, bít luôn lỗ hốc mắt
  for (const pr of prims(doc).filter((pr) => !ball(pr))) { const P = pr.getAttribute('POSITION'); for (let i = 0; i < P.getCount(); i++) pts.push(P.getElement(i, [])); }
  const dist = (q) => Math.hypot(q[1] - EYE[0], q[2] - EYE[1]);
  const basis = (q) => { const a = q[1] - EYE[0], b = q[2] - EYE[1]; return [1, a, b, a * a, b * b, a * b]; };
  const fit = [1, -1].map((side) => {
    const A = Array.from({ length: 6 }, () => Array(7).fill(0));
    for (const q of pts) {
      if (q[0] * side <= 0.05 || dist(q) < 0.5 || dist(q) > 1.05) continue;
      const f = basis(q);
      for (let i = 0; i < 6; i++) { for (let j = 0; j < 6; j++) A[i][j] += f[i] * f[j]; A[i][6] += f[i] * q[0] * side; }
    }
    for (let i = 0; i < 6; i++) { A[i][i] += 1e-3; for (let r = 0; r < 6; r++) if (r !== i) { const k = A[r][i] / A[i][i]; for (let c = i; c < 7; c++) A[r][c] -= k * A[i][c]; } }
    return A.map((row, i) => row[6] / row[i]);
  });
  let moved = 0;
  const eyes = prims(doc).findIndex(ball);
  warp(doc, (q, i, n) => {
    if (n === eyes) { const side = q[0] > 0 ? 1 : -1; return [side * Math.max(0.02, basis(q).reduce((s, v, j) => s + v * fit[side > 0 ? 0 : 1][j], 0) - 0.008), q[1], q[2]]; }
    const d = dist(q); if (d > 0.55 || Math.abs(q[0]) < 0.04) return q;
    const side = q[0] > 0 ? 1 : -1, c = fit[side > 0 ? 0 : 1], x = basis(q).reduce((s, v, i) => s + v * c[i], 0), k = smooth(0.55, 0.4, d);
    moved++;
    return [q[0] + (side * Math.max(0.03, x) - q[0]) * k, q[1], q[2]];
  });
  // nhãn cầu cũ thành mảng da đục, liền màu với đầu
  const skin = doc.createMaterial('mi').setBaseColorFactor([0.83, 0.37, 0.35, 1]).setMetallicFactor(0).setRoughnessFactor(0.5);
  if (eyes >= 0) prims(doc)[eyes].setMaterial(skin);
  // pháp tuyến vùng vừa là phẳng lấy theo mặt khớp
  for (const pr of prims(doc)) {
    const P = pr.getAttribute('POSITION'), N = pr.getAttribute('NORMAL'); if (!N) continue;
    for (let i = 0; i < P.getCount(); i++) {
      const q = P.getElement(i, []), d = dist(q); if (d > 0.55 || Math.abs(q[0]) < 0.04) continue;
      const side = q[0] > 0 ? 1 : -1, c = fit[side > 0 ? 0 : 1], a = q[1] - EYE[0], b = q[2] - EYE[1];
      const m = [side, -(c[1] + 2 * c[3] * a + c[5] * b), -(c[2] + 2 * c[4] * b + c[5] * a)], l = Math.hypot(...m), n = N.getElement(i, []), k = smooth(0.55, 0.4, d);
      const v = n.map((x, j) => x * (1 - k) + (m[j] / l) * k), lv = Math.hypot(...v) || 1;
      N.setElement(i, v.map((x) => x / lv));
    }
  }
  console.log(' hốc mắt: là phẳng', moved, 'đỉnh');
}
async function caveFish(doc) {
  fillSockets(doc);
  await paint(doc, (p, orig, d) => {
    const [, y, z] = p, L = lum(orig), head = smooth(0.95, 0.5, Math.hypot(y - EYE[0], z - EYE[1]));
    const skin = mix([238, 166, 160], [246, 206, 196], smooth(-0.2, -0.9, z));
    const body = shade(skin, 0.82 + 0.18 * d + (L - 90) * 0.0004, p, 6, 0.6);
    return mix(body, shade(mix([238, 172, 164], [244, 196, 186], smooth(0, -0.6, z)), 1, p, 5), head);                   // vùng mắt: da trơn một màu
  }, { size: 512 });
  for (const m of doc.getRoot().listMaterials()) m.setNormalTexture(null).setRoughnessFactor(0.5).setMetallicFactor(0);
}

module.exports = { silverPheasant, caveSpider, caveFish };
