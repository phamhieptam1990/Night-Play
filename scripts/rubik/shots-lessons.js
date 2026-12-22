// Ảnh + kiểm console tab Học: NODE_PATH=<puppeteer-core> BASE=http://localhost:8765 node scripts/rubik/shots-lessons.js <thư-mục-ra> [--w=375 --h=553] [--fs=2]
const pp = require('puppeteer-core'), path = require('path'), fs = require('fs');
const BASE = process.env.BASE || 'http://localhost:8765', CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const out = process.argv[2] || '.', arg = (k, d) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '=' + d).split('=')[1];
const W = +arg('w', 375), H = +arg('h', 553), FS = arg('fs', '2'); fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const br = await pp.launch({ executablePath: CHROME, headless: 'new', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const errs = [];
  for (const theme of ['dark', 'light']) {
    const pg = await br.newPage(); await pg.setViewport({ width: W, height: H, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    pg.on('console', (m) => { if (m.type() === 'error') errs.push(theme + ' console: ' + m.text()); }); pg.on('pageerror', (e) => errs.push(theme + ' pageerror: ' + e.message));
    await pg.evaluateOnNewDocument((t, f) => { localStorage.setItem('theme', t); localStorage.setItem('rb-fs', f); localStorage.setItem('rb-lessons-v1', JSON.stringify({ 0: 2, 1: 2, 2: 1 })); }, theme, FS);
    await pg.goto(BASE + '/rubik/', { waitUntil: 'networkidle0' }); await sleep(800);
    const shot = (n) => pg.screenshot({ path: path.join(out, `${n}-${theme}-${W}x${H}-fs${FS}.png`) });
    await pg.click('#rb-tab-hoc'); await sleep(500); await shot('list');
    await pg.evaluate(() => window.RB.lessons.open(2)); await sleep(2500); await shot('b2-xem');
    await pg.evaluate(() => window.RB.player.close()); await sleep(900); await shot('b2-tay');
    await pg.click('.rb-sh-grab'); await sleep(700); await shot('b2-sheet');
    await pg.click('.rb-sh-grab'); await sleep(500);
    await pg.click('#rb-l-hint'); await sleep(400); await shot('b2-hint');
    await pg.click('#rb-l-reset'); await sleep(800);
    await pg.evaluate(() => { "(R' D' R D)5".replace(/[()]/g, '').split(' ').length; const m = window.RB.notation.parse("(R' D' R D)5"); m.forEach((x) => window.RB.anim.move(x, { source: 'user', speed: 8 })); });
    await sleep(1500); await shot('b2-win-star'); await sleep(6500); await shot('b2-win');
    await pg.close();
  }
  await br.close(); console.log(errs.length ? errs.join('\n') : 'console sạch');
})();
