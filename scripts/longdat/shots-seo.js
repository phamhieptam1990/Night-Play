// Chụp ảnh THẬT cảnh /long-dat/ cho og (1200x630 png), hero các trang con, thẻ trang chủ (worlds/tiles) và trang Mới.
// Dùng: NODE_PATH=<puppeteer-core>:<node_modules> node scripts/longdat/shots-seo.js [baseUrl=http://127.0.0.1:8123]  (base phục vụ landing/)
// Thẻ trang chủ (worlds/tiles) dùng khung tổ kiến (sáng, dễ nhận ở ô nhỏ). Khung: hang sâu có đèn pin (og, hero-sau), tổ kiến cắt ngang (og-to, hero-to), cột hoá thạch (og-hoa-thach, hero-hoa-thach), hang nông (hero-nong). Giao diện ẩn hết (trừ nhãn các buồng của tổ).
const puppeteer = require('puppeteer-core'), sharp = require('sharp'), fs = require('fs'), path = require('path');
const base = process.argv[2] || 'http://127.0.0.1:8123', L = path.join(__dirname, '..', '..', 'landing'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ARGS = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'];
const HIDE = '.kp-ui2 *,.kp-toast,.kp-vh{visibility:hidden!important}.kp-ui2 .ld-room,.kp-ui2 .ld-room *{visibility:visible!important}';
async function shot(br, w, h, hash, mouse, mobile, hide) {
  const p = await br.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: !!mobile, hasTouch: !!mobile });
  await p.evaluateOnNewDocument(() => { try { localStorage.setItem('kp-theme', 'dark'); } catch (e) {} });
  await p.goto(`${base}/long-dat/?q=high`, { waitUntil: 'load' }); await wait(7000);
  await p.evaluate((h) => { location.hash = h; }, hash); await wait(4500);
  if (mouse) { await p.mouse.move(mouse[0] * w, mouse[1] * h); await p.mouse.move(mouse[0] * w + 2, mouse[1] * h + 2); await wait(2500); }
  if (hide) await p.addStyleTag({ content: HIDE }); await wait(500);
  const b = await p.screenshot({ type: 'png' }); await p.close(); return b;
}
const webp = async (b, file, w, h, max) => { let q = 74, o; do { o = await sharp(b).resize(w, h, { fit: 'cover' }).webp({ quality: q }).toBuffer(); q -= 6; } while (max && o.length > max && q > 20); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, o); console.log(path.relative(L, file), o.length); };
const svg = (sub, txt) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#1a110a" stop-opacity="0"/><stop offset="1" stop-color="#1a110a" stop-opacity=".92"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/>
<text x="56" y="66" font-family="Helvetica,Arial,sans-serif" font-weight="800" font-size="36" fill="#fff">Night Play</text><text x="56" y="520" font-family="Helvetica,Arial,sans-serif" font-weight="800" font-size="74" fill="#fff">Khám Phá Lòng Đất</text>
<text x="58" y="572" font-family="Helvetica,Arial,sans-serif" font-size="30" fill="#f3dcc0">${sub}</text><text x="1144" y="590" text-anchor="end" font-family="Helvetica,Arial,sans-serif" font-weight="700" font-size="30" fill="#ffc27a">${txt}</text></svg>`);
(async () => {
  const br = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ARGS });
  const D = path.join(L, 'long-dat/img'), SUB = 'Chui xuống hang sâu, lùi về quá khứ · 3D · miễn phí';
  for (const [name, hash, mouse, txt, hero] of [['og', 'hang-sau', [0.27, 0.58], 'Hang sâu · đèn pin', 'hero-sau'], ['og-to', 'to-kien', null, 'Tổ kiến cắt ngang', 'hero-to'], ['og-hoa-thach', 'hoa-thach', null, 'Cột hoá thạch', 'hero-hoa-thach']]) {
    let wide = await shot(br, 1200, 630, hash, mouse, false, true);
    if (name === 'og') wide = await sharp(wide).modulate({ brightness: 1.6 }).png().toBuffer(); // hang tối: nâng sáng để thấy vùng đèn pin
    if (name === 'og-to') { await webp(wide, path.join(L, 'lp/img/worlds/longdat.webp'), 1000, 750, 90000); await webp(wide, path.join(L, 'lp/img/tiles/longdat.webp'), 600, 600, 60000); }
    let b = await sharp(await sharp(wide).blur(0.6).toBuffer()).composite([{ input: svg(SUB, txt) }]).png().toBuffer();
    for (const c of [128, 96, 64, 48, 32]) { b = await sharp(b).png({ palette: true, colours: c, dither: 0.25, quality: 70, effort: 10 }).toBuffer(); if (b.length <= 120 * 1024) break; }
    fs.writeFileSync(path.join(D, name + '.png'), b); console.log(name + '.png', b.length);
    await webp(wide, path.join(D, hero + '.webp'), 1000, 750, 90000);
    if (name === 'og') {
      fs.copyFileSync(path.join(D, 'og.png'), path.join(L, 'moi/img/og-kham-pha-long-dat.png')); }
  }
  await webp(await shot(br, 1200, 630, 'hang-nong', null, false, true), path.join(D, 'hero-nong.webp'), 1000, 750, 90000);
  const mob = await shot(br, 400, 520, 'hang-sau', [0.5, 0.55], true, false); await webp(mob, path.join(L, 'moi/img/kham-pha-long-dat.webp'), 480, 624, 45 * 1024);
  await br.close();
})().catch((e) => { console.error(e); process.exit(1); });
