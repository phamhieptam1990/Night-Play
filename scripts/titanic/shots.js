// Chụp ảnh THẬT từ cảnh 3D Titanic cho: thẻ trang chủ (landing/lp/img/worlds/titanic.webp + lp/img/titanic/ngay|dem.webp),
// trang Mới (landing/moi/img/kham-pha-titanic.webp 480x624) và og-kham-pha-titanic.png (1200x630).
// Dùng: NODE_PATH=<puppeteer-core>:<node_modules> node scripts/titanic/shots.js [baseUrl=http://127.0.0.1:8830]  (base phục vụ landing/)
const puppeteer = require('puppeteer-core'), sharp = require('sharp'), fs = require('fs'), path = require('path');
const base = process.argv[2] || 'http://127.0.0.1:8830', L = path.join(__dirname, '..', '..', 'landing'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const out = { worlds: path.join(L, 'lp/img/worlds'), tt: path.join(L, 'lp/img/titanic'), moi: path.join(L, 'moi/img') };
Object.values(out).forEach((d) => fs.mkdirSync(d, { recursive: true }));
const ARGS = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'];
const HIDE = '.tt-ui,.tt-load,.tt-narr{visibility:hidden!important}';
async function shot(br, w, h, tod, dsf, mobile, extraCss, q, ms) {
  const p = await br.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: dsf || 1, isMobile: !!mobile, hasTouch: !!mobile });
  await p.evaluateOnNewDocument((tod) => { localStorage.setItem('tt-set', JSON.stringify({ theme: 'dark', fs: 1, lang: 'vi', tod, sound: false })); localStorage.setItem('tt-voyage-seen', '1'); }, tod);
  await p.goto(base + '/titanic/' + (q || '?q=high'), { waitUntil: 'load' }); await wait(ms || 9000);
  await p.addStyleTag({ content: HIDE + (extraCss || '') }); await wait(500);
  const b = await p.screenshot({ type: 'png' }); await p.close(); return b;
}
const webp = async (b, file, w, h, max) => { let q = 74, o; do { o = await sharp(b).resize(w, h, { fit: 'cover' }).webp({ quality: q }).toBuffer(); q -= 6; } while (max && o.length > max && q > 20); fs.writeFileSync(file, o); console.log(path.relative(L, file), o.length); };
(async () => {
  const br = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ARGS });
  if (process.env.ONLY === 'extra') { // ảnh thẻ thứ 3, 4 của dải trang chủ: xác tàu (lặn) + Cầu thang lớn (nội thất)
    await webp(await shot(br, 1000, 640, 'day', 1, false, '', '?wreck=dive-skip', 30000), path.join(out.tt, 'xac-tau.webp'), 1000, 750, 90000);
    await webp(await shot(br, 1000, 640, 'day', 1, false, '', '?walkdbg=grand-staircase', 35000), path.join(out.tt, 'cau-thang.webp'), 1000, 750, 90000); await br.close(); return;
  }
  const day = await shot(br, 1000, 640, 'day'), night = await shot(br, 1000, 640, 'night');
  await webp(night, path.join(out.worlds, 'titanic.webp'), 1000, 750, 90000);
  await webp(day, path.join(out.tt, 'ngay.webp'), 1000, 750, 90000); await webp(night, path.join(out.tt, 'dem.webp'), 1000, 750, 90000);
  const mob = await shot(br, 400, 520, 'night', 1.2, true);
  await webp(mob, path.join(out.moi, 'kham-pha-titanic.webp'), 480, 624, 45 * 1024);
  const wide = await shot(br, 1200, 630, 'night');
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#05070f" stop-opacity="0"/><stop offset="1" stop-color="#05070f" stop-opacity=".92"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/>
<text x="56" y="520" font-family="Helvetica,Arial,sans-serif" font-weight="800" font-size="74" fill="#fff">Khám Phá Titanic</text><text x="58" y="572" font-family="Helvetica,Arial,sans-serif" font-size="30" fill="#dfe6ff">Tham quan 3D RMS Titanic · đêm định mệnh · xác tàu</text>
<text x="56" y="66" font-family="Helvetica,Arial,sans-serif" font-weight="800" font-size="36" fill="#fff">Play Hub</text><text x="1144" y="590" text-anchor="end" font-family="Helvetica,Arial,sans-serif" font-weight="700" font-size="26" fill="#ffc65c">nightplay.vn/titanic/</text></svg>`);
  let b = await sharp(wide).composite([{ input: svg }]).png().toBuffer();
  for (const c of [192, 128, 96, 64]) { b = await sharp(await sharp(wide).composite([{ input: svg }]).png().toBuffer()).png({ palette: true, colours: c, dither: 0.6, effort: 8 }).toBuffer(); if (b.length <= 120 * 1024) break; }
  fs.writeFileSync(path.join(out.moi, 'og-kham-pha-titanic.png'), b); console.log('og-kham-pha-titanic.png', b.length);
  await br.close();
})().catch((e) => { console.error(e); process.exit(1); });
