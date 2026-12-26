// Chụp ảnh THẬT cảnh /bau-troi/ cho og (1200x630 png), hero các trang con, thẻ trang chủ (worlds/tiles) và trang Mới.
// Dùng: NODE_PATH=<puppeteer-core>:<node_modules> node scripts/bautroi/shots-seo.js [baseUrl=http://127.0.0.1:8123]  (base phục vụ landing/)
// Cảnh chụp: 500 m (mây, tầng giữa, chim Việt Nam để tránh đàn chim phẳng), 8.000 m (trời thẫm), bay như chim (cắt lớn). Giao diện ẩn hết.
const puppeteer = require('puppeteer-core'), sharp = require('sharp'), fs = require('fs'), path = require('path');
const base = process.argv[2] || 'http://127.0.0.1:8123', L = path.join(__dirname, '..', '..', 'landing'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ARGS = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'];
const HIDE = '.kp-ui2,.kp-ui2 *,[class*="bt-"],.kp-toast,.kp-vh{visibility:hidden!important}';
async function shot(br, w, h, height, region, fly, mobile, hide) {
  const p = await br.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: !!mobile, hasTouch: !!mobile });
  await p.evaluateOnNewDocument(() => { try { localStorage.setItem('kp-theme', 'dark'); } catch (e) {} });
  await p.goto(`${base}/bau-troi/?q=high`, { waitUntil: 'load' }); await wait(6000);
  await p.evaluate(async (ht, rg) => { window.__bt.setNight(false); await window.__bt.setRegion(rg); window.__bt.bar.set(ht); }, height, region); await wait(5000);
  if (fly) { await p.evaluate((id) => window.__bt.startFly(window.__bt.species.find((x) => x.id === id)), fly); await wait(3000); }
  if (hide) await p.addStyleTag({ content: HIDE }); await wait(400);
  const b = await p.screenshot({ type: 'png' }); await p.close(); return b;
}
const webp = async (b, file, w, h, max) => { let q = 74, o; do { o = await sharp(b).resize(w, h, { fit: 'cover' }).webp({ quality: q }).toBuffer(); q -= 6; } while (max && o.length > max && q > 20); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, o); console.log(path.relative(L, file), o.length); };
const svg = (sub, txt) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#071a33" stop-opacity="0"/><stop offset="1" stop-color="#071a33" stop-opacity=".92"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/>
<text x="56" y="66" font-family="Helvetica,Arial,sans-serif" font-weight="800" font-size="36" fill="#fff">Night Play</text><text x="56" y="520" font-family="Helvetica,Arial,sans-serif" font-weight="800" font-size="74" fill="#fff">Khám Phá Bầu Trời</text>
<text x="58" y="572" font-family="Helvetica,Arial,sans-serif" font-size="30" fill="#d3e9ff">${sub}</text><text x="1144" y="590" text-anchor="end" font-family="Helvetica,Arial,sans-serif" font-weight="700" font-size="30" fill="#9fd0ff">${txt}</text></svg>`);
(async () => {
  const br = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ARGS });
  const D = path.join(L, 'bau-troi/img'), SUB = 'Bay từ ngọn cỏ lên 11.300 m · 3D · miễn phí';
  for (const [name, hgt, region, fly, txt, hero] of [['og', 500, 'vn', null, 'Tầng giữa · 500 m', 'hero-trung'], ['og-cao', 8000, 'all', null, 'Tầng cao · 8.000 m', 'hero-cao'], ['og-bay', 1500, 'all', 'cat-lon', 'Bay như chim', 'hero-bay']]) {
    const wide = await shot(br, 1200, 630, hgt, region, fly, false, true);
    let b = await sharp(await sharp(wide).blur(0.6).toBuffer()).composite([{ input: svg(SUB, txt) }]).png().toBuffer();
    for (const c of [128, 96, 64, 48, 32]) { b = await sharp(b).png({ palette: true, colours: c, dither: 0.25, quality: 70, effort: 10 }).toBuffer(); if (b.length <= 120 * 1024) break; }
    fs.writeFileSync(path.join(D, name + '.png'), b); console.log(name + '.png', b.length);
    await webp(wide, path.join(D, hero + '.webp'), 1000, 750, 90000);
    if (name === 'og') { await webp(wide, path.join(L, 'lp/img/worlds/bautroi.webp'), 1000, 750, 90000); await webp(wide, path.join(L, 'lp/img/tiles/bautroi.webp'), 600, 600, 60000);
      fs.copyFileSync(path.join(D, 'og.png'), path.join(L, 'moi/img/og-kham-pha-bau-troi.png')); }
  }
  const mob = await shot(br, 400, 520, 500, 'vn', null, true, false); await webp(mob, path.join(L, 'moi/img/kham-pha-bau-troi.webp'), 480, 624, 45 * 1024);
  await br.close();
})().catch((e) => { console.error(e); process.exit(1); });
