// Đợt B3: cư dân hang, giáp xác, gà lôi. Toạ độ đo trên mô hình gốc.
const { prims, bounds, noise, lum, mix, smooth, cut } = require('./lib.js'), { snapshot, bake } = require('./bake.js'), { paint } = require('./paint.js');
const shade = (c, d, p, f = 90, k = 0.55) => { const g = 1 + 0.08 * noise(p, f); return c.map((v) => v * (1 - k + k * d) * g); };
const warp = (doc, f) => { for (const pr of prims(doc)) { const P = pr.getAttribute('POSITION'), q = [0, 0, 0];
  for (let i = 0; i < P.getCount(); i++) { P.getElement(i, q); P.setElement(i, f(q)); } } };
const drop = (doc, name) => { for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) if (p.getMaterial().getName() === name) p.dispose(); };

// --- từ kỳ giông Mexico (axolotl): đầu +z, trên +y. Mang đỏ: đỏ đậm trong ảnh gốc ---
const isGill = ([x, y, z], o) => z > 0.22 && z < 0.7 && Math.abs(x) > 0.16 && o[0] > 110 && o[1] < 70;
const axoEye = ([x, y, z]) => Math.hypot(Math.abs(x) - 0.13, y - 0.075, z - 0.84) < 0.045;
async function salamander(doc, K) {
  const snap = await snapshot(doc);
  warp(doc, K.shape);
  await bake(doc, snap, (p, orig, d) => {
    if (isGill(p, orig)) return shade(K.gill, d, p, 40);
    if (axoEye(p)) return shade(mix(K.skin, K.eye, smooth(0.04, 0.012, Math.hypot(Math.abs(p[0]) - 0.13, p[1] - 0.075, p[2] - 0.84))), 1, p);
    const w = noise(p, 14), belly = smooth(0.02, -0.12, p[1]);
    return shade(mix(mix(K.skin, K.belly, belly), K.blush, Math.max(0, w - 0.2) * 0.7 + (p[2] < -0.6 ? 0.25 : 0)), 0.75 + 0.25 * d, p, 60, 0.4);
  }, { size: 1024, rough: 0.45 });
}
// vây lưng của axolotl (ấu trùng) ép sát thân: hai loài này sống đáy hang, lưng trơn
const noCrest = ([x, y, z]) => { const top = 0.11 - 0.07 * smooth(0, -0.95, z); return z < 0.45 && Math.abs(x) < 0.05 && y > top ? [x, top + (y - top) * 0.15, z] : [x, y, z]; };
const legsOut = ([x, y, z], k) => (y < -0.14 ? [x * (1 + (k - 1) * 0.5), -0.14 + (y + 0.14) * k, z] : [x, y, z]);
const smallGill = ([x, y, z], k) => { const a = Math.abs(x); return z > 0.22 && z < 0.72 && a > 0.19 ? [Math.sign(x) * (0.19 + (a - 0.19) * k), 0.02 + (y - 0.02) * k, 0.48 + (z - 0.48) * k] : [x, y, z]; };

const texasBlind = (doc) => salamander(doc, { gill: [196, 56, 56], skin: [234, 218, 208], belly: [240, 228, 218], blush: [214, 150, 140], eye: [120, 92, 92],
  shape: (q) => {
    let [x, y, z] = smallGill(legsOut(noCrest(q), 1.55), 0.9);
    if (z > 0.62) { const k = smooth(0.62, 0.95, z); y = -0.02 + (y + 0.02) * (1 - 0.3 * k); z = 0.62 + (z - 0.62) * 1.22; x *= 1 + 0.06 * Math.sin(Math.PI * Math.min(1, k * 1.4)); }
    return [x, y, z];
  } });
const olm = (doc) => salamander(doc, { gill: [184, 70, 78], skin: [232, 196, 182], belly: [238, 214, 202], blush: [208, 130, 126], eye: [196, 140, 134],
  shape: (q) => {
    let [x, y, z] = smallGill(noCrest(q), 0.6);
    if (y < -0.14) y = -0.14 + (y + 0.14) * 0.7; else { x *= 0.66; y *= 0.68; }
    if (Math.abs(q[0]) > 0.17 && q[1] < -0.02 && q[2] < 0.22) x *= 0.62;
    if (z < 0.3) z = 0.3 + (z - 0.3) * (z > -0.15 ? 2.1 : 1.5) - (z > -0.15 ? 0 : 0.27);   // thân dài gấp rưỡi
    if (z > 0.66) { y *= 0.85; z = 0.66 + (z - 0.66) * 1.25; }
    return [x, y, z];
  } });

// Cá mù hang Mexico từ cá neon (cùng họ Characidae): hồng nhạt, không mắt, vây trong. Toạ độ xương: đầu -y, trên +z.
async function caveFish(doc) {
  for (const pr of prims(doc)) {   // hai nhãn cầu là một lưới riêng: ép chìm vào đầu
    if (pr.getIndices().getCount() !== 224 * 3) continue;
    pr.setMaterial(doc.createMaterial('eyeSkin').setBaseColorFactor([0.66, 0.44, 0.38, 1]).setMetallicFactor(0).setRoughnessFactor(0.55));
    const P = pr.getAttribute('POSITION'), q = [0, 0, 0]; for (let i = 0; i < P.getCount(); i++) { P.getElement(i, q); P.setElement(i, [q[0] * 0.45, q[1], q[2]]); }
  }
  await paint(doc, (p, orig, d) => {
    const [x, y, z] = p, L = lum(orig), eye = Math.hypot(y + 0.38, z + 0.09) < 0.48;
    const skin = mix([236, 190, 178], [244, 220, 208], smooth(-0.2, -0.9, z));
    if (eye) return shade(mix(skin, [206, 160, 150], 0.3), 1, p, 5);
    return shade(skin, 0.8 + 0.2 * d + (L - 90) * 0.0004, p, 6, 0.6);
  }, { size: 512 });
}

// Nhện hang Meta menardi từ nhện vàng (cùng tổng họ Araneoidea): nâu bóng, bụng tròn hơn, chân nâu khoang. Đầu -x.
async function caveSpider(doc) {
  drop(doc, 'Material.001');
  const snap = await snapshot(doc);
  warp(doc, ([x, y, z]) => {
    if (x < 0.002 || x > 0.05 || Math.hypot(y + 0.004, z + 0.002) > 0.0125) return [x, y, z];
    const k = smooth(0.002, 0.014, x);
    return [0.002 + (x - 0.002) * (1 - 0.26 * k), -0.004 + (y + 0.004) * (1 + 0.45 * k), -0.002 + (z + 0.002) * (1 + 0.45 * k)];
  });
  await bake(doc, snap, (p, orig, d) => {
    const [x, y, z] = p, r = Math.hypot(y + 0.004, z + 0.002), L = lum(orig);
    if (x > 0.004 && x < 0.048 && r < 0.013) {                                                 // bụng
      const mark = L > 90 ? 0.6 : 0;
      return shade(mix([74, 42, 28], [160, 122, 86], mark), d, p, 900);
    }
    if (r < 0.011 && x > -0.022) return shade([112, 62, 34], d, p, 900);                       // đầu ngực
    const band = Math.sin(Math.hypot(x + 0.006, z) * 620) > 0.55;
    return shade(band ? [62, 38, 26] : [128, 76, 40], d, p, 900);
  }, { size: 1024, rough: 0.4 });
}

// Tôm mù miệng phun nhiệt (Rimicaris) từ tôm càng nước ngọt (cùng phân thứ bộ Caridea): trắng hồng xám, giáp đầu phồng,
// càng ngắn, không thấy mắt, mảng gỉ sắt của vi khuẩn. Đầu -x.
async function ventShrimp(doc) {
  drop(doc, 'Material.001');
  const snap = await snapshot(doc);
  warp(doc, ([x, y, z]) => {
    let zc = z + 0.2;
    if (x < -2 && Math.abs(zc) > 0.35 && y < 0.4) x = -2 + (x + 2) * 0.35;                   // càng ngắn lại
    const k = smooth(-2.5, -1.6, x) * smooth(0.3, -0.5, x);                                   // giáp đầu phồng
    if (Math.hypot(zc, y - 0.15) < 0.95) { zc *= 1 + 0.75 * k; y = 0.15 + (y - 0.15) * (1 + 0.45 * k); }
    return [x, y, zc - 0.2];
  });
  await bake(doc, snap, (p, orig, d) => {
    const w = noise(p, 2.2), rust = smooth(0.15, 0.6, noise([p[2], p[0], p[1]], 1.6)) * (p[0] < -0.4 ? 1 : 0.3);
    return shade(mix(mix([214, 204, 196], [222, 178, 164], Math.max(0, w)), [172, 104, 62], rust * 0.75), 0.6 + 0.4 * d, p, 7, 0.7);
  }, { size: 1024, rough: 0.5 });
}

// Gà lôi trắng từ gà trống: xoay đầu về +z, mào đen vuốt ra sau, mặt đỏ, lưng trắng vằn đen mảnh, bụng xanh đen, đuôi trắng rất dài.
const YAW = -2.263, C = Math.cos(YAW), S = Math.sin(YAW);
const turn = ([x, y, z]) => [x * C + z * S, y, -x * S + z * C];
async function silverPheasant(doc) {
  for (const pr of prims(doc)) { const N = pr.getAttribute('NORMAL'), q = [0, 0, 0]; for (let i = 0; i < N.getCount(); i++) { N.getElement(i, q); N.setElement(i, turn(q)); } }
  warp(doc, turn);
  const snap = await snapshot(doc);
  warp(doc, ([x, y, z]) => {
    if (y > 0.36 && z > 0.08) { const h = y - 0.36; y = 0.36 + h * 0.35; z -= h * 1.3; x *= 0.8; }                    // mào gà → mào lông
    if (y > 0.2 && y < 0.3 && z > 0.17) y = 0.3 - (0.3 - y) * 0.4;                                                      // yếm ngắn lại
    if (z < -0.1 && y > -0.08) { const t = Math.min(1.6, (-0.1 - z) / 0.16); z -= 0.3 * t * t; y -= 0.14 * t * t + (y - 0.05) * 0.4 * Math.min(1, t); x *= 1 - 0.3 * Math.min(1, t); }
    return [x, y, z];
  });
  await bake(doc, snap, (p, orig, d) => {
    const [x, y, z] = p, w = noise(p, 30), red = orig[0] > 120 && orig[1] < 75 && orig[2] < 90;
    const white = [232, 234, 236], black = [22, 26, 44];
    if (y < -0.2 && Math.abs(z) < 0.19) return shade([186, 54, 52], d, p, 40, 0.6);                                       // chân đỏ
    if (y > 0.19 && z > 0.06) {
      if (y > 0.375) return shade(black, d, p);
      if (red && y > 0.29 && z > 0.13) return shade([196, 30, 34], d, p, 60, 0.6);
      if (z > 0.21 && y > 0.29 && orig[0] > 150 && orig[1] > 140 && orig[2] < 120) return shade([206, 196, 150], d, p);                           // mỏ
      if (y > 0.31 && z > 0.14 && lum(orig) < 45) return orig;
      if (y > 0.335 || (x * x < 0.0006 && y > 0.3)) return shade(black, d, p);
      return shade(white, 1, p, 60, 0.3);                                                                                   // gáy trắng
    }
    const under = y < 0.02 - 0.5 * z * (z > 0 ? 0 : 1) && z > -0.12 || (z > 0.1 && y < 0.2 && Math.abs(x) < 0.09);
    if (under) return shade(mix(black, [46, 60, 110], Math.max(0, w)), d, p);
    const vein = Math.sin((y * 1.0 + z * 0.45 + 0.012 * w) * 230) > 0.72;
    return shade(vein && !(z < -0.45 && x * x < 0.0004) ? [60, 62, 72] : white, 0.65 + 0.35 * d, p, 60, 0.4);
  }, { size: 1024 });
}
// Cầy thảo nguyên: tư thế đóng băng để đuôi dựng đứng như que; hạ đuôi ngắn lại, chĩa ra sau. Đầu +z.
function shortTail(doc) {
  const b = bounds(doc), H = b.mx[1] - b.mn[1], L = b.mx[2] - b.mn[2], yb = b.mn[1] + 0.6 * H, zb = b.mn[2] + 0.17 * L;
  warp(doc, ([x, y, z]) => (y > yb && z < zb ? [x, yb + (y - yb) * 0.22, z - (y - yb) * 0.3] : [x, y, z]));
}
module.exports = { texasBlind, shortTail, olm, caveFish, caveSpider, ventShrimp, silverPheasant };
