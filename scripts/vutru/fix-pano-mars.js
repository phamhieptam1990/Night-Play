// K2: làm liền mạch 360° Sao Hỏa: (1) dải haze mịn phủ quanh chân trời che vệt cam nhạt, (2) làm mờ ngang quanh đường nối trái/phải để hết khác biệt đồ vật ở chân trời.
// Dùng: node scripts/vutru/fix-pano-mars.js <pano-sao-hoa.webp gốc> <ra>
const sharp = require('sharp');
const [inp, out] = process.argv.slice(2); const W = 2048, H = 1024;
(async () => {
  const haze = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.2" stop-color="#b98a68" stop-opacity="0"/><stop offset="0.285" stop-color="#b58a6a" stop-opacity=".62"/><stop offset="0.32" stop-color="#a98466" stop-opacity=".55"/><stop offset="0.375" stop-color="#a98466" stop-opacity="0"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/></svg>`);
  let img = await sharp(inp).resize(W, H).composite([{ input: haze }]).png().toBuffer();
  // quay ảnh nửa vòng để đường nối ở giữa, làm mờ dải rộng 220px quanh giữa, trộn mép mềm, quay lại
  const left = await sharp(img).extract({ left: 0, top: 0, width: W / 2, height: H }).toBuffer(), right = await sharp(img).extract({ left: W / 2, top: 0, width: W / 2, height: H }).toBuffer();
  const rolled = await sharp({ create: { width: W, height: H, channels: 3, background: '#000' } }).composite([{ input: right, left: 0, top: 0 }, { input: left, left: W / 2, top: 0 }]).png().toBuffer();
  const BW = 100, band = await sharp(rolled).extract({ left: W / 2 - BW / 2, top: 0, width: BW, height: H }).blur(3).ensureAlpha().raw().toBuffer();
  for (let y = 0; y < H; y++) for (let x = 0; x < BW; x++) band[(y * BW + x) * 4 + 3] = Math.round(255 * Math.min(1, Math.min(x, BW - 1 - x) / (BW * 0.45)));
  const bandPng = await sharp(band, { raw: { width: BW, height: H, channels: 4 } }).png().toBuffer();
  const fixed = await sharp(rolled).composite([{ input: bandPng, left: W / 2 - BW / 2, top: 0 }]).png().toBuffer();
  const l2 = await sharp(fixed).extract({ left: 0, top: 0, width: W / 2, height: H }).toBuffer(), r2 = await sharp(fixed).extract({ left: W / 2, top: 0, width: W / 2, height: H }).toBuffer();
  await sharp({ create: { width: W, height: H, channels: 3, background: '#000' } }).composite([{ input: r2, left: 0, top: 0 }, { input: l2, left: W / 2, top: 0 }]).webp({ quality: 86 }).toFile(out);
  console.log('ok');
})().catch((e) => { console.error(e); process.exit(1); });
