// Đợt B3: chim săn mồi dựng từ mô hình đại bàng bay (Pigcraft, cùng họ Accipitridae).
// Mô hình gốc: đầu về -z (z < -0.22), đuôi z > -0.03, sải cánh dọc x (±0.49) vểnh chữ V, mỏ z < -0.31.
const { noise, lum, mix, smooth, cut, prims } = require('./lib.js'), { snapshot, bake } = require('./bake.js'), { addMesh } = require('./b3-geo.js');
const shade = (c, d, p, k = 0.55) => { const g = 1 + 0.08 * noise(p, 90); return c.map((v) => v * (1 - k + k * d) * g); };
const warp = (doc, f) => { for (const pr of prims(doc)) { const P = pr.getAttribute('POSITION'), q = [0, 0, 0];
  for (let i = 0; i < P.getCount(); i++) { P.getElement(i, q); P.setElement(i, f(q)); } } };
const isTail = ([x, y, z]) => z > -0.035 && Math.abs(x) < 0.2 && y < -0.2;
const yellow = (o) => o[0] > 130 && o[1] > 90 && o[2] < 80;

// trải cánh bớt vểnh (dáng lượn); longer = kéo dài đuôi (nhọn hình thoi nếu diamond)
const glide = (doc, k = 0.55, longer = 0, diamond = 0) => warp(doc, ([x, y, z]) => {
  const ax = Math.abs(x), lift = Math.max(0, ax - 0.06) * 0.62 + Math.max(0, ax - 0.36) * 0.5;
  const ny = y - k * lift * smooth(0.06, 0.12, ax);
  if (!isTail([x, y, z])) return [x, ny, z];
  return [x, ny, z + (z + 0.035) * (longer + diamond * Math.max(0, 1 - ax / 0.13))];
});

// vùng cơ thể của một điểm: bill | cere | head | foot | tail | body | flight | covert
function zone(p, n, orig) {
  const [x, y, z] = p, ax = Math.abs(x), jz = z + 0.012 * noise(p, 45), under = n[1] < -0.15;
  if (z < -0.312 && ax < 0.03) return { k: 'bill', under };
  if (z < -0.29 && ax < 0.035) return { k: 'cere', under };
  if (z < -0.215 && ax < 0.07 && y < -0.12) return { k: 'head', under };
  if (yellow(orig) && y < -0.3) return { k: 'foot', under };
  if (isTail(p)) return { k: 'tail', under };
  if (ax < 0.085 && y < -0.16) return { k: 'body', under: n[1] < 0.3 || y < -0.25 };
  if (ax > 0.34 + 0.02 * noise(p, 30) || jz > -0.098 + 0.12 * Math.max(0, ax - 0.2)) return { k: 'flight', under };
  return { k: 'covert', under };
}
const eye = (p, orig) => p[2] < -0.24 && p[2] > -0.3 && lum(orig) < 45;

async function raptor(doc, color, shape) {
  const snap = await snapshot(doc);
  shape(doc);
  await bake(doc, snap, (p, orig, d, soft, n) => color(p, zone(p, n, orig), d, orig), { size: 2048 });
}

// Diều hâu đen: nâu sẫm, đầu nâu xám, dải nhạt trên cánh, "cửa sổ" nhạt dưới gốc lông sơ cấp, đuôi chẻ.
const blackKite = async (doc) => {
  await cut(doc, (c) => c[2] > 0.04 + 0.6 * Math.abs(c[0]) && c[1] < -0.2);
  await raptor(doc, (p, z, d, o) => {
    const ax = Math.abs(p[0]), streak = noise([p[0] * 4, p[1] * 4, p[2]], 60) > 0.25;
    if (z.k === 'bill') return shade([40, 36, 34], d, p);
    if (z.k === 'cere' || z.k === 'foot') return shade([214, 176, 52], d, p, 0.4);
    if (z.k === 'head') return eye(p, o) ? [30, 18, 10] : shade(streak ? [112, 94, 78] : [156, 138, 118], d, p, 0.4);
    if (z.k === 'tail') return shade(Math.sin(p[2] * 260) > 0.4 ? [78, 60, 46] : [112, 88, 66], d, p, 0.4);
    if (z.k === 'body') return shade(z.under && streak ? [130, 86, 52] : [92, 64, 44], d, p);
    if (z.k === 'flight') return shade(z.under && ax > 0.29 && ax < 0.375 ? [150, 134, 114] : [42, 34, 28], d, p, 0.65);
    const band = !z.under && p[2] > -0.15 && ax > 0.08 && ax < 0.3;
    return shade(band ? [142, 110, 78] : z.under ? [96, 66, 44] : [82, 60, 42], d, p);
  }, (x) => glide(x, 0.6, 0.45));
};

// Đại bàng đen: toàn thân đen nâu, sáp mỏ và chân vàng, đuôi dài có vạch xám mờ.
const blackEagle = (doc) => raptor(doc, (p, z, d, o) => {
  if (z.k === 'bill') return shade([34, 32, 34], d, p);
  if (z.k === 'cere' || z.k === 'foot') return shade([224, 186, 40], d, p, 0.4);
  if (z.k === 'head' && eye(p, o)) return [70, 42, 16];
  if (z.k === 'tail') return shade(Math.sin(p[2] * 200) > 0.55 ? [88, 82, 76] : [28, 24, 24], d, p);
  if (z.k === 'flight') return shade(z.under && Math.sin(p[2] * 230) > 0.6 && Math.abs(p[0]) > 0.28 ? [74, 68, 64] : [22, 19, 20], d, p, 0.6);
  return shade(z.k === 'covert' && !z.under ? [40, 32, 29] : [34, 28, 26], d, p, 0.75);
}, (x) => glide(x, 0.55, 0.35));

// Kền kền râu (ó râu): đầu kem, "mặt nạ" + chòm râu đen, bụng màu gỉ sắt, lưng cánh đuôi xám đen, đuôi dài hình thoi.
const bearded = (doc) => raptor(doc, (p, z, d, o) => {
  const [x, y, zz] = p, slate = [62, 62, 70], rust = [204, 122, 58], cream = [232, 210, 172];
  if (z.k === 'bill') return shade([96, 88, 80], d, p);
  if (z.k === 'cere') return shade([20, 18, 18], d, p, 0.4);                                             // chòm râu
  if (z.k === 'head') {
    if (eye(p, o)) return [190, 30, 20];
    const mask = zz < -0.25 && y > -0.225 - (zz + 0.29) * 0.35 && y < -0.197 && Math.abs(x) > 0.012 || (zz < -0.285 && y < -0.22);
    return shade(mask ? [24, 20, 20] : cream, d, p, 0.4);
  }
  if (z.k === 'foot') return shade([150, 148, 142], d, p);
  if (z.k === 'body') return shade(z.under ? mix(rust, cream, smooth(-0.13, -0.22, zz) * 0.7 + 0.15 * noise(p, 40)) : slate, d, p);
  if (z.k === 'tail') return shade(slate.map((v) => v * (z.under ? 1.25 : 0.95)), d, p);
  if (z.k === 'flight') return shade([40, 40, 46], d, p, 0.6);
  return shade(z.under ? [46, 38, 36] : noise(p, 110) > 0.45 ? [120, 116, 112] : slate, d, p, 0.6);
}, (x) => glide(x, 0.65, 0.2, 1.5));

// Mào: chùm lông dẹt có bề dày mọc từ gáy, xoè quạt và dựng cao, đầu lông điểm trắng (thêm sau khi nướng để không bị giảm lưới)
function crest(doc) {
  let top = -1e9;
  for (const p of prims(doc)) { const P = p.getAttribute('POSITION');
    for (let i = 0; i < P.getCount(); i++) { const [x, y, z] = P.getElement(i, []); if (z > -0.285 && z < -0.235 && Math.abs(x) < 0.03) top = Math.max(top, y); } }
  const dark = { V: [], I: [] }, tip = { V: [], I: [] };
  const spindle = (M, a, b, w, t) => {   // hình thoi 4 cạnh từ a đến b, rộng cả khi nhìn ngang (t) lẫn nhìn thẳng (w)
    const i = M.V.length / 3, m = a.map((v, k) => v + (b[k] - v) * 0.55), l = Math.hypot(b[1] - a[1], b[2] - a[2]) || 1;
    const py = (b[2] - a[2]) / l * t, pz = -(b[1] - a[1]) / l * t;
    M.V.push(...a, m[0] - w, m[1], m[2], m[0], m[1] + py, m[2] + pz, m[0] + w, m[1], m[2], m[0], m[1] - py, m[2] - pz, ...b);
    for (let j = 0; j < 4; j++) M.I.push(i, i + 1 + j, i + 1 + ((j + 1) % 4), i + 5, i + 1 + ((j + 1) % 4), i + 1 + j);
  };
  for (let k = -3; k <= 3; k++) {
    const long = 0.165 - Math.abs(k) * 0.014 + (k % 2 ? -0.014 : 0.006);
    const a = [k * 0.007, top - 0.012 - Math.abs(k) * 0.002, -0.276], dir = [k * 0.2, 0.9, k % 2 ? 0.4 : -0.06], l = Math.hypot(...dir);
    const b = a.map((v, j) => v + (dir[j] / l) * long), c = a.map((v, j) => v + (b[j] - v) * 0.7);
    spindle(dark, a, c.map((v, j) => v + (b[j] - v) * 0.2), 0.0115, 0.0095);
    spindle(tip, c, b, 0.009, 0.008);
  }
  addMesh(doc, 'mao', dark.V, dark.I, { color: [150, 92, 54] });
  addMesh(doc, 'mao-ngon', tip.V, tip.I, { color: [34, 24, 20] });
}

// Đại bàng vương miện: lưng xám đen, ngực bụng và chân trắng vằn đen đậm, lót cánh khoang đen trắng (nách nâu đỏ), đuôi vằn rộng, mào cao.
const crowned = async (doc) => {
  await raptor(doc, (p, z, d, o) => {
    const [x, y, zz] = p, ax = Math.abs(x), back = [44, 42, 48], rufous = [168, 96, 52], white = [240, 236, 224], black = [24, 20, 22];
    const bar = Math.sin(zz * 330 + 2.2 * noise(p, 40) + ax * 60);
    if (z.k === 'bill') return shade([40, 40, 46], d, p);
    if (z.k === 'cere' || z.k === 'foot') return shade([222, 184, 56], d, p, 0.4);
    if (z.k === 'head') return eye(p, o) ? [236, 184, 30] : shade(z.under && zz > -0.27 ? mix(rufous, black, 0.4) : [66, 50, 42], d, p, 0.4);
    if (z.k === 'body') return shade(!z.under && y > -0.3 ? back : bar > 0.05 ? black : white, d, p, 0.25);
    if (z.k === 'tail') return shade(Math.sin(zz * 130) > 0 ? black : [176, 172, 164], d, p, 0.3);
    if (z.k === 'flight') return shade(z.under ? (Math.sin(zz * 200 + ax * 40) > 0.1 || ax > 0.44 ? black : white) : back, d, p, 0.35);
    if (!z.under) return shade(back, d, p, 0.5);
    return shade(ax < 0.13 ? (bar > 0.3 ? black : rufous) : noise(p, 70) > 0.05 ? black : white, d, p, 0.35);
  }, (x) => { glide(x, 0.5, 0.4); warp(x, ([a, b, c]) => { const k = smooth(-0.21, -0.245, c) * (Math.abs(a) < 0.07 && b < -0.1 ? 1 : 0);
    return [a * (1 + 0.18 * k), -0.19 + (b + 0.19) * (1 + 0.18 * k), c]; }); });
  crest(doc);
};
module.exports = { blackKite, blackEagle, bearded, crowned };
