// Đợt B3: thú và lưỡng cư. Toạ độ đo trên mô hình gốc.
const { prims, noise, lum, mix, smooth, cut } = require('./lib.js');
const { paint } = require('./paint.js'), { snapshot, bake } = require('./bake.js');
const tone = (c, d, k = 0.55) => c.map((v) => v * (1 - k + k * d));
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
// ô Voronoi 3D: khoảng cách tới tâm gần nhất và nhì, véc-tơ từ tâm gần nhất
function cells(p, f) {
  const q = p.map((v) => v * f), c = q.map(Math.floor);
  let d1 = 9, d2 = 9, off = [0, 0, 0], id = 0;
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
    const g = [c[0] + i, c[1] + j, c[2] + k], s = [g[0] + 0.2 + 0.6 * hash(...g), g[1] + 0.2 + 0.6 * hash(g[1], g[2], g[0]), g[2] + 0.2 + 0.6 * hash(g[2], g[0], g[1])];
    const v = [q[0] - s[0], q[1] - s[1], q[2] - s[2]], d = Math.hypot(...v);
    if (d < d1) { d2 = d1; d1 = d; off = v; id = hash(g[0] + 3, g[1], g[2]); } else if (d < d2) d2 = d;
  }
  return { d1, d2, off, id };
}

// Báo gấm từ mô hình báo đốm Mỹ (cùng phân họ Pantherinae): xoá đốm hoa thị, vẽ mảng "mây" viền đen dày ở mép sau,
// chân và đầu đốm đặc nhỏ, đuôi khoang. Đầu +z, đuôi z < -0.55.
async function cloudedLeopard(doc) {
  const tail = (p) => p[2] < -0.55 && Math.abs(p[0]) < 0.09;
  for (const pr of prims(doc)) {   // đuôi báo gấm dài và to hơn
    const P = pr.getAttribute('POSITION'), v = [0, 0, 0];
    for (let i = 0; i < P.getCount(); i++) { P.getElement(i, v); if (tail(v)) P.setElement(i, [v[0] * 1.25, v[1], v[2] - 0.14 * smooth(-0.55, -0.95, v[2])]); }
  }
  const ground = [178, 142, 98], pale = [218, 204, 176], inner = [128, 98, 68], black = [28, 22, 18];
  await paint(doc, (p, orig, d, ctx) => {
    if (ctx.mat !== 'Jaguar') return null;
    const [x, y, z] = p, ax = Math.abs(x), wob = [noise(p, 11), noise([y, z, x], 11), noise([z, x, y], 11)];
    const q = p.map((v, k) => v + 0.028 * wob[k]);
    if (z > 0.72 && Math.hypot(ax - 0.066, y - 0.288, z - 0.79) < 0.028) return null;                    // mắt
    if (z > 0.92 && y < 0.27) return tone(mix(pale, black, y > 0.235 && ax < 0.03 ? 0.6 : 0), d, 0.7);      // mõm
    const belly = smooth(0.0, -0.09, y - 0.02 * wob[0]) * (z > -0.55 && z < 0.55 ? 1 : 0.5);
    let base = mix(ground, pale, Math.max(belly, smooth(0.05, 0.01, ax) * smooth(0.05, -0.05, y) * 0.6));
    if (z < -0.56) {                                                                                        // đuôi khoang
      const ring = Math.sin((z + 0.014 * wob[1]) * 52);
      return tone(ring > 0.45 || z < -1.06 ? black : mix(base, [160, 140, 112], 0.5), d, 0.6);
    }
    if (y < -0.1) { const c = cells(q, 17); return tone(c.d1 < 0.36 + 0.08 * c.id ? black : base, d, 0.6); }   // chân: đốm đặc
    if (z > 0.62) {                                                                                         // đầu: sọc trán, đốm nhỏ
      const stripe = y > 0.3 && z < 0.86 && (Math.abs(ax - 0.028) < 0.009 || Math.abs(ax - 0.085) < 0.007);
      const cheek = z < 0.82 && Math.abs(y - 0.235 + (z - 0.72) * 0.35) < 0.009 && ax > 0.07;
      const c = cells(q, 26); return tone(stripe || cheek || (c.d1 < 0.3 && c.id > 0.35) ? black : mix(base, pale, y < 0.22 ? 0.7 : 0), d, 0.6);
    }
    if (y > 0.3 && ax < 0.07 && Math.abs(ax - 0.035 - 0.006 * wob[2]) < 0.012) return tone(black, d, 0.5);   // hai sọc sống lưng
    const c = cells([q[0] * 1.0, q[1], q[2] * 0.82], 6.3), edge = c.d2 - c.d1;                              // thân: mảng mây
    if (edge < 0.13) return tone(mix(base, pale, 0.45), d, 0.6);                                            // kẽ sáng giữa các mây
    const rear = c.off[2] < -0.08 + 0.1 * wob[0];
    if (edge < (rear ? 0.36 : 0.2) && belly < 0.7) return tone(rear || noise(p, 30) > -0.25 ? black : inner, d, 0.45);
    return tone(mix(belly > 0.7 ? pale : inner, ground, 0.25 + 0.2 * wob[2]), d, 0.65);
  }, { size: 1024 });
}

// Chẫu chàng (ếch cây mép trắng) từ bản quét ếch cây rừng Rhacophorus arboreus (cùng họ): nâu vàng, 4 sọc dọc lưng,
// sọc mắt sẫm, mép trên trắng, đùi có vằn. Đầu -x, trên +y.
async function whippingFrog(doc) {
  for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) if (p.getMaterial().getName() === 'Material.001') p.dispose();   // khối màu mẫu
  const snap = await snapshot(doc), back = [164, 128, 80], dark = [78, 56, 36], belly = [226, 212, 180];
  await bake(doc, snap, (p, orig, d, soft, n) => {
    const [x, y, z] = p, w = noise(p, 3), zc = z + 0.1;
    if (Math.hypot(x + 2.08, y - 1.1, Math.abs(zc) - 0.5) < 0.27) {
      if (Math.abs(y - 1.1) < 0.07 && Math.abs(x + 2.08) < 0.17) return [14, 10, 8];                  // con ngươi ngang
      return tone([170, 112, 46], d, 0.8);                                                                   // mắt
    }
    if (x < -1.55 && y < 0.72 + (x + 2.7) * 0.02 && y > 0.5) return tone([232, 224, 196], d, 0.4);         // mép trắng
    if (x < 0.1 && Math.abs(zc) > 0.42 && Math.abs(y - 0.96 + (x + 2.1) * 0.12) < 0.13 + 0.03 * w) return tone(dark, d, 0.6);   // sọc mắt kéo ra sau
    const under = n[1] < -0.25 || (n[1] < 0.2 && y < 0.55 && x > -1.6 && x < 0.9 && Math.abs(zc) < 0.8);
    if (under) return tone(belly, d, 0.45);
    let c = back.map((v) => v * (1 + 0.08 * w));
    const trunk = x > -1.75 && x < 0.95 && n[1] > 0.15 && Math.abs(zc) < 0.75;
    if (trunk) { const s = Math.abs(Math.abs(zc + 0.04 * w) - (Math.abs(zc) > 0.33 ? 0.5 : 0.16)); c = mix(dark, c, 0.18 + 0.82 * smooth(0.05, 0.11, s)); }
    else if (x > 0.7 || (x > -2.2 && y < 0.3)) c = mix(dark, c, 0.3 + 0.7 * smooth(0.15, 0.6, Math.sin(x * 9 + w * 2)));   // vằn chân
    return tone(c, d, 0.5);
  }, { size: 1024, rough: 0.55 });
}

module.exports = { cloudedLeopard, whippingFrog, cells, tone };
