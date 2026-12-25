// Đợt B3: kỳ giông hang, cầy thảo nguyên. Toạ độ đo trên mô hình gốc.
const { bounds, noise, mix, smooth } = require('./lib.js'), { snapshot, bake } = require('./bake.js'), { warp, normals } = require('./b3-geo.js');
const shade = (c, d, p, f = 90, k = 0.55) => { const g = 1 + 0.08 * noise(p, f); return c.map((v) => v * (1 - k + k * d) * g); };

// --- từ kỳ giông Mexico (axolotl): đầu +z, trên +y. Mang đỏ: đỏ đậm trong ảnh gốc ---
const isGill = ([x, y, z], o) => z > 0.22 && z < 0.7 && Math.abs(x) > 0.16 && o[0] > 110 && o[1] < 70;
const axoEye = ([x, y, z]) => Math.hypot(Math.abs(x) - 0.13, y - 0.075, z - 0.84) < 0.045;
async function salamander(doc, K) {
  const snap = await snapshot(doc);
  if (K.thin) { const nrm = normals(doc, 100); warp(doc, (q, i, n) => (q[1] < -0.14 && Math.abs(q[0]) > 0.12 ? q.map((v, k) => v - nrm(n, i)[k] * K.thin) : q)); }
  warp(doc, K.shape);
  await bake(doc, snap, (p, orig, d) => {
    if (isGill(p, orig)) return shade(K.gill, d, p, 40);
    if (K.dot && axoEye(p)) return Math.hypot(Math.abs(p[0]) - 0.13, p[1] - 0.075, p[2] - 0.84) < K.dot ? [34, 24, 28] : shade(K.skin, 1, p);
    if (axoEye(p)) return shade(mix(K.skin, K.eye, smooth(0.04, 0.012, Math.hypot(Math.abs(p[0]) - 0.13, p[1] - 0.075, p[2] - 0.84))), 1, p);
    const w = noise(p, 14), belly = smooth(0.02, -0.12, p[1]);
    return shade(mix(mix(K.skin, K.belly, belly), K.blush, Math.max(0, w - 0.2) * 0.7 + (p[2] < -0.6 ? 0.25 : 0)), 0.75 + 0.25 * d, p, 60, 0.4);
  }, { size: 1024, rough: 0.45 });
}
// vây lưng của axolotl (ấu trùng) ép sát thân: hai loài này sống đáy hang, lưng trơn
const noCrest = ([x, y, z]) => { const top = 0.11 - 0.07 * smooth(0, -0.95, z); return z < 0.45 && Math.abs(x) < 0.05 && y > top ? [x, top + (y - top) * 0.15, z] : [x, y, z]; };
const legsOut = ([x, y, z], k) => (y < -0.14 ? [x * (1 + (k - 1) * 0.5), -0.14 + (y + 0.14) * k, z] : [x, y, z]);
const smallGill = ([x, y, z], k) => { const a = Math.abs(x); 
  return z > 0.22 && z < 0.72 && a > 0.19 ? [Math.sign(x) * (0.19 + (a - 0.19) * k), 0.02 + (y - 0.02) * k, 0.48 + (z - 0.48) * k] : [x, y, z]; };

// Kỳ giông mù Texas: đầu dẹt rộng, mõm bẹt chìa dài, thân mảnh, chân khẳng khiu, mang nhỏ, mắt chỉ là hai chấm li ti dưới da
const texasBlind = (doc) => salamander(doc, { gill: [204, 92, 100], skin: [238, 224, 218], belly: [242, 232, 226], blush: [222, 172, 170], eye: [34, 24, 28], dot: 0.017, thin: 0.008,
  shape: (q) => {
    let [x, y, z] = noCrest(q);
    if (y > -0.1) [x, y, z] = smallGill([x, y, z], 0.45);   // chỉ thu mang, không kéo lệch chân trước
    if (y < -0.14) { y = -0.14 + (y + 0.14) * 1.15; }
    else {
      const body = smooth(0.6, 0.35, z), side = Math.abs(x) < 0.19 ? 1 : 0;
      if (side) { x *= 1 - 0.34 * body; y = -0.06 + (y + 0.06) * (1 - 0.32 * body); }
    }
    if (z > 0.5) {
      const k = smooth(0.5, 0.82, z), tip = smooth(0.8, 0.95, z);
      y = -0.03 + (y + 0.03) * (1 - 0.56 * k); x *= (1 - 0.14 * k) * (1 + 0.3 * tip); z = 0.5 + (z - 0.5) * (1 + 0.18 * k);
    }
    if (z < -0.2) z = -0.2 + (z + 0.2) * 1.35;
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

// Cầy thảo nguyên: tư thế đóng băng để đuôi dựng đứng như que; hạ đuôi ngắn lại, chĩa ra sau. Đầu +z.
function shortTail(doc) {
  const b = bounds(doc), H = b.mx[1] - b.mn[1], L = b.mx[2] - b.mn[2], yb = b.mn[1] + 0.6 * H, zb = b.mn[2] + 0.17 * L;
  warp(doc, ([x, y, z]) => (y > yb && z < zb ? [x, yb + (y - yb) * 0.22, z - (y - yb) * 0.3] : [x, y, z]));
}
module.exports = { texasBlind, shortTail, olm };
