// Chụp ảnh THẬT cảnh lặn /dai-duong/ cho og (1200x630 png), thẻ trang chủ (worlds/tiles) và trang Mới.
// Dùng: NODE_PATH=<puppeteer-core>:<node_modules> node scripts/daiduong/shots-seo.js [baseUrl=http://127.0.0.1:8831]  (base phục vụ landing/)
const puppeteer = require('puppeteer-core'), sharp = require('sharp'), fs = require('fs'), path = require('path');
const base = process.argv[2] || 'http://127.0.0.1:8831', L = path.join(__dirname, '..', '..', 'landing'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ARGS = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'];
const HIDE = '.kp-back,.kp-navt,.kp-mascot,.kp-toast,.kp-dock,.kp-depth,.kp-load,.kp-sheet,.kp-top,[class*="kp-hud"],button,.kp-vh{visibility:hidden!important}';
async function shot(br, w, h, depth, mobile, hide) {
  const p = await br.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: !!mobile, hasTouch: !!mobile });
  await p.evaluateOnNewDocument(() => { try { localStorage.setItem('kp-theme', 'dark'); } catch (e) {} });
  await p.goto(base + '/dai-duong/?q=high', { waitUntil: 'load' }); await wait(6000);
  await p.evaluate((d) => window.__kp && window.__kp.bar.set(d), depth); await wait(6000);
  if (hide) await p.addStyleTag({ content: HIDE }); await wait(400);
  const b = await p.screenshot({ type: 'png' }); await p.close(); return b;
}
const webp = async (b, file, w, h, max) => { let q = 74, o; do { o = await sharp(b).resize(w, h, { fit: 'cover' }).webp({ quality: q }).toBuffer(); q -= 6; } while (max && o.length > max && q > 20); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, o); console.log(path.relative(L, file), o.length); };
const svg = (sub, depthTxt) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#021018" stop-opacity="0"/><stop offset="1" stop-color="#021018" stop-opacity=".92"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/>
<text x="56" y="66" font-family="Helvetica,Arial,sans-serif" font-weight="800" font-size="36" fill="#fff">Night Play</text><text x="56" y="520" font-family="Helvetica,Arial,sans-serif" font-weight="800" font-size="74" fill="#fff">Khám Phá Đại Dương</text>
<text x="58" y="572" font-family="Helvetica,Arial,sans-serif" font-size="30" fill="#bfe9ff">${sub}</text><text x="1144" y="590" text-anchor="end" font-family="Helvetica,Arial,sans-serif" font-weight="700" font-size="30" fill="#7fd6ff">${depthTxt}</text></svg>`);
(async () => {
  const br = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ARGS });
  const D = path.join(L, 'dai-duong/img');
  for (const [name, depth, txt] of [['og', 20, '20 m'], ['og-1000', 900, '900 m'], ['og-3000', 3000, '3.000 m']]) {
    const wide = await shot(br, 1200, 630, depth, false, true);
    let b = await sharp(wide).composite([{ input: svg('Lặn từ mặt biển xuống rãnh Mariana · 3D · miễn phí', txt) }]).png().toBuffer();
    for (const c of [192, 128, 96, 64]) { b = await sharp(b).png({ palette: true, colours: c, dither: 0.6, effort: 8 }).toBuffer(); if (b.length <= 120 * 1024) break; }
    fs.writeFileSync(path.join(D, name + '.png'), b); console.log(name + '.png', b.length);
    if (name === 'og') { await webp(wide, path.join(L, 'lp/img/worlds/daiduong.webp'), 1000, 750, 90000); await webp(wide, path.join(L, 'lp/img/tiles/daiduong.webp'), 600, 600, 60000); await webp(wide, path.join(D, 'hero-sang.webp'), 1000, 750, 90000); }
    if (name === 'og-1000') await webp(wide, path.join(D, 'hero-chang-vang.webp'), 1000, 750, 90000);
    if (name === 'og-3000') await webp(wide, path.join(D, 'hero-nua-dem.webp'), 1000, 750, 90000);
  }
  const mob = await shot(br, 400, 520, 200, true, false); await webp(mob, path.join(L, 'moi/img/kham-pha-dai-duong.webp'), 480, 624, 45 * 1024);
  await br.close();
})().catch((e) => { console.error(e); process.exit(1); });
