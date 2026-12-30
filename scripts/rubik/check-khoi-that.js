// "Làm cùng khối thật": NODE_PATH=<puppeteer-core> BASE=http://localhost:8131 node scripts/rubik/check-khoi-that.js [logic|ui]
// logic: 100 khối xáo x 24 hướng cầm, quét giả lập (phân loại màu thật) -> lật -> làm đúng chuỗi hiển thị thì khối xong; có quét lại giữa chừng.
// ui: trang thật: camera giả + đọc chữ nước trên màn; từ chối camera -> nhập tay; Wake Lock có/không; làm tiếp khối đang dở.
const path = require('path'), R = path.join(__dirname, '../../landing/rubik/js/');
const N = require(R + 'rb-notation.js'), S = require(R + 'rb-state.js'), SC = require(R + 'rb-scan-color.js'), P = require(R + 'rb-real-plan.js'), V = require(R + 'rb-validate.js');
const errs = [], ok = (c, m) => { if (!c && errs.length < 30) errs.push('FAIL ' + m); };
const RGB = { U: [235, 235, 230], D: [240, 210, 30], F: [0, 155, 72], B: [0, 70, 173], R: [185, 18, 32], L: [255, 100, 0] };
let seed = 7; const rnd = (n) => { seed = (seed * 48271) % 2147483647; return seed % n; };
const scramble = () => Array.from({ length: 25 }, () => 'URFDLB'[rnd(6)] + ['', "'", '2'][rnd(3)]).join(' ');
const ORI = (() => { const seen = {}, out = []; for (const a of ['', 'x', 'x2', "x'", 'z', "z'"]) for (const b of ['', 'y', 'y2', "y'"]) {
  const s = (a + ' ' + b).trim(), k = S.applySeq(S.SOLVED, s); if (!seen[k]) { seen[k] = 1; out.push(s); } } return out; })();
const norm = (st) => S.applySeq(st, S.normalize(st).rot.join(' '));
function scan(physical) {   // máy chỉ thấy màu: cầm trắng trên, xanh lá trước rồi đưa lần lượt 6 mặt vào camera
  const held = norm(physical), rgb = new Array(54);
  for (const f of SC.ORDER) SC.cellIndexMap(f).forEach((k) => { rgb[k] = RGB[held[k]].map((v) => Math.max(0, Math.min(255, v + rnd(17) - 8))); });
  return { held, letters: SC.classify(rgb).letters };
}
function logic() {
  ok(ORI.length === 24, '24 hướng cầm, có ' + ORI.length);
  let worst = 0, sum = 0, n = 0;
  for (let t = 0; t < 100; t++) {
    const scr = scramble();
    for (let o = 0; o < 24; o++) {
      const phys0 = S.applySeq(S.SOLVED, (scr + ' ' + ORI[o]).trim()), a = scan(phys0);
      ok(a.letters === a.held, 'quét đọc đúng màu ' + t + '/' + o); ok(V(a.letters).ok, 'khối hợp lệ');
      let phys = S.applyMove(a.held, P.FLIP);   // người dùng lật đúng như hình
      const held = P.held(a.letters); ok(phys === held, 'khối trên màn khớp khối trên tay sau lật');
      ok(phys[31] === 'U' && phys[22] === 'F', 'trắng ở đáy, xanh lá ở trước');
      const list = P.plan(held); ok(!!list, 'có chuỗi nước'); if (!list) continue;
      ok(list.every((x, i) => x.k >= 1 && x.k <= 7 && (!i || x.k >= list[i - 1].k)), 'tầng tăng dần');
      for (const x of list) phys = S.applyMove(phys, x.m);
      ok(S.isSolved(phys), 'làm theo chuỗi thì khối xong: ' + scr + ' | ' + ORI[o]);
      worst = Math.max(worst, list.length); sum += list.length; n++;
    }
    if (t % 4 === 0) {   // lạc giữa chừng: làm vài nước, một nước sai, quét lại, lật, đi tiếp
      let phys = P.held(norm(S.applySeq(S.SOLVED, scr))); const l1 = P.plan(phys), cut = rnd(l1.length);
      for (let i = 0; i < cut; i++) phys = S.applyMove(phys, l1[i].m);
      phys = S.applyMove(phys, 'URFDLB'[rnd(6)]);
      const b = scan(phys), h2 = P.held(b.letters), l2 = P.plan(h2); ok(b.letters === b.held && !!l2, 'quét lại được');
      let p2 = S.applyMove(b.held, P.FLIP); (l2 || []).forEach((x) => { p2 = S.applyMove(p2, x.m); }); ok(S.isSolved(p2), 'quét lại rồi đi tiếp thì xong');
    }
  }
  console.log('logic: ' + n + ' ca (100 khối x 24 hướng), chuỗi trung bình ' + Math.round(sum / n) + ' nước, dài nhất ' + worst);
}
async function ui() {
  const { launch, open } = require('./check-page.js'), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const br = await launch(), e = [];
  const fakeCam = (pg) => pg.evaluate(() => {   // camera giả: canvas vẽ mặt đang chìa ra (window.__face)
    navigator.mediaDevices.getUserMedia = async () => {
      const c = document.createElement('canvas'); c.width = 640; c.height = 480; const g = c.getContext('2d'); let n = 0;
      const t = setInterval(() => {
        n++; g.fillStyle = '#6b6a66'; g.fillRect(0, 0, 640, 480); const f = window.__face; if (!f) return;
        const s = 202, x0 = 320 - s / 2, y0 = 240 - s / 2; g.fillStyle = '#0c0c0c'; g.fillRect(x0 - 6, y0 - 6, s + 12, s + 12);
        f.forEach((p, i) => { g.fillStyle = 'rgb(' + p.map((v) => v + ((Math.sin(n * 7 + i) * 3) | 0)).join(',') + ')'; 
          g.fillRect(x0 + (i % 3) * s / 3 + 4, y0 + (i / 3 | 0) * s / 3 + 4, s / 3 - 8, s / 3 - 8); });
      }, 50);
      const s = c.captureStream(15), tr = s.getVideoTracks()[0]; tr.getSettings = () => ({ facingMode: 'environment', deviceId: 'cam1' }); const stop = tr.stop.bind(tr);
      tr.stop = () => { clearInterval(t); stop(); }; return s;
    };
  });
  const tap = (pg, a) => pg.evaluate((k) => document.querySelector('.rb-rm [data-a="' + k + '"]').click(), a);
  const info = (pg) => pg.evaluate(() => RB.lessons.real && RB.lessons.real());
  const scanFaces = async (pg, st) => {
    await pg.waitForFunction(() => { const v = document.querySelector('#rbsc-video'); return v && v.videoWidth > 0; }, { timeout: 20000 });
    for (let k = 0; k < 6; k++) {
      const cells = SC.cellIndexMap(SC.ORDER[k]).map((i) => RGB[st[i]]);
      await pg.evaluate((c) => { window.__face = c; }, cells);
      await pg.waitForFunction((n) => !document.querySelector('#rbsc') || (n < 7 && document.querySelector('#rbsc-step').textContent.includes(n + '/6')), { timeout: 15000, polling: 100 }, k + 2);
      await pg.evaluate(() => { window.__face = null; }); await sleep(350);
    }
  };
  const follow = async (pg, model, max) => {   // đọc CHỮ nước đang hiện, làm trên khối mô hình rồi chạm Xong
    let n = 0;
    while (n < max) {
      await pg.waitForFunction(() => !RB.anim.isBusy(), { polling: 15 });
      const m = await pg.evaluate(() => { const b = document.querySelector('.rb-rm-mv b'); return b ? b.textContent : null; });
      if (!m) break;
      model = S.applyMove(model, m); n++; await sleep(260); await tap(pg, 'next');
    }
    return { model, n };
  };
  let pg = await open(br, { errs: e, reduce: true });
  await fakeCam(pg); await pg.evaluate(() => { window.__locks = 0;
    if (navigator.wakeLock) navigator.wakeLock.request = async () => { window.__locks++; return { addEventListener() {}, release: async () => { window.__locks--; } }; }; });
  const st = norm(S.applySeq(S.SOLVED, scramble()));
  await pg.evaluate(() => RB.lessons.session.real()); await sleep(400);
  await tap(pg, 'scan'); await scanFaces(pg, st);
  await pg.waitForFunction(() => RB.lessons.real() && RB.lessons.real().view === 'flip', { timeout: 15000 });
  await sleep(2600); ok((await pg.evaluate(() => RB.anim.getState())) === P.held(st), 'hình lật: khối trên màn về trắng đáy');
  await tap(pg, 'go'); await pg.waitForFunction(() => RB.lessons.real().view === 'do' && !RB.anim.isBusy());
  ok((await pg.evaluate(() => window.__locks)) === 1, 'giữ sáng màn hình');
  let r = await follow(pg, P.held(st), 15);
  ok((await info(pg)).i === 15, 'chạm 15 lần qua 15 nước'); ok((await pg.evaluate(() => RB.anim.getState())) === r.model, 'khối trên màn khớp khối trên tay');
  await sleep(300); await tap(pg, 'prev'); await sleep(400); ok((await info(pg)).i === 14, 'lùi một nước');
  // đóng giữa chừng, mở lại: làm tiếp đúng chỗ
  await pg.evaluate(() => RB.lessons.exit()); await sleep(500); ok((await pg.evaluate(() => window.__locks)) === 0, 'thoát thì nhả giữ sáng');
  await pg.evaluate(() => RB.lessons.session.real()); await sleep(400); await tap(pg, 'resume'); await pg.waitForFunction(() => RB.lessons.real().view === 'do' && !RB.anim.isBusy());
  ok((await info(pg)).i === 14, 'làm tiếp đúng nước');
  // quét lại giữa chừng từ khối trên tay (lỡ một nước sai) rồi làm tới xong
  const hand = S.applyMove(S.applyMove(r.model, N.invert([(await info(pg)) && P.plan(P.held(st))[14].m])[0]), 'R');
  await tap(pg, 'lost'); await scanFaces(pg, norm(hand));
  await pg.waitForFunction(() => RB.lessons.real().view === 'flip', { timeout: 15000 }); await sleep(2400); await tap(pg, 'go');
  await pg.waitForFunction(() => RB.lessons.real().view === 'do' && !RB.anim.isBusy());
  r = await follow(pg, S.applyMove(norm(hand), P.FLIP), 400);
  ok(S.isSolved(r.model), 'làm theo màn hình thì khối xong (' + r.n + ' nước)'); ok((await info(pg)).view === 'done', 'màn xong');
  await pg.browserContext().close();
  // từ chối camera -> nhập tay; không có Wake Lock vẫn chạy
  pg = await open(br, { errs: e, reduce: true });
  await pg.evaluate(() => { navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('no', 'NotAllowedError'); }; 
    Object.defineProperty(navigator, 'wakeLock', { value: undefined, configurable: true }); });
  await pg.evaluate(() => RB.lessons.session.real()); await sleep(400); await tap(pg, 'scan'); await sleep(700);
  ok(await pg.evaluate(() => /cho phép/.test(document.querySelector('#rbsc-status').textContent)), 'báo từ chối quyền');
  await pg.evaluate(() => document.querySelector('#rbsc-x').click()); await sleep(900);
  ok(await pg.evaluate(() => document.body.dataset.tab === 'giai' && /Làm cùng khối này/.test(document.querySelector('#rbs-go').textContent)), 'sang nhập tay');
  await pg.evaluate((s) => RB.solveInput.set(s), st); await pg.evaluate(() => document.querySelector('#rbs-go').click());
  await pg.waitForFunction(() => RB.lessons.real() && RB.lessons.real().view === 'flip', { timeout: 15000 }); await sleep(2400); await tap(pg, 'go');
  await pg.waitForFunction(() => RB.lessons.real().view === 'do' && !RB.anim.isBusy());
  r = await follow(pg, P.held(st), 400); ok(S.isSolved(r.model), 'nhập tay: làm theo màn hình thì xong');
  ok(await pg.evaluate(() => document.querySelector('#rbs-go span').textContent === 'Giải'), 'nút tab Giải trở lại "Giải"');
  e.forEach((x) => ok(false, x)); await br.close();
  console.log('ui: camera giả, lạc/quét lại, làm tiếp, từ chối camera, nhập tay');
}
(async () => {
  const part = process.argv[2];
  if (part !== 'ui') logic();
  if (part !== 'logic') await ui();
  console.log(errs.length ? errs.join('\n') : '✓ khối thật đạt'); process.exit(errs.length ? 1 : 0);
})();
