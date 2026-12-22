// Ảnh + kiểm hành vi tab Cài đặt: NODE_PATH=<puppeteer-core> BASE=http://localhost:3000 node scripts/rubik/shots-settings.js <thư-mục-ra> [--w=375 --h=553]
const pp = require('puppeteer-core'), path = require('path'), fs = require('fs');
const BASE = process.env.BASE || 'http://localhost:3000', CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const out = process.argv[2] || '.', arg = (k, d) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '=' + d).split('=')[1];
const W = +arg('w', 375), H = +arg('h', 553); fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), errs = [], ok = (c, m) => { if (!c) errs.push('FAIL ' + m); };
(async () => {
  const br = await pp.launch({ executablePath: CHROME, headless: 'new', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const theme of ['dark', 'light']) for (const fsz of ['1', '4']) {
    const pg = await br.newPage(); await pg.setViewport({ width: W, height: H, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    pg.on('console', (m) => { if (m.type() === 'error') errs.push(theme + ' console: ' + m.text()); }); pg.on('pageerror', (e) => errs.push(theme + ' pageerror: ' + e.message));
    await pg.evaluateOnNewDocument((t, f) => { if (!sessionStorage.s) { sessionStorage.s = 1; localStorage.clear(); localStorage.setItem('theme', t); localStorage.setItem('rb-fs', f); } }, theme, fsz);
    await pg.goto(BASE + '/rubik/', { waitUntil: 'networkidle0' }); await sleep(600);
    await pg.click('#rb-tab-cai'); await sleep(500);
    const tag = `${theme}-${W}x${H}-fs${fsz}`;
    await pg.screenshot({ path: path.join(out, `cai1-${tag}.png`) });
    const sc = await pg.$('.rbst-scroll'); const total = await pg.evaluate((e) => e.scrollHeight - e.clientHeight, sc);
    for (let i = 1; i <= 4 && total > 0; i++) { await pg.evaluate((e, y) => { e.scrollTop = y; }, sc, Math.min(total, (i * (H - 150)))); await sleep(150); await pg.screenshot({ path: path.join(out, `cai${i + 1}-${tag}.png`) }); if (i * (H - 150) >= total) break; }
    if (theme === 'dark' && fsz === '1') {
      await pg.evaluate((e) => { e.scrollTop = 0; }, sc);
      await pg.click('.rbst-opt[data-v="pop"]'); await sleep(200);
      ok(await pg.evaluate(() => RB.themes.get() === 'pop' && RB.set.get('color') === 'pop'), 'đổi bộ màu pop');
      await pg.click('.rbst-sg[data-v="en"]'); await sleep(400);
      const t = await pg.evaluate(() => [document.querySelector('.rbst-head h2').textContent, document.querySelector('#rb-tab-giai span').textContent, document.documentElement.lang]);
      ok(t.join('|') === 'Settings|Solve|en', 'đổi sang en: ' + t.join('|'));
      await pg.screenshot({ path: path.join(out, `cai-en-${tag}.png`) });
      await pg.reload({ waitUntil: 'networkidle0' }); await sleep(500);
      const r = await pg.evaluate(() => [RB.i18n.lang, RB.themes.get(), document.querySelector('#rb-tab-gio span').textContent]);
      ok(r.join('|') === 'en|pop|Timer', 'sau reload: ' + r.join('|'));
      await pg.click('#rb-tab-giai'); await sleep(400); await pg.screenshot({ path: path.join(out, `giai-en-${tag}.png`) });
      await pg.click('#rb-tab-gio'); await sleep(400); await pg.screenshot({ path: path.join(out, `gio-en-${tag}.png`) });
      await pg.click('#rb-tab-cai'); await sleep(300);
      await pg.click('.rbst-swrow[role=switch]'); await sleep(100);   // tiếng tách tắt
      ok(await pg.evaluate(() => RB.set.get('sound') === false), 'tắt tiếng');
      await pg.click('.rbst-sg[data-v="light"]'); await sleep(300);
      ok(await pg.evaluate(() => document.documentElement.dataset.rbTheme === 'light'), 'đổi sang sáng');
      await pg.click('.rbst-sg[data-v="vi"]'); await sleep(300);
      ok(await pg.evaluate(() => document.querySelector('.rbst-head h2').textContent === 'Cài đặt'), 'về vi');
    }
    await pg.close();
  }
  await br.close(); console.log(errs.length ? errs.join('\n') : '✓ cài đặt ok'); process.exit(errs.length ? 1 : 0);
})();
