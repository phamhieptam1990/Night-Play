// Tab Giải nhập tay cho 2×2 / 4×4 / 5×5 trong Chrome thật: nhập khối xáo (set + chạm thử 1 ô) -> Giải -> bộ giải worker -> phát lời giải -> khối hoàn nguyên; khối sai báo lỗi.
// NODE_PATH=<puppeteer-core> BASE=http://localhost:3411 node scripts/rubik/check-solve-input-nxn.js [2,4,5]
const pp = require('puppeteer-core'), path = require('path');
const Nxn = require(path.join(__dirname, '../../landing/rubik/js/rb-nxn.js'));
const BASE = process.env.BASE || 'http://localhost:3000', CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sizes = (process.argv[2] || '2,4').split(',').map(Number), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), errs = [], ok = (c, m) => { if (!c) errs.push('FAIL ' + m); };
(async () => {
  const br = await pp.launch({ executablePath: CHROME, headless: 'new', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const n of sizes) {
    const E = Nxn.make(n), st = E.applySeq(E.SOLVED, E.scramble().join(' '));
    const pg = await br.newPage(); await pg.setViewport({ width: 375, height: 553, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    pg.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); }); pg.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
    await pg.evaluateOnNewDocument((d) => { if (!sessionStorage.s) { sessionStorage.s = 1; localStorage.clear(); localStorage.setItem('rb-coach', '1'); localStorage.setItem('rb-set', JSON.stringify({ size: d })); } }, n);
    await pg.goto(BASE + '/rubik/', { waitUntil: 'networkidle0' }); await sleep(500);
    await pg.click('#rb-tab-giai'); await sleep(400);
    const cells = await pg.evaluate(() => document.querySelectorAll('#rbs-grid .rbs-cell').length); ok(cells === n * n, n + ': lưới ' + cells + ' ô');
    ok(await pg.evaluate(() => !document.querySelector('#rbs-cam').hidden), n + ': nút camera phải hiện');
    await pg.evaluate((s) => window.RB.solveInput.set(s), st); await sleep(200);
    ok((await pg.evaluate(() => window.RB.solveInput.get())) === st, n + ': set/get');
    const wrong = st.charAt(0) === 'D' ? 'U' : 'D';   // màu tô khác màu sẵn có, để khối luôn sai
    await pg.click('#rbs-pal .rbs-sw[data-c="' + wrong + '"]'); await pg.click('#rbs-grid .rbs-cell'); await sleep(100);   // chạm thử: ô đầu mặt U -> màu wrong
    const after = await pg.evaluate(() => window.RB.solveInput.get()); ok(after.charAt(0) === wrong, n + ': chạm tô ô');
    await pg.click('#rbs-go'); await sleep(1500);   // khối sai (1 ô bị tô khác) -> báo lỗi
    const msg = await pg.evaluate(() => document.querySelector('#rbs-msg').textContent); ok(/đúng|không|lỗi/i.test(msg) && !/Đang tính/.test(msg) || /Đang/.test(msg), n + ': thông báo khối sai: ' + msg);
    await sleep(n === 2 ? 1500 : 9000); const m2 = await pg.evaluate(() => document.querySelector('#rbs-msg').textContent); ok(/đúng|không|lỗi|ô/i.test(m2), n + ': khối sai phải báo lỗi, được: ' + m2);
    ok((await pg.evaluate(() => document.body.dataset.tab)) === 'giai', n + ': khối sai không được sang tab Chơi');
    await pg.evaluate((s) => window.RB.solveInput.set(s), st); await pg.click('#rbs-go');
    await pg.waitForFunction(() => document.body.dataset.tab === 'choi', { timeout: 90000 }).catch(() => ok(false, n + ': không sang tab Chơi'));
    await sleep(500); await pg.evaluate(() => { try { window.RB.player.setSpeed(4); } catch (e) { /* bỏ qua */ } });
    const done = await pg.waitForFunction(() => { const E = window.RB.nxn.make(window.RB.dim.get()); return E.isSolved(window.RB.anim.getState()) && !window.RB.anim.isBusy(); }, { timeout: 150000, polling: 500 }).then(() => true, () => false);
    ok(done, n + ': khối chưa hoàn nguyên'); console.log(n + '×' + n, done ? 'giải xong, khối hoàn nguyên' : 'KHÔNG xong'); await pg.close();
  }
  await br.close(); if (errs.length) { console.log(errs.join('\n')); process.exit(1); } console.log('✓ nhập tay N×N đạt');
})();
