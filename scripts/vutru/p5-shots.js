// P5: chụp UI "đặt chân" (sheet nước + panorama + chip ghi công) cho vài nước. Chạy: NODE_PATH=<puppeteer-core> node p5-shots.js --out=<thư mục> --iso=KHM,BGR [--base=http://localhost:8827] [--i=0]
const pp = require('puppeteer-core'), fs = require('fs');
const A = process.argv.slice(2), opt = (k, d) => { const a = A.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=').slice(1).join('=') : d; };
const BASE = opt('base', 'http://localhost:8827'), OUT = opt('out', '.'), ISO = opt('iso', 'KHM').split(','), I = opt('i', '0'), sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const br = await pp.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=swiftshader'] });
  for (const [vw, vh, tag] of [[390, 664, 'm'], [1280, 800, 'd']]) for (const iso of ISO) {
    const pg = await br.newPage(); await pg.setViewport({ width: vw, height: vh, deviceScaleFactor: 1 }); const errs = [];
    pg.on('pageerror', e => errs.push(String(e).slice(0, 100))); pg.on('requestfailed', r => /img\/pano/.test(r.url()) && errs.push('404 ' + r.url().slice(-30)));
    await pg.goto(`${BASE}/vu-tru/?nointro=1#country-${iso}`, { waitUntil: 'networkidle2' }).catch(() => {}); await sleep(4000);
    await pg.evaluate((iso) => window.dispatchEvent(new CustomEvent('vt:go', { detail: { scene: 'earth' } })), iso); await sleep(3000);
    await pg.evaluate((iso) => window.dispatchEvent(new CustomEvent('vt:go', { detail: { scene: 'country', id: iso } })), iso); await sleep(4500);
    await pg.screenshot({ path: `${OUT}/${iso}-${tag}-sheet.png` });
    await pg.evaluate(() => { const g = document.querySelector('#vt-country .vt-grip'); if (g) { g.click(); g.click(); } const b = document.querySelector('#vt-country .vt-card-body'); const s = [...document.querySelectorAll('#vt-country .vt-place')].pop(); if (b && s) b.scrollTop = s.offsetTop - 60; }); await sleep(1200);
    await pg.screenshot({ path: `${OUT}/${iso}-${tag}-list.png` });
    await pg.evaluate((iso, i) => window.dispatchEvent(new CustomEvent('vt:go', { detail: { scene: 'pano', id: iso, i: +i } })), iso, I); await sleep(6500);
    await pg.screenshot({ path: `${OUT}/${iso}-${tag}-pano.png` }); console.log(iso, tag, errs.length ? errs.join(' ; ') : 'ok'); await pg.close();
  }
  await br.close();
})();
