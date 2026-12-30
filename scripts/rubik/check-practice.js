// Robot chơi bài Cơ bản bốn nhịp trong trang thật (một Chrome, giảm chuyển động để nước đi tức thì):
//   NODE_PATH=<puppeteer-core> BASE=http://localhost:8131 node scripts/rubik/check-practice.js play [bài=1234567] [số-seed=20]
//   NODE_PATH=<puppeteer-core> BASE=http://localhost:8131 node scripts/rubik/check-practice.js flow [23|567|cu]   (bí, lạc, thoát/mở lại, cách giải khác, 3 bộ tiến độ cũ)
const { launch, open } = require('./check-page.js');
const errs = [], eq = (c, m) => { if (!c && errs.length < 40) errs.push(m); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const info = (pg) => pg.evaluate(() => RB.lessons.practice());
const waitView = (pg, view, beat) => pg.waitForFunction((v, b) => { const i = RB.lessons.practice(); return i && i.view === v && (b == null || i.beat === b) && !RB.anim.isBusy(); },
  { timeout: 15000, polling: 15 }, view, beat == null ? null : beat);
const act = (pg) => pg.evaluate(() => document.querySelector('.rb-pk-act').click());
const choose = (pg, n) => pg.evaluate((k) => document.querySelector('.rb-pk-c[data-c="' + k + '"]').click(), n);
const exit = async (pg) => { await pg.evaluate(() => RB.lessons.exit()); await pg.waitForFunction(() => !document.body.classList.contains('rb-lesson') && !RB.anim.isBusy(), { polling: 20 }); };
const openL = async (pg, id) => { await pg.evaluate((i) => RB.lessons.openId(i), id); await pg.waitForFunction(() => { const i = RB.lessons.practice();
  return i && (i.view === 'demo' || i.view === 'do')
  && !RB.anim.isBusy(); }, { timeout: 15000, polling: 15 }); };
/* giải thế đang mở bằng nước tay. how: 'arrow' theo mũi tên · 'lbl' nước của bộ giải · 'pre' làm lệch tầng trên trước rồi giải ·
 * 'rot' xoay cả khối rồi giải · 'split' U2 = U U */
const solve = (pg, how) => pg.evaluate(async (h) => {
  const id = RB.lessons.practice().id, move = (m) => RB.anim.move(m, { source: 'user' }), log = { n: 0, cards: [], arrowBad: 0 };
  if (h === 'pre' && id !== 7) await move('U'); if (h === 'rot') await move('y');
  let plan = [];
  while (RB.lessons.practice().view === 'do' && log.n < 200) {
    const i = RB.lessons.practice(); if (i.card) log.cards.push(i.card);
    let m;
    if (h === 'arrow') { if (!i.arrow || i.arrow !== i.next) log.arrowBad++; m = i.next; }
    else { if (!plan.length) plan = RB.caseGen.solve(i.state, id) || []; m = plan.shift(); }
    if (!m) break;
    if (h === 'split' && /2$/.test(m)) { await move(m[0]); await move(m[0]); } else await move(m);
    log.n++;
  }
  return log;
}, how);
const aids = (pg) => pg.evaluate(() => { const g = RB.lessonGlass.info(), a = RB.scene.cube.group.getObjectByName('move-arrow');
  return { on: g.on, eyes: g.eyes, arrow: g.arrow, ghost: g.ghost, move: a.visible, btn: !document.getElementById('rb-l-glass').hidden }; });

async function play(lessons, seeds) {
  const br = await launch(), perr = [], pg = await open(br, { errs: perr, reduce: true }), t0 = Date.now(); let cases = 0, moves = 0;
  const kinds = new Set();
  for (const id of lessons) {
    for (let s = 0; s < seeds; s++) {
      const tag = 'bài ' + id + ' seed ' + s + ': ';
      await pg.evaluate((n) => { RB.lessons.reset(); RB.practiceCfg.seed = n * 100003 + 7; }, s);
      // bài trước đã xong để mở đúng như người dùng
      await openL(pg, id);
      let i = await info(pg); eq(i.view === 'demo' && i.beat === 0, tag + 'phải bắt đầu ở Xem ' + i.view + i.beat);
      let a = await aids(pg); eq(a.on && !a.move, tag + 'Xem: thiếu kính ' + JSON.stringify(a));
      if (s === 0) { await pg.evaluate(() => RB.player.setSpeed(4)); await pg.waitForFunction(() => RB.player.state().pos === RB.player.state().n, { timeout: 30000, polling: 50 });
        eq(await pg.evaluate((k) => RB.lbl.stage(RB.anim.getState()) >= k, id), tag + 'xem hết demo mà bước chưa xong'); }
      await act(pg); await waitView(pg, 'do', 1);
      i = await info(pg); a = await aids(pg); kinds.add(id + ':' + i.kind);
      eq(i.state !== (await pg.evaluate(() => RB.lessons.practiceDemo || '')), tag + 'Làm cùng trùng thế Xem');
      eq(a.on && a.move && a.btn && (id === 5 || id === 4 || a.eyes > 0), tag + 'Làm cùng: thiếu trợ giúp ' + JSON.stringify(a));
      let r = await solve(pg, 'arrow'); cases++; moves += r.n;
      eq(!r.arrowBad, tag + 'mũi tên lệch bước dẫn ' + r.arrowBad); eq((await info(pg)).view === 'done', tag + 'theo mũi tên không xong Làm cùng');
      eq(await pg.evaluate((k) => RB.lessons.progress()[k] === 2, id), tag + 'chưa ghi Đã học sau Làm cùng');
      for (let c = 0; c < 3; c++) {
        await act(pg); await waitView(pg, 'do', 2);
        i = await info(pg); a = await aids(pg);
        eq(i.i === c && !i.arrow && !a.move && !a.arrow && a.on, tag + 'Tự làm ' + c + ': mức trợ giúp sai ' + JSON.stringify([i.i, i.arrow, a]));
        r = await solve(pg, ['lbl', 'pre', s % 2 ? 'rot' : 'split'][c]); cases++; moves += r.n;
        eq((await info(pg)).view === 'done', tag + 'Tự làm ' + c + ' không xong sau ' + r.n + ' nước');
        eq(!r.cards.includes('lost'), tag + 'Tự làm ' + c + ': báo lạc nhầm khi đang giải');
      }
      await act(pg); await waitView(pg, 'do', 3);
      a = await aids(pg); eq(!a.on && !a.move && !a.eyes && !a.ghost && !a.btn, tag + 'Chắc tay phải là khối thường ' + JSON.stringify(a));
      r = await solve(pg, 'lbl'); cases++; moves += r.n; i = await info(pg);
      eq(i.view === 'done' && i.top === 4, tag + 'Chắc tay không xong'); eq(!r.cards.includes('lost'), tag + 'Chắc tay: báo lạc nhầm');
      await exit(pg);
    }
  }
  await br.close(); errs.push(...perr);
  console.log('bài ' + lessons.join('') + ' × ' + seeds + ' seed × 4 nhịp: ' + cases + ' thế, ' + moves + ' nước, '
      + ((Date.now() - t0) / 1000).toFixed(0) + ' s · ' + [...kinds].sort().join(' '));
}
require('./check-practice-flow.js').register({ launch, open, errs, eq, sleep, info, waitView, act, choose, exit, openL, solve, aids });
const flow = require('./check-practice-flow.js').flow;
const [mode = 'play', which = '1234567', seeds = '20'] = process.argv.slice(2);
(mode === 'flow' ? flow() : play(which.split('').map(Number), +seeds)).catch((e) => { errs.push(String(e.stack || e)); })
  .then(() => { if (errs.length) { console.log(errs.join('\n')); process.exit(1); } console.log('✓ check-practice ' + mode + ' đạt'); process.exit(0); });
