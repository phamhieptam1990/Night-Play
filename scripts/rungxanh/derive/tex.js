// Sửa thẳng ảnh da (giữ nguyên UV và chi tiết): fn([r, g, b]) → [r, g, b]. Dùng cho mô hình đúng dáng, chỉ khác màu.
const { req, prims } = require('./lib.js');
const sharp = req('sharp');
async function recolor(doc, fn) {
  const seen = new Set();
  for (const p of prims(doc)) {
    const t = p.getMaterial()?.getBaseColorTexture(); if (!t || seen.has(t)) continue; seen.add(t);
    const { data, info } = await sharp(Buffer.from(t.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    for (let i = 0; i < data.length; i += 4) { const c = fn([data[i], data[i + 1], data[i + 2]]); data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; }
    t.setImage(new Uint8Array(await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer())).setMimeType('image/png');
  }
}
// bản quét kèm bảng màu chuẩn: bỏ mảnh có ít tam giác hơn 30% mảnh lớn nhất
async function dropSmall(doc) {
  const n = (p) => p.getIndices().getCount(), max = Math.max(...prims(doc).map(n));
  for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) if (n(p) < max * 0.3) m.removePrimitive(p);
}
module.exports = { recolor, dropSmall };
