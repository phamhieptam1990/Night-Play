// Mở trang Rubik trong Chrome thật cho các kiểm (check-lesson-glass.js, check-sfx.js). BASE = máy chủ tĩnh phục vụ landing/ (mặc định :8131).
const fs = require('fs'), path = require('path'), pp = require('puppeteer-core');
const BASE = process.env.BASE || 'http://localhost:8131', CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ROOT = path.join(__dirname, '../..');
const launch = () => pp.launch({ executablePath: CHROME, headless: 'new', args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
async function open(br, { w = 375, h = 553, theme = 'dark', fsz = 2, reduce = false, set = null, errs = [] } = {}) {
  const ctx = await br.createBrowserContext(), pg = await ctx.newPage(), touch = w < 1000;
  await pg.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: touch, hasTouch: touch });
  pg.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|favicon|status of 501/.test(m.text())) errs.push('console: ' + m.text()); });
  pg.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  await pg.evaluateOnNewDocument((t, f, s) => { if (sessionStorage.s) return; sessionStorage.s = 1; localStorage.clear(); localStorage.setItem('rb-coach', '1');
    localStorage.setItem('theme', t); localStorage.setItem('rb-fs', String(f)); if (s) localStorage.setItem('rb-set', JSON.stringify(s)); }, theme, fsz, set);
  if (reduce) await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await pg.setRequestInterception(true); pg.on('request', (r) => {
    if (/__reload|^https?:\/\/(?!localhost)/.test(r.url())) return r.abort();
    const p = new URL(r.url()).pathname, f = ROOT + p;   // /shared/ nằm ở gốc repo, ngoài landing/
    return p.startsWith('/shared/') && fs.existsSync(f) ? r.respond({ body: fs.readFileSync(f), contentType: 'text/javascript' }) : r.continue();
  });
  await pg.setBypassServiceWorker(true); await pg.goto(BASE + '/rubik/', { waitUntil: 'load', timeout: 60000 });
  await pg.waitForFunction(() => window.RB && RB.xray && RB.keypad && RB.lessons && RB.themes, { timeout: 30000 });
  return pg;
}
const idle = (pg) => pg.waitForFunction(() => !RB.anim.isBusy(), { timeout: 15000 });
async function lesson(pg, id, phase = 'tay') {   // mở bài theo id, chờ tới pha "Tới bạn" (hoặc "Xem")
  await pg.evaluate((i) => RB.lessons.openId(i), id);
  await pg.waitForFunction(() => document.body.dataset.lmode === 'xem' || document.body.dataset.lmode === 'tay', { timeout: 15000 });
  if (phase === 'tay') { await pg.evaluate(() => { if (document.body.dataset.lmode === 'xem') document.querySelector('.rb-pk-act').click(); });
    await pg.waitForFunction(() => document.body.dataset.lmode === 'tay' && !document.getElementById('rb-lesson-ctl').hidden, { timeout: 15000 }); await idle(pg); }
}
module.exports = { launch, open, idle, lesson, BASE, ROOT };
