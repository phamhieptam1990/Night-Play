// Bộ sinh ảnh hero 34 bài Tin học 10 (SVG isometric Neon Glass, nền trong suốt, màu theo --nx/--nk/--cy) + index.json + preview.html.
// Chạy: node scripts/ngoaingu/gen-th10-hero.js [thư mục ra, mặc định landing/tinhoc/lop-10/img/hero] [--webp]
// WebP (cần NODE_PATH tới puppeteer-core): render bằng Chrome với màu mặc định Cyber Fox. TỆP SINH — không sửa tay.
'use strict';
const fs = require('fs'), path = require('path');
const { kit, P: GP, OX, OY } = require('./iso-geom');
const parts = require('./th10-hero-parts');
const SCENES = require('./th10-hero-scenes-a').concat(require('./th10-hero-scenes-b')).concat(require('./th10-hero-scenes-c')).filter((s, i, a) => a.map((x) => x.id).lastIndexOf(s.id) === i).sort((p, q) => p.id.localeCompare(q.id));
const args = process.argv.slice(2), OUT = path.resolve(args.find((a) => !a.startsWith('--')) || path.join(__dirname, '../../landing/tinhoc/lop-10/img/hero'));
const NX = '#4cb2fa', NK = '#122d3f', S = 42, K = 1.24;

function build(sc) {
  const o = { id: sc.id, nx: NX, nk: NK }, g = kit(o), base = kit(o);
  base.box(-S, -S, -6, S, S, 0, 'nk');
  sc.build(g, parts);
  const nx = `var(--nx,${NX})`, id = `pni-${sc.id}`;
  const defs = base.defs.concat(g.defs).filter((d, i, a) => a.indexOf(d) === i).join('') +
    `<radialGradient id="${id}-hg"><stop offset="0" stop-color="${nx}" stop-opacity=".4"/><stop offset=".6" stop-color="${nx}" stop-opacity=".1"/><stop offset="1" stop-color="${nx}" stop-opacity="0"/></radialGradient>` +
    `<filter id="${id}-b8" x="-60%" y="-200%" width="220%" height="500%"><feGaussianBlur stdDeviation="8"/></filter>`;
  const glow = `<circle cx="120" cy="112" r="120" fill="url(#${id}-hg)"/><ellipse cx="120" cy="${OY + 40}" rx="96" ry="12" filter="url(#${id}-b8)" style="fill:${nx};fill-opacity:.55"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="th-hero" viewBox="-24 20 288 192" width="300" height="200" role="img" aria-label="${sc.t}">` +
    `<defs>${defs}</defs>${glow}<g transform="translate(0 -14) translate(${OX} ${OY}) scale(${sc.k || K}) translate(-${OX} -${OY})"><g opacity=".55">${base.out.join('')}</g>${g.out.join('')}</g></svg>\n`;
}

fs.mkdirSync(OUT, { recursive: true });
const idx = {};
for (const sc of SCENES) { fs.writeFileSync(path.join(OUT, sc.id + '.svg'), build(sc)); idx[sc.id] = { svg: sc.id + '.svg', webp: sc.id + '.webp', t: sc.t }; }
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(idx, null, 1) + '\n');
const cell = (sc, w) => `<figure><img src="${sc.id}.svg" width="${w}"><figcaption>${sc.id.slice(1)} ${sc.t}</figcaption></figure>`;
fs.writeFileSync(path.join(OUT, 'preview.html'), `<!doctype html><meta charset="utf-8"><title>Hero Tin học 10</title><style>body{margin:0;font:11px system-ui}
.r{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;padding:10px}.d{background:linear-gradient(180deg,#1b1440,#05060c);color:#eef1ff}.l{background:linear-gradient(180deg,#d9f4ff,#f6f7fb);color:#1a1a33}
figure{margin:0;text-align:center}img{width:100%;height:auto}</style><div class="r d">${SCENES.map((s) => cell(s, 300)).join('')}</div><div class="r l">${SCENES.map((s) => cell(s, 300)).join('')}</div>\n`);
console.log('✓ ' + SCENES.length + ' cảnh →', OUT);

if (args.includes('--webp')) (async () => {
  const pp = require('puppeteer-core'), br = await pp.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
  const pg = await br.newPage(); await pg.setViewport({ width: 600, height: 400, deviceScaleFactor: 1 });
  for (const sc of SCENES) {
    const svg = fs.readFileSync(path.join(OUT, sc.id + '.svg'), 'utf8').replace('width="300" height="200"', 'width="600" height="400"');
    await pg.setContent(`<body style="margin:0;background:transparent">${svg}`);
    await pg.screenshot({ path: path.join(OUT, sc.id + '.webp'), type: 'webp', quality: 82, omitBackground: true });
  }
  await br.close(); console.log('✓ webp');
})();
