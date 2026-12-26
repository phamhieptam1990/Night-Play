// Tô lại màu lông ngay trên ảnh da (giữ nguyên lưới, xương, hoạt ảnh): raster từng tam giác trong không gian UV, biết vị trí 3D của
// mỗi điểm ảnh rồi hỏi colorFn(vị trí, màu gốc, độ chi tiết, {mat, tri}) → màu mới (null = giữ nguyên). Cần TT_TOOLS.
const { req, prims, lum } = require('./lib.js');
const sharp = req('sharp');

async function paint(doc, colorFn, { size = 1024, blur = 6 } = {}) {
  const groups = new Map();   // mỗi ảnh da một lượt
  for (const p of prims(doc)) {
    if (!p.getAttribute('TEXCOORD_0')) continue;   // mảnh không có toạ độ ảnh (mắt đặc): giữ nguyên
    const m = p.getMaterial(), t = m.getBaseColorTexture(), key = t || m;
    (groups.get(key) || groups.set(key, { tex: t, mats: new Set(), list: [] }).get(key)).list.push(p); groups.get(key).mats.add(m);
  }
  for (const g of groups.values()) {
    let W = size, H = size, src;
    if (g.tex) {
      const im = sharp(Buffer.from(g.tex.getImage())).resize(size, size, { fit: 'fill' }).ensureAlpha();
      src = (await im.clone().raw().toBuffer());
    } else {
      const f = [...g.mats][0].getBaseColorFactor();
      src = Buffer.alloc(W * H * 4); for (let i = 0; i < W * H; i++) src.set([f[0] * 255, f[1] * 255, f[2] * 255, 255], i * 4);
    }
    const soft = await sharp(src, { raw: { width: W, height: H, channels: 4 } }).blur(blur).raw().toBuffer();
    const out = Buffer.from(src), done = new Uint8Array(W * H);
    for (const p of g.list) {
      const P = p.getAttribute('POSITION'), U = p.getAttribute('TEXCOORD_0'), I = p.getIndices(), mat = p.getMaterial().getName();
      for (let i = 0; i < I.getCount(); i += 3) {
        const ids = [0, 1, 2].map((j) => I.getScalar(i + j)), v = ids.map((k) => P.getElement(k, []));
        const uv = ids.map((k) => U.getElement(k, [])), o = [0, 1].map((k) => Math.floor(Math.min(uv[0][k], uv[1][k], uv[2][k]) + 1e-4));
        const [a, b, c] = uv.map((u) => [(u[0] - o[0]) * W, (u[1] - o[1]) * H]);
        const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(den) < 1e-9) continue;
        for (let y = Math.floor(Math.min(a[1], b[1], c[1])) - 1; y <= Math.ceil(Math.max(a[1], b[1], c[1])); y++) {
          for (let x = Math.floor(Math.min(a[0], b[0], c[0])) - 1; x <= Math.ceil(Math.max(a[0], b[0], c[0])); x++) {
            const l1 = ((b[1] - c[1]) * (x + 0.5 - c[0]) + (c[0] - b[0]) * (y + 0.5 - c[1])) / den;
            const l2 = ((c[1] - a[1]) * (x + 0.5 - c[0]) + (a[0] - c[0]) * (y + 0.5 - c[1])) / den, l3 = 1 - l1 - l2;
            const inside = l1 >= 0 && l2 >= 0 && l3 >= 0;
            if (!inside && Math.min(l1, l2, l3) < -0.12) continue;
            const px = ((x % W) + W) % W, py = ((y % H) + H) % H, at = py * W + px;
            if (done[at] === 2 || (done[at] && !inside)) continue;
            const q = [0, 1, 2].map((k) => v[0][k] * l1 + v[1][k] * l2 + v[2][k] * l3), orig = [src[at * 4], src[at * 4 + 1], src[at * 4 + 2]];
            const sl = [soft[at * 4], soft[at * 4 + 1], soft[at * 4 + 2]];
            const col = colorFn(q, orig, Math.max(0.55, Math.min(1.5, (lum(orig) + 6) / (lum(sl) + 6))), { mat, soft: sl });
            if (col) for (let k = 0; k < 3; k++) out[at * 4 + k] = Math.max(0, Math.min(255, Math.round(col[k])));
            else for (let k = 0; k < 3; k++) out[at * 4 + k] = orig[k];
            done[at] = inside ? 2 : 1;
          }
        }
      }
    }
    for (let pass = 0; pass < 6; pass++) {   // loang màu ra ngoài mép mảng UV để không lộ màu cũ ở đường nối
      const grow = [];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const at = y * W + x; if (done[at]) continue;
        const n = [x && at - 1, x < W - 1 && at + 1, y && at - W, y < H - 1 && at + W].find((k) => k !== false && k !== 0 && done[k]);
        if (n !== undefined) grow.push([at, n]);
      }
      for (const [at, n] of grow) { out.copy(out, at * 4, n * 4, n * 4 + 3); done[at] = 1; }
    }
    const png = await sharp(out, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
    const tex = g.tex || doc.createTexture('paint');
    tex.setImage(new Uint8Array(png)).setMimeType('image/png');
    for (const m of g.mats) m.setBaseColorTexture(tex).setBaseColorFactor([1, 1, 1, m.getBaseColorFactor()[3]]);
  }
}
module.exports = { paint };
