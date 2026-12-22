// Chụp UI chọn nước / điểm đặt chân (mobile 375x553, sáng + tối) và đo tràn ngang. Dùng: NODE_PATH=<puppeteer-core> node scripts/vutru/b-shots.js <outDir> [base]
const puppeteer = require('puppeteer-core'), fs = require('fs');
const out = process.argv[2], base = process.argv[3] || 'http://localhost:8831/vu-tru/index.html', sleep = ms => new Promise(r => setTimeout(r, ms));
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ISO = (process.env.ISO || 'VNM,THA,TUV').split(','), FS = (process.env.FS || '1').split(',');
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=swiftshader'] }), log = [];
  for (const theme of ['light', 'dark']) for (const fs_ of FS) {
    const p = await b.newPage(); await p.setViewport({ width: 375, height: 553, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    p.on('pageerror', e => log.push('ERR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) log.push('console ' + m.text().slice(0, 120)); });
    await p.evaluateOnNewDocument((th, f) => { localStorage.setItem('theme', th); localStorage.setItem('vt-set', JSON.stringify({ theme: th, fs: +f, lang: 'vi' })); localStorage.setItem('vt-intro-seen', '1'); }, theme, fs_);
    for (const iso of ISO) {
      if (iso === ISO[0]) { await p.goto(base + '?nointro=1&lang=vi#country-' + iso, { waitUntil: 'load' }); await sleep(9000); }
      else { await p.evaluate(i => dispatchEvent(new CustomEvent('vt:go', { detail: { scene: 'country', id: i } })), iso); await sleep(5000); }
      await p.screenshot({ path: `${out}/${iso}-${theme}-fs${fs_}-1.png` });
      await p.evaluate(() => { const pl = document.querySelector('#vt-country .vt-places'), b = document.querySelector('#vt-country .vt-card-body'); if (pl && b) b.scrollTop = pl.offsetTop - 60; else if (b) b.scrollTop = 400; }); await sleep(500);
      await p.screenshot({ path: `${out}/${iso}-${theme}-fs${fs_}-2.png` });
      const m = await p.evaluate(() => ({ ow: document.documentElement.scrollWidth - innerWidth, rows: document.querySelectorAll('#vt-country .vt-place-row').length }));
      log.push(`${theme} fs${fs_} ${iso} overflowX=${m.ow} placeRows=${m.rows}`);
    }
    await p.goto(base + '?nointro=1&lang=vi', { waitUntil: 'load' }); await sleep(3500);
    await p.evaluate(() => document.querySelector('.vt-dk[data-k="search"]').click()); await sleep(1200);
    await p.evaluate(() => { const g = document.querySelector('.vt-cgrp'); if (g) g.scrollIntoView(); }); await sleep(500);
    await p.screenshot({ path: `${out}/search-${theme}-fs${fs_}.png` });
    await p.close();
  }
  await b.close(); console.log(log.join('\n'));
})().catch(e => { console.error(e); process.exit(1); });
