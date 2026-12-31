// Kiểm hướng chuẩn (vàng trên, trắng đáy, xanh lá trước) ở mọi cỡ 2..5: NODE_PATH=<puppeteer-core> BASE=http://localhost:8131 node scripts/rubik/check-huong-chuan.js
// Đọc màu THẬT trên khối 3D (vật liệu nhãn dán) và màu nền phím U R F D L B. SHOTS=<thư mục> để chụp. ONLY=sizes|lessons|alg|hold|shots để chạy một phần.
const pp = require('puppeteer-core'), fs = require('fs');
const T = require('./phim-bai-hoc-tools.js');
const { BASE, sleep, errs, ok, launchOpts, open, idle, closeLesson } = T;
const SHOTS = process.env.SHOTS, ONLY = process.env.ONLY, HOME = 'DLFURB', WHITE = 'URFDLB';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const run = (k) => !ONLY || ONLY === k;
const sameKeys = (k, want) => k.split('').every((c, i) => c === '-' || c === want[i]);

const read = (pg) => pg.evaluate(() => {   // màu thật trên khối (giữa mỗi mặt: chuỗi màu các nhãn) + màu phím
  const mats = RB.scene.mats.stickers, letter = (m) => 'URFDLB'.split('').find((l) => mats[l] === m) || '?', on = {};
  RB.scene.cube.cubies.forEach((c) => c.stickers.forEach((s) => { (on[s.face] = on[s.face] || new Set()).add(letter(s.mesh.material)); }));
  const cols = RB.themes.colors(), rgb = (h) => { const m = /^#(..)(..)(..)/.exec(h); return m ? m.slice(1).map((x) => parseInt(x, 16)) : (h.match(/\d+/g) || []).slice(0, 3).map(Number); };
  const near = (c) => 'URFDLB'.split('').map((l) => [l, rgb(cols[l]).reduce((a, v, i) => a + Math.abs(v - c[i]), 0)]).sort((a, b) => a[1] - b[1])[0][0];
  const keys = 'URFDLB'.split('').map((f) => { const e = [...document.querySelectorAll('.rb-k.face')].find((k) => (k.dataset.mv || '').replace(/^\d/, '').replace(/['2w]/g, '') === f);
    return e && RB.keypad.isOpen() ? near(rgb(e.style.backgroundColor)) : '-'; }).join('');
  return { faces: RB.anim.faces(), real: Object.fromEntries(Object.entries(on).map(([f, s]) => [f, [...s].join('')])), keys, st: RB.anim.getState(), n: RB.dim.get(),
    solved: RB.dim.eng().isSolved(RB.anim.getState()), orient: !!document.querySelector('#rb-orient.on') };
});
async function expectHome(pg, tag, { solved = false, keys = true } = {}) {
  const r = await read(pg);
  ok(r.faces === HOME, tag + ': màu mặt đang cầm ' + r.faces + ' (cần ' + HOME + ')');
  if (keys) ok(sameKeys(r.keys, HOME), tag + ': màu phím U R F D L B = ' + r.keys);
  if (solved) ok(WHITE.split('').every((f, i) => r.real[f] === HOME[i]), tag + ': màu thật trên khối ' + JSON.stringify(r.real));
  return r;
}
async function keysMatch(pg, tag) {   // khối đã giải (hướng bất kỳ): phím phải trùng màu thật của mặt
  const r = await read(pg), real = WHITE.split('').map((f) => r.real[f]).join('');
  ok(r.solved && sameKeys(r.keys, real), tag + ': phím ' + r.keys + ' / khối ' + real); return r;
}
const moves = async (pg, list) => { for (const m of list.split(' ')) await pg.evaluate((x) => RB.anim.move(x, { source: 'user' }), m); await idle(pg); };
const openKeys = (pg) => pg.evaluate(() => { RB.ui.select('choi'); if (!RB.keypad.isOpen()) RB.keypad.show(); });
const setDim = async (pg, n) => { await pg.evaluate((x) => RB.dim.set(x), n); await sleep(500); await idle(pg); };
const click = (pg, s) => pg.evaluate((q) => { const e = document.querySelector(q); if (e) e.click(); return !!e; }, s);

async function sizes(br) {
  const pg = await open(br, { h: 896 });
  for (const n of [3, 2, 4, 5]) {
    const tag = n + 'x' + n; await setDim(pg, n); await openKeys(pg); await sleep(500);
    await expectHome(pg, tag + ' chơi tự do', { solved: true });
    await moves(pg, 'x'); await keysMatch(pg, tag + ' sau x');
    await moves(pg, 'R U'); await sleep(900);
    let r = await read(pg); ok(sameKeys(r.keys, r.faces) && r.faces !== HOME, tag + ' xoay rồi vặn: phím theo khối ' + r.keys + '/' + r.faces);
    ok(r.orient, tag + ': nút Về hướng chuẩn phải hiện'); await click(pg, '#rb-orient'); await sleep(900); await idle(pg);
    await expectHome(pg, tag + ' bấm Về hướng chuẩn');
    await pg.evaluate(() => RB.keypad.hide()); await sleep(300); await click(pg, '#rb-b-scramble'); await sleep(200); await idle(pg); await sleep(300);
    await openKeys(pg); await sleep(500); await expectHome(pg, tag + ' xáo');
    await moves(pg, 'R U'); await pg.evaluate(() => RB.controls.undo()); await idle(pg); await pg.evaluate(() => RB.controls.redo()); await idle(pg); await expectHome(pg, tag + ' hoàn tác/làm lại');
    await pg.evaluate(() => { RB.keypad.hide(); }); await sleep(300); await click(pg, '#rb-b-solve'); await sleep(500);   // giải giúp bằng đúng nút trên màn
    await click(pg, '#rb-help [data-m="opt"]'); await sleep(200);
    await pg.waitForFunction(() => { const b = document.querySelector('#rb-help [data-a="solve"]'); return b && !b.disabled; }, { timeout: 90000, polling: 200 });
    await click(pg, '#rb-help [data-a="solve"]');
    await pg.waitForFunction(() => RB.player.isActive() && !RB.player.state().playing && RB.player.state().pos >= RB.player.state().n && !RB.anim.isBusy(), { timeout: 240000, polling: 200 });
    await openKeys(pg); await sleep(500); await expectHome(pg, tag + ' sau giải giúp', { solved: true }); await pg.evaluate(() => RB.player.close()); await sleep(300);
  }
  for (const n of [3, 4, 2, 5, 3]) { await setDim(pg, n); await openKeys(pg); await sleep(300); await expectHome(pg, 'đổi cỡ -> ' + n, { solved: true }); }
  // lưu / mở lại: cỡ chẵn đã xoay + đang dở giữ nguyên hướng; bản cũ (không faces)
  await setDim(pg, 2); await moves(pg, 'x R U'); await sleep(500); const before = await read(pg);
  await T.load(pg, BASE + '/rubik/'); let r = await read(pg); ok(r.st === before.st && r.faces === before.faces, '2x2 mở lại: giữ khối + hướng ' + before.faces + ' -> ' + r.faces);
  const old = async (dim, cube, hist) => {
    await pg.evaluate((o) => { const s = JSON.parse(localStorage.getItem('rb-set')) || {}; s.size = o.dim; localStorage.setItem('rb-set', JSON.stringify(s)); }, { dim });
    await pg.evaluate((o) => RB.resume.set({ dim: o.dim, cube: o.cube, hist: o.hist, faces: null, tab: 'choi' }), { dim, cube, hist }); await sleep(300); await T.load(pg, BASE + '/rubik/');
      return read(pg);
  };
  await setDim(pg, 3);
  const [solved, mixed] = await pg.evaluate(() => [RB.state.SOLVED, RB.state.applySeq(RB.state.SOLVED, "R U F'")]);
  r = await old(3, solved, []); ok(r.faces === HOME, 'bản cũ đã giải trắng trên, không lịch sử -> hướng chuẩn: ' + r.faces);
  r = await old(3, mixed, []); ok(r.st === mixed && r.faces === WHITE, 'bản cũ đang dở giữ nguyên: ' + r.faces);
  await openKeys(pg); await sleep(500); await click(pg, '#rb-orient'); await sleep(900); await idle(pg); await expectHome(pg, 'bản cũ đang dở -> Về hướng chuẩn');
  await pg.close();
}
async function toTry(pg) {   // qua pha Xem (mẫu tự chạy, có thể xoay cả khối / lát giữa) sang "Tới bạn": khối đặt lại đúng thế đầu
  await sleep(600); await idle(pg); await pg.evaluate(() => { if (document.body.dataset.lmode === 'xem') document.querySelector('.rb-pk-act').click(); }); await sleep(900); await idle(pg);
  return read(pg);
}
async function inLesson(pg, tag) {   // bài đang mở: vàng trên, xanh lá trước khi tới lượt người học
  const r = await toTry(pg); ok(r.faces === HOME, tag + ': ' + r.faces); ok(sameKeys(r.keys, HOME), tag + ' phím ' + r.keys);
  return r;
}
async function lessons(br) {
  const pg = await open(br, { h: 896 });
  const list = await pg.evaluate(() => RB.lessons.list().map((l) => ({ id: l.id, grip: !!l.noorient })));
  for (const l of list) {
    await pg.evaluate((i) => RB.lessons.openId(i), l.id); await sleep(500);
    if (l.grip) { const r = await toTry(pg), same = await pg.evaluate(() => RB.anim.getState() === RB.state.applySeq(RB.state.SOLVED, 'y')); ok(same,
      'bài Cầm khối giữ thế đầu trắng trên: ' + r.faces); }
    else await inLesson(pg, 'bài ' + l.id);
    await closeLesson(pg); await idle(pg);
  }
  const units = await pg.evaluate(() => RB.lessons.course.levels().flatMap((l) => l.units).filter((u) => u.kind === 'play' || u.kind === 'fmc').map((u) => ({ id: u.id, kind: u.kind })));
  for (const u of units) {
    await pg.evaluate((id) => { RB.ui.select('hoc'); RB.lessons.course.openUnit(id); }, u.id); await sleep(800);
    if (u.kind === 'fmc') { await click(pg, '.rb-pk-act'); await sleep(900); await idle(pg); await expectHome(pg, 'khoá ' + u.id, { keys: false }); await click(pg, '#rb-cr-x'); }
    else { await inLesson(pg, 'khoá ' + u.id); await pg.evaluate(() => RB.lessons.exit()); }
    await sleep(600); await idle(pg);
  }
  for (const u of await pg.evaluate(() => RB.lessons.sizes.units().map((x) => ({ id: x.id, n: x.size })))) {
    await pg.evaluate((id) => { RB.ui.select('hoc'); RB.lessons.sizes.openUnit(id); }, u.id); await sleep(800);
    const r = await inLesson(pg, u.id); ok(r.n === u.n, u.id + ' cỡ ' + r.n); if (SHOTS && u.id.startsWith('sz2-layer')) await pg.screenshot({ path: SHOTS + '/bai-2x2.png' });
    await closeLesson(pg); await idle(pg); await expectHome(pg, u.id + ' thoát', { keys: false });
  }
  await pg.close();
}
async function alg(br) {   // thư viện, đặt ca, luyện công thức, khoá ca, hẹn giờ trên khối ảo, bịt mắt (ngoại lệ)
  const pg = await open(br, { h: 896 });
  const centre = async (tag) => { await sleep(900); await idle(pg); await expectHome(pg, tag, { keys: false }); };
  const ids = await pg.evaluate(async () => (await (await fetch('js/data/algs.json')).json()).algs.map((a) => a.id));
  ok(ids.length > 50, 'algs.json');
  const bad = await pg.evaluate(async (list) => {
    const m = await import('./js/rb-alg-chart.js'), d = await (await fetch('js/data/algs.json')).json();
    return d.algs.filter((a) => { const s = m.caseState(a), c = [4, 13, 22, 31, 40, 49].map((i) => s[i]).join(''); return !/[xyzMESrludfbw]/.test(a.alg) && c !== 'DLFURB'; }).map((a) => a.id + '');
  }, ids);
  ok(!bad.length, 'đặt ca lệch tâm: ' + bad.join(' '));
  await pg.evaluate(() => { RB.ui.select('hoc'); RB.lessons.view('algs'); }); await sleep(900);
  await pg.evaluate(() => { const b = document.querySelector('.rb-al-main[data-id]'); if (b) b.click(); else { document.querySelector('.rb-al-sec button, button.rb-al-sec').click();
    document.querySelector('.rb-al-main[data-id]').click(); } });
  await centre('thư viện đặt ca'); await click(pg, '[data-a="drill"]'); await centre('luyện công thức'); await expectHome(pg, 'luyện công thức: phím'); await click(pg, '#rb-alg-x'); await sleep(500);
  const unit = await pg.evaluate(() => RB.lessons.course.levels().flatMap((l) => l.units).find((u) => u.kind === 'cases').id);
  await pg.evaluate((id) => { RB.ui.select('hoc'); RB.lessons.course.openUnit(id); }, unit); await sleep(900); await click(pg, '.rb-pk-act'); await centre('khoá: nhận dạng');
  await click(pg, '[data-skip]'); await centre('khoá: tự bấm'); await expectHome(pg, 'khoá: tự bấm phím'); await click(pg, '[data-a="skip"]'); await centre('khoá: áp vào khối'); await click(pg,
    '#rb-cr-x'); await sleep(600);
  await pg.evaluate(() => { RB.ui.select('gio'); }); await sleep(500); ok(await pg.evaluate(() => /TRẮNG/.test(document.getElementById('rbt-wca').textContent)), 'hẹn giờ: dòng báo trắng trên');
  await pg.evaluate(() => RB.timer.virtualSolve()); await sleep(1200); await idle(pg);
  const same = await pg.evaluate(() => RB.anim.getState() === RB.home.apply(RB.timer.scramble().join(' '))); ok(same, 'hẹn giờ khối ảo: áp xáo lên hướng chuẩn');
  await expectHome(pg, 'hẹn giờ khối ảo', { keys: false }); await pg.evaluate(() => RB.rec.cancel());
  await pg.evaluate(() => { RB.ui.select('hoc'); RB.lessons.view('bld'); }); await sleep(900);
  ok(await pg.evaluate(() => /TRẮNG trên/.test(document.body.innerText)), 'bịt mắt: dòng báo trắng trên');
  await pg.evaluate(() => RB.bldUI.open('bld')); await sleep(900); await click(pg, '[data-a="start"]'); await sleep(900); await idle(pg);
  const r = await read(pg); ok(r.faces === WHITE && !r.orient, 'bịt mắt giữ trắng trên, không hiện nút hướng: ' + r.faces);
  await pg.close();
}
const PAIRS = ['UF', 'RF', 'BU', 'FD', 'LB', 'DF'];   // màu mặt U + mặt F
async function hold(br) {   // Cài đặt > Cách cầm khối: mọi cỡ, đổi giữa ván, màu phím một màu, tương phản
  const pg = await open(br, { h: 896 }), setHold = (v) => pg.evaluate((x) => RB.set.set('hold', x), v);
  const want = (v) => pg.evaluate((x) => RB.home.facesOf(x[0], x[1]), v);
  for (const n of [3, 2, 4, 5]) {
    await setDim(pg, n);
    for (const p of PAIRS) {
      const tag = n + 'x' + n + ' ' + p, faces = await want(p); await setHold(p); await idle(pg); await pg.evaluate(() => { RB.anim.setState(RB.home.state(RB.dim.eng())); RB.controls.reset(); });
        await openKeys(pg); await sleep(350);
      let r = await read(pg); ok(r.faces === faces && sameKeys(r.keys, faces) && WHITE.split('').every((f, i) => r.real[f] === faces[i]), tag + ' khối đã giải: ' + r.faces + ' phím ' + r.keys);
      await pg.evaluate(() => RB.keypad.hide()); await click(pg, '#rb-b-scramble'); await sleep(150); await idle(pg); await openKeys(pg); await sleep(350);
      r = await read(pg); ok(r.faces === faces && sameKeys(r.keys, faces), tag + ' xáo: ' + r.faces + ' phím ' + r.keys);
      await moves(pg, 'y R'); await sleep(800); await click(pg, '#rb-orient'); await sleep(800); await idle(pg);
      r = await read(pg); ok(r.faces === faces && sameKeys(r.keys, faces), tag + ' Về hướng chuẩn: ' + r.faces);
    }
    // đổi cách cầm giữa ván: chỉ xoay cả khối, hoàn tác vẫn về đúng khối đã giải
    await setHold('DF'); await pg.evaluate(() => { RB.anim.setState(RB.home.state(RB.dim.eng())); RB.controls.reset(); }); await moves(pg, "R U F'"); await sleep(200);
    await pg.evaluate(() => RB.ui.select('cai')); await sleep(300); await setHold('RF'); await sleep(300); await pg.evaluate(() => RB.ui.select('choi')); await sleep(300); await idle(pg);
    const faces = await want('RF'); let r = await read(pg); ok(r.faces === faces && !r.solved, n + ' đổi giữa ván: ' + r.faces + ' cần ' + faces);
    for (let i = 0; i < 8 && (await pg.evaluate(() => RB.controls.history().length)); i++) { await pg.evaluate(() => RB.controls.undo()); await sleep(100); await idle(pg); }
    r = await read(pg); ok(r.solved, n + ' đổi giữa ván rồi hoàn tác hết phải về khối đã giải'); await setHold('DF');
  }
  await setDim(pg, 3); await setHold('UF');
  await pg.evaluate(() => RB.lessons.openId(1)); await sleep(900); let r = await read(pg); ok(r.faces === HOME, 'bài học vẫn vàng trên khi chọn cách khác: ' + r.faces);
  ok(await pg.evaluate(() => /VÀNG ở trên/.test(document.body.innerText)), 'bài học: dòng báo vàng ở trên'); await closeLesson(pg); await idle(pg);
  await pg.evaluate(() => RB.ui.select('choi')); await openKeys(pg); await sleep(400);
  await pg.evaluate(() => RB.set.set('keycolor', 'one')); await sleep(200);
  ok(await pg.evaluate(() => !document.querySelector('.rb-k.face') && [...document.querySelectorAll('.rb-k')].every((k) => !k.style.background)), 'một màu: phím còn màu');
  for (const theme of ['dark', 'light']) for (const mode of ['one', 'cube']) {
    await pg.evaluate((t, m) => { localStorage.setItem('theme', t); RB.ui.setTheme(); RB.set.set('keycolor', m); }, theme, mode); await sleep(500);
    const low = await pg.evaluate(() => {
      const rgb = (c) => { const m = c.match(/[\d.]+/g).map(Number); if (m.length < 4) m.push(1); return /^color\(/.test(c) ? m.map((v, i) => (i < 3 ? v * 255 : v)) : m; };
      const over = (a, b) => a.slice(0, 3).map((v, i) => v * a[3] + b[i] * (1 - a[3])), lum = (c) => c.slice(0, 3).map((v) => { v /= 255; return v <= .03928 ?
        v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
      const base = document.documentElement.dataset.rbTheme === 'light' ? [233, 234, 242] : [11, 12, 18];
      return [...document.querySelectorAll('.rb-k')].filter((k) => k.offsetWidth && k.querySelector('b') && getComputedStyle(k).visibility !== 'hidden').map((k) => {
        const panel = over(rgb(getComputedStyle(document.getElementById('rb-keypad')).backgroundColor), base), bg = over(rgb(getComputedStyle(k).backgroundColor), panel),
          fg = over(rgb(getComputedStyle(k.querySelector('b')).color), bg);
        const a = lum(fg), b = lum(bg); return [k.dataset.mv, +((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(2)]; }).filter((x) => x[1] < 4.5);
    });
    ok(!low.length, 'tương phản phím ' + theme + '/' + mode + ': ' + JSON.stringify(low));
  }
  await setHold('DF'); await pg.close();
}
async function shots(br) {
  for (const [w, h, desktop] of [[414, 896], [1280, 800, true]]) for (const theme of ['light', 'dark']) {
    const pg = await open(br, { w, h, theme, desktop }), tag = theme + '-' + w;
    await openKeys(pg); await sleep(900); await pg.screenshot({ path: SHOTS + '/tu-do-' + tag + '.png' });
    await pg.evaluate(() => { RB.keypad.hide(); RB.lessons.openId(1); }); await sleep(900);
    await pg.evaluate(() => { if (document.body.dataset.lmode === 'xem') document.querySelector('.rb-pk-act').click(); }); await sleep(1200);
    await pg.screenshot({ path: SHOTS + '/bai-' + tag + '.png' });
    await closeLesson(pg); await pg.evaluate(() => RB.ui.select('gio')); await sleep(600); await pg.screenshot({ path: SHOTS + '/gio-' + tag + '.png' });
    await pg.evaluate(() => RB.ui.select('giai')); await sleep(600); await pg.screenshot({ path: SHOTS + '/giai-' + tag + '.png' });
    await pg.evaluate(() => { RB.ui.select('cai'); const h = [...document.querySelectorAll('.rbst-gh')].find((e) => /cầm khối/i.test(e.textContent)); h.scrollIntoView({ block: 'start' }); });
      await sleep(500);
    await pg.screenshot({ path: SHOTS + '/cai-dat-' + tag + '.png' });
    await pg.close();
  }
}
(async () => {
  const br = await pp.launch(launchOpts);
  try {
    if (run('sizes')) await sizes(br);
    if (run('lessons')) await lessons(br);
    if (run('alg')) await alg(br);
    if (run('hold')) await hold(br);
    if (SHOTS && run('shots')) await shots(br);
  } catch (e) { errs.push('CRASH ' + e.stack.split('\n').slice(0, 4).join(' | ')); } finally { await br.close(); }
  if (errs.length) { console.log([...new Set(errs)].slice(0, 60).join('\n')); process.exit(1); }
  console.log('✓ check-huong-chuan đạt');
})();
