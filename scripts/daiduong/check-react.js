// Kiểm phản ứng chạm bằng chạm thật (touchscreen): cảnh chung + trong phim, thời gian đáp, kéo không tính là chạm, chạm dồn, giảm chuyển động.
// node scripts/daiduong/check-react.js <common|film|edge> [mobile|desk] [thư-mục-ảnh] [id,id]   — server :8123 = landing/, NODE_PATH=<puppeteer-core>
// Có thư mục ảnh thì chụp 5 thời điểm mỗi phản ứng (ghép bảng: scripts/daiduong/sheet.js).
const P = require('puppeteer-core'), fs = require('fs');
const [,, part = 'common', mode = 'mobile', out = '', only = ''] = process.argv;
const sleep = (t) => new Promise((r) => setTimeout(r, t));
let fail = 0; const ok = (c, m, x) => { if (!c) fail++; console.log(c ? 'OK ' : 'FAIL', m, x === undefined ? '' : JSON.stringify(x)); };
// loài thử: [id, độ sâu, cảnh, các kiểu phản ứng]
const CASES = [['ca-he-ocellaris', 5, 'hai-quy', ['hide']], ['bach-tuoc-thuong', 12, 'day-ran', ['color', 'ink']], ['ca-heo-mui-chai', 80, 'heo', ['call', 'roll']],
  ['rua-bien-xanh', 12, 'rua', ['look']], ['ca-quy-den', 1000, 'den-long', ['glow']], ['dan-ca', 80, 'heo', ['scatter']]].filter((c) => !only || only.split(',').includes(c[0]));
const DUR = { hide: 4.6, color: 4.4, ink: 4.6, call: 3.2, roll: 3.6, look: 3.4, glow: 3.8, scatter: 3.2 };
const AT = [0.02, 0.2, 0.38, 0.55, 0.82];

(async () => {
  const b = await P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
  const p = await b.newPage(), errs = [];
  await p.setViewport(mode === 'mobile' ? { width: 375, height: 553, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { width: 1280, height: 720, hasTouch: true });
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (c) => c.type() === 'error' && !/404|Failed to load/.test(c.text()) && errs.push(c.text().slice(0, 200)));
  if (out) fs.mkdirSync(out, { recursive: true });
  const boot = async () => {
    await p.goto('http://localhost:8123/dai-duong/?debug=1&q=med', { waitUntil: 'load' });
    await p.waitForFunction(() => window.__kp && window.__cine && window.__react, { timeout: 30000 });
    await p.addStyleTag({ content: '.dd-debug{display:none}' }); await sleep(1500);
  };
  // đo: từ lúc nhấc ngón tay tới khung hình đầu có (a) gợn/thẻ, (b) con vật đổi thật
  const arm = () => p.evaluate(() => {
    window.__lat = null; const r = window.__react;
    addEventListener('pointerup', () => {
      const t0 = performance.now(), res = { ui: null, move: null };
      const step = () => {
        const dt = performance.now() - t0;
        if (res.ui == null && document.querySelector('.dd-rc-ripple')) res.ui = dt;
        if (res.move == null && r.busy) res.move = dt;
        window.__lat = res; if (dt < 600 && (res.ui == null || res.move == null)) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { capture: true, once: true });
  });
  const lat = async () => { await sleep(250); return p.evaluate(() => window.__lat && { ui: window.__lat.ui && Math.round(window.__lat.ui), move: window.__lat.move && Math.round(window.__lat.move) }); };
  const find = (id) => p.evaluate((id) => {
    const s = window.__kp.scene, hits = [];
    for (let y = 120; y < innerHeight - 110; y += 8) for (let x = 24; x < innerWidth - 60; x += 8) {
      if (document.elementFromPoint(x, y)?.id !== 'kp-canvas') continue;   // chỗ bị thẻ/nút che thì không chạm tới được
      const sp = s.pick(x, y);
      if (id === 'dan-ca' ? !sp && s.crowd.shoal(x, y) : sp?.id === id) hits.push([x, y]);
    }
    if (!hits.length) return null;
    const mx = hits.reduce((a, h) => a + h[0], 0) / hits.length, my = hits.reduce((a, h) => a + h[1], 0) / hits.length;
    return hits.sort((u, v) => Math.hypot(u[0] - mx, u[1] - my) - Math.hypot(v[0] - mx, v[1] - my))[0];
  }, id);
  const stage = async (depth, sceneId, id) => {
    await p.evaluate((d) => window.__kp.bar.set(d), depth); await sleep(3500);
    await p.evaluate((s) => window.__kp.scene.crowd.show(s), sceneId); await sleep(4500);
    let pt = null; for (let i = 0; i < 24 && !pt; i++) { pt = await find(id); if (!pt) await sleep(700); }
    return pt;
  };
  const clipAt = ([x, y], size) => { const w = innerWidth_, hh = innerHeight_; return { x: Math.max(0, Math.min(w - size, x - size / 2)), y: Math.max(0, Math.min(hh - size, y - size / 2)), width: size, height: size }; };
  const innerWidth_ = mode === 'mobile' ? 375 : 1280, innerHeight_ = mode === 'mobile' ? 553 : 720;
  const series = async (name, kind, t0, clip) => {
    if (!out) return;
    for (let i = 0; i < AT.length; i++) {
      await sleep(Math.max(0, AT[i] * DUR[kind] * 1000 - (Date.now() - t0)));
      await p.screenshot({ path: `${out}/${name}-${kind}-${i}.png`, clip });
    }
  };
  const tap = async (pt) => { await p.touchscreen.tap(pt[0], pt[1]); return Date.now(); };
  const drag = async (pt) => { const t = await p.touchscreen.touchStart(pt[0], pt[1]); for (let i = 1; i <= 6; i++) { await t.move(pt[0] + i * 14, pt[1] + i * 3); await sleep(25); } await t.end(); };
  const state = () => p.evaluate(() => ({ n: window.__react.reactor.count, film: window.__kp.cine.active, card: !document.querySelector('.dd-rc').hidden,
    name: document.querySelector('.dd-rc b').textContent, text: document.querySelector('.dd-rc p').textContent, stats: window.__ddStats && [window.__ddStats.tris, window.__ddStats.calls] }));
  // phim: mở loài, chờ sẵn sàng, bỏ giới thiệu
  const film = async (id) => {
    await p.evaluate((i) => window.__cine.open(i), id);
    await p.waitForFunction((i) => window.__cine.state.id === i && window.__cine.state.ready, { timeout: 30000 }, id);
    await p.waitForFunction(() => window.__cine.state.phase === 'story', { timeout: 15000 }); await sleep(600);
  };
  const filmPoint = () => p.evaluate(() => {
    const c = window.__kp.cine, list = [];
    for (let y = 80; y < innerHeight - 90; y += 14) for (let x = 20; x < innerWidth - 20; x += 14) if (c.hit(x, y)) list.push([x, y]);
    if (!list.length) return null;
    const mx = list.reduce((a, h) => a + h[0], 0) / list.length, my = list.reduce((a, h) => a + h[1], 0) / list.length;
    return list.sort((u, v) => Math.hypot(u[0] - mx, u[1] - my) - Math.hypot(v[0] - mx, v[1] - my))[0];
  });

  // dừng hẳn lời kể (phát rồi bấm Dừng) để thấy câu tập tính
  const hushStory = () => p.evaluate(async () => {
    const say = document.querySelector('.dd-cine-say'), nap = () => new Promise((r) => setTimeout(r, 1200));
    if (say.hidden) return;
    if (say.getAttribute('aria-label') !== 'Dừng') { say.click(); await nap(); }
    say.click(); await nap();
  });
  const reactTexts = (id) => p.evaluate((i) => (window.__kp.species.find((x) => x.id === i).react || []).map((a) => a.text.vi), id);
  await boot();
  if (part === 'common') {
    for (const [id, depth, sc, kinds] of CASES) {
      await p.evaluate(() => sessionStorage.removeItem('dd-react-note'));
      for (let k = 0; k < kinds.length; k++) {
        const pt = await stage(depth, sc, id); ok(!!pt, `${id}: có con để chạm`, pt); if (!pt) continue;
        await arm(); const t0 = await tap(pt);
        const shots = series('canh-' + id, kinds[k], t0, clipAt(pt, mode === 'mobile' ? 300 : 420));
        if (!out) { const l = await lat(); ok(l && l.ui <= 100 && l.move <= 100, `${id} ${kinds[k]}: đáp ≤100 ms`, l); }
        await shots; await sleep(150);
        const s = await state(); ok(!s.film && (id === 'dan-ca' || s.name), `${id} ${kinds[k]}: lần 1 không mở phim, hiện tên`, { card: s.card, name: s.name, text: s.text, stats: s.stats });
        if (out && k === 0) await p.screenshot({ path: `${out}/man-${id}.png` });
        await sleep(2600);
        if (k === kinds.length - 1 && id !== 'dan-ca') {
          const pt2 = await find(id); await tap(pt2 || pt); await sleep(900);
          let st = await state(); if (!st.film) { await tap((await find(id)) || pt); await sleep(900); st = await state(); }
          ok(st.film, `${id}: chạm lần 2 mở phim`); await p.evaluate(() => window.__cine.close()); await sleep(2500);
        } else await p.evaluate(() => window.__react.clearScene());
      }
    }
  } else if (part === 'film') {
    for (const [id, , , kinds] of CASES.filter((c) => c[0] !== 'dan-ca')) {
      await film(id); await hushStory();
      const list = [...kinds, ...(kinds.includes('look') ? [] : ['look'])];
      for (let k = 0; k < list.length; k++) {
        const pt = await filmPoint(); ok(!!pt, `phim ${id}: chạm trúng thân`, pt); if (!pt) continue;
        await arm(); const t0 = await tap(pt);
        const shots = series('phim-' + id, list[k], t0, undefined);
        if (!out) { const l = await lat(); ok(l && l.ui <= 100 && l.move <= 100, `phim ${id} ${list[k]}: đáp ≤100 ms`, l); }
        else await shots;
        await sleep(600);
        const cap = await p.evaluate(() => { const q = document.querySelector('.dd-cine-pill'); return q.hidden ? '' : q.querySelector('b').textContent; });
        if (!out && list[k] !== 'look') ok((await reactTexts(id)).includes(cap), `phim ${id} ${list[k]}: có câu tập tính`, cap);
        await sleep(Math.max(0, (DUR[list[k]] + 1.8) * 1000 - (Date.now() - t0)));
      }
      await p.evaluate(() => window.__cine.close()); await sleep(2000);
    }
  } else {
    // kéo không bị tính là chạm (cảnh chung và phim), chạm dồn, bàn phím, giảm chuyển động, loài chưa có nguồn
    let pt = await stage(12, 'rua', 'rua-bien-xanh'); await drag(pt); await sleep(400);
    let s = await state(); ok(!s.n && !s.card && !s.film, 'cảnh: kéo không tính là chạm', s.n);
    await sleep(5500); pt = await find('rua-bien-xanh');
    for (let i = 0; i < 10; i++) { await p.touchscreen.tap(pt[0], pt[1]); await sleep(70); }
    await sleep(1500); s = await state(); ok(s.n <= 1 && !errs.length, 'cảnh: chạm dồn 10 lần không lỗi', { n: s.n, film: s.film });
    if (s.film) { await p.evaluate(() => window.__cine.close()); await sleep(2500); }
    const hi = await p.evaluate(() => { const q = document.querySelector('.dd-hi button'); q?.focus(); return q?.textContent; });
    await p.keyboard.press('Enter'); await sleep(500); s = await state(); ok(hi && s.n === 1 && s.card, 'bàn phím: nút "Chào" tạo phản ứng', hi);
    await sleep(4000);
    await film('rua-bien-xanh'); let f = await filmPoint(); await drag(f); await sleep(400); ok(!(await state()).n, 'phim: kéo không tính là chạm');
    await sleep(4500); f = await filmPoint(); for (let i = 0; i < 10; i++) { await p.touchscreen.tap(f[0], f[1]); await sleep(70); }
    ok((await state()).n <= 1 && !errs.length, 'phim: chạm dồn 10 lần không lỗi');
    // đang kể thì chạm vẫn phản ứng nhưng không chen câu
    await p.evaluate(() => { localStorage.removeItem('dd-cine-mute'); window.__cine.close(); }); await sleep(2000);
    await film('rua-bien-xanh');
    await p.evaluate(async () => { const say = document.querySelector('.dd-cine-say'); if (say.getAttribute('aria-label') !== 'Dừng') say.click(); }); await sleep(2500);
    f = await filmPoint(); await tap(f); await sleep(900);
    const talk = await p.evaluate(() => [window.__react.busy, document.querySelector('.dd-cine-say').getAttribute('aria-label'), document.querySelector('.dd-cine-pill b').textContent]);
    ok(talk[0] === 1 && talk[1] === 'Dừng' && !(await reactTexts('rua-bien-xanh')).includes(talk[2]), 'phim: đang kể thì không chen câu tập tính', talk);
    // loài chưa có nguồn: chỉ quay nhìn
    await film('ca-ngua-kuda'); f = await filmPoint(); if (f) { await tap(f); await sleep(200); } ok((await state()).n === 1, 'phim: loài chưa có nguồn vẫn phản ứng (look)');
    await p.evaluate(() => window.__cine.close()); await sleep(2000);
    ok((await state()).n === 0, 'thoát phim: không còn phản ứng treo');
    // giảm chuyển động: không dời, không hạt, vẫn sáng + phụ đề
    await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await boot();
    for (const [id, depth, sc] of [['ca-he-ocellaris', 5, 'hai-quy'], ['ca-quy-den', 1000, 'den-long']]) {
      pt = await stage(depth, sc, id); await tap(pt); await sleep(700);
      const r = await p.evaluate(async (i) => {
        const sp = window.__kp.species.find((x) => x.id === i), a = window.__kp.scene.crowd.target(sp);
        return { n: window.__react.reactor.count, moved: a.nodes.some((q) => q.node.position.lengthSq() > 1e-8 || Math.abs(q.node.rotation.x) + Math.abs(q.node.rotation.y) + Math.abs(q.node.rotation.z) > 1e-4),
          text: document.querySelector('.dd-rc p').textContent };
      }, id);
      ok(r.n === 1 && !r.moved && r.text, `giảm chuyển động ${id}: chỉ sáng + câu`, r);
      if (out) await p.screenshot({ path: `${out}/giam-${id}.png` });
      await p.evaluate(() => window.__react.clearScene()); await sleep(500);
    }
  }
  ok(!errs.length, 'không lỗi console', errs.slice(0, 5));
  console.log('FAIL =', fail); await b.close(); process.exit(fail ? 1 : 0);
})();
