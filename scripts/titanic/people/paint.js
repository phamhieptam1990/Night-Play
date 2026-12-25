// Xử lý ảnh bề mặt: đổi màu theo độ sáng, thêm hạt vải / lấm than, rồi xếp vào atlas 2048.
const sharp = require((process.env.TT_TOOLS || '/Users/lap60775/a4b/luu-phien-24-12/nguoi-titanic/tools') + '/node_modules/sharp');
const rnd = (x, y, s) => { const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };
const vnoise = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, a = rnd(xi, yi, s), b = rnd(xi + 1, yi, s), c = rnd(xi, yi + 1, s), d = rnd(xi + 1, yi + 1, s), u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// rect: [u0, v0, u1, v1] theo UV (gốc dưới-trái). Trả buffer RGBA w×h.
async function cell(spec, rect, w, h) {
  let img;
  if (spec.file) {
    const meta = await sharp(spec.file).metadata(), W = meta.width, H = meta.height;
    const left = Math.max(0, Math.floor(rect[0] * W)), top = Math.max(0, Math.floor((1 - rect[3]) * H));
    img = sharp(spec.file).ensureAlpha().extract({ left, top, width: Math.max(1, Math.min(W - left, Math.ceil((rect[2] - rect[0]) * W))), height: Math.max(1, Math.min(H - top, Math.ceil((rect[3] - rect[1]) * H))) }).resize(w, h, { fit: 'fill' });
  } else img = sharp({ create: { width: w, height: h, channels: 4, background: spec.color || '#888888' } });
  const soft = spec.keepLight ? await img.clone().greyscale().blur(3.5).raw().toBuffer() : null, step = soft ? soft.length / (w * h) : 0;   // chỉ giữ mảng sáng lớn (cổ áo), bỏ chấm hoa văn
  const d = await img.raw().toBuffer();
  const tint = spec.tint && hex(spec.tint); let mean = 0, n = 0;
  if (tint) { for (let i = 0; i < d.length; i += 16) if (d[i + 3] > 40) { mean += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; n++; } mean = mean / Math.max(1, n) || 1; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; let r = d[i], g = d[i + 1], b = d[i + 2];
    if (tint) {
      const l = r * 0.3 + g * 0.59 + b * 0.11;
      if (spec.keepLight && soft[(y * w + x) * step] > spec.keepLight) { r = g = b = Math.min(245, l * 1.04); } else { const k = Math.min(1.9, Math.pow(l / mean, spec.contrast || 0.8)); r = tint[0] * k; g = tint[1] * k; b = tint[2] * k; }
    }
    if (spec.grain) { const k = 1 + (vnoise(x / 1.7, y / 1.7, 3) - 0.5) * spec.grain + (vnoise(x / 23, y / 23, 5) - 0.5) * spec.grain * 0.8; r *= k; g *= k; b *= k; }
    if (spec.soot) {
      const s = Math.min(1, Math.max(0, (vnoise(x / (w / 9), y / (h / 9), 11) * 0.65 + vnoise(x / (w / 34), y / (h / 34), 13) * 0.35 - 0.47) * 3.2)) * spec.soot;
      r = r * (1 - s) + 34 * s; g = g * (1 - s) + 28 * s; b = b * (1 - s) + 25 * s;
    }
    if (spec.mul) { r *= spec.mul[0]; g *= spec.mul[1]; b *= spec.mul[2]; }
    d[i] = Math.min(255, r); d[i + 1] = Math.min(255, g); d[i + 2] = Math.min(255, b);
    if (!spec.alpha) d[i + 3] = 255; else if (spec.fade) d[i + 3] *= spec.fade;
  }
  return d;
}
async function atlas(cells, size) {
  const comp = [];
  for (const c of cells) comp.push({ input: await cell(c.spec, c.rect, c.w, c.h), raw: { width: c.w, height: c.h, channels: 4 }, left: c.x, top: c.y });
  const raw = await sharp({ create: { width: size, height: size, channels: 4, background: { r: 60, g: 55, b: 50, alpha: 1 } } }).composite(comp).raw().toBuffer();
  return sharp(raw, { raw: { width: size, height: size, channels: 4 } }).webp({ quality: 84, alphaQuality: 90, effort: 5 }).toBuffer();
}
module.exports = { atlas };
