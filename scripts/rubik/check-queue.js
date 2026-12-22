// Kiểm hàng đợi nước: gửi nhanh qua RB.input.userMove, mỗi nước commit đúng 1 lần, đúng thứ tự, RB.state cuối khớp. NODE_PATH=<puppeteer-core> BASE=... node scripts/rubik/check-queue.js
const pp = require('puppeteer-core');
const BASE = process.env.BASE || 'http://localhost:3000', CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const errs = [];
(async () => {
  const br = await pp.launch({ executablePath: CHROME, headless: 'new', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], protocolTimeout: 300000 });
  for (const reduce of [false, true]) {
    const pg = await br.newPage(); await pg.setViewport({ width: 375, height: 553, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    pg.on('pageerror', (e) => errs.push('pageerror ' + e.message));
    await pg.setRequestInterception(true); pg.on('request', (r) => (/__reload/.test(r.url()) ? r.abort() : r.continue())); await pg.setBypassServiceWorker(true); await pg.goto(BASE + '/rubik/', { waitUntil: 'load', timeout: 90000 }); await new Promise((r) => setTimeout(r, 2500));
    const res = await pg.evaluate(async (reduce) => {
      RB.scene.setReduceMotion(reduce); const out = [], sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const all = ['U', 'D', 'L', 'R', 'F', 'B', 'M', 'E', 'S', 'x', 'y', 'z', 'r', 'u'], sfx = ['', "'", '2'];
      let commits = [];
      RB.anim.on('commit', (c) => commits.push(c.move));
      const rnd = (n) => { const a = []; for (let i = 0; i < n; i++) a.push(all[Math.floor(Math.random() * all.length)] + sfx[Math.floor(Math.random() * 3)]); return a; };
      const idle = async () => { for (let i = 0; i < 2000 && RB.anim.isBusy(); i++) await sleep(20); };
      const cases = [['R U R\' U\' x6 @0', 'R U R\' U\''.repeat ? Array(6).fill(["R", "U", "R'", "U'"]).flat() : [], 0]];
      [0, 16, 40, 80].forEach((g) => cases.push(['200 ngẫu nhiên @' + g, rnd(200), g]));
      for (const [name, seq, gap] of cases) {
        RB.anim.setState(RB.state.SOLVED); RB.controls.reset(); commits = [];
        for (const m of seq) { RB.input.userMove(m, 'keypad', { dur: 70 }); if (gap) await sleep(gap); }
        await idle();
        const want = RB.state.applySeq(RB.state.SOLVED, seq);
        out.push({ name, commits: commits.length, n: seq.length, order: commits.join() === seq.join(), state: RB.anim.getState() === want });
      }
      return out;
    }, reduce);
    res.forEach((r) => { console.log((reduce ? '[reduce] ' : '') + r.name + ': commit ' + r.commits + '/' + r.n + ' thứ tự ' + r.order + ' state ' + r.state); if (r.commits !== r.n || !r.order || !r.state) errs.push('FAIL ' + r.name + ' reduce=' + reduce); });
    await pg.close();
  }
  await br.close(); console.log(errs.length ? errs.join('\n') : '✓ hàng đợi đạt'); process.exit(errs.length ? 1 : 0);
})();
