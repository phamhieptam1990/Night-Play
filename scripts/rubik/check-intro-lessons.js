// Đi hết 4 bài nhập môn (id 8,9,10,11) + bài 0 bằng trình duyệt thật: bấm nước qua anim (source user), kiểm báo từng bước + thắng. Ảnh: --out=<thư mục>.
// NODE_PATH=<puppeteer-core> BASE=http://localhost:3411 node scripts/rubik/check-intro-lessons.js [--out=dir] [--theme=dark|light]
const pp = require('puppeteer-core'), path = require('path'), fs = require('fs');
const BASE = process.env.BASE || 'http://localhost:3411', CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const arg = (k, d) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '=' + d).split('=')[1];
const out = arg('out', ''), theme = arg('theme', 'dark'), sleep = (ms) => new Promise((r) => setTimeout(r, ms)); if (out) fs.mkdirSync(out, { recursive: true });
(async () => {
  const br = await pp.launch({ executablePath: CHROME, headless: 'new', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await br.newPage(); await pg.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const errs = [];
  pg.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); }); pg.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  await pg.evaluateOnNewDocument((t) => { localStorage.setItem('theme', t); localStorage.removeItem('rb-lessons-v1'); localStorage.setItem('rb-coach', '1'); }, theme);
  await pg.goto(BASE + '/rubik/', { waitUntil: 'networkidle0' }); await sleep(900);
  const shot = (n) => out ? pg.screenshot({ path: path.join(out, `intro-${n}-${theme}.png`) }) : null;
  await pg.click('#rb-tab-hoc'); await sleep(500);
  const plan = [[0, 'R U'], [8, "y' z2"], [9, 'R L U D F B'], [10, "R' U2 L' F2"], [11, "M E' r' x"]];
  for (const [id, moves] of plan) {
    await pg.evaluate((i) => window.RB.lessons.openId(i), id); await sleep(1800);
    await pg.evaluate(() => window.RB.player.close()); await sleep(1200); await shot(id + '-tay');
    const say0 = await pg.evaluate(() => document.querySelector('.rb-say').textContent);
    const logs = [];
    for (const m of moves.split(' ')) {
      await pg.evaluate((x) => window.RB.anim.move(x, { source: 'user', speed: 3 }), m); await sleep(700);
      logs.push(await pg.evaluate(() => document.querySelector('.rb-say').textContent.slice(0, 40)));
    }
    await sleep(600); await shot(id + '-win');
    const done = await pg.evaluate((i) => window.RB.lessons.progress()[i], id);
    console.log('bài', id, done === 2 ? 'ĐẠT' : 'CHƯA ĐẠT', '|', say0.slice(0, 40), '|', logs.join(' / '));
    await pg.evaluate(() => window.RB.lessons.exit()); await sleep(900);
  }
  console.log(errs.length ? errs.join('\n') : 'console sạch'); await br.close();
})();
