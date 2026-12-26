// Chụp ảnh THẬT cảnh /rung-xanh/ cho og (1200x630 png), hero các trang con, thẻ trang chủ (worlds/tiles) và trang Mới.
// Dùng: NODE_PATH=<puppeteer-core>:<node_modules> node scripts/rungxanh/shots-seo.js [baseUrl=http://127.0.0.1:8123]  (base phục vụ landing/)
const puppeteer = require('puppeteer-core'), sharp = require('sharp'), fs = require('fs'), path = require('path');
const base = process.argv[2] || 'http://127.0.0.1:8123', L = path.join(__dirname, '..', '..', 'landing'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ARGS = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'];
const HIDE = '.kp-back,.kp-navt,.kp-mascot,.kp-toast,.kp-dock,.kp-top,.rx-top,[class*="kp-hud"],button,.kp-vh,.kp-sheet,.rx-depth,[class*="rx-tod"],[class*="rx-hint"]{visibility:hidden!important}';
async function shot(br, w, h, height, night, mobile, hide) {
  const p = await br.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: !!mobile, hasTouch: !!mobile });
  await p.evaluateOnNewDocument(() => { try { localStorage.setItem('kp-theme', 'dark'); } catch (e) {} });
  await p.goto(`${base}/rung-xanh/?q=high&night=${night ? 1 : 0}`, { waitUntil: 'load' }); await wait(6000);
  await p.evaluate((d) => window.__rx && window.__rx.bar.set(d), height); await wait(6000);
  if (hide) await p.addStyleTag({ content: HIDE }); await wait(400);
  const b = await p.screenshot({ type: 'png' }); await p.close(); return b;
}
const webp = async (b, file, w, h, max) => { let q = 74, o; do { o = await sharp(b).resize(w, h, { fit: 'cover' }).webp({ quality: q }).toBuffer(); q -= 6; } while (max && o.length > max && q > 20); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, o); console.log(path.relative(L, file), o.length); };
const svg = (sub, txt) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#06160c" stop-opacity="0"/><stop offset="1" stop-color="#06160c" stop-opacity=".92"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/>
<text x="56" y="66" font-family="Helvetica,Arial,sans-serif" font-weight="800" font-size="36" fill="#fff">Night Play</text><text x="56" y="520" font-family="Helvetica,Arial,sans-serif" font-weight="800" font-size="74" fill="#fff">Khám Phá Rừng Xanh</text>
<text x="58" y="572" font-family="Helvetica,Arial,sans-serif" font-size="30" fill="#cdeec4">${sub}</text><text x="1144" y="590" text-anchor="end" font-family="Helvetica,Arial,sans-serif" font-weight="700" font-size="30" fill="#a8e6a0">${txt}</text></svg>`);
(async () => {
  const br = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ARGS });
  const D = path.join(L, 'rung-xanh/img');
  for (const [name, hgt, night, txt, hero] of [['og', 25, false, 'Tán rừng · 25 m', 'hero-tan'], ['og-dem', 3, true, 'Đêm · đom đóm', 'hero-dem'], ['og-tham-la', 1, false, 'Thảm lá mục · 1 m', 'hero-tham-la']]) {
    const wide = await shot(br, 1200, 630, hgt, night, false, true);
    let b = await sharp(await sharp(wide).blur(0.8).toBuffer()).composite([{ input: svg('Leo từ thảm lá lên tầng vượt tán · 3D · miễn phí', txt) }]).png().toBuffer();
    for (const c of [96, 64, 48, 32]) { b = await sharp(b).png({ palette: true, colours: c, dither: 0.25, quality: 70, effort: 10 }).toBuffer(); if (b.length <= 120 * 1024) break; }
    fs.writeFileSync(path.join(D, name + '.png'), b); console.log(name + '.png', b.length);
    await webp(wide, path.join(D, hero + '.webp'), 1000, 750, 90000);
    if (name === 'og') { await webp(wide, path.join(L, 'lp/img/worlds/rungxanh.webp'), 1000, 750, 90000); await webp(wide, path.join(L, 'lp/img/tiles/rungxanh.webp'), 600, 600, 60000); }
  }
  const mob = await shot(br, 400, 520, 25, false, true, false); await webp(mob, path.join(L, 'moi/img/kham-pha-rung-xanh.webp'), 480, 624, 45 * 1024);
  await br.close();
})().catch((e) => { console.error(e); process.exit(1); });
