// Kiểm bàn phím hai ngón cái + phím máy tính + hàng đợi + Tốc độ: NODE_PATH=<puppeteer-core> BASE=http://localhost:3000 node scripts/rubik/check-keypad.js [thư-mục-ảnh]
const pp = require('puppeteer-core'), fs = require('fs');
const BASE = process.env.BASE || 'http://localhost:3000', CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const out = process.argv[2]; if (out) fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), errs = [], ok = (c, m) => { if (!c) errs.push('FAIL ' + m); };
(async () => {
  const br = await pp.launch({ executablePath: CHROME, headless: 'new', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], protocolTimeout: 600000 });
  for (const [theme, fs_] of (process.env.ONLY ? [['dark', 2]] : [['dark', 2], ['light', 2], ['dark', 4], ['light', 1]])) {   // ONLY=1: chỉ mũi tên + ảnh (nhanh)
    const pg = await br.newPage(); await pg.setViewport({ width: 375, height: 553, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const tag = theme + '/fs' + fs_;
    pg.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errs.push(tag + ' console: ' + m.text()); }); pg.on('pageerror', (e) => errs.push(tag + ' pageerror: ' + e.message));
    await pg.evaluateOnNewDocument((t, f) => { if (!sessionStorage.s) { sessionStorage.s = 1; localStorage.clear(); localStorage.setItem('rb-coach', '1'); localStorage.setItem('theme', t); localStorage.setItem('rb-fs', String(f)); } }, theme, fs_);
    await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);   // swiftshader quá chậm cho hoạt hoạ thật; logic không đổi
    await pg.setRequestInterception(true); pg.on('request', (r) => (/__reload/.test(r.url()) ? r.abort() : r.continue()));   // máy chủ dev tự tải lại khi có tệp đổi: chặn
    await pg.setBypassServiceWorker(true); await pg.goto(BASE + '/rubik/', { waitUntil: 'load', timeout: 90000 }); await sleep(2500);
    const cdp = await pg.target().createCDPSession();
    const idle = async () => { for (let i = 0; i < 120; i++) { if (!(await pg.evaluate(() => RB.anim.isBusy()))) return; await sleep(30); } };
    const reset = () => pg.evaluate(() => { RB.anim.setState(RB.state.SOLVED); RB.controls.reset(); });
    await pg.click('#rb-b-keys'); await sleep(500);
    ok(await pg.evaluate(() => RB.keypad.isOpen()), tag + ' keypad mở');
    ok(await pg.evaluate(() => getComputedStyle(document.getElementById('rb-tabbar')).display === 'none'), tag + ' tab bar ẩn');
    const keyPos = (mv) => pg.evaluate((m) => { const e = document.querySelector('.rb-k[data-mv="' + m + '"]'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height]; }, mv);
    const small = await pg.evaluate(() => [...document.querySelectorAll('.rb-k,.rb-ko,.rb-kt')].filter((e) => { const r = e.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5; }).map((e) => e.textContent + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)));
    ok(!small.length, tag + ' phím nhỏ hơn 44px: ' + small);
    const tapAll = async (list, gap) => {   // chạm lần lượt (touchStart+touchEnd)
      for (const mv of list) { const p = await keyPos(mv); if (!p) { errs.push(tag + ' thiếu phím ' + mv + ' có: ' + (await pg.evaluate(() => [...document.querySelectorAll('.rb-k')].map((e) => e.dataset.mv).join(' ')))); break; } await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p[0], y: p[1], id: 1 }] });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); if (gap) await sleep(gap); }
    };
    if (tag === 'dark/fs2' && !process.env.ONLY) {
      await reset();
      // độ trễ pointerdown -> bắt đầu xoay
      await pg.evaluate(() => RB.scene.setReduceMotion(false));
      const lat = await pg.evaluate(() => new Promise((res) => {
        let t0 = 0, sync = 0, first = 0; const um = RB.input.userMove;
        RB.input.userMove = function () { const a = performance.now(), r = um.apply(this, arguments); sync = performance.now() - a; return r; };   // thời gian xử lý của chính nó
        window.addEventListener('pointerdown', () => { t0 = performance.now(); }, { capture: true, once: true });
        const off = RB.scene.addTicker(() => { if (t0 && !first && RB.anim.isBusy()) { first = performance.now() - t0; } return false; });
        window.__lat = () => ({ sync, first });
        setTimeout(() => res(1), 50);
      }));
      const p = await keyPos('R'); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p[0], y: p[1], id: 1 }] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(200);
      const l = await pg.evaluate(() => window.__lat()); console.log('độ trễ: bắt đầu xoay (đồng bộ) ' + l.sync.toFixed(1) + ' ms (chỉ phần xử lý), tick đầu (gồm khung hình swiftshader) ' + l.first.toFixed(1) + ' ms');
      ok(l.sync <= 16, tag + ' trễ đồng bộ ' + l.sync); await idle(); await pg.evaluate(() => RB.scene.setReduceMotion(true)); await reset();
      // 2 ngón cùng lúc
      const a = await keyPos('R'), b = await keyPos("L'");
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: a[0], y: a[1], id: 1 }, { x: b[0], y: b[1], id: 2 }] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await idle(); await sleep(100);
      const h2 = await pg.evaluate(() => RB.controls.history().join(' ')); ok(h2.split(' ').sort().join() === "L',R", tag + ' 2 ngón ra 2 nước: ' + h2);
      // R U R' U' x6
      await reset(); await tapAll(["R", "U", "R'", "U'"].concat(["R", "U", "R'", "U'"], ["R", "U", "R'", "U'"], ["R", "U", "R'", "U'"], ["R", "U", "R'", "U'"], ["R", "U", "R'", "U'"]), 25);
      await idle(); ok(await pg.evaluate(() => RB.anim.getState() === RB.state.SOLVED), tag + ' R U R\' U\' x6 về khối xong');
      // gộp R R -> R2 và phím [2]
      await reset(); await tapAll(['R', 'R'], 60); await idle(); ok((await pg.evaluate(() => RB.controls.history().join(' '))) === 'R2', tag + ' R R gộp R2');
      await reset(); await tapAll(["R'", '2'], 60); await idle(); ok((await pg.evaluate(() => RB.controls.history().join(' '))) === 'R2', tag + " R' [2] gộp R2");
      // lớp Shift: B, và [↶]
      await reset(); let sp = await pg.evaluate(() => { const r = document.querySelector('.rb-ko').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: sp[0], y: sp[1], id: 1 }] }); await sleep(900);
      const bp = await keyPos('B'); ok(!!bp, tag + ' có phím B ở lớp Shift');
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: sp[0], y: sp[1], id: 1 }, { x: bp[0], y: bp[1], id: 2 }] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await idle();
      ok((await pg.evaluate(() => RB.controls.history().join(' '))) === 'B', tag + ' Shift giữ + B');
      await tapAll(['M'], 50); await idle(); await pg.evaluate(() => RB.keypad.highlight("R'"));
      ok(await pg.evaluate(() => !!document.querySelector('.rb-k.hl')), tag + ' highlight');
      await pg.evaluate(() => RB.keypad.highlight(null));
      // bộ lọc: chỉ cho R
      await reset(); await pg.evaluate(() => { window.__ev = 0; addEventListener('rb:user-move', () => { window.__ev++; }); RB.input.setFilter((m) => m === 'R'); });
      await tapAll(['U', 'R'], 60); await idle();
      ok((await pg.evaluate(() => RB.controls.history().join(' '))) === 'R' && (await pg.evaluate(() => window.__ev)) === 2, tag + ' bộ lọc + sự kiện rb:user-move');
      await pg.evaluate(() => RB.input.setFilter(null));
      // Tốc độ
      await reset(); await pg.evaluate(() => document.querySelector('.rb-kt.speed').click()); await sleep(100);
      ok(await pg.evaluate(() => RB.speed.isOn()), tag + ' Tốc độ bật');
      const t0 = Date.now(); await tapAll(['R', 'U', "R'", "U'", 'R', 'U', "R'", "U'"], 0); await idle(); const dt = Date.now() - t0;
      const st = await pg.evaluate(() => RB.speed.stats()); console.log('Tốc độ: 8 nước ' + dt + ' ms, TPS ' + st.tps.toFixed(1));
      await pg.evaluate(() => RB.speed.set(false)); await reset();
      // phím máy tính
      await pg.evaluate(() => RB.keypad.hide()); await reset();
      for (let i = 0; i < 6; i++) for (const k of ['r', 'u', 'R', 'U']) {
        const sh = k === k.toUpperCase(); if (sh) await pg.keyboard.down('Shift'); await pg.keyboard.press('Key' + k.toUpperCase()); if (sh) await pg.keyboard.up('Shift');
      }
      await idle(); ok(await pg.evaluate(() => RB.anim.getState() === RB.state.SOLVED), tag + ' phím máy: R U Shift+R Shift+U x6');
      await reset(); await pg.keyboard.press('r'); await idle(); await pg.keyboard.press('Backspace'); await idle();
      ok(await pg.evaluate(() => RB.anim.getState() === RB.state.SOLVED), tag + ' Backspace hoàn tác');
      await pg.evaluate(() => document.body.classList.remove('rb-focus')); await pg.click('#rb-b-keys'); await sleep(500);
    }
    // mũi tên đúng chiều: so với chuyển động THẬT chiếu màn hình của các ô nhìn thấy trong lớp (xoay lớp bằng beginDrag), + bảng chuẩn ở góc nhìn mặc định
    const TABLE = { R: 'up', "R'": 'down', L: 'down', "L'": 'up', M: 'down', "M'": 'up', U: 'left', "U'": 'right', D: 'right', "D'": 'left', E: 'right', F: 'cw', "F'": 'ccw', B: 'ccw', "B'": 'cw', S: 'cw', "S'": 'ccw' };
    const res = await pg.evaluate(async (table) => {
      const { arrowAngle } = await import('/rubik/js/rb-keypad-arrows.js'), THREE = await import('three'), out = [], sc = RB.scene;
      const measure = (m, view) => {   // chuyển động thật: tổng dịch chuyển màn hình (ô nhìn thấy) hoặc mô-men xoay
        sc.setView(view); sc.frame();
        const p = RB.notation.split(m), def = RB.state.DEFS[p.face], n = new THREE.Vector3(...RB.state.NORMAL[def.n]), sg = p.turns === 1 ? 1 : -1, g = sc.cube.group, cam = sc.camera;
        const camL = g.worldToLocal(cam.position.clone()).normalize(), cs = def.layers.length === 1 ? def.layers[0] : 0;
        const scr = (cb) => { const q = cb.group.getWorldPosition(new THREE.Vector3()).project(cam); return [q.x * cam.aspect, q.y]; };
        const cubies = sc.cube.cubies.filter((cb) => def.layers.includes(Math.round(cb.pos[0] * n.x + cb.pos[1] * n.y + cb.pos[2] * n.z)));
        const before = cubies.map(scr), drag = RB.anim.beginDrag(n, cs); drag.setAngle(-0.12 * sg); sc.frame();
        const after = cubies.map(scr); drag.setAngle(0); drag.release(0);
        let dx = 0, dy = 0, tq = 0; const circ = Math.abs(n.z) > 0.5, ce = [0, 1].map((k) => before.reduce((a, b) => a + b[k], 0) / before.length);
        cubies.forEach((cb, i) => {   // mặt bên nhìn thấy: tổng trọng số theo nhãn dán không thuộc mặt trên/dưới và không vuông trục
          let w = 0; if (circ) w = 1; else [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]].forEach((q) => { if (Math.abs(q[0] * n.x + q[2] * n.z) < 0.5 && cb.pos[0] * q[0] + cb.pos[2] * q[2] > 0) w += Math.max(0, new THREE.Vector3(...q).dot(camL)); });
          const d = [after[i][0] - before[i][0], after[i][1] - before[i][1]];
          dx += w * d[0]; dy += w * d[1]; tq += w * ((before[i][0] - ce[0]) * d[1] - (before[i][1] - ce[1]) * d[0]); });
        return { dx, dy, tq };
      };
      for (const view of [{ yaw: -0.6, pitch: 0, zoom: 1 }, { yaw: 1.1, pitch: 0.5, zoom: 1 }, { yaw: 2.6, pitch: -0.4, zoom: 1 }]) {
        sc.setView(view); sc.frame();
        for (const m of Object.keys(table)) {
          const a = arrowAngle(sc, m), r = measure(m, view), circ = typeof a === 'string';
          let good;
          if (circ) good = (a === 'cw') === (r.tq < 0);   // toạ độ y hướng lên: cw trên màn hình = mô-men âm
          else { const real = Math.atan2(-r.dy, r.dx); let d = Math.abs(real - a) % (Math.PI * 2); d = Math.min(d, Math.PI * 2 - d); good = d < 0.9; }
          if (!good) out.push('view ' + view.yaw + ' ' + m + ' mũi tên ' + (circ ? a : a.toFixed(2)) + ' thực ' + Math.atan2(-r.dy, r.dx).toFixed(2) + '/tq' + r.tq.toFixed(3));
        }
      }
      sc.setView({ yaw: -0.6, pitch: 0, zoom: 1 }); sc.frame();
      const dir = (a) => { if (typeof a === 'string') return a; const c = Math.cos(a), s2 = Math.sin(a); return Math.abs(c) > Math.abs(s2) ? (c > 0 ? 'right' : 'left') : (s2 > 0 ? 'down' : 'up'); };
      Object.keys(table).forEach((m) => { const d = dir(arrowAngle(sc, m)); if (d !== table[m]) out.push('bảng ' + m + ' = ' + d + ' (cần ' + table[m] + ')'); });
      return out;
    }, TABLE);
    ok(!res.length, tag + ' mũi tên sai: ' + res.join(' | '));
    if (out) { await pg.setViewport({ width: 375, height: 553, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await sleep(600); await pg.screenshot({ path: out + '/kp-' + theme + '-fs' + fs_ + '.png' }); }
    const hs = await pg.evaluate(() => { const r = document.getElementById('rb-usable').getBoundingClientRect(); return [Math.round(r.height), innerHeight]; });
    console.log(tag + ' vùng khối ' + hs[0] + '/' + hs[1] + ' = ' + Math.round(hs[0] / hs[1] * 100) + '%');
    await pg.close();
  }
  await br.close();
  console.log(errs.length ? errs.join('\n') : '✓ bàn phím đạt'); process.exit(errs.length ? 1 : 0);
})();
