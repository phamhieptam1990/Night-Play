// Gợi ý "bước tốn nhất": NODE_PATH=<puppeteer-core> BASE=http://localhost:8131 node scripts/rubik/check-goi-y-buoc.js
const path = require('path'), fs = require('fs'), R = path.join(__dirname, '../../landing/rubik/js/');
const N = require(R + 'rb-notation.js'), S = require(R + 'rb-state.js'), L = require(R + 'rb-lbl.js'), T = require(R + 'rb-step-tip.js'), P = require(R + 'rb-real-plan.js');
const errs = [], ok = (c, m) => { if (!c && errs.length < 30) errs.push('FAIL ' + m); };
let seed = 11; const rnd = (n) => { seed = (seed * 48271) % 2147483647; return seed % n; };
const scramble = () => Array.from({ length: 22 }, () => 'URFDLB'[rnd(6)] + ['', "'", '2'][rnd(3)]).join(' ');
const course = JSON.parse(fs.readFileSync(R + 'data/course.json', 'utf8')), units = course.levels.flatMap((l) => l.units.map((u) => u.id));
T.UNIT.forEach((u) => ok(units.includes(u), 'có bài ' + u));
const make = (slow) => {   // một lần giải thật: chuỗi nước từng lớp, mỗi nước 1 giây, riêng bước `slow` 9 giây
  const scr = scramble(), start = S.applySeq(S.SOLVED, scr), list = P.plan(P.held(start)), moves = ['z2'].concat(list.map((x) => x.m)), ts = [0];
  let t = 0; list.forEach((x) => { t += x.k === slow ? 9000 : 1000; ts.push(t); });
  return { scr, m: moves.join(' '), w: ts, total: t, list };
};
for (let i = 0; i < 50; i++) {
  const s = make(0), sp = T.split(s.scr, s.m, s.w, s.total);
  ok(!!sp, 'chia được lần giải ' + i); if (!sp) continue;
  ok(sp.ms.reduce((a, b) => a + b, 0) === s.total, 'tổng thời gian khớp'); ok(sp.mv.reduce((a, b) => a + b, 0) === s.list.length, 'tổng số nước khớp (bỏ xoay khối)');
}
ok(T.split(scramble(), 'R U', [0, 100], 100) === null, 'chưa giải xong thì không tính');
for (let slow = 1; slow <= 7; slow++) {
  const list = []; while (list.length < 5) { const s = make(slow); list.push(T.split(s.scr, s.m, s.w, s.total)); }
  ok(T.judge(list.slice(0, 4)) === null, 'ít dữ liệu không phán'); const j = T.judge(list);
  ok(j && j.k === slow, 'bước chậm ' + slow + ' -> ' + (j && j.k));
}
(async () => {
  const { launch, open } = require('./check-page.js'), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), br = await launch(), e = [];
  const pg = await open(br, { errs: e, reduce: true });
  await pg.evaluate(() => RB.ui.select('hoc')); await sleep(300);
  const tip = () => pg.evaluate(() => { const b = document.querySelector('.rb-td-tip'); return b.hidden ? '' : b.textContent; });
  for (let i = 0; i < 5; i++) {
    const s = make(3);
    await pg.evaluate((r) => dispatchEvent(new CustomEvent('rb:rec-done', { detail: Object.assign({ kind: 'free', n: 3 }, r) })), { scr: s.scr, m: s.m, w: s.w, total: s.total });
    await sleep(100); if (i < 4) ok((await tip()) === '', 'lần ' + (i + 1) + ': chưa phán');
  }
  const text = await tip(); ok(/Tầng giữa/.test(text) && /Mở bài: F2L/.test(text), 'gợi ý: ' + text);
  await pg.evaluate(() => document.querySelector('.rb-td-tip').click()); await sleep(1500);
  ok(await pg.evaluate(() => document.body.classList.contains('rb-crs') && /F2L/.test(document.querySelector('.rb-sh-peek').textContent + document.querySelector('.rb-sh-body').textContent)),
    'mở đúng bài F2L');
  e.forEach((x) => ok(false, x)); await br.close();
  console.log(errs.length ? errs.join('\n') : '✓ gợi ý bước đạt'); process.exit(errs.length ? 1 : 0);
})();
