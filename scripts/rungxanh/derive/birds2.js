// Chim Bầu Trời đợt B2 dựng từ mô hình họ gần (kền kền, sếu cổ dài, thiên nga). Toạ độ đo trên mô hình gốc sau khi flatten.
const { noise, lum, mix, smooth, cut } = require('./lib.js'), { nearest, chain } = require('./parts.js'), { snapshot, bake } = require('./bake.js');
const { prims, bounds } = require('./lib.js');
// nắn dáng: đổi vị trí từng đỉnh
const warp = (doc, fn) => { for (const pr of prims(doc)) { const P = pr.getAttribute('POSITION'), q = [0, 0, 0];
  for (let i = 0; i < P.getCount(); i++) { P.getElement(i, q); P.setElement(i, fn(q)); } } };
const shade = (c, detail, p, f = 140, k = 0.6) => { const g = 1 + 0.07 * noise(p, f); return c.map((v) => v * (1 - k + k * detail) * g); };

// Kền kền Gyps từ kền kền khoang cổ Andes (condor) dáng lượn: đầu + cổ phủ lông tơ, vòng cổ, lông phủ cánh sáng, lông bay và đuôi sẫm.
// Mô hình gốc: sải cánh dọc x (±760), đầu về +z (z > -40), vòng cổ z ≈ -52, cánh z -340…-75, đuôi z < -345.
const GYPS = {
  griffon: { top: [172, 122, 76], under: [176, 142, 108], flight: [44, 34, 28], head: [224, 212, 190], ruff: [232, 220, 196], bill: [176, 164, 128] },
  himalaya: { top: [214, 190, 148], under: [222, 204, 170], flight: [52, 42, 36], head: [206, 198, 186], ruff: [176, 140, 102], bill: [150, 150, 132] },
  ruppell: { top: [74, 58, 46], under: [66, 52, 44], flight: [34, 27, 24], head: [178, 166, 148], ruff: [228, 220, 204], bill: [216, 170, 100], fleck: [206, 186, 150] }
};
const vulture = (kind) => async (doc) => {
  const K = GYPS[kind], snap = await snapshot(doc);
  await bake(doc, snap, (p, orig, detail, soft, n) => {
    const [x, y, z] = p, ax = Math.abs(x), wob = 14 * noise(p, 0.05);
    if (z > -62 + 0.2 * wob && ax < 48) {                                                  // đầu, cổ, vòng cổ
      if (lum(orig) < 90 && Math.hypot(ax - 24, y - 181, z - 12) < 13) return [38, 24, 16];                  // mắt
      if (z > 22 && y < 176) return shade(K.bill, detail, p, 0.05, 0.5);
      if (z < -38) return shade(K.ruff, detail, p, 0.08, 0.35);
      return shade(K.head, detail, p, 0.09, 0.3);
    }
    if (z < -345 && ax < 120) return shade(K.flight, detail, p, 0.03);                      // đuôi
    const flight = z < -228 + wob + 40 * smooth(300, 600, ax) || ax > 540 + 2 * wob;       // lông bay: nửa sau cánh + đầu cánh
    if (flight && ax > 45) return shade(K.flight, detail, p, 0.03);
    let c = n[1] < -0.15 ? K.under : K.top;
    if (K.fleck) {                                                                          // viền lông nhạt lốm đốm (kền kền Rüppell)
      if (noise(p, 0.085) > 0.22) c = K.fleck;
      if (n[1] < -0.15 && ax > 60 && Math.abs(z + 128 + wob * 0.4) < 9) c = K.fleck;         // vạch trắng dưới cánh
    }
    return shade(mix(c, K.flight, smooth(-200, -250, z) * 0.6), detail, p, 0.04, 0.45);
  }, { size: 2048 });
  soar(doc);
};
// bản gốc cánh cong vòng xuống: đo độ cong theo sải cánh rồi trải ra gần phẳng, hơi chữ V, đầu ngón cánh vểnh nhẹ
function soar(doc) {
  const STEP = 40, sum = [], cnt = [];
  for (const pr of prims(doc)) { const P = pr.getAttribute('POSITION'), q = [0, 0, 0];
    for (let i = 0; i < P.getCount(); i++) { P.getElement(i, q); const b = Math.floor(Math.abs(q[0]) / STEP); sum[b] = (sum[b] || 0) + q[1]; cnt[b] = (cnt[b] || 0) + 1; } }
  const mid = Array.from(sum, (s, b) => (cnt[b] ? s / cnt[b] : null));
  for (let b = 1; b < mid.length; b++) if (mid[b] === null) mid[b] = mid[b - 1];
  const curve = (ax) => { const f = Math.max(0, ax / STEP - 0.5), i = Math.min(mid.length - 1, Math.floor(f)), j = Math.min(mid.length - 1, i + 1); return mid[i] + (mid[j] - mid[i]) * Math.min(1, f - i); };
  const ROOT = 60, len = [], last = Math.ceil(800 / 5);
  for (let i = 0, l = ROOT; i <= last; i++) { const a = ROOT + i * 5; len[i] = l; l += Math.hypot(5, curve(a + 5) - curve(a)); }   // duỗi theo độ dài cung
  warp(doc, ([x, y, z]) => {
    const ax = Math.abs(x); if (ax <= ROOT) return [x, y, z];
    const nx = len[Math.min(last, Math.round((ax - ROOT) / 5))], k = smooth(ROOT, 140, ax);
    const ny = y - (curve(ax) - curve(ROOT)) * k + 0.11 * (ax - ROOT) + 0.16 * Math.max(0, ax - 560);
    return [Math.sign(x) * (ax + (nx - ax) * k), ny, z];
  });
}

// Sếu cổ dài (demoiselle) từ sếu trắng Bắc Mỹ: thân xám xanh, đầu + cổ trước + yếm ngực đen, chùm lông trắng sau mắt, lông bay và chân đen.
async function demoiselle(doc) {
  const HEAD = [-0.27, 0.68, 0.08], NECK = chain('neck', [[-0.12, 0.555, 0.06], [-0.19, 0.6, 0.07], [-0.24, 0.66, 0.08]], 0.035);
  const snap = await snapshot(doc), ash = [158, 166, 182], black = [30, 29, 33];
  await bake(doc, snap, (p, orig, detail, soft) => {
    const l = lum(soft);
    if (p[0] < -0.308 && p[1] > 0.6) return shade([150, 140, 108], detail, p);
    if (Math.hypot(p[0] - HEAD[0], p[1] - HEAD[1], p[2] - HEAD[2]) < 0.052) {
      if (lum(orig) < 45 && Math.hypot(p[0] + 0.285, p[1] - 0.69, p[2] - 0.08) < 0.011) return [130, 30, 20];
      if (p[0] > -0.268 && p[1] < 0.69 && p[1] > 0.66) return shade([236, 236, 232], detail, p, 140, 0.3);      // chùm lông trắng
      return shade(p[1] > 0.705 ? ash : black, detail, p, 140, 0.45);
    }
    const n = nearest(NECK, p);
    if (n.d < 1.5 && p[1] > 0.55 && p[0] < -0.125) return shade(black, detail, p, 140, 0.5);
    if (p[0] < -0.02 && p[0] > -0.2 && p[1] < 0.54 && p[1] > 0.42 && Math.abs(p[2] + 0.055) < 0.09) return shade(black, detail, p);   // yếm ngực
    if (p[1] < 0.315 && p[0] > 0.08 && Math.min(Math.abs(p[2] + 0.11), Math.abs(p[2])) < 0.04) return shade([48, 40, 40], detail, p);
    return shade(mix(black, ash, smooth(60, 150, l)), detail, p, 140, 0.45);
  }, { size: 2048 });
  // sếu bay duỗi thẳng chân ra sau: xoay hai chân quanh khớp hông
  warp(doc, ([x, y, z]) => {
    if (x < 0.06 || y > 0.35 || Math.min(Math.abs(z + 0.11), Math.abs(z)) > 0.045) return [x, y, z];
    const px = z < -0.055 ? 0.14 : 0.23, py = 0.35, a = 0.95 * smooth(0.35, 0.29, y), c = Math.cos(a), k = Math.sin(a);
    return [px + (x - px) * c - (y - py) * k, py + (x - px) * k + (y - py) * c, z];
  });
}

// Thiên nga hú từ thiên nga nhỏ (Cygnus columbianus): bỏ bệ, mảng vàng trên mỏ kéo dài quá lỗ mũi thành mũi nhọn, chóp mỏ đen.
async function whooper(doc) {
  await cut(doc, (c) => c[1] < -136);
  const snap = await snapshot(doc), B = [-303, 382], D = [-0.72, -0.694];
  await bake(doc, snap, (p, orig) => {
    const dx = p[0] - B[0], dy = p[1] - B[1], along = dx * D[0] + dy * D[1], side = -dx * D[1] + dy * D[0];
    if (p[0] > -292 || p[1] > 404 || p[1] < 305 || along < -14) return orig;
    if (Math.hypot(p[0] + 299, p[1] - 392) < 7) return orig;                              // mắt
    const bill = lum(orig) < 105 || orig[0] > orig[2] * 1.7;
    if (!bill) return orig;
    const tip = 62 - Math.max(0, side) * 1.6 - Math.max(0, -side - 6) * 2.4;
    return along < tip ? mix([236, 196, 44], orig, lum(orig) < 40 ? 0.12 : 0) : [24, 22, 22];
  }, { size: 2048, rough: 0.8 });
}

module.exports = { griffon: vulture('griffon'), himalaya: vulture('himalaya'), ruppell: vulture('ruppell'), demoiselle, whooper };
