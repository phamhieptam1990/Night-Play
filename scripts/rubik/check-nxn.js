// Kiểm khối N×N (2..5): node scripts/rubik/check-nxn.js  (logic); thêm NODE_PATH=<puppeteer-core> BASE=http://localhost:3000 để kiểm trình duyệt. Chỉ in lỗi.
const path = require('path'), R = path.join(__dirname, '../../landing/rubik/js/');
const Nt = require(R + 'rb-notation.js'), S3 = require(R + 'rb-state.js'), X = require(R + 'rb-nxn.js');
const errs = [], ok = (c, m) => { if (!c) errs.push('FAIL ' + m); };
let seed = 7; const rng = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

function logic() {
  // ký hiệu
  ok(Nt.parse("2R 3Rw' (R U)2 r").join(' ') === "2R 3Rw' R U R U r", 'parse tiền tố lớp');
  ok(Nt.invert('R 2U 3Rw2 r').join(' ') === "r' 3Rw2 2U' R'".replace("2U'", "2U'"), 'invert');
  // 3×3: nxn khớp rb-state
  const e3 = X.make(3);
  for (let t = 0; t < 200; t++) { const sc = S3.scramble(20, rng).concat(['M', 'r', 'x', "E'", 'Uw2', 'S', 'z']); if (e3.applySeq(e3.SOLVED, sc) !== S3.applySeq(S3.SOLVED, sc)) { errs.push('FAIL nxn(3) khác rb-state'); break; } }
  for (const n of [2, 3, 4, 5]) {
    const E = X.make(n), all = [], k = Math.ceil(n / 2);
    'URFDLB'.split('').forEach((f) => { for (let d = 1; d <= n; d++) { const b = (d > 1 ? d : '') + f; if (E.valid(b)) all.push(b); } if (n > 2) all.push(f + 'w'); for (let d = 3; d <= n; d++) all.push(d + f + 'w'); });
    ['x', 'y', 'z'].forEach((m) => all.push(m)); if (n >= 3) ['M', 'E', 'S'].forEach((m) => all.push(m));
    for (const m of all) {
      if (!E.valid(m)) { errs.push(`FAIL ${n}x${n}: ${m} không hợp lệ`); continue; }
      ok(E.applySeq(E.SOLVED, [m, m, m, m]) === E.SOLVED, `${n}x${n} ${m} x4 = id`);
      ok(E.applySeq(E.SOLVED, [m, m + "'"]) === E.SOLVED, `${n}x${n} ${m} ' nghịch đảo`);
      ok(E.applyMove(E.applyMove(E.SOLVED, m), m) === E.applyMove(E.SOLVED, m + '2'), `${n}x${n} ${m}2`);
    }
    ok(!E.valid(n + 1 + 'R'), `${n}x${n} ${n + 1}R phải sai`);
    // wide = tổ hợp lát: Rw = R + 2R ; nRw = R..nR ; M = mọi lớp giữa ; x = tất cả lớp
    if (n > 2) {
      ok(E.applySeq(E.SOLVED, 'Rw') === E.applySeq(E.SOLVED, 'R 2R'), `${n}x${n} Rw = R 2R`);
      for (let d = 3; d <= n; d++) { const seq = []; for (let i = 1; i <= d; i++) seq.push((i > 1 ? i : '') + 'R'); ok(E.applySeq(E.SOLVED, d + 'Rw') === E.applySeq(E.SOLVED, seq), `${n}x${n} ${d}Rw`); }
      const mid = []; for (let i = 2; i < n; i++) mid.push(i + 'L'); ok(E.applySeq(E.SOLVED, 'M') === E.applySeq(E.SOLVED, mid), `${n}x${n} M = lớp giữa`);
    }
    const all2 = []; for (let i = 1; i <= n; i++) all2.push((i > 1 ? i : '') + 'R'); ok(E.applySeq(E.SOLVED, 'x') === E.applySeq(E.SOLVED, all2), `${n}x${n} x = mọi lớp R`);
    // lớp đối diện: nL = (N+1-n)R ngược chiều (cùng lát)
    if (n > 2) ok(E.applySeq(E.SOLVED, '2L') === E.applySeq(E.SOLVED, n - 1 + "R'"), `${n}x${n} 2L = ${n - 1}R'`);
    // xáo 200 lần rồi hoàn nguyên
    for (let t = 0; t < 200; t++) {
      const sc = E.scramble(null, rng); if (t === 0) ok(sc.length === ({ 2: 11, 3: 25, 4: 40, 5: 60 })[n], `${n}x${n} độ dài xáo ${sc.length}`);
      if (n === 2 && sc.some((m) => !/^[RUF]/.test(m))) errs.push('FAIL 2x2 chỉ R U F');
      for (let i = 1; i < sc.length; i++) if (sc[i][0] === sc[i - 1][0]) { errs.push(`FAIL ${n}x${n} lặp mặt liền nhau ${sc[i - 1]} ${sc[i]}`); break; }
      const st = E.applySeq(E.SOLVED, sc);
      if (E.applySeq(st, Nt.invert(sc)) !== E.SOLVED) { errs.push(`FAIL ${n}x${n} hoàn nguyên lần ${t}`); break; }
      if (t === 0) ok(!E.isSolved(st), `${n}x${n} đã xáo mà isSolved`);
    }
    // isSolved: xoay cả khối vẫn là đã giải (tâm không cố định)
    ok(E.isSolved(E.applySeq(E.SOLVED, 'x y z2')), `${n}x${n} x y z2 vẫn giải`);
    if (n >= 3) ok(E.isSolved(E.applySeq(E.SOLVED, 'M')) === (n === 3 ? false : false), `${n}x${n} M làm lệch`);
  }
}

async function browser() {
  const pp = require('puppeteer-core'), BASE = process.env.BASE, CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const br = await pp.launch({ executablePath: CHROME, headless: 'new', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const pg = await br.newPage(); await pg.setViewport({ width: 375, height: 553, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  pg.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errs.push('console: ' + m.text()); }); pg.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  await pg.evaluateOnNewDocument(() => { if (!sessionStorage.s) { sessionStorage.s = 1; localStorage.clear(); localStorage.setItem('rb-coach', '1'); localStorage.setItem('theme', 'dark'); } });
  await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await pg.setRequestInterception(true); pg.on('request', (r) => (/__reload/.test(r.url()) ? r.abort() : r.continue()));
  await pg.setBypassServiceWorker(true); await pg.goto(BASE + '/rubik/', { waitUntil: 'load', timeout: 90000 }); await sleep(2500);
  const cdp = await pg.target().createCDPSession();
  const idle = async () => { for (let i = 0; i < 100; i++) { if (!(await pg.evaluate(() => RB.anim.isBusy()))) return; await sleep(50); } };
  const swipe = async (from, dx, dy) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from[0], y: from[1], id: 1 }] });
    for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from[0] + dx * i / 8, y: from[1] + dy * i / 8, id: 1 }] }); await sleep(16); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await idle(); await sleep(60);
  };
  const scr = (x, y, z) => pg.evaluate((a, b, c) => { const cam = RB.scene.camera, g = RB.scene.cube.group, r = document.querySelector('canvas').getBoundingClientRect();
    const p = new cam.position.constructor(a, b, c); g.localToWorld(p); p.project(cam); return [r.left + (p.x + 1) / 2 * r.width, r.top + (1 - p.y) / 2 * r.height]; }, x, y, z);
  await pg.evaluate(() => RB.set.set('ctl', 'zones'));
  for (const n of [2, 3, 4, 5]) {
    await pg.evaluate((k) => { RB.dim.set(k); RB.scene.setView({ yaw: 0, pitch: 0, zoom: 1 }); RB.scene.frame(); }, n); await sleep(300);
    const info = await pg.evaluate(() => ({ n: RB.scene.cube.N, cubies: RB.scene.cube.cubies.length, len: RB.anim.getState().length, solved: RB.dim.eng().isSolved(RB.anim.getState()), r: RB.scene.renderer.info.render }));
    const want = n === 2 ? 8 : 6 * n * n - 12 * n + 8;
    ok(info.n === n && info.cubies === want && info.len === 6 * n * n && info.solved, `trình duyệt ${n}x${n}: ${JSON.stringify(info)} (muốn ${want} mảnh)`);
    // vuốt 1 lát: hàng thứ r (từ trên) của mặt trước, kéo ngang -> chỉ lát đó xoay (số ô đổi = 4N-... )
    for (let row = 0; row < n; row++) {
      await pg.evaluate(() => { RB.anim.setState(RB.dim.eng().SOLVED); RB.controls.reset(); }); await sleep(100);
      const y = 1.5 - (row + 0.5) * 3 / n, p = await scr(0, y, 1.5);
      await swipe(p, -80, 0);
      const h = await pg.evaluate(() => RB.controls.history()), st = await pg.evaluate(() => RB.anim.getState());
      const diff = [...st].filter((c, i) => c !== 'URFDLB'[Math.floor(i / (n * n))]).length;   // mọi lát (kể cả lớp ngoài) đổi đúng 4N ô viền
      ok(h.length === 1, `${n}x${n} hàng ${row}: vuốt phải ra đúng 1 nước, được [${h}]`);
      ok(diff === 4 * n, `${n}x${n} hàng ${row} chỉ xoay lát đó: ${diff} ô đổi (muốn ${4 * n}) [${h}]`);
    }
  }
  await pg.evaluate(() => RB.dim.set(3)); await sleep(200); await br.close();
}
logic();
(async () => { if (process.env.BASE) await browser(); })().then(() => { if (errs.length) { console.log(errs.slice(0, 30).join('\n')); process.exit(1); } console.log('check-nxn: ✓ đạt' + (process.env.BASE ? ' (logic + trình duyệt)' : ' (logic)')); }).catch((e) => { console.log('LỖI', e.message); process.exit(1); });
