// Phần "flow" của check-practice.js: bí / lạc / lùi / dìu, thoát rồi mở lại, openId khi đang mở, ba bộ tiến độ cũ.
let T = null;
exports.register = (tools) => { T = tools; };
const PROG = {
  moi: null,
  do_dang: { lessons: { m: 1, 0: 2, 8: 2, 9: 2, 10: 2, 1: 2, 2: 2, 3: 1 }, resume: { lesson: 3 } },
  xong_het: { lessons: { m: 1, 0: 2, 8: 2, 9: 2, 10: 2, 11: 2, 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 7: 2 } }
};
const breakMoves = (pg, n) => pg.evaluate(async (count) => {   // làm nước phá tầng đã xong (R F L B...), dừng khi đủ số nước lệch
  const base = 'R F L B R F D L B R D F R L B D F R B L'.split(' '), list = base.concat(base);
  for (let i = 0; i < count; i++) await RB.anim.move(list[i], { source: 'user' });
}, n);
const low = (pg, k) => pg.evaluate((s) => RB.practiceGuide.lowerOk(RB.anim.getState(), s), k);
const toSelf = async (pg, id) => {   // tới nhịp Tự làm của bài (bài đã học mà chưa có dữ liệu luyện thì vào thẳng)
  await pg.evaluate((i) => { const p = JSON.parse(localStorage.getItem('rb-lessons-v1') || '{}'); p[i] = 2; p.m = 1; localStorage.setItem('rb-lessons-v1', JSON.stringify(p));
    localStorage.removeItem('rb-practice-v1'); }, id);
  await pg.reload({ waitUntil: 'load' }); await pg.waitForFunction(() => window.RB && RB.lessons && RB.lessons.practice, { timeout: 30000 });
  await T.openL(pg, id);
};

exports.flow = async () => {
  const { launch, open, errs, eq, sleep, info, waitView, act, choose, exit, openL, solve } = T;
  const br = await launch(), perr = [], pg = await open(br, { errs: perr, reduce: true });
  const which = process.argv[3];   // chia phần: flow 23 | flow 567 | flow cu (tiến độ cũ); không ghi = tất cả
  for (const id of which === 'cu' ? [] : which ? which.split('').map(Number) : [2, 3, 5, 6, 7]) {
    const tag = 'bài ' + id + ': ';
    await toSelf(pg, id);
    let i = await info(pg); eq(i.beat === 2 && i.view === 'do', tag + 'bài đã học cũ phải vào Tự làm ' + i.beat);
    // bí: hỏi, không tự làm hộ
    await pg.evaluate(() => { RB.practiceCfg.stuckMs = 500; RB.practiceCfg.lostMs = 400; });
    await pg.evaluate((n) => RB.lessons.openId(n), id); await pg.evaluate(() => RB.anim.move('U', { source: 'user' })); if (id !== 7) await pg.evaluate(() => RB.anim.move("U'", { source: 'user' }));
    const before = (await info(pg)).state;
    await pg.waitForFunction(() => RB.lessons.practice().card === 'hint', { timeout: 4000, polling: 50 });
    i = await info(pg); eq(i.state === before && !i.arrow, tag + 'hỏi gợi ý mà đã tự làm hoặc tự hiện mũi tên');
    await choose(pg, 1); i = await info(pg); eq(!!i.arrow && i.arrow === i.next && i.state === before, tag + 'bấm Gợi ý: phải hiện đúng một mũi tên ' + i.arrow);
    // theo gợi ý một nước: mũi tên tắt (chỉ chỉ khi hỏi)
    await pg.evaluate((m) => RB.anim.move(m, { source: 'user' }), i.arrow); i = await info(pg); eq(!i.arrow, tag + 'làm xong nước gợi ý mà mũi tên còn');
    // ngưng ngắn giữa công thức: chưa báo; ngưng lâu: báo lạc
    await pg.click('.rb-kpb.restart'); await waitView(pg, 'do', 2);
    await pg.evaluate(() => { RB.practiceCfg.stuckMs = 60000; RB.practiceCfg.lostMs = 1500; });
    await breakMoves(pg, 2); eq(!(await low(pg, id)), tag + 'ca kiểm lạc không phá được tầng dưới');
    await sleep(500); eq((await info(pg)).card === '', tag + 'mới ngưng 0,5 s giữa công thức đã báo lạc');
    await pg.waitForFunction(() => RB.lessons.practice().card === 'lost', { timeout: 6000, polling: 50 });
    const txt = await pg.evaluate(() => document.querySelector('.rb-say').textContent); eq(/lệch|slipped/.test(txt), tag + 'câu báo lạc: ' + txt);
    await choose(pg, 1); await waitView(pg, 'do', 2); i = await info(pg);
    eq(await low(pg, id), tag + 'Lùi lại: tầng dưới chưa về đúng'); eq(i.state === i.start && i.off === 0, tag + 'Lùi lại: phải về lúc còn đúng');
    // lệch quá độ dài công thức: báo ngay, rồi dìu tiếp tới đích
    await pg.evaluate(() => { RB.practiceCfg.lostMs = 60000; });
    const lim = await pg.evaluate((k) => RB.practiceGuide.LIMIT[k], id);
    await breakMoves(pg, lim - 1); eq((await info(pg)).card === '', tag + 'chưa quá ' + lim + ' nước đã báo');
    await breakMoves(pg, 5); eq((await info(pg)).card === 'lost', tag + 'quá độ dài công thức mà không báo, off=' + (await info(pg)).off);
    await choose(pg, 2); i = await info(pg); eq(i.assist && !!i.arrow, tag + 'Dìu tiếp: phải có mũi tên');
    const r = await solve(pg, 'arrow'); eq((await info(pg)).view === 'done', tag + 'dìu tiếp ' + r.n + ' nước không tới đích');
    // thoát giữa chừng rồi mở lại: đúng nhịp, đúng thế, đúng nước (cả sau khi tải lại trang)
    await act(pg); await waitView(pg, 'do', 2);
    await pg.evaluate(async (k) => { const m = RB.caseGen.solve(RB.anim.getState(), k).slice(0, 2); for (const x of m) await RB.anim.move(x, { source: 'user' }); }, id);
    const mid = await info(pg); await exit(pg); await openL(pg, id); let again = await info(pg);
    eq(again.beat === mid.beat && again.i === mid.i && again.start === mid.start && again.state === mid.state,
      tag + 'mở lại sai chỗ ' + JSON.stringify([mid.i, again.i, again.state === mid.state]));
    eq(await pg.evaluate(() => !document.getElementById('rb-l-undo').disabled), tag + 'mở lại: mất hoàn tác');
    await pg.reload({ waitUntil: 'load' }); await pg.waitForFunction(() => window.RB && RB.lessons && RB.lessons.practice, { timeout: 30000 }); await sleep(300);
    await openL(pg, id); again = await info(pg);
    eq(again.i === mid.i && again.start === mid.start && again.state === mid.state, tag + 'tải lại trang rồi mở: sai thế/nước');
    // gọi openId khi đang mở: không đứng giữa nước
    await pg.emulateMediaFeatures([]); await pg.evaluate(() => { RB.scene.setReduceMotion(false); RB.anim.move('U', { source: 'lesson', speed: 0.3 }); });
    await pg.evaluate((n) => RB.lessons.openId(n), id);
    await pg.waitForFunction(() => !RB.anim.isBusy(), { timeout: 4000, polling: 50 }).catch(() => eq(false, tag + 'openId cùng bài: khối đứng giữa nước'));
    await pg.evaluate(() => RB.anim.move("U'", { source: 'lesson' }));
    const other = id === 2 ? 3 : 2;
    await pg.evaluate((o) => { RB.anim.move('R', { source: 'lesson', speed: 0.3 }); RB.lessons.openId(o); }, other);
    await pg.waitForFunction((o) => { const p = RB.lessons.practice(); return p && p.id === o && !RB.anim.isBusy(); }, { timeout: 8000, polling: 50 }, other)
      .catch(() => eq(false, tag + 'openId bài khác khi đang mở: không chuyển được'));
    await pg.evaluate(() => RB.scene.setReduceMotion(true)); await exit(pg);
  }
  // ba bộ tiến độ cũ
  for (const [name, set] of which && which !== 'cu' ? [] : Object.entries(PROG)) {
    const p2 = await open(br, { errs: perr, reduce: true });
    await p2.evaluate((s) => { localStorage.removeItem('rb-lessons-v1'); if (s) { localStorage.setItem('rb-lessons-v1', JSON.stringify(s.lessons)); if (s.resume) localStorage.setItem('rb-resume',
      JSON.stringify(s.resume)); localStorage.setItem('rb-course-v1', JSON.stringify({ units: { 'x-test': 2 }, cases: {}, open: { mid: 1 } }));
      localStorage.setItem('rb-srs', JSON.stringify({ 'oll-27': { ef: 2.5, reps: 1, int: 1, due: 1, last: 0 } })); } }, set);
    await p2.reload({ waitUntil: 'load' }); await p2.waitForFunction(() => window.RB && RB.lessons && RB.lessons.practice, { timeout: 30000 });
    const snap = () => p2.evaluate(() => ['rb-lessons-v1', 'rb-course-v1', 'rb-srs'].map((k) => localStorage.getItem(k)));
    const before = await snap();
    await p2.evaluate(() => { RB.ui.select('hoc'); RB.lessons.view('course'); document.querySelector('.rb-lv-b, [data-lv="basic"], .rb-lv-card') ; });
    const prog = await p2.evaluate(() => RB.lessons.progress());
    if (set) { for (const [k, v] of Object.entries(set.lessons)) eq(prog[k] === v, name + ': tiến độ bài ' + k + ' đổi ' + prog[k]); }
    else eq(Object.keys(prog).filter((k) => k !== 'm').length === 0, 'mới: không được có tiến độ');
    await openL(p2, 1); let i = await info(p2);
    eq(name === 'moi' ? i.beat === 0 : i.beat === 2 && i.top === 2, name + ': bài 1 mở ở nhịp ' + i.beat + ' top ' + i.top);
    await exit(p2); const after = await snap();
    if (set) { const b = JSON.parse(before[0]), a = JSON.parse(after[0]); for (const k of Object.keys(b)) eq(a[k] === b[k], name + ': mở bài làm mất tiến độ ' + k);
      eq(after[1] === before[1] && after[2] === before[2], name + ': rb-course/rb-srs bị đổi'); }
    if (name === 'do_dang') { await openL(p2, 3); i = await info(p2); eq(i.beat === 0, 'dở: bài 3 mới xem phải ở Xem, thấy ' + i.beat); await exit(p2); }
    await p2.close();
  }
  await br.close(); errs.push(...perr);
};
