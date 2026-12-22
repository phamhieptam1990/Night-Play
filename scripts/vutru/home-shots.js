// Chụp ảnh THẬT cho trang chủ (thẻ 5 thế giới + dải Khám Phá Vũ Trụ) -> landing/lp/img/home/*.webp
// Dùng: NODE_PATH=<puppeteer-core>:<node_modules> node scripts/vutru/home-shots.js [baseUrl=http://127.0.0.1:8822]  (base phải phục vụ landing/ và gốc repo cho /shared)
const puppeteer = require('puppeteer-core'), sharp = require('sharp'), fs = require('fs'), path = require('path');
const base = process.argv[2] || 'http://127.0.0.1:8822', out = path.join(__dirname, '..', '..', 'landing', 'lp', 'img', 'home'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(out, { recursive: true });
const only = (process.env.ONLY || '').split(',').filter(Boolean); // ONLY=w-ngoaingu: chỉ chụp ảnh này
const save = async (p, name, w, h, q) => { const b = await p.screenshot({ type: 'png' }); await sharp(b).resize(w, h, { fit: 'cover' }).webp({ quality: q || 68 }).toFile(path.join(out, name + '.webp')); console.log(name, fs.statSync(path.join(out, name + '.webp')).size); };
(async () => {
  const br = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const vt = async (name, url, ms, js) => { if (only.length && !only.includes(name)) return; const p = await br.newPage(); await p.setViewport({ width: 1000, height: 640 }); await p.goto(base + '/vu-tru/?q=high' + url, { waitUntil: 'load' }); await wait(ms);
    if (js) { await p.evaluate(js); await wait(6500); }
    await p.addStyleTag({ content: 'body > *:not(#vt-stage){visibility:hidden!important}' }); await wait(300); await save(p, name, 800, 512); await p.close(); };
  await vt('vt-trai-dat', '#trai-dat', 5000);
  await vt('vt-sao-hoa', '#sao-hoa', 5000);
  await vt('vt-sao-tho', '#sao-tho', 5000);
  await vt('vt-cuc-quang', '#nointro', 4000, () => import('/vu-tru/js/vt-fx-all.js').then(() => window.__vt.fx.start('cuc-quang', {})));
  await vt('vt-ha-long', '#nointro', 4000, () => window.__vtWalk.go('halong', 'country'));
  const ph = async (name, url, ms) => { if (only.length && !only.includes(name)) return; const p = await br.newPage(); await p.setViewport({ width: 390, height: 520, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await p.setExtraHTTPHeaders({ 'Accept-Language': 'vi-VN,vi' }); await p.evaluateOnNewDocument(() => { try { localStorage.setItem('theme', 'dark'); localStorage.setItem('lang', 'vi'); } catch (e) {} }); await p.goto(base + url, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await wait(ms + 800); await save(p, name, 520, 693); await p.close(); };
  await ph('w-hocvui', '/hoc/', 2500); await ph('w-ngoaingu', '/ngoaingu/', 3000); await ph('w-tinhoc', '/tinhoc/', 2500); await ph('w-game', '/play/', 3000);
  await br.close();
})().catch((e) => { console.error(e); process.exit(1); });
