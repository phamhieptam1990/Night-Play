// Đợt B3: vẹt Amazon (từ vẹt đỏ, giữ hoạt ảnh) và ba loài chim lội (từ bản quét choắt mỏ thẳng đuôi vằn).
const { prims, noise, lum, mix, smooth, cut } = require('./lib.js'), { snapshot, bake } = require('./bake.js'), { paint } = require('./paint.js');
const { cells } = require('./b3-cat.js');
const shade = (c, d, p, f = 90, k = 0.55) => { const g = 1 + 0.08 * noise(p, f); return c.map((v) => v * (1 - k + k * d) * g); };
const warp = (doc, f) => { for (const pr of prims(doc)) { const P = pr.getAttribute('POSITION'), q = [0, 0, 0];
  for (let i = 0; i < P.getCount(); i++) { P.getElement(i, q); P.setElement(i, f(q)); } } };

// Vẹt Amazon mốc: xanh lục, đỉnh đầu xanh xám, vòng mắt trắng, mảng đỏ ở cánh, đuôi ngắn chóp vàng xanh. Đầu +z.
async function amazon(doc) {
  warp(doc, ([x, y, z]) => {
    if (z > 0.02 || Math.abs(x) > 0.17) return [x, y, z];
    return [x * (1 + 0.5 * smooth(0, -0.2, z)), y * (1 - 0.35 * smooth(0, -0.3, z)), 0.02 + (z - 0.02) * 0.5];
  });
  const body = [92, 142, 62], mealy = [128, 158, 112], dark = [46, 96, 52];
  await paint(doc, (p, orig, d) => {
    const [x, y, z] = p, ax = Math.abs(x), L = lum(orig), pale = L > 120 && orig[2] > 90 && z > 0.45;
    if (z > 0.45 && ax < 0.16) {
      if (pale) {                                                                    // da mặt / mỏ trên của vẹt đỏ
        if (z > 0.56 && y < 0.17) return shade([150, 138, 118], d, p);                // mỏ
        const eye = Math.hypot(y - 0.135, z - 0.55);
        return shade(eye < 0.045 ? [236, 234, 226] : body, d, p);
      }
      if (L < 60) return z > 0.56 && y < 0.14 ? shade([64, 58, 54], d, p) : orig;
      return shade(y > 0.18 ? mix([118, 160, 158], [204, 190, 80], smooth(0.56, 0.62, z) * 0.4) : body, d, p);
    }
    if (orig[0] < 130 && orig[1] < 130 && Math.abs(orig[0] - orig[1]) < 25 && y < 0.02 && ax < 0.2 && z > 0.18 && z < 0.42) return null;   // chân
    if (z < 0.02 && ax < 0.2) return shade(z < -0.19 ? [178, 196, 70] : body, d, p);   // đuôi
    if (ax > 0.14) {
      if (ax > 0.24 && ax < 0.5 && z < 0.24) return shade([190, 46, 34], d, p);         // mảng đỏ cánh
      if (ax > 0.66 || z < 0.17) return shade(mix(dark, [44, 72, 118], smooth(0.62, 0.92, ax)), d, p, 90, 0.7);
      return shade(body, d, p);
    }
    return shade(y > 0.12 ? mealy : [116, 164, 70], d, p);
  }, { size: 512, blur: 3 });
}

// --- chim lội: mô hình đứng, đầu -x, đáy chân y ≈ -100, giữa thân z ≈ 436 ---
const BILL = [-0.74, -0.67];   // hướng mỏ trong mặt phẳng x-z
const billAlong = (x, z) => (x + 45) * BILL[0] + (z - 422) * BILL[1];          // 0 = gốc mỏ, ~65 = chót
const isBill = ([x, y, z]) => x < -40 && y > 84 && y < 130 && billAlong(x, z) > 0;
const tag = (c) => (c[0] > 86 && c[1] < -72) || (c[2] < 402 && c[1] < -40);
const eyeAt = ([x, y, z]) => Math.hypot(x + 36, y - 127) < 4.5 && Math.abs(z - 436) > 9;

async function wader(doc, K, shape) {
  await cut(doc, (c) => tag(c));
  const snap = await snapshot(doc);
  warp(doc, shape);
  await bake(doc, snap, (p, orig, detail, soft, n) => {
    const [x, y, z] = p, w = noise(p, 0.16), s = noise([x * 0.6, y * 2.4, z * 2.4], 0.12);
    if (isBill(p)) return shade(billAlong(x, z) < K.base ? K.bill[0] : K.bill[1], 1, p, 0.05);
    if (eyeAt(p)) return [16, 12, 10];
    if (y < -4 && x < 100) return shade(K.leg, 1, p, 0.1);
    const head = x < -5 && y > 80, under = n[1] < -0.1 || (y < 34 + 0.25 * x && x < 60) || (x < -5 && y < 108 + 0.3 * x);
    if (head) {
      if (Math.abs(y - 128 - (x + 36) * 0.15) < 5 && x < -18) return shade(K.lore, 1, p);             // vạch qua mắt
      if (y > 133 && Math.abs(s) > 0.25) return shade(K.back[1], 1, p);
      return shade(y > 120 - w * 5 ? K.head : K.throat, 1, p, 0.12);
    }
    if (under) return shade(x < 45 && K.spot && noise(p, 0.3) > 0.42 ? K.spot : K.belly, 1, p, 0.09);
    if (x > 150) return shade(Math.sin(x * 0.55) > 0.2 ? K.back[1] : K.belly, 1, p, 0.1);              // đuôi vằn
    if (x > 120 && y < 30) return shade([52, 44, 40], 1, p, 0.1);                                       // đầu cánh
    // lông vai, lông cánh: từng phiến có lõi sẫm, viền sáng, xếp dọc theo thân
    const c = cells([(x + 3 * w) * 0.55, (y - x * 0.22) * 1.6, z], 0.11), core = Math.abs(c.off[1]) < 0.16 && c.d1 < 0.6;
    return shade(core ? K.back[1] : c.d1 > 0.62 ? K.back[2] : mix(K.back[0], K.back[c.id > 0.6 ? 2 : 1], 0.3 * Math.abs(c.id - 0.5) * 2), 1, p, 0.25);
  }, { size: 1024 });
}

const legs = (k) => (y) => (y < -4 ? -4 + (y + 4) * k : y);
// sửa mỏ: dài k lần, dẹp thành thìa ở chót (spoon)
const bill = (k, spoon = 0) => ([x, y, z]) => {
  if (!isBill([x, y, z])) return [x, y, z];
  const a = billAlong(x, z), lat = (x + 45) * -BILL[1] + (z - 422) * BILL[0], tip = smooth(46, 56, a) * (1 - 0.45 * smooth(60, 68, a));
  const na = a * k, nl = lat * (1 + spoon * tip) + (spoon ? Math.sign(lat || 1) * 6 * tip : 0), axis = 112 - a * 0.29, ny = axis + (y - axis) * (1 - 0.6 * tip * Math.min(1, spoon));
  return [-45 + na * BILL[0] - nl * BILL[1], ny, 422 + na * BILL[1] + nl * BILL[0]];
};
const shape = (b, leg) => (q) => { const [x, y, z] = b(q); return [x, legs(leg)(y), z]; };

const godwit = (doc) => wader(doc, { bill: [[214, 138, 118], [46, 36, 34]], base: 34, leg: [56, 50, 48], head: [156, 134, 112], throat: [214, 196, 174], lore: [104, 86, 72],
  belly: [226, 214, 198], spot: [168, 146, 122], back: [[146, 122, 98], [88, 70, 56], [196, 176, 150]] }, shape(bill(1.55), 1.05));
const greenshank = (doc) => wader(doc, { bill: [[220, 188, 82], [36, 32, 30]], base: 34, leg: [206, 180, 62], head: [158, 160, 160], throat: [236, 236, 232], lore: [110, 110, 112],
  belly: [242, 242, 238], spot: [86, 82, 82], back: [[126, 128, 130], [70, 70, 74], [192, 194, 194]] }, shape(bill(0.78), 0.68));
const spoonbilled = (doc) => wader(doc, { bill: [[30, 26, 26], [30, 26, 26]], base: 0, leg: [34, 30, 30], head: [176, 98, 62], throat: [190, 112, 74], lore: [130, 72, 48],
  belly: [240, 236, 228], spot: [150, 96, 70], back: [[128, 92, 66], [56, 42, 34], [204, 172, 140]] }, shape(bill(0.7, 3.2), 0.6));
module.exports = { amazon, godwit, greenshank, spoonbilled };
