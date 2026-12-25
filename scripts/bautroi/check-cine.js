// Đi hết 39 loài trong phim Bầu Trời: node scripts/bautroi/check-cine.js [--part=i/N] [--size=375x553] [--mem]
// Mỗi loài: mở, đúng chủ thể (id mô hình / tệp ảnh), con vật nằm trọn khung ở các mốc cú xoay và vòng lúc kể, phụ đề hiện, ngân sách vẽ.
// Cuối: danh sách loài/thẻ mở đúng phim, "Về bầu trời" trả đúng độ cao + giờ, không lỗi JS/404, bộ nhớ GPU không tăng dần (--mem: mở lại vòng hai).
// Độ mượt máy tính (1440x900 DPR2, p95 thời gian khung <= 20 ms): chạy thường kiểm vài cảnh tiêu biểu; --size=1440x900 kiểm mọi loài.
// Cần server: cd landing && python3 -m http.server 8123 ; NODE_PATH=<thư mục có puppeteer-core>
const P = require('puppeteer-core'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../../landing/bau-troi');
const rd = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const args = process.argv.slice(2), opt = (k, d) => args.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const [pi, pn] = opt('part', '1/1').split('/').map(Number), [W, H] = opt('size', '375x553').split('x').map(Number), mobile = W < 700 || H < 500, DESK = W >= 1200 && !mobile;
const all = rd('data/species.json').species, photos = rd('data/photos.json'), only = opt('ids', '').split(',').filter(Boolean),
  ids = all.filter((x, i) => (only.length ? only.includes(x.id) : i % pn === pi - 1));
const sleep = (t) => new Promise((r) => setTimeout(r, t));
const P95_MAX = 20, SMOOTH = ['sau-dau-do', 'ngong-dau-soc', 'dai-bang-bien-bung-trang', 'buom-vua'];
// đo thời gian khung khi phim đang chạy (bỏ 1,5 giây đầu lúc nạp); đạt khi p95 <= 20 ms
async function smooth(p, id) {
  await sleep(1500);
  const x = await p.evaluate(() => new Promise((res) => {
    const a = []; let last = 0, t0 = 0;
    const f = () => {
      const n = performance.now(); if (last) a.push(n - last); else t0 = n; last = n;
      if (n - t0 < 4000) return requestAnimationFrame(f);
      a.sort((u, v) => u - v); const R = window.__bt.scene.R;
      res({ p95: +a[Math.floor(a.length * 0.95)].toFixed(1), tb: +(a.reduce((u, v) => u + v, 0) / a.length).toFixed(1), dpr: +R.renderer.getPixelRatio().toFixed(2), d: R.quality.degrade });
    };
    requestAnimationFrame(f);
  }));
  console.log('mượt', id, JSON.stringify(x));
  if (x.p95 > P95_MAX) bad(id, `giật ở 1440x900 DPR2 (p95 > ${P95_MAX} ms)`, x);
}
// chạy thường: thêm một lượt ở 1440x900 DPR2, mỗi cảnh một trang mới
async function deskPass(b, errs) {
  for (const id of SMOOTH) {
    const p = await b.newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    await p.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
    await p.goto('http://localhost:8123/bau-troi/?debug=1&night=0', { waitUntil: 'load' });
    await p.waitForFunction(() => window.__cine && window.__bt?.cine, { timeout: 40000 });
    await p.evaluate((i) => window.__cine.open(i), id);
    await p.waitForFunction(() => window.__cine.state.ready, { timeout: 25000 });
    await smooth(p, id);
    await p.close();
  }
}
let fail = 0;
const bad = (id, msg, x) => { fail++; console.log('FAIL', id, msg, x === undefined ? '' : JSON.stringify(x)); };
const launch = () => P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new',
  args: ['--use-angle=metal', '--enable-gpu', '--mute-audio'], protocolTimeout: 120000 });

if (!ids.length) { console.log('FAIL: không có loài nào để kiểm (tham số --part sai?)'); process.exit(1); }
(async () => {
  const b = await launch().catch(() => launch());
  try {
    const p = await b.newPage(), errs = [];
    await p.setViewport({ width: W, height: H, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: DESK ? 2 : 1 });
    p.on('pageerror', (e) => errs.push(e.message));
    p.on('console', (c) => { if (c.type() === 'error' && !/Failed to load resource/.test(c.text())) errs.push(c.text().slice(0, 160)); });
    p.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push(r.status() + ' ' + r.url()); });
    // dùng mp3 trên máy (R2 chưa được đẩy đủ tệp thì trang tự lùi về máy chủ, nhưng sinh 404 làm nhiễu phép kiểm lỗi)
    await p.setRequestInterception(true);
    p.on('request', (r) => (/bau-troi\/data\/cdn\.json/.test(r.url()) ? r.respond({ contentType: 'application/json', body: '{}' }) : r.continue()));
    await p.goto('http://localhost:8123/bau-troi/?debug=1&night=0' + (mobile ? '&q=med' : ''), { waitUntil: 'load' });
    await p.waitForFunction(() => window.__cine && window.__bt?.cine, { timeout: 40000 });
    const height0 = await p.evaluate(() => { window.__bt.bar.set(120); return window.__bt.scene.height; });
    await sleep(800);
    const mem = () => p.evaluate(() => ({ ...window.__bt.scene.R.renderer.info.memory }));
    const st = () => p.evaluate(() => ({ ...window.__cine.state, seq: undefined, model: window.__cine.model }));
    const peak = { tris: 0, calls: 0, fps: 99 };
    for (const sp of ids) {
      const t0 = Date.now();
      await p.evaluate((id) => window.__cine.open(id), sp.id);
      try { await p.waitForFunction((id) => window.__cine.state.ready && window.__cine.state.id === id, { timeout: 25000 }, sp.id); }
      catch (e) { bad(sp.id, 'không dựng được phim'); continue; }
      if (DESK) await smooth(p, sp.id);
      const s = await st(), is3d = !!sp.model;
      if (s.mode !== (is3d ? '3d' : 'photo')) bad(sp.id, 'sai kiểu phim', s.mode);
      if (is3d && s.model !== sp.model.replace('.glb', '')) bad(sp.id, 'sai chủ thể', s.model);
      if (!is3d) {
        await p.waitForFunction(() => { const i = document.querySelector('.kp-cine-photo img:last-child'); return i && i.complete && i.naturalWidth; }, { timeout: 8000 }).catch(() => {});
        const im = await p.evaluate(() => { const i = document.querySelector('.kp-cine-photo img:last-child'); return i && { src: i.getAttribute('src'), w: i.naturalWidth }; });
        if (!im || im.src !== photos[sp.id][0].file || !im.w) bad(sp.id, 'sai/thiếu ảnh', im);
      }
      // phụ đề của đúng loài (không cử chỉ: phụ đề chạy theo đồng hồ)
      const sub = await p.waitForFunction(() => { const e = document.querySelector('.kp-cine-pill'); return e && !e.hidden && e.querySelector('b').textContent; }, { timeout: 16000 })
        .then((h) => h.jsonValue()).catch(() => null);
      if (!sub) bad(sp.id, 'không có phụ đề');
      else {
        const text = await p.evaluate((id) => window.__bt.cine.narr.text('sp-' + id), sp.id);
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
      const r = await p.evaluate(() => window.__btStats);
      peak.tris = Math.max(peak.tris, r.tris); peak.calls = Math.max(peak.calls, r.calls); peak.fps = Math.min(peak.fps, r.fps || 99);
      if (mobile && (r.tris > 150000 || r.calls > 60)) bad(sp.id, 'quá ngân sách', [r.tris, r.calls]);
      console.log('ok? ', sp.id, s.mode, r.tris, r.calls, r.fps);
    }
    // Về bầu trời: đúng độ cao + giờ, hiện lại giao diện, máy quay trả lại
    await p.evaluate(() => document.querySelector('.kp-cine-home').click()); await sleep(2000);
    const back = await p.evaluate(() => ({ on: window.__bt.cine.active, h: window.__bt.scene.height, night: window.__bt.scene.night, fov: window.__bt.scene.R.camera.fov,
      hash: location.hash, hud: getComputedStyle(document.querySelector('.bt-depth')).display !== 'none' }));
    if (back.on || back.h !== height0 || back.night || back.fov !== 55 || back.hash || !back.hud) bad('về-bầu-trời', 'sai trạng thái', back);
    // ba lối vào khác: danh sách loài, sổ tay, link #loài — chọn loài nào phim đúng loài đó
    if (pi === 1) {
      const expect = async (label, id) => {
        try { await p.waitForFunction((i) => window.__cine.state.ready && window.__cine.state.id === i, { timeout: 25000 }, id); }
        catch (e) { bad(label, 'không mở đúng loài', await st()); return; }
        await p.evaluate(() => window.__cine.close()); await sleep(1500);
      };
      const pick = async (tab, name) => {
        await p.evaluate((t) => document.querySelector(`.kp-dk[data-k="${t}"]`).click(), tab); await sleep(900);
        const hit = await p.evaluate((n) => { const c = [...document.querySelectorAll('.kp-sheet .kp-cell, .kp-sheet button')].find((x) => x.textContent.includes(n)); c?.click(); return !!c; }, name);
        if (!hit) bad(tab, 'không thấy ô ' + name);
        return hit;
      };
      await p.evaluate(() => { window.__bt.setNight(true, false); window.__bt.bar.set(1); });
      // danh sách chính chỉ có loài 3D; loài chỉ có ảnh nằm sau hàng "Xem thêm"; trước/sau đi trong đúng nhóm
      const n3d = all.filter((x) => x.model).length;
      await p.evaluate(() => document.querySelector('.kp-dk[data-k="species"]').click()); await sleep(900);
      const lists = await p.evaluate(() => ({ main: document.querySelectorAll('.kp-sheet .kp-cell:not(.kp-more-row)').length, row: !!document.querySelector('.kp-more-row') }));
      if (lists.main !== n3d || lists.row !== (n3d < all.length)) bad('danh-sách', 'sai số loài chính / hàng Xem thêm', lists);
      await p.evaluate(() => document.querySelector('.kp-more-row')?.click()); await sleep(900);
      await p.waitForFunction(() => [...document.querySelectorAll('.kp-more-tile img')].slice(0, 4).every((i) => i.complete && i.naturalWidth), { timeout: 8000 })
        .catch(() => bad('xem-thêm', 'ảnh không tải'));
      const tiles = await p.evaluate(() => document.querySelectorAll('.kp-more-tile').length);
      if (tiles !== all.length - n3d) bad('xem-thêm', 'sai số ô', tiles);
      await p.evaluate(() => document.querySelector('.kp-more-tile[data-id="ran-bay"]')?.click()); await expect('xem-thêm', 'ran-bay');
      for (const [id, has] of [['chim-se', true], ['ran-bay', false]]) {
        await p.evaluate((i) => window.__cine.open(i), id); await sleep(1200);
        await p.evaluate(() => window.__bt.cine.step(1)); await sleep(1500);
        const next = await p.evaluate(() => window.__cine.state.id);
        if (!!all.find((x) => x.id === next)?.model !== has) bad('trước-sau', 'nhảy sang nhóm khác', [id, next]);
        await p.evaluate(() => window.__cine.close()); await sleep(1200);
      }
      if (await pick('journal', 'Chim sẻ')) await expect('sổ-tay', 'chim-se');
      await p.evaluate(() => { location.hash = '#cat-lon'; }); await expect('link', 'cat-lon');
      await p.goto('http://localhost:8123/bau-troi/?debug=1&night=0#ong-mat-chau-a', { waitUntil: 'load' });
      await p.waitForFunction(() => window.__cine, { timeout: 40000 }); await expect('link-mở-trang', 'ong-mat-chau-a');
    }
    // bộ nhớ: mở–đóng thêm một vòng, số hình học/ảnh GPU không tăng dần
    if (args.includes('--mem')) {
      const lap = async () => { for (const sp of ids) { await p.evaluate((id) => window.__cine.open(id), sp.id);
        await p.waitForFunction(() => window.__cine.state.ready, { timeout: 25000 }); await sleep(250); await p.evaluate(() => window.__cine.close()); await sleep(150); }
        await sleep(2500); return mem(); };
      await lap();   // vòng làm nóng: đàn ở cảnh chung nạp dần mô hình (đo 14 vòng: đứng yên ở 49 hình học / 69 ảnh)
      const a = await lap(), c = await lap();
      console.log('bộ nhớ GPU sau vòng 2', JSON.stringify(a), 'sau vòng 3', JSON.stringify(c));
      if (c.geometries > a.geometries + 8 || c.textures > a.textures + 6) bad('bộ-nhớ', 'tăng dần', [a, c]);
    }
    if (!DESK && pi === 1) { await p.close(); await deskPass(b, errs); }   // đóng trang cũ: một Chrome chỉ chạy một trang 3D
    if (errs.length) bad('console', 'lỗi JS/404', [...new Set(errs)].slice(0, 8));
    console.log(`part ${pi}/${pn} ${W}x${H}: ${ids.length} loài, đỉnh ${peak.tris} tam giác, ${peak.calls} lệnh vẽ, fps thấp nhất ${peak.fps}; FAIL = ${fail}`);
    process.exitCode = fail ? 1 : 0;
  } finally { await b.close(); }
})();
