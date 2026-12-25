// Đi hết 45 loài trong phim Rừng Xanh: node scripts/rungxanh/check-cine.js [--part=i/N | --ids=a,b] [--size=375x553] [--mem]
// Mỗi loài: mở, đúng chủ thể (id mô hình / tệp ảnh), con vật nằm trọn khung ở các mốc cú xoay và vòng lúc kể, phụ đề hiện, ngân sách vẽ.
// Cuối: danh sách loài/thẻ mở đúng phim, "Về rừng" trả đúng độ cao + giờ, không lỗi JS/404, bộ nhớ GPU không tăng dần (--mem: mở lại vòng hai).
// Cần server: cd landing && python3 -m http.server 8123 ; NODE_PATH=<thư mục có puppeteer-core>
const P = require('puppeteer-core'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../../landing/rung-xanh');
const rd = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const args = process.argv.slice(2), opt = (k, d) => args.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const [pi, pn] = opt('part', '1/1').split('/').map(Number), [W, H] = opt('size', '375x553').split('x').map(Number), mobile = W < 700 || H < 500;
const all = rd('data/species.json').species, photos = rd('data/photos.json'), only = opt('ids', ''),
  ids = only ? all.filter((s) => only.split(',').includes(s.id)) : all.filter((_, i) => i % pn === pi - 1);
const sleep = (t) => new Promise((r) => setTimeout(r, t));
let fail = 0;
const bad = (id, msg, x) => { fail++; console.log('FAIL', id, msg, x === undefined ? '' : JSON.stringify(x)); };
const launch = () => P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new',
  args: ['--use-angle=metal', '--enable-gpu', '--mute-audio'], protocolTimeout: 120000 });

if (!ids.length) { console.log('FAIL: không có loài nào để kiểm (tham số --part sai?)'); process.exit(1); }
(async () => {
  const b = await launch().catch(() => launch());
  try {
    const p = await b.newPage(), errs = [];
    await p.setViewport({ width: W, height: H, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: +opt('dpr', 1) });
    p.on('pageerror', (e) => errs.push(e.message));
    p.on('console', (c) => { if (c.type() === 'error' && !/Failed to load resource/.test(c.text())) errs.push(c.text().slice(0, 160)); });
    p.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push(r.status() + ' ' + r.url()); });
    // dùng mp3 trên máy (R2 chưa được đẩy đủ tệp thì trang tự lùi về máy chủ, nhưng sinh 404 làm nhiễu phép kiểm lỗi)
    await p.setRequestInterception(true);
    p.on('request', (r) => (/rung-xanh\/data\/cdn\.json/.test(r.url()) ? r.respond({ contentType: 'application/json', body: '{}' }) : r.continue()));
    await p.goto('http://localhost:8123/rung-xanh/?debug=1&night=0' + (mobile ? '&q=med' : ''), { waitUntil: 'load' });
    await p.waitForFunction(() => window.__cine && window.__rx?.cine, { timeout: 40000 });
    const height0 = await p.evaluate(() => { window.__rx.bar.set(12); return window.__rx.scene.height; });
    await sleep(800);
    const mem = () => p.evaluate(() => ({ ...window.__rx.scene.R.renderer.info.memory }));
    const st = () => p.evaluate(() => ({ ...window.__cine.state, seq: undefined, model: window.__cine.model }));
    const peak = { tris: 0, calls: 0, fps: 99 };
    for (const sp of ids) {
      const t0 = Date.now();
      await p.evaluate((id) => window.__cine.open(id), sp.id);
      try { await p.waitForFunction((id) => window.__cine.state.ready && window.__cine.state.id === id, { timeout: 25000 }, sp.id); }
      catch (e) { bad(sp.id, 'không dựng được phim'); continue; }
      const s = await st(), is3d = !!sp.model || sp.id === 'dom-dom';
      if (s.mode !== (is3d ? '3d' : 'photo')) bad(sp.id, 'sai kiểu phim', s.mode);
      if (is3d && s.model !== (sp.model ? sp.model.replace('.glb', '') : sp.id)) bad(sp.id, 'sai chủ thể', s.model);
      if (!is3d) {
        await p.waitForFunction(() => { const i = document.querySelector('.kp-cine-photo img:last-child'); return i && i.complete && i.naturalWidth; }, { timeout: 8000 }).catch(() => {});
        const im = await p.evaluate(() => { const i = document.querySelector('.kp-cine-photo img:last-child'); return i && { src: i.getAttribute('src'), w: i.naturalWidth }; });
        if (!im || im.src !== photos[sp.id].file || !im.w) bad(sp.id, 'sai/thiếu ảnh', im);
      }
      // phụ đề của đúng loài (không cử chỉ: phụ đề chạy theo đồng hồ)
      const sub = await p.waitForFunction(() => { const e = document.querySelector('.kp-cine-pill'); return e && !e.hidden && e.querySelector('b').textContent; }, { timeout: 16000 })
        .then((h) => h.jsonValue()).catch(() => null);
      if (!sub) bad(sp.id, 'không có phụ đề');
      else {
        const text = await p.evaluate((id) => window.__rx.cine.narr.text('sp-' + id), sp.id);
        if (!text.replace(/\s+/g, ' ').includes(sub.replace(/\s+/g, ' '))) bad(sp.id, 'phụ đề không thuộc lời của loài', sub);
      }
      // lúc kể: con vật trọn khung (vòng chậm cuối + các mốc cú xoay)
      if (is3d) {
        const out = [];
        const inFrame = async (label) => {
          const x = await p.evaluate(() => window.__cine.box());
          if (!x || x[0] < -2 || x[1] < -2 || x[2] > W + 2 || x[3] > H + 2 || x[2] - x[0] < 24 && x[3] - x[1] < 24) out.push([label, x]);
        };
        await sleep(Math.max(0, 7000 - (Date.now() - t0)));
        for (const u of [0.3, 0.55, 0.8, 1]) { await p.evaluate((u) => window.__cine.shot(0, u), u); await sleep(350); await inFrame('xoay ' + u); }
        const n = await p.evaluate(() => window.__cine.state.seq.length - 1);
        await p.evaluate((n) => window.__cine.shot(n, 0), n); await sleep(500); await inFrame('lúc kể');
        if (out.length) bad(sp.id, 'ra ngoài khung', out);
      }
      const r = await p.evaluate(() => window.__rxStats);
      peak.tris = Math.max(peak.tris, r.tris); peak.calls = Math.max(peak.calls, r.calls); peak.fps = Math.min(peak.fps, r.fps || 99);
      if (mobile && (r.tris > 150000 || r.calls > 60)) bad(sp.id, 'quá ngân sách', [r.tris, r.calls]);
      console.log('ok? ', sp.id, s.mode, r.tris, r.calls, r.fps);
    }
    // Về rừng: đúng độ cao + giờ, hiện lại giao diện, máy quay trả lại
    await p.evaluate(() => document.querySelector('.kp-cine-home').click()); await sleep(2000);
    const back = await p.evaluate(() => ({ on: window.__rx.cine.active, h: window.__rx.scene.height, night: window.__rx.scene.night, fov: window.__rx.scene.R.camera.fov,
      hash: location.hash, hud: !!document.querySelector('.rx-depth')?.offsetParent || getComputedStyle(document.querySelector('.rx-depth')).display !== 'none' }));
    if (back.on || back.h !== height0 || back.night || back.fov !== 55 || back.hash || !back.hud) bad('về-rừng', 'sai trạng thái', back);
    // danh sách loài: chọn đúng loài nào thì phim đúng loài đó (ban đêm, từ tầng thấp: lỗi cũ voi → tê tê)
    if (pi === 1) {
      await p.evaluate(() => { window.__rx.setNight(true, false); window.__rx.bar.set(1); });
      await p.evaluate(() => document.querySelector('.kp-dk[data-k="species"]').click()); await sleep(900);
      await p.evaluate(() => [...document.querySelectorAll('.kp-sheet .kp-cell')].find((x) => /Voi châu Á/.test(x.textContent)).click());
      await p.waitForFunction(() => window.__cine.state.ready, { timeout: 25000 }); await sleep(600);
      const s = await st();
      if (s.id !== 'voi-chau-a' || s.model !== 'voi-chau-a') bad('danh-sách', 'chọn voi nhưng thấy', s);
      await p.evaluate(() => window.__cine.close()); await sleep(1500);
    }
    // bộ nhớ: mở–đóng thêm một vòng, số hình học/ảnh GPU không tăng dần
    if (args.includes('--mem')) {
      const lap = async () => { for (const sp of ids) { await p.evaluate((id) => window.__cine.open(id), sp.id);
        await p.waitForFunction(() => window.__cine.state.ready, { timeout: 25000 }); await sleep(250); await p.evaluate(() => window.__cine.close()); await sleep(150); }
        await sleep(2500); return mem(); };
      const a = await lap(), c = await lap();
      console.log('bộ nhớ GPU sau vòng 1', JSON.stringify(a), 'sau vòng 2', JSON.stringify(c));
      if (c.geometries > a.geometries + 8 || c.textures > a.textures + 6) bad('bộ-nhớ', 'tăng dần', [a, c]);
    }
    if (errs.length) bad('console', 'lỗi JS/404', [...new Set(errs)].slice(0, 8));
    console.log(`part ${pi}/${pn} ${W}x${H}: ${ids.length} loài, đỉnh ${peak.tris} tam giác, ${peak.calls} lệnh vẽ, fps thấp nhất ${peak.fps}; FAIL = ${fail}`);
    process.exitCode = fail ? 1 : 0;
  } finally { await b.close(); }
})();
