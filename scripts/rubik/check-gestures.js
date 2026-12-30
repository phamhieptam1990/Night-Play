// Kiểm cử chỉ Rubik trong Chrome thật (touch giả lập): NODE_PATH=<puppeteer-core> BASE=http://localhost:3000 node scripts/rubik/check-gestures.js [thư-mục-ảnh]
const pp = require('puppeteer-core'), path = require('path'), fs = require('fs');
const BASE = process.env.BASE || 'http://localhost:3000', CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const out = process.argv[2]; if (out) fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), errs = [], ok = (c, m) => { if (!c) errs.push('FAIL ' + m); };
(async () => {
  const br = await pp.launch({ executablePath: CHROME, headless: 'new', args: ['--use-angle=metal', '--ignore-gpu-blocklist'], protocolTimeout: 600000 });
  for (const theme of (process.env.ONLY ? [process.env.ONLY] : ['dark', 'light'])) {   // chia phần: ONLY=dark | light
    const pg = await br.newPage(); await pg.setViewport({ width: 375, height: 553, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    pg.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|status of 501/.test(m.text())) errs.push(theme + ' console: ' + m.text()); }); pg.on('pageerror', (e) => errs.push(theme + ' pageerror: ' + e.message));
    await pg.evaluateOnNewDocument((t) => { if (!sessionStorage.s) { sessionStorage.s = 1; localStorage.clear(); localStorage.setItem('rb-coach', '1'); localStorage.setItem('theme', t); } }, theme);
    await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);   // giảm chuyển động cho nhanh; logic không đổi
    await pg.setRequestInterception(true); pg.on('request', (r) => {
      if (/__reload/.test(r.url())) return r.abort();
      const p = new URL(r.url()).pathname, f = path.join(__dirname, '../..', p);   // /shared/ nằm ở gốc repo, ngoài landing/
      return p.startsWith('/shared/') && fs.existsSync(f) ? r.respond({ body: fs.readFileSync(f), contentType: 'text/javascript' }) : r.continue();
    });   // máy chủ dev tự tải lại khi có tệp đổi: chặn
    await pg.setBypassServiceWorker(true); await pg.goto(BASE + '/rubik/', { waitUntil: 'load', timeout: 90000 }); await sleep(2500);
    await pg.evaluate(() => RB.set.set('ctl', 'drag'));   // phần 1-4: kéo theo ô; vuốt vùng kiểm riêng ở mục 5
    const cdp = await pg.target().createCDPSession();
    const idle = async () => { for (let i = 0; i < 80; i++) { if (!(await pg.evaluate(() => RB.anim.isBusy()))) return; await sleep(50); } };
    const reset = async (view) => { await pg.evaluate((v) => { RB.anim.setState(RB.state.SOLVED); RB.controls.reset(); RB.scene.setView(v || { yaw: 0, pitch: 0, zoom: 1 }); RB.scene.frame(); }, view); await sleep(100); };
    const scr = (lx, ly, lz) => pg.evaluate((a, b, c) => { const cam = RB.scene.camera, g = RB.scene.cube.group, r = document.querySelector('canvas').getBoundingClientRect();
      const p = new cam.position.constructor(a, b, c); g.localToWorld(p); p.project(cam); return [r.left + (p.x + 1) / 2 * r.width, r.top + (1 - p.y) / 2 * r.height]; }, lx, ly, lz);
    const hist = () => pg.evaluate(() => RB.controls.history());
    async function drag(from, dx, dy) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from[0], y: from[1], id: 1 }] });
      for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from[0] + dx * i / 8, y: from[1] + dy * i / 8, id: 1 }] }); await sleep(16); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await idle(); await sleep(60);
    }
    async function two(a, b, fn) {   // fn(t) -> [[x,y],[x,y]], t 0..1
      const pts = (t) => { const q = fn(t); return [{ x: q[0][0], y: q[0][1], id: 1 }, { x: q[1][0], y: q[1][1], id: 2 }]; };
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(0) });
      for (let i = 1; i <= 10; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts(i / 10) }); await sleep(16); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await idle(); await sleep(60);
    }
    if (process.env.TRACE) console.log(theme, 'mục 1');
    // 1) hàng giữa / cột giữa trên mặt trước nhìn thẳng
    const rows = [[1, 'U'], [0, "E'"], [-1, "D'"]];
    for (const [y, want] of rows) { await reset(); const p = await scr(0, y, 1.5); await drag(p, -70, 0); const h = await hist(); ok(h.join(' ') === want, `${theme} kéo trái hàng y=${y}: ${h} (mong ${want})`); }
    const cols = [[1, 'R'], [0, "M'"], [-1, "L'"]];
    for (const [x, want] of cols) { await reset(); const p = await scr(x, 0, 1.5); await drag(p, 0, -70); const h = await hist(); ok(h.join(' ') === want, `${theme} kéo lên cột x=${x}: ${h} (mong ${want})`); }
    // slice S trên mặt trên: cùng chiều kéo với F ở hàng ngoài
    await reset({ yaw: -0.6, pitch: 0.5, zoom: 1 });
    let p0 = await scr(0, 1.5, 0); const px = await scr(1, 1.5, 0), ux = [px[0] - p0[0], px[1] - p0[1]], L = Math.hypot(ux[0], ux[1]);   // chiều +x trên màn hình
    await drag(p0, ux[0] / L * 70, ux[1] / L * 70); const hs = await hist();
    await reset({ yaw: -0.6, pitch: 0.5, zoom: 1 });
    p0 = await scr(0, 1.5, 1); await drag(p0, ux[0] / L * 70, ux[1] / L * 70); const hf = await hist();
    ok(hs.length === 1 && hf.length === 1 && hs[0][0] === 'S' && hf[0][0] === 'F' && hs[0].slice(1) === hf[0].slice(1), `${theme} S cùng chiều F: ${hs} / ${hf}`);
    // logic nhất quán: state của anim = applySeq(SOLVED, history)
    ok(await pg.evaluate(() => RB.anim.getState() === RB.state.applySeq(RB.state.SOLVED, RB.controls.history())), theme + ' state khớp lịch sử');
    if (process.env.TRACE) console.log(theme, 'mục 2');
    // 2) 2 ngón: vuốt lên = x, trái = y, phải = y', vặn thuận = z, chụm = zoom không đổi logic
    const C = [187, 120];   // vùng trên khối
    const cases = [['x', (t) => [[130, 330 - 60 * t], [250, 330 - 60 * t]]], ['y', (t) => [[130 - 70 * t, 330], [250 - 70 * t, 330]]], ["y'", (t) => [[130 + 70 * t, 330], [250 + 70 * t, 330]]],
      ["x'", (t) => [[130, 300 + 60 * t], [250, 300 + 60 * t]]],
      ['z', (t) => { const a = t * 0.9, cx = 187, cy = 330, r = 70; return [[cx - r * Math.cos(a), cy - r * Math.sin(a)], [cx + r * Math.cos(a), cy + r * Math.sin(a)]]; }]];
    for (const [want, fn] of cases) { await reset(); await two(0, 0, fn); const h = await hist(); ok(h.join(' ') === want, `${theme} 2 ngón → ${h} (mong ${want})`); }
    await reset(); const z0 = await pg.evaluate(() => RB.scene.view.zoom);
    await two(0, 0, (t) => [[187 - 40 - 50 * t, 330], [187 + 40 + 50 * t, 330]]);
    ok((await hist()).length === 0 && Math.abs((await pg.evaluate(() => RB.scene.view.zoom)) - z0) > 0.05, theme + ' chụm/giãn = zoom, không nước');
    if (process.env.TRACE) console.log(theme, 'mục 3');
    // 3) orbit ngoài khối không đổi logic
    await reset(); const y0 = await pg.evaluate(() => RB.scene.view.yaw);
    await drag([25, 250], 90, 0);
    ok((await hist()).length === 0 && Math.abs((await pg.evaluate(() => RB.scene.view.yaw)) - y0) > 0.2, theme + ' orbit ngoài khối chỉ đổi góc nhìn');
    if (process.env.TRACE) console.log(theme, 'mục 5');
    // 5) vuốt vùng: vùng 3x3 phủ ngoài khối ~20px, ±35 độ, nước nhả ngay khi vượt ngưỡng (không chờ thả), 30 nước liên tục không trúng nút/băng
    await pg.evaluate(() => RB.set.set('ctl', 'zones')); await reset();
    const box = await pg.evaluate(() => { const cam = RB.scene.camera, g = RB.scene.cube.group, r = document.querySelector('canvas').getBoundingClientRect(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let i = 0; i < 8; i++) { const v = new cam.position.constructor(i & 1 ? 1.5 : -1.5, i & 2 ? 1.5 : -1.5, i & 4 ? 1.5 : -1.5); g.localToWorld(v); v.project(cam); const x = r.left + (v.x + 1) / 2 * r.width, y = r.top + (1 - v.y) / 2 * r.height; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      return { x0, y0, x1, y1 }; });
    const swipe = async (from, dx, dy, steps = 3) => {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from[0], y: from[1], id: 1 }] });
      for (let i = 1; i <= steps; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from[0] + dx * i / steps, y: from[1] + dy * i / steps, id: 1 }] }); await sleep(12); }
    };
    const endT = () => cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    for (const [y, want] of rows) {   // bắt đầu ngoài viền trái 12px, hàng y
      await reset(); const pc = await scr(-1.8, y, 1.5); await swipe(pc, -70, 0); const mid = (await hist()).length; await endT(); await idle();
      ok(mid === 1 || (await hist()).length === 1, `${theme} vuốt vùng ngoài viền hàng y=${y} có nước: ${await hist()}`);
      const h = await hist(); ok(h.join(' ') === want || h.join(' ') === want.replace("'", '') || h.length === 1 && h[0][0] === want[0], `${theme} vuốt vùng hàng y=${y}: ${h} (mong ${want})`);
    }
    for (const [x, want] of cols) { await reset(); const pc = await scr(x, -1.8, 1.5); await swipe(pc, 0, -70); await endT(); await idle(); const h = await hist(); ok(h.length === 1 && h[0][0] === want[0], `${theme} vuốt vùng cột x=${x}: ${h} (mong ${want})`); }
    await reset(); const pr = await scr(0, 1, 1.5); { const a0 = await scr(-1, 1, 1.5), b0 = await scr(1, 1, 1.5), t = Math.atan2(a0[1] - b0[1], a0[0] - b0[0]) + 0.52; await swipe(pr, Math.cos(t) * 70, Math.sin(t) * 70); } await endT(); await idle();   // lệch ~30 độ vẫn nhận
    ok((await hist()).length === 1, theme + ' lệch 30° vẫn nhận: ' + (await hist()));
    await reset(); const pa = await scr(-1, 1, 1.5), pb = await scr(1, 1, 1.5), pc2 = await scr(0, 1, 1.5), pd = await scr(0, -1, 1.5);
    const u1 = [pa[0] - pb[0], pa[1] - pb[1]], u2 = [pc2[0] - pd[0], pc2[1] - pd[1]], n1 = Math.hypot(...u1), n2 = Math.hypot(...u2);   // trái + lên trên màn hình
    const bx = u1[0] / n1 + u2[0] / n2, by = u1[1] / n1 + u2[1] / n2, bn = Math.hypot(bx, by);   // phân giác: cách đều hai trục
    await swipe(pr, bx / bn * 70, by / bn * 70); await endT(); await idle();   // 45 độ: không nhận
    ok((await hist()).length === 0, theme + ' chéo 45° không xoay: ' + (await hist()));
    await reset(); await pg.evaluate(() => { window.__n = 0; addEventListener('rb:user-move', () => { window.__n++; }); });
    await swipe(pr, -70, 0); ok((await pg.evaluate(() => window.__n)) === 1, theme + ' nước nhả ngay khi vượt ngưỡng, trước khi thả ngón'); await endT(); await idle();
    await reset(); await pg.evaluate(() => { window.__n = 0; window.__hit = []; });
    const sw30 = []; const cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2;
    for (let i = 0; i < 30; i++) { const k = i % 6; sw30.push(k === 0 ? [[cx, box.y1 - 10], 0, -60] : k === 1 ? [[box.x1 - 10, cy], -60, 0] : k === 2 ? [[cx - 20, box.y0 + 12], 0, 60] : k === 3 ? [[box.x0 + 10, cy - 20], 60, 0] : k === 4 ? [[cx + 25, box.y1 - 12], 0, -60] : [[box.x1 - 12, cy + 25], -60, 0]); }
    for (const [from, dx, dy] of sw30) {
      const bad = await pg.evaluate((a) => { const els = [[a[0], a[1]], [a[0] + a[2], a[1] + a[3]]].map(([x, y]) => document.elementFromPoint(x, y)); return els.some((e) => !e || e.id !== 'rb-canvas') ? els.map((e) => e && (e.id || e.className)).join() : ''; }, [from[0], from[1], dx, dy]);
      if (bad) { errs.push(`${theme} vuốt chạm ngoài canvas: ${bad}`); break; }
      await swipe(from, dx, dy, 3); await endT(); await sleep(25);
    }
    await idle(); ok((await pg.evaluate(() => window.__n)) === 30, `${theme} 30 vuốt liên tục = 30 nước: ${await pg.evaluate(() => window.__n)}`);
    ok(await pg.evaluate(() => RB.anim.getState() === RB.state.applySeq(RB.state.SOLVED, RB.controls.history())), theme + ' state khớp lịch sử sau 30 vuốt');
    await pg.evaluate(() => RB.set.set('ctl', 'drag'));
    if (process.env.TRACE) console.log(theme, 'mục 4');
    // 4) giải giúp sau khi trộn M/E/x/z
    await reset(); await pg.evaluate(() => RB.state.applySeq(RB.state.SOLVED, "R U M E' x z' r L2 y")); 
    const seq = ["R", "U", "M", "E'", "x", "z'", "r", "L2", "y", "D", "S'"];
    for (const m of seq) await pg.evaluate((mm) => RB.anim.move(mm, { speed: 6, noHistory: true }), m);
    await idle(); await sleep(200);
    const res = await pg.evaluate(async () => { const st = RB.anim.getState(); const mv = await RB.solver.solve(st); return { n: mv.length, ok: RB.state.isSolved(RB.state.applySeq(st, mv.join(' '))), cen: st.charAt(4) + st.charAt(22) }; });
    ok(res.ok && res.n > 0, `${theme} giải giúp khối tâm lệch: ${JSON.stringify(res)}`);
    if (out) { await pg.screenshot({ path: path.join(out, `after-trộn-${theme}-375x553.png`) }); }
    await pg.evaluate(async () => { const mv = await RB.solver.solve(RB.anim.getState()); RB.player.setSpeed(4); RB.player.load(mv, { autoplay: true }); });
    for (let i = 0; i < 60 && !(await pg.evaluate(() => RB.state.isSolved(RB.anim.getState()) && !RB.anim.isBusy())); i++) await sleep(500);
    ok(await pg.evaluate(() => RB.state.isSolved(RB.anim.getState())), theme + ' player giải xong khối tâm lệch');
    if (out) { await reset({ yaw: -0.6, pitch: 0.35, zoom: 1 }); await pg.evaluate(() => { ['M', 'E', "S'"].forEach((m) => RB.anim.move(m, { speed: 8, noHistory: true })); }); await sleep(900); await pg.screenshot({ path: path.join(out, `slice-${theme}-375x553.png`) }); }
    await pg.close();
  }
  await br.close(); console.log(errs.length ? errs.join('\n') : '✓ cử chỉ ok, console sạch'); process.exit(errs.length ? 1 : 0);
})();
