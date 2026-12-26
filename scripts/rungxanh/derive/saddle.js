// Khỉ đột lưng bạc: nhuộm mảng lông bạc ở lưng và hông, vẽ thẳng lên ảnh da theo vị trí 3D (giữ nguyên lưới và UV).
// Toạ độ mô hình gốc: y lên (đỉnh đầu 502), đầu về +z.
const { req, prims, noise, mix, smooth, lum } = require('./lib.js');
const sharp = req('sharp');
// mặt lưng (z theo độ cao y), đo trên hình chiếu cạnh
const BACK = [[0, -112], [50, -116], [100, -96], [200, -55], [300, 0], [370, 45], [420, 75]];
const backZ = (y) => { const i = Math.max(1, BACK.findIndex((b) => b[0] >= y) < 0 ? BACK.length - 1 : BACK.findIndex((b) => b[0] >= y)), [a, b] = [BACK[i - 1], BACK[i]]; return a[1] + ((y - a[0]) / (b[0] - a[0])) * (b[1] - a[1]); };
const weight = ([x, y, z]) => {
  const w = noise([x, y, z], 0.055) * 16, deep = z - backZ(y) + w;
  const back = smooth(78, 30, deep) * smooth(325 + w, 255 + w, y) * smooth(10, 50, y + w) * smooth(135, 95, Math.abs(x) + w);
  const hip = smooth(-5, -45, z + w) * smooth(165, 115, y + w) * smooth(5, 40, y);
  return Math.max(back, hip * 0.85);
};
async function silverback(doc) {
  for (const p of prims(doc)) {
    const t = p.getMaterial()?.getBaseColorTexture(); if (!t) continue;
    const { data, info } = await sharp(Buffer.from(t.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const out = Buffer.from(data), W = info.width, H = info.height, P = p.getAttribute('POSITION'), U = p.getAttribute('TEXCOORD_0'), I = p.getIndices();
    for (let i = 0; i < I.getCount(); i += 3) {
      const ids = [0, 1, 2].map((j) => I.getScalar(i + j)), q = ids.map((j) => P.getElement(j, [0, 0, 0])), u = ids.map((j) => U.getElement(j, [0, 0])).map(([a, b]) => [a * W, b * H]);
      const den = (u[1][1] - u[2][1]) * (u[0][0] - u[2][0]) + (u[2][0] - u[1][0]) * (u[0][1] - u[2][1]); if (Math.abs(den) < 1e-6) continue;
      for (let y = Math.floor(Math.min(u[0][1], u[1][1], u[2][1])) - 1; y <= Math.max(u[0][1], u[1][1], u[2][1]) + 1; y++) for (let x = Math.floor(Math.min(u[0][0], u[1][0], u[2][0])) - 1; x <= Math.max(u[0][0], u[1][0], u[2][0]) + 1; x++) {
        const a = ((u[1][1] - u[2][1]) * (x + 0.5 - u[2][0]) + (u[2][0] - u[1][0]) * (y + 0.5 - u[2][1])) / den;
        const b = ((u[2][1] - u[0][1]) * (x + 0.5 - u[2][0]) + (u[0][0] - u[2][0]) * (y + 0.5 - u[2][1])) / den, c = 1 - a - b;
        if (Math.min(a, b, c) < -0.08) continue;
        const pos = [0, 1, 2].map((k) => a * q[0][k] + b * q[1][k] + c * q[2][k]), k = weight(pos); if (k <= 0.01) continue;
        const o = ((((y % H) + H) % H) * W + (((x % W) + W) % W)) * 4, src = [data[o], data[o + 1], data[o + 2]];
        const hair = 1 + 0.16 * noise([pos[0] * 3, pos[1], pos[2] * 3], 0.12), tone = 138 + (lum(src) - 25) * 1.1;
        mix(src, [tone * 1.02, tone, tone * 0.96].map((v) => v * hair), k * 0.92).forEach((v, n) => { out[o + n] = Math.max(0, Math.min(255, Math.round(v))); });
      }
    }
    t.setImage(new Uint8Array(await sharp(out, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer())).setMimeType('image/png');
  }
}
module.exports = { silverback };
