// Chim (khu Bầu Trời) dựng từ mô hình họ gần. Toạ độ đo trên mô hình gốc sau khi flatten.
const { noise, lum, mix, smooth, cut } = require('./lib.js'), { nearest, chain } = require('./parts.js');
const { snapshot, bake } = require('./bake.js'), { neck } = require('./neck.js');

const shade = (c, detail, p, k = 0.6) => { const g = 1 + 0.07 * noise(p, 140); return c.map((v) => v * (1 - k + k * detail) * g); };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// Cò trắng lớn: đúng loài, bỏ bệ đá + thay đoạn cổ có gờ
async function egret(doc) {
  // giữ lại đúng hai bàn chân: mảnh tối, sát chân; phần còn lại dưới mặt bệ bỏ
  await cut(doc, (c, col) => c[1] < 0.072 && (c[1] < 0.05 || lum(col) > 55 || Math.hypot(c[0] + 0.0, c[2] - 0.01) > 0.09));
  await neck(doc);
}

// Sếu đầu đỏ từ sếu trắng Bắc Mỹ: thân xám, đầu và cổ trên đỏ, đỉnh đầu xám nhạt, cổ dưới trắng, chân hồng; lông cánh sơ cấp giữ đen.
async function sarus(doc) {
  const HEAD = [-0.27, 0.68, 0.08], NECK = chain('neck', [[-0.12, 0.555, 0.06], [-0.19, 0.6, 0.07], [-0.24, 0.66, 0.08]], 0.035);
  const snap = await snapshot(doc);
  await bake(doc, snap, (p, orig, detail, soft) => {
    const l = lum(soft);
    if (p[0] < -0.308 && p[1] > 0.6) return shade([128, 126, 100], detail, p);                        // mỏ
    if (dist(p, HEAD) < 0.052) {
      if (lum(orig) < 45 && dist(p, [-0.285, 0.69, 0.08]) < 0.03) return orig;                        // mắt
      return shade(p[1] > 0.7 + 0.004 * noise(p, 90) ? [150, 158, 140] : [168, 38, 28], detail, p, 0.5);
    }
    const n = nearest(NECK, p), along = (p[0] + 0.12) / -0.12;                                         // 0 = gốc cổ, 1 = gáy
    if (n.d < 1.5 && p[1] > 0.55 && p[0] < -0.125) return shade(along + 0.1 * noise(p, 60) > 0.66 ? [168, 38, 28] : along > 0.3 ? [222, 220, 214] : [150, 153, 160], detail, p, 0.5);
    const leg = p[1] < 0.315 && p[0] > 0.08 && Math.min(Math.abs(p[2] + 0.11), Math.abs(p[2])) < 0.04;
    if (leg) return shade([188, 108, 108], detail, p, 0.5);
    return shade(mix([46, 44, 48], [150, 154, 163], smooth(50, 135, l)), detail, p, 0.55);
  });
}

// Đại bàng biển bụng trắng từ đại bàng bay (cùng nhóm Haliaeetus/Icthyophaga): đầu + mặt bụng + lông phủ dưới cánh trắng,
// lưng và mặt trên cánh xám đá, lông bay đen, đuôi gốc sẫm chóp trắng, chân nhạt.
async function seaEagle(doc) {
  const snap = await snapshot(doc), slate = [96, 101, 112], white = [234, 232, 226], dark = [34, 33, 36];
  await bake(doc, snap, (p, orig, detail, soft, n) => {
    const ax = Math.abs(p[0]), jz = p[2] + 0.012 * noise(p, 45), l = lum(soft);
    if (p[2] < -0.312 && ax < 0.03) return shade(p[2] < -0.33 ? [44, 44, 50] : [128, 134, 146], detail, p, 0.4);      // mỏ xám
    if (p[2] < -0.22 && ax < 0.07 && p[1] < -0.12) return lum(orig) < 60 && l > 90 ? orig : shade(white, detail, p, 0.45);   // đầu
    if (orig[0] > 130 && orig[1] > 90 && orig[2] < 80 && p[1] < -0.3) return shade([212, 196, 150], detail, p, 0.5);   // chân vàng nhạt
    if (p[2] > -0.035 && ax < 0.2 && p[1] < -0.22) return shade(jz > 0.025 ? white : slate.map((v) => v * 0.6), detail, p, 0.5);   // đuôi
    if (ax < 0.085 && p[1] < -0.16) return shade(n[1] < 0.35 || p[1] < -0.25 ? white : slate, detail, p, 0.5);          // thân
    const flight = ax > 0.34 + 0.02 * noise(p, 30) || jz > -0.098 + 0.12 * Math.max(0, ax - 0.2);
    if (flight) return shade(n[1] < -0.2 ? dark.map((v) => v * 1.15) : dark, detail, p, 0.7);
    return shade(n[1] < 0 ? white : slate, detail, p, 0.6);
  });
}

// Cò thìa mặt đen từ cò thìa hồng (cùng chi Platalea): toàn thân trắng, mỏ + da mặt đen, chân đen.
async function spoonbill(doc) {
  const H = [0.18, 0.245, 0.18], D = [0.57, -0.6, 0.56], snap = await snapshot(doc);
  await bake(doc, snap, (p, orig, detail, soft) => {
    const d = [p[0] - H[0], p[1] - H[1], p[2] - H[2]], along = d[0] * D[0] + d[1] * D[1] + d[2] * D[2], off = Math.hypot(...d);
    const eye = off < 0.035 && orig[0] > 90 && orig[0] > orig[1] * 1.6 && orig[1] < 120;
    if (eye) return [120, 24, 18];
    if (along > 0.006 + 0.004 * noise(p, 80) && p[1] < 0.262 && p[0] > 0.1 && p[2] > 0.1) return shade([40, 38, 40], detail, p, 0.45);   // mỏ, mặt
    if (p[1] < 0.155 && p[2] < 0.0 + 0.02 * noise(p, 40) && p[1] < 0.15) return shade([36, 33, 35], detail, p, 0.5);                  // chân
    const l = lum(soft);
    return shade([236, 235, 229].map((v) => v * (0.86 + 0.14 * smooth(60, 200, l))), detail, p, 0.3);
  });
}
module.exports = { egret, sarus, seaEagle, spoonbill };
