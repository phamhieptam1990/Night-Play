// Đợt B3: dơi (từ mô hình dơi muỗi), hải âu lớn (từ mòng biển), én và yến + chào mào, khướu (từ chim sẻ). Giữ xương và hoạt ảnh vỗ cánh.
// Toạ độ đo ở tư thế nghỉ: dơi đầu +x, sải cánh dọc z; chim đầu +z, sải cánh dọc x; trên là +y.
const { prims, noise, mix, smooth, lum } = require('./lib.js'), { paint } = require('./paint.js'), { warpWorld, each, apply } = require('./wskin.js');
const shade = (c, d, p, f = 40, k = 0.55) => { const g = 1 + 0.08 * noise(p, f); return c.map((v) => v * (1 - k + k * d) * g); };

// tô theo toạ độ thế giới: tạm đặt đỉnh về thế giới, tô ảnh da, rồi trả lại
async function paintWorld(doc, color, opts) {
  const moved = new Map();
  each(doc, (p, P, i, v, m) => {
    if (!moved.has(P)) moved.set(P, P.getArray().slice());
    const a = moved.get(P), s = P.getElementSize();
    P.setElement(i, apply(m, [a[i * s], a[i * s + 1], a[i * s + 2]]));
  });
  await paint(doc, color, opts);
  for (const [P, a] of moved) P.setArray(a);
}
const ready = (doc) => warpWorld(doc, (p) => p);   // giải lượng tử hoá trước khi tô

// --- dơi ---
const earTop = ([x, y, z]) => x > 0.08 && x < 0.27 && y > 0.09 && Math.abs(z) < 0.16;
async function bat(doc, K) {
  await ready(doc);
  await paintWorld(doc, (p, orig, d, o) => {
    const [x, y, z] = p, az = Math.abs(z), L = lum(orig);
    if (o.mat === 'eyes') return [14, 10, 8];
    if (x > 0.285 && y < 0.05 && y > -0.05 && az < 0.075) return shade(K.nose, d, p, 90, 0.4);
    if (earTop(p) && y > 0.12) return shade(K.ear, d, p, 60, 0.5);
    const half = x > 0.14 ? 0.15 : 0.02 + 0.16 * Math.sqrt(Math.max(0, 1 - (x / 0.37) ** 2));   // bề ngang thân, ngoài đó là màng cánh
    if (az > half || x < -0.36) return shade(K.wing, Math.min(1.25, d), p, 20, 0.7);
    if (K.patch && x > -0.06 && x < 0.1 && az > 0.085 && y > 0.02) return shade(K.patch, d, p, 90);   // mảng vai nhạt
    const under = y < -0.015;
    return shade(x > 0.21 ? K.face : under ? K.belly : K.fur, 1 + (d - 1) * 0.7 + (L > 90 ? 0.06 : 0), p, 120);
  }, { size: 1024, blur: 3 });
  await warpWorld(doc, (q) => {
    let [x, y, z] = q; const s = Math.sign(z), az = Math.abs(z);
    if (K.ears !== 1 && earTop(q)) { const h = (y - 0.09) * K.ears; y = 0.09 + h; z = z * (1 + (K.ears - 1) * 0.6); }
    if (K.leaf && x > 0.265 && y < 0.06 && az < 0.08) { const k = smooth(0.265, 0.3, x); y = -0.01 + (y + 0.01) * (1 + K.leaf * k); z *= 1 + 0.7 * K.leaf * k; x -= 0.025 * k; }
    if (x > 0.27 && y < -0.05) { y = -0.05 + (y + 0.05) * 0.1; x = 0.27 + (x - 0.27) * 0.3; }   // thu lưỡi thè ra
    const w = smooth(0.18, 0.45, Math.abs(z));
    if (w > 0) { x = x * (1 - (1 - K.chord) * w); if (Math.abs(z) > 0.2) z = s * (0.2 + (Math.abs(z) - 0.2) * (K.span + K.tip * smooth(0.9, 1.7, Math.abs(z)))); }
    if (K.tail && x < -0.47 && az < 0.06) x = -0.47 + (x + 0.47) * K.tail;
    return [x, y, z];
  });
}
const roundleaf = (doc) => bat(doc, { fur: [96, 72, 54], belly: [126, 104, 84], face: [70, 52, 42], patch: [186, 164, 130], wing: [48, 38, 34], ear: [66, 48, 40],
  nose: [172, 128, 112], ears: 1.45, leaf: 1.3, chord: 1.08, span: 1, tip: 0 });
const freetail = (doc) => bat(doc, { fur: [88, 70, 58], belly: [118, 100, 86], face: [62, 50, 44], wing: [46, 40, 38], ear: [56, 44, 40],
  nose: [84, 62, 56], ears: 1.15, leaf: 0, chord: 0.66, span: 1.1, tip: 0.12, tail: 2.3 });
const longwing = (doc) => bat(doc, { fur: [112, 96, 86], belly: [146, 132, 120], face: [96, 80, 70], wing: [58, 48, 44], ear: [92, 72, 64],
  nose: [104, 80, 72], ears: 0.5, leaf: 0, chord: 0.78, span: 1.08, tip: 0.3 });
const trident = (doc) => bat(doc, { fur: [178, 142, 102], belly: [214, 190, 156], face: [156, 116, 84], wing: [88, 66, 50], ear: [150, 110, 84],
  nose: [206, 150, 130], ears: 1.05, leaf: 0.8, chord: 1, span: 0.94, tip: 0 });

// --- hải âu lớn (từ mòng biển) ---
async function albatross(doc) {
  await ready(doc);
  await paintWorld(doc, (p, orig, d) => {
    const [x, y, z] = p, ax = Math.abs(x), white = [240, 240, 236], black = [34, 32, 34];
    if (z > 0.7 && ax < 0.12) return shade(z > 0.875 ? [214, 190, 130] : [230, 170, 150], 1, p, 30, 0.3);
    if (Math.hypot(z - 0.6, y - 0.31) < 0.035 && ax > 0.03 && ax < 0.14) return [22, 16, 12];
    if (ax > 0.24) return shade(ax > 1.45 + 0.05 * noise(p, 9) || z < -0.06 - 0.12 * smooth(1.4, 0.3, ax) ? black : white, d, p, 20, 0.35);
    if (z < -1.02 && ax > 0.08) return shade([62, 58, 58], d, p);
    if (y < 0.06 && z < -0.6) return shade([214, 176, 166], d, p);   // chân hồng
    return shade(white, 1 + (d - 1) * 0.35, p, 30, 0.4);
  }, { size: 1024, blur: 3 });
  await warpWorld(doc, ([x, y, z]) => {
    const ax = Math.abs(x), s = Math.sign(x);
    if (ax > 0.24) return [s * (0.24 + (ax - 0.24) * 1.4), y, 0.08 + (z - 0.08) * (1 - 0.34 * smooth(0.24, 0.9, ax))];
    if (z > 0.7) { const k = smooth(0.7, 0.76, z); return [x * (1 + 0.5 * k), 0.24 + (y - 0.24) * (1 + 0.45 * k) - (z > 0.88 ? 0.05 : 0), 0.7 + (z - 0.7) * 1.35]; }
    const fat = smooth(-0.9, -0.3, z) * smooth(0.75, 0.45, z);
    return [x * (1 + 0.22 * fat), 0.23 + (y - 0.23) * (1 + 0.2 * fat), z];
  });
}

// --- chim sẻ → én, yến: cánh lưỡi liềm; đuôi chẻ hoặc vuông; mỏ tí hon ---
const eyeAt = (p) => Math.hypot(p[2] - 0.6, p[1] - 0.31) < 0.034 && Math.abs(p[0]) > 0.04 && Math.abs(p[0]) < 0.16;
async function swift(doc, K) {
  await ready(doc);
  await paintWorld(doc, (p, orig, d) => {
    const [x, y, z] = p, ax = Math.abs(x);
    if (eyeAt(p)) return [12, 8, 6];
    if (z > 0.72 && ax < 0.08) return [30, 26, 26];
    if (ax > 0.23 && z > -0.45) return shade(mix(K.wing, K.up, smooth(0.7, 0.25, ax)), d, p, 30, 0.7);
    if (z < -0.62) return shade(K.tailSpot && Math.abs(z + 1.05 - 0.4 * ax) < 0.045 && ax > 0.03 ? K.tailSpot : K.wing, d, p, 30, 0.6);
    const under = y < 0.22 + (z > 0.45 ? 0.04 : 0);
    if (K.rump && z < -0.22 && y > 0.22) return shade(K.rump, d, p);
    if (under) return shade(z > 0.42 && K.throat ? K.throat : z > 0.3 && K.band ? K.band : K.down, 1 + (d - 1) * 0.4, p, 40, 0.4);
    if (K.brow && z > 0.66 && y > 0.3) return shade(K.brow, d, p);
    return shade(K.up, d, p, 40, 0.65);
  }, { size: 1024, blur: 3 });
  await warpWorld(doc, ([x, y, z]) => {
    const ax = Math.abs(x), s = Math.sign(x);
    if (ax > 0.22 && z > -0.62) {
      const t = smooth(0.22, 1.75, ax), c = -0.05;
      return [s * (0.22 + (ax - 0.22) * K.span), y, c + (z - c) * (0.72 - 0.42 * t) - K.sweep * t * t + 0.1 * Math.sin(Math.PI * t)];
    }
    if (z < -0.62) return [x * K.tailW, y, -0.62 + (z + 0.62) * (K.tail + K.fork * smooth(0.03, 0.16, ax))];
    if (z > 0.7) return [x * 0.7, y, 0.7 + (z - 0.7) * K.bill];
    return [x, y, z];
  });
}
const swallow = (doc) => swift(doc, { up: [28, 42, 84], wing: [30, 32, 48], down: [242, 232, 216], throat: [168, 62, 34], band: [30, 40, 74], brow: [158, 56, 32],
  tailSpot: [230, 224, 214], span: 1.05, sweep: 0.55, tail: 0.6, fork: 1.3, tailW: 0.8, bill: 0.6 });
const swiftlet = (doc) => swift(doc, { up: [58, 46, 38], wing: [38, 30, 26], down: [128, 112, 98], rump: [128, 110, 92], span: 1.18, sweep: 0.75, tail: 0.6, fork: 0.25, tailW: 0.8, bill: 0.4 });
const houseSwift = (doc) => swift(doc, { up: [32, 30, 34], wing: [28, 25, 27], down: [46, 40, 40], throat: [236, 234, 228], rump: [238, 236, 230],
  span: 1.15, sweep: 0.68, tail: 0.5, fork: 0, tailW: 1.05, bill: 0.4 });
const commonSwift = (doc) => swift(doc, { up: [44, 35, 30], wing: [30, 25, 23], down: [50, 40, 34], throat: [186, 176, 164], span: 1.32, sweep: 0.9, tail: 0.55, fork: 0.65, tailW: 0.7, bill: 0.4 });

// --- chim sẻ → chào mào, khướu mào trắng: thêm mào, tô mặt nạ ---
const crestAt = ([x, y, z]) => smooth(0.36, 0.43, y) * smooth(0.36, 0.5, z) * smooth(0.74, 0.62, z) * smooth(0.13, 0.04, Math.abs(x));
async function crested(doc, K) {
  await ready(doc);
  await paintWorld(doc, (p, orig, d) => {
    const c = K.color(p, d);
    return eyeAt(p) ? [16, 10, 8] : p[2] > 0.72 && Math.abs(p[0]) < 0.08 ? [34, 28, 28] : shade(c, 1 + (d - 1) * K.grain(p), p, 40, 0.6);
  }, { size: 1024, blur: 3 });
  await warpWorld(doc, (q) => {
    const k = crestAt(q), [x, y, z] = q;
    return [x * (1 - 0.6 * k), y + K.crest * k, z - K.crest * 0.45 * k];
  });
}
const grain = (p) => (Math.abs(p[0]) > 0.23 || p[2] < -0.5 ? 1 : 0.35);
const bulbul = (doc) => crested(doc, { crest: 0.3, grain, color: (p) => {
  const [x, y, z] = p, ax = Math.abs(x), brown = [108, 82, 62], dark = [70, 52, 40], white = [242, 238, 230], black = [24, 20, 22], red = [210, 36, 30];
  if (ax > 0.23 && z > -0.45) return mix(dark, brown, smooth(0.42, 0.22, ax));
  if (z < -0.62) return z < -1.45 && ax > 0.07 ? white : dark;
  if (z < -0.28 && y < 0.2) return red;                                                                      // đít đỏ
  if (z > 0.4) {
    if (y > 0.37) return black;                                                                              // đỉnh đầu + mào
    if (Math.hypot(z - 0.52, y - 0.31) < 0.05 && ax > 0.05) return red;                                      // má đỏ
    return y > 0.25 && z > 0.66 ? black : y > 0.21 && y < 0.235 && z > 0.5 ? black : white;                  // vạch ria đen
  }
  if (y < 0.27) return z > 0.3 && y > 0.14 && ax > 0.09 ? black : [232, 224, 212];
  return brown;
} });
const thrush = (doc) => crested(doc, { crest: 0.24, grain, color: (p) => {
  const [x, y, z] = p, ax = Math.abs(x), olive = [112, 90, 54], dark = [76, 62, 40], rufous = [156, 80, 36], white = [240, 238, 232], black = [20, 18, 18];
  if (ax > 0.23 && z > -0.45) return mix(dark, olive, smooth(0.42, 0.22, ax));
  if (z < -0.62) return [64, 50, 34];
  if (z > 0.4) {
    if (Math.abs(y - 0.31 - (z - 0.6) * 0.1) < 0.038 && z > 0.45) return black;                              // mặt nạ đen qua mắt
    return white;
  }
  if (z > 0.1 && y < 0.24) return z > 0.22 ? white : mix(white, rufous, smooth(0.22, 0.1, z));
  if (z > 0.16) return rufous;
  return y < 0.2 ? [130, 96, 56] : olive;
} });

module.exports = { roundleaf, freetail, longwing, trident, albatross, swallow, swiftlet, houseSwift, commonSwift, bulbul, thrush, paintWorld };
