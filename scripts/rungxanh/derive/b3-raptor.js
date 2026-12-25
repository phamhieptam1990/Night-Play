// Đợt B3: chim săn mồi dựng từ mô hình đại bàng bay (Pigcraft, cùng họ Accipitridae).
// Mô hình gốc: đầu về -z (z < -0.22), đuôi z > -0.03, sải cánh dọc x (±0.49) vểnh chữ V, mỏ z < -0.31.
const { noise, lum, mix, smooth, cut, prims } = require('./lib.js'), { snapshot, bake } = require('./bake.js');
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

// mào lông trên gáy: vài phiến mỏng
function crest(doc) {
  const P = [], N = [], I = [], U = [], buf = doc.getRoot().listBuffers()[0], src = prims(doc)[0];
  for (let k = -2; k <= 2; k++) {
    const b = [k * 0.006, -0.178 - Math.abs(k) * 0.003, -0.245], tip = [k * 0.016, -0.128 - Math.abs(k) * 0.008, -0.212], i = P.length / 3;
    P.push(b[0] - 0.005, b[1], b[2] - 0.006, b[0] + 0.005, b[1], b[2] + 0.012, ...tip);
    for (let j = 0; j < 3; j++) { N.push(1, 0, 0); U.push(0.001, 0.001); }
    I.push(i, i + 1, i + 2, i, i + 2, i + 1);
  }
  const a = (t, arr) => doc.createAccessor().setType(t).setArray(arr).setBuffer(buf);
  const prim = doc.createPrimitive().setMaterial(src.getMaterial()).setIndices(a('SCALAR', new Uint32Array(I)))
    .setAttribute('POSITION', a('VEC3', new Float32Array(P))).setAttribute('NORMAL', a('VEC3', new Float32Array(N))).setAttribute('TEXCOORD_0', a('VEC2', new Float32Array(U)));
  doc.getRoot().listMeshes()[0].addPrimitive(prim);
}

// Đại bàng vương miện: lưng xám nâu sẫm, ngực bụng khoang trắng–nâu đỏ–đen, nách cánh nâu đỏ, lông bay khoang, có mào.
const crowned = async (doc) => {
  crest(doc);
  await raptor(doc, (p, z, d, o) => {
    const [x, y, zz] = p, back = [58, 52, 52], rufous = [176, 98, 48], white = [224, 214, 196], black = [30, 24, 22];
    const bar = Math.sin(zz * 320 + 5 * noise(p, 45));
    if (y > -0.178 && zz < -0.2 && Math.abs(x) < 0.04) return shade([52, 38, 30], d, p);                  // mào
    if (z.k === 'bill') return shade([44, 42, 44], d, p);
    if (z.k === 'cere' || z.k === 'foot') return shade([214, 178, 60], d, p, 0.4);
    if (z.k === 'head') return eye(p, o) ? [200, 150, 30] : shade(z.under && zz > -0.27 ? mix(rufous, black, 0.35) : [92, 68, 50], d, p, 0.4);
    if (z.k === 'body') return shade(!z.under ? back : bar > 0.35 ? black : noise(p, 55) > 0.15 ? rufous : white, d, p, 0.4);
    if (z.k === 'tail') return shade(Math.sin(zz * 190) > 0.1 ? black : [138, 132, 124], d, p, 0.4);
    if (z.k === 'flight') return shade(z.under ? (Math.sin(zz * 210 + Math.abs(x) * 40) > 0.3 || Math.abs(x) > 0.43 ? black : [190, 184, 172]) : [44, 40, 40], d, p, 0.45);
    return shade(z.under ? (noise(p, 75) > 0.3 ? black : rufous) : back, d, p, 0.5);
  }, (x) => glide(x, 0.5, 0.4));
};
module.exports = { blackKite, blackEagle, bearded, crowned };
