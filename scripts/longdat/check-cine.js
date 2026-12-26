// Đi hết mọi mục trong phim Lòng Đất: node scripts/longdat/check-cine.js [--part=i/N] [--size=375x553] [--flow]
// Mỗi mục: mở, đúng chủ thể (id mô hình / tệp ảnh), nằm trọn khung ở các mốc máy quay + lúc kể, hoá thạch có cảnh "Dựng lại" đúng và trọn khung,
// phụ đề đúng lời của mục, ngân sách vẽ. Cuối: "Về lòng đất" trả đúng độ sâu, không lỗi JS/404. --flow: kiểm thêm mọi lối vào + trước/sau.
// Cần server: cd landing && python3 -m http.server 8123 ; NODE_PATH=<thư mục có puppeteer-core>
const P = require('puppeteer-core'), fs = require('fs'), path = require('path'), os = require('os');
const root = path.join(__dirname, '../../landing/long-dat');
const rd = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const args = process.argv.slice(2), opt = (k, d) => args.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const [pi, pn] = opt('part', '1/1').split('/').map(Number), [W, H] = opt('size', '375x553').split('x').map(Number), mobile = W < 700 || H < 500;
const all = rd('data/species.json').species, photos = rd('data/photos.json'), only = opt('ids', '').split(',').filter(Boolean),
  ids = all.filter((x, i) => (only.length ? only.includes(x.id) : i % pn === pi - 1));
// bảng chủ thể mong đợi (chép tay, độc lập với mã trang): loài → mô hình 3D; không có trong bảng = phim ảnh thật
const MODEL = { 'kien-cat-la': 'kien-cat-la', 'lung-chau-au': 'lung-chau-au', 'te-te-java': 'te-te-java', 'chuot-dong': 'chuot-dong',
  'doi-qua-hang': 'song-bat1', 'khung-long-bao-chua': 'khung-long-bao-chua', 'tam-giac-ba-sung': 'tam-giac-ba-sung', 'khung-long-lung-kiem': 'khung-long-lung-kiem',
  archaeopteryx: 'archaeopteryx', 'voi-ma-mut': 'voi-ma-mut', 'ho-rang-kiem': 'ho-rang-kiem', 'ca-ham-sat': 'song-dunk', tiktaalik: 'tiktaalik', 'bo-ba-thuy': 'bo-ba-thuy',
  'de-dui': 'de-dui', 'kien-lua-nhiet-doi': 'kien-lua-nhiet-doi', 'giun-que': 'giun-que',
  'giun-dat-lumbricus': 'giun-dat-lumbricus', 'tho-chau-au': 'tho-chau-au',
  'kyong-mu-texas': 'kyong-mu-texas', olm: 'olm', 'ca-mu-mexico': 'ca-mu-mexico', 'nhen-hang': 'nhen-hang', 'cho-dong-co': 'cho-dong-co',
  'doi-nep-mui': 'doi-nep-mui', 'doi-canh-dai': 'doi-canh-dai', 'doi-duoi-tu-do': 'doi-duoi-tu-do', 'doi-stoliczka': 'doi-stoliczka', 'yen-hang': 'yen-hang' };
const RECON = { 'voi-ma-mut': 'Kỷ Băng hà', 'ho-rang-kiem': 'Kỷ Băng hà', 'khung-long-bao-chua': 'Rừng kỷ Phấn Trắng', 'tam-giac-ba-sung': 'Rừng kỷ Phấn Trắng',
  'bo-ba-thuy': 'Biển kỷ Devon', 'ca-ham-sat': 'Biển kỷ Devon' };
const sleep = (t) => new Promise((r) => setTimeout(r, t));
let fail = 0;
const bad = (id, msg, x) => { fail++; console.log('FAIL', id, msg, x === undefined ? '' : JSON.stringify(x)); };

if (!ids.length) { console.log('FAIL: không có loài nào để kiểm (tham số --part sai?)'); process.exit(1); }
(async () => {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'ld-check-'));
  const launch = () => P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', userDataDir: prof,
    args: ['--use-angle=metal', '--enable-gpu', '--mute-audio'], protocolTimeout: 120000 });
  const b = await launch().catch(() => launch());
  let done = 0;
  try {
    const p = await b.newPage(), errs = [];
    await p.setViewport({ width: W, height: H, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: +opt('dpr', 1) });
    p.on('pageerror', (e) => errs.push(e.message));
    p.on('console', (c) => { if (c.type() === 'error' && !/Failed to load resource/.test(c.text())) errs.push(c.text().slice(0, 160)); });
    p.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push(r.status() + ' ' + r.url()); });
    await p.setRequestInterception(true);
    p.on('request', (r) => (/long-dat\/data\/cdn\.json/.test(r.url()) ? r.respond({ contentType: 'application/json', body: '{}' }) : r.continue()));
    const url = 'http://localhost:8123/long-dat/?debug=1' + (mobile ? '&q=med' : '');
    await p.goto(url, { waitUntil: 'load' });
    await p.waitForFunction(() => window.__cine && window.__ld?.film && window.__ldCine, { timeout: 40000 });
    await p.evaluate(() => { window.__ld.bar.set(140); });
    await sleep(1200);
    const depth0 = await p.evaluate(() => window.__ld.bar.pos);
    const peak = { tris: 0, calls: 0, fps: 99 };
    const inside = (x) => x && x[0] >= -2 && x[1] >= -2 && x[2] <= W + 2 && x[3] <= H + 2 && (x[2] - x[0] >= 24 || x[3] - x[1] >= 24);
    const budget = async (id, label) => {
      const r = await p.evaluate(() => ({ ...window.__ldCine.stats }));
      peak.tris = Math.max(peak.tris, r.tris); peak.calls = Math.max(peak.calls, r.calls);
      if (mobile && (r.tris > 150000 || r.calls > 60)) bad(id, 'quá ngân sách ' + label, [r.tris, r.calls]);
    };
    for (const sp of ids) {
      const t0 = Date.now();
      await p.evaluate((id) => window.__cine.open(id), sp.id);
      try { await p.waitForFunction((id) => window.__cine.state.ready && window.__cine.state.id === id, { timeout: 25000 }, sp.id); }
      catch (e) { bad(sp.id, 'không dựng được phim'); continue; }
      const is3d = !!MODEL[sp.id];
      const s = await p.evaluate(() => ({ mode: window.__cine.state.mode, who: window.__cine.model, plan: window.__ldCine.state.plan }));
      if (s.mode !== (is3d ? '3d' : 'photo')) bad(sp.id, 'sai kiểu phim', s.mode);
      if (is3d && (s.who !== sp.id || s.plan.model !== MODEL[sp.id])) bad(sp.id, 'sai chủ thể', [s.who, s.plan.model]);
      if (!is3d) {
        await p.waitForFunction(() => { const i = document.querySelector('.kp-cine-photo img:last-child'); return i && i.complete && i.naturalWidth; }, { timeout: 8000 }).catch(() => {});
        const im = await p.evaluate(() => { const i = document.querySelector('.kp-cine-photo img:last-child'); return i && { src: i.getAttribute('src'), w: i.naturalWidth }; });
        if (!photos[sp.id] || !im || im.src !== photos[sp.id].file || !im.w) bad(sp.id, 'sai/thiếu ảnh', im);
      }
      const sub = await p.waitForFunction(() => { const e = document.querySelector('.kp-cine-pill'); return e && !e.hidden && e.querySelector('b').textContent; }, { timeout: 16000 })
        .then((h) => h.jsonValue()).catch(() => null);
      if (!sub) bad(sp.id, 'không có phụ đề');
      else {
        const text = await p.evaluate((id) => window.__ldCine.narr.text('sp-' + id), sp.id);
        const flat = (x) => x.replace(/\s+/g, ' ');
        if (text && !flat(text).includes(flat(sub))) bad(sp.id, 'phụ đề không thuộc lời của loài', sub);
      }
      if (is3d) {
        const out = [];
        const frame = async (label) => { const x = await p.evaluate(() => window.__cine.box()); if (!inside(x)) out.push([label, x]); };
        await sleep(Math.max(0, 6500 - (Date.now() - t0)));
        await budget(sp.id, 'xương/chủ thể');
        const badge = await p.evaluate(() => { const b = document.querySelector('.ld-badge'); return b && !b.hidden ? b.textContent : ''; });
        if (sp.fossil && !/Hoá thạch|Xương|Dựng lại/.test(badge)) bad(sp.id, 'hoá thạch thiếu nhãn', badge);
        if (sp.id !== 'ca-ham-sat') {
          await p.evaluate(() => { window.__ldCine.mode = 'bone'; });
          const seq = await p.evaluate(() => window.__cine.state.seq);
          // các mốc thấy trọn con vật: cuối cú chui khe / phiến đá, đầu cú lùi xa, vòng chậm lúc kể (cú cận đầu, bò sát cố ý cắt khung)
          const marks = [[0, 0.6], [0, 1], ...[0, 0.25, 0.5, 0.75, 1].map((u) => [seq.length - 1, u])];
          if (seq.includes('wide')) marks.push([seq.indexOf('wide'), 0.2]);
          if (seq.includes('front')) marks.push([seq.indexOf('front'), 0.9]);
          for (const [i, u] of marks) { await p.evaluate((i, u) => window.__cine.shot(i, u), i, u); await sleep(450); await frame(seq[i] + ' ' + u); }
          if (out.length) bad(sp.id, 'ra ngoài khung', out);
        }
        if (RECON[sp.id]) {
          await p.evaluate(() => { window.__ldCine.mode = 'auto'; window.__ldCine.freeze(30); });
          const ok = await p.waitForFunction(() => window.__ldCine.state.mix > 0.99, { timeout: 20000 }).then(() => true).catch(() => false);
          if (!ok) bad(sp.id, 'không dựng lại được cảnh thời đại');
          else {
            const eraOut = [];
            for (let k = 0; k < 3; k++) { await sleep(1300); const x = await p.evaluate(() => window.__ldCine.eraBox()); if (!inside(x)) eraOut.push(x); }
            if (eraOut.length) bad(sp.id, 'con vật dựng lại ra ngoài khung', eraOut);
            const txt = await p.evaluate(() => { const b = document.querySelector('.ld-badge'); return b && !b.hidden ? b.textContent : ''; });
            if (!txt.includes('Dựng lại') || !txt.includes(RECON[sp.id])) bad(sp.id, 'thiếu nhãn Dựng lại đúng thời đại', txt);
            await budget(sp.id, 'dựng lại');
          }
          await p.evaluate(() => window.__ldCine.freeze(null));
        }
        const fps = await p.evaluate(() => new Promise((ok) => { let n = 0; const t = performance.now(); const f = () => { n++; if (performance.now() - t < 1000) requestAnimationFrame(f); else ok(n); }; requestAnimationFrame(f); }));
        peak.fps = Math.min(peak.fps, fps);
      }
      done++;
      console.log('.', sp.id, s.mode, Date.now() - t0 + 'ms');
      await p.evaluate(() => window.__cine.close()); await sleep(500);
    }
    // Về lòng đất: đúng độ sâu, máy quay trả lại, giao diện hiện lại
    await p.evaluate((id) => window.__cine.open(id), ids[0].id);
    await p.waitForFunction(() => window.__cine.state.ready, { timeout: 25000 });
    await p.evaluate(() => document.querySelector('.kp-cine-home').click()); await sleep(2000);
    const back = await p.evaluate(() => ({ on: window.__ld.film.active, pos: window.__ld.bar.pos, fov: window.__ld.scene.R.camera.fov, hash: location.hash,
      flag: document.documentElement.hasAttribute('data-ld-cine'), bar: !!document.querySelector('.ld-dtrack')?.offsetParent }));
    if (back.on || back.pos !== depth0 || back.fov !== 55 || back.hash || back.flag || !back.bar) bad('về-lòng-đất', 'sai trạng thái', [back, depth0]);
    if (args.includes('--flow')) await flow(p);
    if (errs.length) bad('console', 'lỗi JS/404', [...new Set(errs)].slice(0, 8));
    console.log(`part ${pi}/${pn} ${W}x${H}: ${done}/${ids.length} mục, đỉnh ${peak.tris} tam giác, ${peak.calls} lệnh vẽ, fps thấp nhất ${peak.fps}; FAIL = ${fail}`);
    process.exitCode = fail || done !== ids.length ? 1 : 0;
  } finally { await b.close(); fs.rmSync(prof, { recursive: true, force: true }); }

  // mọi lối vào đều mở đúng phim; trước/sau đi trong đúng nhóm
  async function flow(p) {
    const playing = async (label, id) => {
      const ok = await p.waitForFunction((id) => window.__cine.state.ready && window.__cine.state.id === id, { timeout: 25000 }, id).then(() => true).catch(() => false);
      if (!ok) bad(label, 'không mở đúng phim ' + id, await p.evaluate(() => window.__cine.state.id));
      await p.evaluate(() => window.__cine.close()); await sleep(900);
    };
    const n3d = Object.keys(MODEL).length, nrest = all.length - n3d;
    const groups = await p.evaluate(() => ({ main: window.__ld.more.main.map((s) => s.id), rest: window.__ld.more.rest.map((s) => s.id) }));
    if (groups.main.length !== n3d || groups.rest.length !== nrest || groups.main.some((id) => !MODEL[id])) bad('xem-thêm', 'chia nhóm sai', [groups.main.length, groups.rest.length]);
    const openList = async () => { await p.evaluate(() => document.querySelector('.kp-dk[data-k="species"]').click()); await sleep(900); };
    await openList();
    const cells = await p.evaluate(() => [...document.querySelectorAll('.kp-sheet .kp-cell:not(.kp-more-row)')].length);
    if (cells !== n3d) bad('danh-sách', 'số loài 3D sai', cells);
    await p.evaluate(() => [...document.querySelectorAll('.kp-sheet .kp-cell')].find((x) => /Voi ma mút/.test(x.textContent)).click());
    await playing('danh-sách', 'voi-ma-mut');
    await openList();
    await p.evaluate(() => document.querySelector('.kp-more-row').click()); await sleep(900);
    const tiles = await p.evaluate(() => document.querySelectorAll('.kp-more-tile').length);
    if (tiles !== nrest) bad('xem-thêm', 'số ô sai', tiles);
    await p.evaluate(() => document.querySelector('.kp-more-tile[data-id="moi-macrotermes"]').click());
    await playing('xem-thêm', 'moi-macrotermes');
    await p.evaluate(() => window.__cine.open('moi-macrotermes'));
    await p.waitForFunction(() => window.__cine.state.ready, { timeout: 25000 });
    for (const dir of ['next', 'next', 'prev']) {
      await p.evaluate((d) => document.querySelector('.kp-cine-' + d).click(), dir); await sleep(1500);
      const id = await p.evaluate(() => window.__cine.state.id);
      if (!groups.rest.includes(id)) bad('trước-sau', 'ra khỏi nhóm ảnh', id);
    }
    await p.evaluate(() => window.__cine.close()); await sleep(900);
    await p.evaluate(() => { location.hash = 'kien-cat-la'; });
    await playing('link #', 'kien-cat-la');
    // chạm con vật trong cảnh
    await p.goto(url0() + '#lung-chau-au', { waitUntil: 'load' });
    await p.waitForFunction(() => window.__cine?.state.ready && window.__cine.state.id === 'lung-chau-au', { timeout: 40000 }).catch(() => bad('link-mở-trang', 'không mở phim'));
    await p.evaluate(() => window.__cine.close()); await sleep(5000);
    const at = await p.evaluate(() => window.__ld.scene.crowd.positions()['lung-chau-au'] || null);
    if (!at) bad('chạm-cảnh', 'không thấy con vật trong cảnh');
    else { await p.mouse.click(at.x, at.y); await playing('chạm-cảnh', 'lung-chau-au'); }
  }
  function url0() { return 'http://localhost:8123/long-dat/?debug=1' + (mobile ? '&q=med' : ''); }
})();
