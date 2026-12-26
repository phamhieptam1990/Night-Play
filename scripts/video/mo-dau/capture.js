// Quay một bản từng khung: mỗi bước 1/30 s đồng hồ ảo, tiếng WebAudio dựng song song cùng đồng hồ (dừng/chạy đúng từng khung).
const fs = require('fs'), path = require('path'), puppeteer = require('puppeteer-core');
const clock = require('./clock.js'), endcard = require('./endcard.js'), { SIZE, END } = require('./pages.js');
const FPS = 30, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function open(br, page, orient, url, preview) {
  const pg = await br.newPage(), vp = { ...SIZE[orient] };
  if (preview) vp.deviceScaleFactor = 0.5;
  await pg.setViewport(vp);
  await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }, { name: 'prefers-color-scheme', value: 'dark' }]);
  await pg.setRequestInterception(true);
  pg.on('request', (r) => (/offline\.js|track-area\.js|\/sw\.js/.test(r.url()) ? r.abort() : r.continue()));
  await pg.evaluateOnNewDocument((st, dpr) => {
    Object.keys(st).forEach((k) => localStorage.setItem(k, st[k])); window.__vtShotDpr = dpr;
  }, page.storage, vp.deviceScaleFactor);
  await pg.evaluateOnNewDocument(clock, page.total + 0.1);
  pg.on('pageerror', (e) => console.log('  [lỗi trang]', e.message.slice(0, 200)));
  pg.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warn') console.log('  [console]', m.text().slice(0, 160)); });
  await pg.goto(url, { waitUntil: 'load', timeout: 90000 });
  await pg.waitForFunction(page.ready, { timeout: 120000, polling: 500 });
  await pg.waitForNetworkIdle({ idleTime: 3000, timeout: 120000 });
  await pg.addStyleTag({ content: page.css(orient) });
  await wait(2500);
  return pg;
}
// preview: danh sách giây cần chụp (vẫn bước đủ mọi khung); không có thì chụp hết.
async function capture(page, orient, server, dir, preview) {
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const br = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 600000,
    args: ['--mute-audio', '--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--hide-scrollbars'] });
  try {
    const pg = await open(br, page, orient, page.url(server), !!preview);
    await pg.evaluate(() => window.__vm.go()); await wait(300);
    for (let i = 0; i < 10; i++) await pg.evaluate(() => window.__vm.step(1000 / 30));
    await pg.evaluate(page.start); await pg.evaluate(() => window.__vm.sync());
    const n = Math.round(page.total * FPS), pick = preview && new Set(preview.map((t) => Math.min(n - 1, Math.round(t * FPS))));
    const audio = await pg.evaluate((f) => window.__vm.audioStart(f), FPS);
    if (!audio) console.log('  [!] không có AudioContext');
    const t0 = Date.now(), log = [];
    for (let i = 0; i < n; i++) {
      if (i > 0) { // khung i = trạng thái ở giây i/30
        if (audio) await pg.evaluate((i, f) => window.__vm.audioStep(i, f), i, FPS);
        await pg.evaluate(page.frame); await pg.evaluate(() => window.__vm.step(1000 / 30));
      }
      const k = (i / FPS - page.endAt) / 1.3;
      if (k > 0) await pg.evaluate(endcard, page.card, Math.min(1, k * 1.3 / Math.min(1.3, END)), i / FPS);
      if (!pick || pick.has(i)) await pg.screenshot({ path: path.join(dir, 'f' + String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 95 });
      else await wait(8);
      if (audio && i > 0) await pg.evaluate(() => window.__vm.audioResume());
      if (i % 30 === 0) {
        const c = await pg.evaluate(page.clock); log.push([i / FPS, +c.toFixed(3)]);
        console.log(`  khung ${i}/${n} · giây ${(i / FPS).toFixed(1)} · đồng hồ phim ${c.toFixed(2)} · ${((Date.now() - t0) / 1000).toFixed(0)}s`);
      }
    }
    if (page.staleFirst) { const [a, b] = ['f0000.jpg', 'f0001.jpg'].map((f) => path.join(dir, f)); if (fs.existsSync(a) && fs.existsSync(b)) fs.copyFileSync(b, a); }
    const nctx = await pg.evaluate(() => window.__vm.nctx());
    const res = audio ? await pg.evaluate(() => window.__vm.audioResult()) : null;
    return { n, fps: FPS, res, nctx, log };
  } finally { await br.close(); }
}
module.exports = { capture, FPS };
