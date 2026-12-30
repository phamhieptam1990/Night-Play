// Bàn phím mở không che khối: NODE_PATH=<puppeteer-core> BASE=http://localhost:8131 node scripts/rubik/check-kp-khong-che.js
// Chiếu 8 góc khối ra px: khối nằm trong màn, không giao bàn phím / HUD / băng ký hiệu / thẻ bài / ô nhìn sau / nút nổi; màn rộng ngang: cạnh >= 200px.
// Tuỳ chọn: SIZES=1248x681,844x390  ONLY=drill,choi  SHOTS=<thư mục>  V=1 (in cạnh khối từng màn)
const pp = require('puppeteer-core'), fs = require('fs');
const BASE = process.env.BASE || 'http://localhost:8131', CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), errs = [];
const SIZES = (process.env.SIZES || '1248x681,1440x900,1920x1080,1024x768,1366x650,768x1024,414x715,375x553,844x390').split(',');
const DONE = { m: 1, 0: 2, 8: 2, 9: 2, 10: 2, 1: 2, 2: 2, 3: 2, 4: 2, 5: 2 };
const tabHoc = async (pg) => { await pg.evaluate(() => document.getElementById('rb-tab-hoc').click()); await sleep(900); };
const hocView = async (pg, v) => { await tabHoc(pg); await click(pg, 'button[role="tab"][data-v="' + v + '"]', 900); };
const click = async (pg, s, wait) => { await pg.waitForSelector(s, { timeout: 15000 }); await pg.evaluate((q) => document.querySelector(q).click(), s); await sleep(wait || 900); };
const SCREENS = {
  async choi(pg) { await pg.evaluate(() => RB.keypad.show()); },
  async choi5(pg) { await pg.evaluate(() => RB.dim.set(5)); await sleep(2500); await pg.evaluate(() => RB.keypad.show()); },
  async drill(pg) { await hocView(pg, 'algs'); await pg.waitForFunction(() => RB.algs); await pg.evaluate(() => RB.algs.open('trg-sexy')); await click(pg, '.rb-ad-go', 1500); },
  async khoa(pg) {
    await tabHoc(pg); await pg.waitForFunction(() => RB.lessons.course);
    await pg.evaluate(() => { const lv = RB.lessons.course.levels().find((l) => l.id !== 'basic'); RB.lessons.course.openUnit(lv.units.find((x) => x.kind === 'cases').id, {}); }); await sleep(1500);
    await click(pg, '.rb-pk-act', 2000); await click(pg, '#rb-cr-panel [data-skip]', 2000);
  },
  async bld(pg) { await hocView(pg, 'bld'); await pg.waitForFunction(() => RB.bldUI); await pg.evaluate(() => RB.bldUI.open('shot')); await sleep(1200); },
  async bldnhap(pg) { await SCREENS.bld(pg); await click(pg, '#rb-bld-panel [data-a="start"]', 1800); },
  async bai(pg) {
    await tabHoc(pg); await pg.evaluate(() => RB.lessons.openId(9)); await sleep(900);
    await pg.evaluate(() => { if (document.body.dataset.lmode === 'xem') document.querySelector('.rb-pk-act').click(); }); await sleep(1200);
    await pg.evaluate(() => RB.keypad.show());
  }
};
const KP_SCREENS = ['choi', 'choi5', 'drill', 'khoa', 'bldnhap', 'bai'];
async function measure(pg) {
  return pg.evaluate(async () => {
    const T = await import('three'), c = RB.scene.camera, g = RB.scene.pivot, cv = document.getElementById('rb-canvas').getBoundingClientRect(), xs = [], ys = [];
    c.updateMatrixWorld(true); g.updateMatrixWorld(true);
    for (const a of [-1.5, 1.5]) for (const b of [-1.5, 1.5]) for (const d of [-1.5, 1.5]) {
      const v = new T.Vector3(a, b, d).applyMatrix4(g.matrixWorld).project(c); xs.push(cv.left + (v.x + 1) / 2 * cv.width); ys.push(cv.top + (1 - v.y) / 2 * cv.height);
    }
    const q = { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
    const sel = '.rb-kp, #rb-alg-hud, #rb-cr-hud, #rb-bld-hud, #rb-band, #rb-sheet, .rb-kh-chip, .rb-pip-ring, #rb-back, #rb-alg-x, #rb-cr-x, #rb-bld-x, #rb-ls-x, #rb-top-tools > *';
    const hits = [...document.querySelectorAll(sel)].filter((e) => {
      const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (!r.width || !r.height || s.display === 'none' || s.visibility === 'hidden' || e.closest('[hidden]')) return false;
      if (e.id === 'rb-band' && !e.textContent.trim()) return false;
      return q.left < r.right - 2 && q.right > r.left + 2 && q.top < r.bottom - 2 && q.bottom > r.top + 2;
    }).map((e) => e.id || String(e.className).split(' ')[0]);
    return { w: Math.round(q.right - q.left), h: Math.round(q.bottom - q.top), hits, out: q.left < -1 || q.top < -1 || q.right > innerWidth + 1 || q.bottom > innerHeight + 1,
      kp: !!(RB.keypad && RB.keypad.isOpen()) };
  });
}
async function run(br, size, name, ks) {
  const [w, h] = size.split('x').map(Number), touch = w < 1200, tag = size + ' ' + name + (ks ? ' phím ' + ks : '');
  const ctx = await br.createBrowserContext(), pg = await ctx.newPage();
  try {
    await pg.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: touch, hasTouch: touch });
    pg.on('pageerror', (e) => errs.push(tag + ' pageerror: ' + e.message));
    await pg.evaluateOnNewDocument((d, k) => {
      localStorage.clear(); localStorage.setItem('rb-coach', '1'); localStorage.setItem('theme', 'dark'); localStorage.setItem('rb-lessons-v1', d);
      localStorage.setItem('rb-set', JSON.stringify(k ? { lang: 'en', 'kp-size': k } : { lang: 'en' }));
    }, JSON.stringify(DONE), ks || '');
    await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await pg.setBypassServiceWorker(true); await pg.goto(BASE + '/rubik/', { waitUntil: 'load' });
    await pg.waitForFunction(() => window.RB && RB.lessons && RB.keypad && RB.anim && RB.scene, { timeout: 30000 }); await sleep(900);
    await SCREENS[name](pg); await sleep(1200);
    await pg.waitForFunction(() => !RB.anim.isBusy(), { timeout: 20000 });
    await pg.evaluate(() => { RB.scene.setSpin(false); RB.scene.setView({ yaw: -0.6, pitch: 0, zoom: 1 }); RB.scene.resize(); }); await sleep(400);
    const m = await measure(pg);
    if (process.env.V) console.log(tag + ': khối ' + m.w + 'x' + m.h);
    if (KP_SCREENS.includes(name) && !m.kp) errs.push(tag + ': bàn phím không mở');
    if (m.hits.length) errs.push(tag + ': khối ' + m.w + 'x' + m.h + ' bị che bởi ' + m.hits.join(', '));
    if (m.out) errs.push(tag + ': khối ra ngoài màn');
    if (w >= 768 && w > h && h > 500 && Math.min(m.w, m.h) < 200) errs.push(tag + ': khối nhỏ ' + m.w + 'x' + m.h);
    if (process.env.SHOTS) { fs.mkdirSync(process.env.SHOTS, { recursive: true }); await pg.screenshot({ path: process.env.SHOTS + '/' + size + '-' + name + (ks || '') + '.png' }); }
  } catch (e) { errs.push(tag + ': ' + e.message.split('\n')[0]); }
  await ctx.close().catch(() => {});
}
(async () => {
  const br = await pp.launch({ executablePath: CHROME, headless: 'new', args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'], protocolTimeout: 120000 });
  const only = process.env.ONLY ? process.env.ONLY.split(',') : Object.keys(SCREENS); let n = 0;
  for (const size of SIZES) {
    for (const name of only) { await run(br, size, name); n++; }
    if (size === '1248x681') for (const ks of ['S', 'L']) for (const name of only.filter((x) => x === 'choi' || x === 'drill')) { await run(br, size, name, ks); n++; }
  }
  await br.close(); errs.forEach((e) => console.log('FAIL ' + e));
  console.log(errs.length ? '✗ ' + errs.length + ' lỗi / ' + n + ' màn' : '✓ ' + n + ' màn: khối không bị che'); process.exit(errs.length ? 1 : 0);
})();
