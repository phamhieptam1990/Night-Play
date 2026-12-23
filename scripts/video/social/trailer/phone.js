// Tài nguyên cảnh điện thoại: nền sao + khung iPhone (PNG, màn hình khoét trống) + ngón tay (hand.svg). Hình học theo khổ video.
const fs = require('fs'), path = require('path'), sharp = require('sharp');
const geom = (w, h) => { const tall = h > w * 1.5, pw = tall ? 520 : 360, ins = Math.round(pw * 0.028), sw = pw - 2 * ins, sh = Math.round(sw * 844 / 390), ph = sh + 2 * ins, x0 = Math.round((w - pw) / 2), y0 = tall ? 400 : 330;
  return { pw, ph, ins, sw, sh, x0, y0, sx: x0 + ins, sy: y0 + ins, fw: Math.round(w * 0.12) }; };
async function make(br, w, h, g, dir) {
  fs.mkdirSync(dir, { recursive: true });
  const r = g.pw * 0.15, ri = r - g.ins, bez = path.join(dir, 'bezel.png'), bg = path.join(dir, 'bg.png'), fin = path.join(dir, 'finger.png');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4b5170"/><stop offset=".5" stop-color="#171a2a"/><stop offset="1" stop-color="#3a3f5c"/></linearGradient></defs>
  <path fill-rule="evenodd" fill="url(#m)" d="M${g.x0 + r},${g.y0}h${g.pw - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${g.ph - 2 * r}a${r},${r} 0 0 1 -${r},${r}h-${g.pw - 2 * r}a${r},${r} 0 0 1 -${r},-${r}v-${g.ph - 2 * r}a${r},${r} 0 0 1 ${r},-${r}z
  M${g.sx + ri},${g.sy}h${g.sw - 2 * ri}a${ri},${ri} 0 0 1 ${ri},${ri}v${g.sh - 2 * ri}a${ri},${ri} 0 0 1 -${ri},${ri}h-${g.sw - 2 * ri}a${ri},${ri} 0 0 1 -${ri},-${ri}v-${g.sh - 2 * ri}a${ri},${ri} 0 0 1 ${ri},-${ri}z"/>
  <rect x="${g.x0 + g.pw / 2 - g.pw * 0.14}" y="${g.sy + g.pw * 0.026}" width="${g.pw * 0.28}" height="${g.pw * 0.07}" rx="${g.pw * 0.035}" fill="#05060b"/></svg>`;
  await sharp(Buffer.from(svg)).png().toFile(bez);
  const st = Array.from({ length: 70 }, (_, i) => { const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12345.678; return `<circle cx="${(a - Math.floor(a)) * w}" cy="${(b - Math.floor(b)) * h}" r="${0.6 + (i % 3) * 0.5}" fill="#fff" opacity="${0.25 + (i % 4) * 0.12}"/>`; }).join('');
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><radialGradient id="g" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#1c2a66"/><stop offset=".55" stop-color="#0a1030"/><stop offset="1" stop-color="#02030c"/></radialGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/>${st}</svg>`)).jpeg({ quality: 95 }).toFile(bg);
  await sharp(path.join(__dirname, '..', '..', 'assets', 'hand.svg'), { density: 300 }).resize({ width: g.fw }).png().toFile(fin);
  return { bg, bezel: bez, finger: fin };
}
module.exports = { geom, make };
