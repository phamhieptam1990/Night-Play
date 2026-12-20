// Dựng lại 4 ảnh Trái Đất từ nguồn có giấy phép rõ (K2, 2026-12-20). Dùng: node scripts/vutru/make-earth-tex.js <thư mục tải về> <landing/vu-tru/img>
// <thư mục tải về> cần: bm2016b.jpg (NASA Black Marble 2016), ss-clouds.jpg + ss-normal.tif (Solar System Scope, CC BY 4.0). Mặt nạ biển suy ra từ earth.webp (SSS).
const sharp = require('sharp'); const path = require('path');
const [src, out] = process.argv.slice(2);
(async () => {
  await sharp(path.join(src, 'bm2016b.jpg'), { limitInputPixels: false }).resize(2048, 1024).webp({ quality: 82 }).toFile(path.join(out, 'earth-lights.webp'));
  const g = await sharp(path.join(src, 'ss-clouds.jpg')).resize(1536, 768).greyscale().raw().toBuffer(); const rgba = Buffer.alloc(1536 * 768 * 4);
  for (let i = 0; i < g.length; i++) { rgba[i * 4] = rgba[i * 4 + 1] = rgba[i * 4 + 2] = 255; rgba[i * 4 + 3] = g[i]; }
  await sharp(rgba, { raw: { width: 1536, height: 768, channels: 4 } }).webp({ quality: 70, alphaQuality: 60 }).toFile(path.join(out, 'earth-clouds.webp'));
  await sharp(path.join(src, 'ss-normal.tif')).resize(2048, 1024).removeAlpha().webp({ quality: 85 }).toFile(path.join(out, 'earth-normal.webp'));
  const d = await sharp(path.join(out, 'earth.webp')).resize(1024, 512).removeAlpha().raw().toBuffer(); const m = Buffer.alloc(1024 * 512);
  for (let i = 0; i < m.length; i++) { const r = d[i * 3], gg = d[i * 3 + 1], b = d[i * 3 + 2]; m[i] = (b > r * 1.35 + 6 && b > gg * 1.02 && r < 120) ? 255 : 0; }
  await sharp(m, { raw: { width: 1024, height: 512, channels: 1 } }).blur(1.2).toColourspace('b-w').webp({ quality: 85 }).toFile(path.join(out, 'earth-spec.webp'));
  console.log('ok');
})().catch((e) => { console.error(e); process.exit(1); });
