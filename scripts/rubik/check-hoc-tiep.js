// Kiểm đợt B (buổi 3 phút, chuỗi ngày, khối của em, lần giải đầu tiên, link thách). Ba phần độc lập, mỗi phần dưới khoảng một phút:
//   node scripts/rubik/check-hoc-tiep.js logic
//   NODE_PATH=<puppeteer-core> BASE=http://localhost:8131 node scripts/rubik/check-hoc-tiep.js session | first
const path = require('path'), R = path.join(__dirname, '../../landing/rubik/js/');
const errs = [], eq = (c, m) => { if (!c && errs.length < 40) errs.push(m); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ALL = { 0: 2, 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 7: 2, 8: 2, 9: 2, 10: 2, 11: 2, m: 1 };
const SETS = { moi: null, do_dang: { m: 1, 0: 2, 8: 2, 9: 2, 10: 2, 1: 2, 2: 2, 3: 1 }, xong_het: ALL };

function logic() {
  const J = require(R + 'rb-journey.js'), S = require(R + 'rb-state.js'), L = require(R + 'rb-lbl.js'), V = require(R + 'rb-validate.js');
  const day = (n, h = 12) => J.dayKey(new Date(2027, 0, 4 + n, h));   // 2027-01-04 là Thứ Hai
  const st = (list, today, at) => J.streak(list.map((n) => day(n)), day(today), at);
  eq(st([], 0).n === 0, 'chưa luyện phải là 0');
  eq(st([0, 1, 2], 2).n === 3 && st([0, 1, 2], 3).n === 3 && !st([0, 1, 2], 3).today, 'hôm nay chưa luyện thì chuỗi còn nguyên');
  eq(st([0, 1, 3, 4], 4).n === 4 && st([0, 1, 3, 4], 4).rest, 'lỡ 1 ngày trong tuần không đứt');
  eq(st([0, 1, 3, 5], 5).n === 2, 'lỡ ngày thứ 2 trong cùng tuần thì đếm lại: ' + st([0, 1, 3, 5], 5).n);
  eq(st([0, 1, 2], 4).n === 3, 'nghỉ hôm qua, hôm nay chưa làm: vẫn còn');
  eq(st([0, 1, 2], 5).n === 0, 'nghỉ 2 ngày liền trong tuần thì hết');
  eq(st([4, 5, 6, 8, 9, 10, 11, 12, 13, 15], 15).n === 10, 'mỗi tuần một ngày nghỉ: ' + st([4, 5, 6, 8, 9, 10, 11, 12, 13, 15], 15).n);
  // 30 ngày liên tục, mỗi tuần bỏ Chủ Nhật
  const have = []; let want = 0;
  for (let n = 0; n < 30; n++) { if (n % 7 !== 6) { have.push(n); want++; } eq(st(have, n).n === want, 'ngày ' + n + ': chuỗi ' + st(have, n).n + ' phải ' + want); }
  // qua nửa đêm: 23:59 và 00:01 là hai ngày địa phương khác nhau, liền nhau
  const a = new Date(2027, 2, 1, 23, 59), b = new Date(2027, 2, 2, 0, 1);
  eq(J.dayNum(J.dayKey(b)) - J.dayNum(J.dayKey(a)) === 1 && J.streak([J.dayKey(a), J.dayKey(b)], J.dayKey(b)).n === 2, 'qua nửa đêm');
  // đổi múi giờ: bay về đông nhảy 2 ngày lịch trong 26 giờ thật -> không tính là lỡ, không tốn ngày nghỉ
  const at = { [day(0)]: 1e12, [day(2)]: 1e12 + 26 * 36e5 };
  const east = J.streak([day(0), day(2)], day(2), at); eq(east.n === 2 && !east.rest, 'bay về đông: ' + JSON.stringify(east));
  eq(st([0, 1, 2], 1).n === 3, 'bay về tây (ngày đã ghi nằm sau hôm nay) không mất chuỗi');
  eq(J.dayNum('2027-03-15') - J.dayNum('2027-03-14') === 1 && J.dayNum('2027-11-08') - J.dayNum('2027-11-07') === 1, 'ngày đổi giờ mùa hè');
  // buổi 3 phút: 3 bộ tiến độ × 30 buổi luôn đủ việc, việc hợp lệ
  for (const [name, prog] of Object.entries(SETS)) {
    for (let n = 0; n < 30; n++) {
      const items = J.plan({ prog: prog || {}, tops: name === 'xong_het' ? { 1: 4, 2: 4, 3: 4, 4: 4, 5: 4, 6: 4, 7: 4 } : {}, due: n % 3 ? [] : [2, 7], n });
      const known = J.learned(prog || {});
      eq(items.length === 3, name + ' buổi ' + n + ': ' + items.length + ' việc');
      items.forEach((it) => eq(it.t === 'case' ? known.includes(it.k) && (it.b === 2 || it.b === 3) : it.t === 'beat' ? it.id >= 1 && it.id <= 7 : it.t === 'undo' ? it.n >= 1
        : it.t === 'lesson', name + ' buổi ' + n + ': việc lạ ' + JSON.stringify(it)));
    }
  }
  // khối của em hợp lệ sau từng bài
  const T = require(R + 'rb-stats.js'), C = require(R + 'rb-case-gen.js');
  for (let s = 0; s < 300; s++) {
    const m = { scr: ['z2'].concat(T.scramble(20, C.rng(s * 7 + 1))).join(' ') };
    for (let k = 0; k <= 7; k++) {
      const x = J.mineState(m, k), ok = typeof V.validate === 'function' ? V.validate(x).ok : x.length === 54;
      eq(ok && L.stage(x) >= k && (k < 7 || S.isSolved(x)), 'khối của em seed ' + s + ' tầng ' + k);
    }
  }
}

/* ---- trong trang thật ---- */
const boot = (pg) => pg.waitForFunction(() => window.RB && RB.lessons && RB.lessons.session && RB.badges, { timeout: 30000 });
const seed = async (pg, prog, extra) => {
  await pg.evaluate((p, x) => { localStorage.clear(); localStorage.setItem('rb-coach', '1'); if (p) localStorage.setItem('rb-lessons-v1', JSON.stringify(p));
    Object.entries(x || {}).forEach(([k, v]) => localStorage.setItem(k, JSON.stringify(v))); }, prog, extra || null);
  await pg.reload({ waitUntil: 'load' }); await boot(pg); await pg.evaluate(() => RB.ui.select('hoc'));
};
/* robot làm việc đang mở tới khi rời bài (hoặc đủ `stop` nước tay); trả số nước */
const drive = (pg, stop) => pg.evaluate(async (limit) => {
  const nap = (ms) => new Promise((r) => setTimeout(r, ms)), N = RB.notation, btn = () => document.querySelector('.rb-pk-act');
  let n = 0, spin = 0, plan = [], key = '';
  while (document.body.classList.contains('rb-lesson') && spin++ < 900) {
    if (RB.anim.isBusy() || document.body.dataset.lmode === 'load') { await nap(15); continue; }
    const p = RB.lessons.practice(), mode = document.body.dataset.lmode, ses = RB.journey.read().ses;
    let m = null;
    if (p) { if (p.view === 'do') {
        if (key !== p.id + p.start) { key = p.id + p.start; plan = []; }
        if (p.next) { m = p.next; plan = []; } else { if (!plan.length) plan = RB.caseGen.solve(p.state, p.id) || []; m = plan.shift(); } } else if (p.view === 'demo' || p.view === 'done') { btn().click(); await nap(30); continue; } }
    else if (mode === 'xem' || /go/.test(btn().className)) { btn().click(); await nap(40); continue; }
    else if (mode === 'tay') {
      const it = ses && ses.items[ses.i], l = RB.lessons.session && RB.controls.history();
      if (it && it.t === 'undo') m = N.invert(RB.caseGen.merge(N.parse([it.scr].concat(l).join(' '))))[0];
      else { if (!plan.length) plan = N.parse("R U"); m = plan.shift(); }
    }
    if (!m) { await nap(20); continue; }
    if (limit && n >= limit) break;
    await RB.anim.move(m, { source: 'user' }); n++; await nap(5);
  }
  await nap(60); return n;
}, stop || 0);
const press = async (pg, sel) => { await pg.evaluate((s) => document.querySelector(s).click(), sel); await sleep(60); };
const inLesson = (pg) => pg.waitForFunction(() => document.body.classList.contains('rb-lesson') && !!document.body.dataset.lmode
  && document.body.dataset.lmode !== 'load' && !RB.anim.isBusy(),
  { timeout: 15000, polling: 20 });
const leave = async (pg) => { await pg.evaluate(() => RB.lessons.exit()); await pg.waitForFunction(() => !document.body.classList.contains('rb-lesson') && !RB.anim.isBusy(), { polling: 20 }); };
const ses = (pg) => pg.evaluate(() => RB.journey.read().ses || null);

async function session() {
  const { launch, open } = require('./check-page.js');
  const br = await launch(), perr = [], pg = await open(br, { errs: perr, reduce: true }), t0 = Date.now();
  await pg.evaluateOnNewDocument(() => {   // đồng hồ giả: lệch ngày lưu trong sessionStorage
    const Real = Date, off = () => +(sessionStorage.off || 0);
    window.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + off()); } static now() { return Real.now() + off(); } };
  });
  for (const [name, prog] of Object.entries(SETS)) {
    await seed(pg, prog);
    eq(await pg.evaluate(() => !!document.querySelector('.rb-td-go')), name + ': thiếu nút Học tiếp');
    // thoát giữa việc rồi mở lại (cả sau khi tải lại trang)
    await press(pg, '.rb-td-go'); await inLesson(pg);
    await drive(pg, 1); const s1 = await ses(pg), cube1 = await pg.evaluate(() => RB.anim.getState()), p1 = await pg.evaluate(() => RB.lessons.practice());
    eq(!!s1, name + ': buổi không được lưu');
    await pg.reload({ waitUntil: 'load' }); await boot(pg); await pg.evaluate(() => RB.ui.select('hoc'));
    await press(pg, '.rb-td-go'); await inLesson(pg);
    const s2 = await ses(pg), p2 = await pg.evaluate(() => RB.lessons.practice());
    eq(s2 && s2.i === s1.i && JSON.stringify(s2.items) === JSON.stringify(s1.items), name + ': mở lại sai việc');
    if (p1 && p1.view === 'do') eq(p2 && p2.start === p1.start && p2.state === p1.state, name + ': mở lại sai thế/nước');
    else if (s1.now) eq(await pg.evaluate(() => RB.anim.getState()) === cube1, name + ': thử thách mở lại sai khối');
    for (let guard = 0; guard < 6 && await pg.evaluate(() => document.body.classList.contains('rb-lesson')); guard++) await drive(pg);
    eq((await ses(pg)) === null && await pg.evaluate(() => RB.journey.read().n === 1), name + ': buổi đầu không kết thúc ' + JSON.stringify(await ses(pg)));
    eq(await pg.evaluate(() => RB.journey.current().n === 1), name + ': chuỗi ngày đầu phải là 1');
    if (prog) { const now = await pg.evaluate(() => RB.lessons.progress()); eq(Object.entries(prog).every(([k, v]) => now[k] >= v), name + ': mất tiến độ cũ'); }
  }
  // 30 ngày liên tục (đồng hồ giả), bắt đầu từ người mới: ngày nào cũng có việc và làm xong được
  await seed(pg, null); let kinds = {};
  for (let d = 0; d < 30; d++) {
    await pg.evaluate((n) => { sessionStorage.off = n * 864e5; RB.ui.select('hoc'); RB.lessons.view('hub'); }, d);
    await press(pg, '.rb-td-go'); await inLesson(pg).catch(() => eq(false, 'ngày ' + d + ': không mở được việc'));
    (await ses(pg)).items.forEach((it) => { kinds[it.t] = (kinds[it.t] || 0) + 1; });
    for (let guard = 0; guard < 6 && await pg.evaluate(() => document.body.classList.contains('rb-lesson')); guard++) await drive(pg);
    const k = await pg.evaluate(() => ({ s: RB.journey.current().n, ses: !!RB.journey.read().ses, lesson: document.body.classList.contains('rb-lesson') }));
    eq(!k.ses && !k.lesson && k.s === d + 1, 'ngày ' + d + ': chưa xong buổi ' + JSON.stringify(k));
    if (errs.length) break;
  }
  eq(await pg.evaluate(() => RB.lessons.progress()[7] === 2), '30 ngày mà chưa học tới tầng 7');
  eq(await pg.evaluate(() => document.querySelector('.rb-mine-t').textContent.includes('7 tầng')), 'khối của em chưa trọn 7 tầng');
  // khối của em: xáo mới phải hỏi lại, giữ lại thì không đổi
  const scr = () => pg.evaluate(() => RB.journey.mine().scr), a = await scr();
  await press(pg, '[data-a="ask"]'); await press(pg, '[data-a="no"]'); eq(await scr() === a, 'bấm Giữ mà khối đổi');
  await press(pg, '[data-a="ask"]'); eq(await scr() === a, 'chưa đồng ý đã xáo'); await press(pg, '[data-a="yes"]'); eq(await scr() !== a, 'đồng ý mà khối không đổi');
  await br.close(); errs.push(...perr);
  console.log('session: 3 bộ tiến độ + 30 ngày, việc ' + JSON.stringify(kinds) + ', ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
}

async function first() {
  const { launch, open } = require('./check-page.js');
  const br = await launch(), perr = [], pg = await open(br, { errs: perr, reduce: true }), t0 = Date.now();
  const info = () => pg.evaluate(() => RB.lessons.first());
  const walk = (how, maxFloor) => pg.evaluate(async (h, stopAt) => {
    let n = 0, plan = []; const bad = [];
    while (n < 600) {
      const i = RB.lessons.first(); if (!i || i.view !== 'do' || (stopAt && i.k >= stopAt)) break;
      let m;
      if (h === 'arrow') { if (!i.arrow || i.arrow !== i.next) bad.push(i.k); m = i.next; } else { if (!plan.length) plan = RB.caseGen.solve(i.state, i.k) || []; m = plan.shift(); }
      if (!m) break; const k = i.k; await RB.anim.move(m, { source: 'user' }); n++; if (RB.lessons.first().k !== k) plan = [];
    }
    return { n, bad: bad.length };
  }, how, maxFloor || 0);
  const begin = async (aid) => { await press(pg, '[data-a="solve"]'); await inLesson(pg).catch(() => {});
    await pg.waitForFunction(() => { const i = RB.lessons.first(); return i && (i.view === 'do' || i.view === 'ask') && !RB.anim.isBusy(); }, { timeout: 15000, polling: 20 });
    if ((await info()).view === 'ask') await press(pg, '.rb-pk-ch:not([hidden]) [data-c="' + aid + '"]'); };
  // người mới, chọn dìu từng nước: đi trọn 7 tầng theo mũi tên, giữa chừng thoát + tải lại
  await seed(pg, null); await begin(1);
  let r = await walk('arrow', 4); eq(!r.bad, 'mũi tên lệch ở tầng 1-3'); const mid = await info();
  eq(mid.k === 4, 'chưa tới tầng 4: ' + mid.k);
  await press(pg, '#rb-l-reset'); await sleep(200); let again = await info(); eq(again.k === 4 && again.state === mid.state, 'làm lại tầng mà mất tầng đã xong');
  await pg.reload({ waitUntil: 'load' }); await boot(pg); await pg.evaluate(() => RB.ui.select('hoc')); await begin(1); again = await info();
  eq(again.k === mid.k && again.state === mid.state, 'mở lại lần giải đầu sai chỗ');
  r = await walk('arrow'); let i = await info(); eq(i.view === 'done' && i.done && !r.bad, 'không giải trọn được ' + JSON.stringify([i.view, i.k, r]));
  eq(await pg.evaluate(() => RB.lbl.stage(RB.anim.getState()) === 7), 'khối chưa giải');
  await pg.evaluate(() => RB.badges.check(false)); await sleep(200);
  let u = await pg.evaluate(() => Object.keys(RB.badges.unlocked())); eq(u.includes('full') && u.includes('u5') && !u.includes('solo'), 'huy hiệu sau khi được dìu: ' + u);
  const rec = await pg.evaluate(() => RB.journey.read().first);
  await press(pg, '.rb-pk-act'); await pg.waitForSelector('.rb-fc-img', { timeout: 15000 });
  const img = await pg.evaluate(async () => { const e = document.querySelector('.rb-fc-img'); await e.decode(); return [e.naturalWidth, e.naturalHeight, e.src.length]; });
  eq(img[0] === 1080 && img[1] === 1920 && img[2] > 50000, 'ảnh 9:16 sai ' + img);
  const link = await pg.evaluate(async (x) => (await import('./js/rb-first-card.js')).link(x), rec);
  // mở link thách ở máy khác: đúng khối xáo
  const p2 = await open(br, { errs: perr, reduce: true });
  await p2.goto(link.replace(/^https?:\/\/[^/]+/, new URL(p2.url()).origin), { waitUntil: 'load' });   // đổi # = mở link
  const want = await p2.evaluate((s) => RB.state.applySeq(RB.state.SOLVED, s), rec.scr).catch(() => null);
  await p2.waitForSelector('.rba-ban', { timeout: 20000 }); await sleep(600);
  eq(await p2.evaluate(() => RB.anim.getState()) === (want || await p2.evaluate((s) => RB.state.applySeq(RB.state.SOLVED, s), rec.scr)), 'link thách mở sai khối');
  eq(await p2.evaluate(() => /thách|challenged/.test(document.querySelector('.rba-ban').textContent)), 'dải thách sai chữ'); await p2.close();
  // người đã học hết, chắc tay: khối thường, không mũi tên, giải cách riêng -> huy hiệu không gợi ý
  const prac = {}; for (let k = 1; k <= 7; k++) prac[k] = { b: 2, i: 0, top: 4, round: 1, sigs: [], cs: null };
  await seed(pg, ALL, { 'rb-practice-v1': prac }); await begin(2); i = await info(); eq(i.level === 'none' && !i.arrow, 'chắc tay mà còn trợ giúp ' + JSON.stringify(i));
  r = await walk('lbl'); i = await info(); eq(i.view === 'done' && i.hints === 0, 'người giỏi không giải xong ' + i.view);
  await pg.evaluate(() => RB.badges.check(false)); await sleep(200); u = await pg.evaluate(() => Object.keys(RB.badges.unlocked()));
  eq(u.includes('solo') && u.includes('f7'), 'thiếu huy hiệu solo/f7: ' + u);
  await leave(pg); await br.close(); errs.push(...perr);
  console.log('first: dìu 7 tầng + tải lại + ảnh + link + người chắc tay, ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
}

const mode = process.argv[2] || 'logic';
Promise.resolve().then({ logic, session, first }[mode]).catch((e) => errs.push(String(e.stack || e))).then(() => {
  if (errs.length) { console.log(errs.join('\n')); process.exit(1); }
  console.log('✓ check-hoc-tiep ' + mode + ' đạt'); process.exit(0);
});
