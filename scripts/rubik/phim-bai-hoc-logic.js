// Các phần logic của check-phim-bai-hoc.js: pha mở/đóng, bấm phím tính tiến độ, ẩn/nhớ, trang chủ, khoá học.
const T = require('./phim-bai-hoc-tools.js');
const { BASE, sleep, ok, open, load, ready, idle, lesson, closeLesson, tap, key, state, visible, shot } = T;
const kpOpen = (pg) => pg.evaluate(() => RB.keypad.isOpen());
const done = (pg, id) => pg.evaluate((i) => RB.lessons.progress()[i], id);
const hist = (pg) => pg.evaluate(() => RB.controls.history().join(' '));
const unsee = (pg, ids) => pg.evaluate((l) => { const p = JSON.parse(localStorage.getItem('rb-lessons-v1')); l.forEach((i) => { p[i] = 0; }); localStorage.setItem('rb-lessons-v1', JSON.stringify(p)); }, ids);

exports.phase = async (br) => {
  const pg = await open(br);
  await lesson(pg, 9, true); ok(!(await kpOpen(pg)), 'pha Xem: bàn phím phải đóng'); ok(await visible(pg, '#rb-bar-player'), 'pha Xem: còn thanh phát');
  await tap(pg, '.rb-pk-act', 1200); ok(await kpOpen(pg), 'Tới bạn: tự mở');
  await tap(pg, '.rb-pk-act', 1500); ok(!(await kpOpen(pg)), 'Xem lại: đóng bàn phím'); await closeLesson(pg);
  ok(!(await kpOpen(pg)), 'thoát bài: đóng bàn phím');
  // nhịp luyện tập: Làm cùng (nhịp 1) và Tự làm (nhịp 2) đều tự mở; chưa dìu thì không phím nào sáng
  await lesson(pg, 2); ok(await kpOpen(pg), 'Tự làm: tự mở');
  ok(!(await pg.$('.rb-k.hl')), 'Tự làm: không được sáng phím đáp án');
  await tap(pg, '.rb-kpb.hint', 600); ok(!!(await pg.$('.rb-k.hl')), 'bấm Gợi ý: phím nước tiếp theo sáng');
  await closeLesson(pg);
  await pg.evaluate(() => { localStorage.removeItem('rb-practice-v1'); }); await pg.evaluate(() => { const p = JSON.parse(localStorage.getItem('rb-lessons-v1')); p[1] = 0; localStorage.setItem('rb-lessons-v1', JSON.stringify(p)); });
  await load(pg, BASE + '/rubik/'); await lesson(pg, 1, true); ok(!(await kpOpen(pg)), 'nhịp Xem: đóng');
  await tap(pg, '.rb-pk-act', 1800); await idle(pg); ok(await kpOpen(pg), 'Làm cùng: tự mở'); ok(!!(await pg.$('.rb-k.hl')), 'Làm cùng: phím nước tiếp theo sáng');
  // làm hết thế bằng phím theo phím sáng: thắng thì bàn phím đóng
  for (let i = 0; i < 40 && (await pg.evaluate(() => RB.lessons.practice().view)) === 'do'; i++) {
    const m = await pg.evaluate(() => RB.lessons.practice().next); if (!m) break;
    await tap(pg, key(m.replace('2', '')), 60); if (/2$/.test(m)) await tap(pg, (await pg.$('.rb-k[data-mv="2"]')) ? '.rb-k[data-mv="2"]' : key(m.replace('2', '')), 60); await idle(pg);
  }
  ok((await pg.evaluate(() => RB.lessons.practice().view)) === 'done', 'Làm cùng: xong thế bằng phím'); await sleep(300); ok(!(await kpOpen(pg)), 'xong thế: đóng bàn phím');
  // tự giải lần đầu: màn hỏi mức trợ giúp chưa mở, chọn xong thì mở
  await closeLesson(pg);
  if (await pg.evaluate(() => !!RB.lessons.session && !!RB.lessons.session.first)) {
    await pg.evaluate(() => { RB.lessons.session.first(); }); await sleep(2500);
    const v = await pg.evaluate(() => RB.lessons.first());
    if (v) { if (v.view === 'ask') { ok(!(await kpOpen(pg)), 'tự giải (hỏi mức): chưa mở'); await tap(pg, '.rb-pk-c[data-c="2"]', 900); } ok(await kpOpen(pg), 'tự giải: tự mở'); await closeLesson(pg); } else console.log('(chưa mở được tự giải từ session.first)');
  }
};

exports.keys = async (br) => {
  const pg = await open(br);
  await unsee(pg, [9, 8, 11, 10]); await load(pg, BASE + '/rubik/');
  await lesson(pg, 9);
  ok(!!(await pg.$(key('B'))) && !!(await pg.$(key("B'"))), 'bài 9: B và B\' ở lớp thường');
  const s0 = await state(pg);
  await tap(pg, key('R'), 250); await idle(pg); ok((await state(pg)) !== s0, 'bấm R: khối đổi');
  ok(!(await pg.evaluate(() => document.querySelector('.rb-kpb.undo').disabled)), 'Hoàn tác bật sau khi đi');
  await tap(pg, '.rb-kpb.undo', 400); await idle(pg); ok((await state(pg)) === s0, 'Hoàn tác trả lại khối');
  await tap(pg, key('R'), 80); await tap(pg, key('L'), 80); await tap(pg, '.rb-kpb.restart', 900); await idle(pg); ok((await state(pg)) === s0, 'Làm lại về đầu'); ok(await kpOpen(pg), 'Làm lại: phím vẫn mở');
  const say = () => pg.evaluate(() => document.querySelector('.rb-say').textContent);
  const t0 = await say(); await tap(pg, '.rb-kpb.hint', 400); ok((await say()) !== t0, 'Gợi ý đổi lời');
  for (const m of ['R', 'L', 'U', 'D', 'F', 'B']) await tap(pg, key(m), 0);   // bấm nhanh: không mất nước
  await idle(pg); await sleep(400);
  ok((await done(pg, 9)) === 2, 'bài 9 đạt bằng phím (bấm nhanh)'); ok(!(await kpOpen(pg)), 'thắng: đóng bàn phím'); await closeLesson(pg);
  const run = async (id, moves) => { await lesson(pg, id); for (const m of moves) { if (/2$/.test(m)) { await tap(pg, key(m[0]), 60); await tap(pg, '.rb-k[data-mv="2"]', 60); } else await tap(pg, key(m), 60); await idle(pg); } await sleep(300); ok((await done(pg, id)) === 2, 'bài ' + id + ' đạt bằng phím'); await closeLesson(pg); };
  await run(11, ['M', "E'", "r'", 'x']);
  await run(8, ["y'", 'z2']);
  await run(10, ["R'", 'U2', "L'", 'F2']);
  // máy tính: phím thật
  const pc = await open(br, { w: 1440, h: 900, desktop: true });
  await lesson(pc, 9); ok(await kpOpen(pc), 'máy tính: tự mở'); const a = await state(pc);
  await pc.keyboard.press('r'); await idle(pc); ok((await state(pc)) !== a, 'phím thật xoay trong bài'); await pc.keyboard.press('Backspace'); await idle(pc); ok((await state(pc)) === a, 'Backspace hoàn tác trong bài');
  await T.layout(pc, '1440x900'); await shot(pc, 'l9-1440x900-dark2');
};

exports.hide = async (br) => {
  const pg = await open(br); await lesson(pg, 3);
  await tap(pg, '.rb-kpb.glass', 300); ok(!(await pg.evaluate(() => RB.lessonGlass.get())), 'nút Khối kính tắt kính'); await tap(pg, '.rb-kpb.glass', 300);
  await tap(pg, '.rb-kpb.vs', 1200); ok(await visible(pg, '#rb-vs'), 'So sánh mở màn VS'); await tap(pg, '.rb-vs-x', 600); ok(await kpOpen(pg), 'đóng VS: phím còn mở');
  await tap(pg, '.rb-kpb.hide', 700); ok(!(await kpOpen(pg)), 'Ẩn phím'); ok(await visible(pg, '#rb-l-keys'), 'có nút mở lại'); ok(await pg.evaluate(() => /Bàn phím/.test(document.getElementById('rb-l-keys').innerText)), 'nút mở lại có chữ');
  await shot(pg, 'an-phim-414x715'); await closeLesson(pg);
  await load(pg, BASE + '/rubik/'); await lesson(pg, 9); ok(!(await kpOpen(pg)), 'nhớ lựa chọn ẩn sau khi tải lại');
  await tap(pg, '#rb-l-keys', 700); ok(await kpOpen(pg), 'mở lại được'); await closeLesson(pg); await lesson(pg, 9); ok(await kpOpen(pg), 'nhớ lựa chọn mở');
  // ← trong bài = đóng bài (không phải đóng bàn phím), không rời trang, lựa chọn giữ nguyên
  await tap(pg, '#rb-back', 900);
  ok(await pg.evaluate(() => location.pathname === '/rubik/' && !document.body.classList.contains('rb-lesson') && !RB.keypad.isOpen()), '← trong bài: đóng bài');
  ok(await pg.evaluate(() => (JSON.parse(localStorage.getItem('rb-set')) || {})['kp-lesson'] !== false), '← không đổi lựa chọn bàn phím');
};

exports.home = async (br) => {
  const pg = await open(br);
  const isHome = () => pg.evaluate(() => document.getElementById('rb-back').classList.contains('rb-is-home'));
  const href = () => pg.evaluate(() => document.getElementById('rb-back').getAttribute('href'));
  for (const t of ['choi', 'hoc', 'giai', 'gio', 'cai']) { await tap(pg, '#rb-tab-' + t, 400); ok(await isHome(), 'gốc tab ' + t + ': hiện nhà'); ok((await href()) === '/', 'href /'); }
  await lesson(pg, 9); ok(!(await isHome()), 'trong bài: ←'); await closeLesson(pg);
  ok(await pg.evaluate(() => !/M3 11l9-7/.test(document.getElementById('rb-orient').innerHTML)), 'Về hướng chuẩn không còn hình nhà');
  await load(pg, BASE + '/rubik/'); await tap(pg, '#rb-tab-choi', 400);
  await pg.evaluate(() => RB.keypad.show()); await sleep(800); ok(!(await isHome()) && (await visible(pg, '#rb-home-kp')), 'Chơi mở phím: ← + một nhà trong cột nút');
  await tap(pg, key('R'), 100); await tap(pg, key('U'), 400); await idle(pg);
  const s1 = await state(pg), h1 = await hist(pg);
  const leave = async (sel) => { await Promise.all([pg.waitForNavigation({ waitUntil: 'load' }), tap(pg, sel, 0)]); ok(await pg.evaluate(() => location.pathname === '/'), 'bấm nhà: về /'); await load(pg, BASE + '/rubik/'); await sleep(600); };
  await leave('#rb-home-kp');
  ok((await state(pg)) === s1 && (await hist(pg)) === h1, 'quay lại: khối + lịch sử còn (' + h1 + ')');
  // nút góc trái (bàn phím đóng)
  await tap(pg, '#rb-tab-choi', 300); await leave('#rb-back'); ok((await state(pg)) === s1, 'quay lại lần 2: khối còn');
  // trong bài: nhà trong cột, quay lại làm tiếp đúng chỗ, khối đang chơi không bị ghi đè
  await unsee(pg, [9]); await load(pg, BASE + '/rubik/'); await lesson(pg, 9);
  await tap(pg, key('R'), 150); await tap(pg, key('L'), 500); await idle(pg);
  const ls = await state(pg); await leave('#rb-home-kp');
  ok((await state(pg)) === s1, 'khối đang chơi không bị bài ghi đè');
  await lesson(pg, 9, true); await sleep(900); await idle(pg);
  ok((await state(pg)) === ls && (await hist(pg)) === 'R L', 'bài dở làm tiếp đúng chỗ: ' + (await hist(pg))); ok(await kpOpen(pg), 'làm tiếp: phím mở');
  await closeLesson(pg);
  // Hẹn giờ: đang quan sát thì nút nhà không bấm được
  await tap(pg, '#rb-tab-gio', 700);
  await pg.evaluate(() => document.activeElement && document.activeElement.blur());
  await pg.keyboard.press('Space'); await sleep(600);
  const busy = await pg.evaluate(() => document.body.classList.contains('rbt-busy'));
  ok(busy, 'Hẹn giờ: bắt đầu quan sát'); ok(busy && (await pg.evaluate(() => getComputedStyle(document.getElementById('rb-back')).pointerEvents === 'none')), 'đang bấm giờ: nút nhà khoá');
  const en = await open(br, { lang: 'en' }); ok((await en.evaluate(() => document.getElementById('rb-back').getAttribute('href'))) === '/en/', 'tiếng Anh: /en/');
};

exports.course = async (br) => {
  const pg = await open(br);
  await pg.evaluate(() => document.getElementById('rb-tab-hoc').click());
  const unit = await pg.evaluate(() => { const c = RB.lessons.course, lv = c.levels().find((l) => l.id !== 'basic'), u = lv.units.find((x) => x.kind === 'cases'); return { u: u.id }; });
  await pg.evaluate((id) => RB.lessons.course.openUnit(id, {}), unit.u); await sleep(1500);
  await tap(pg, '.rb-pk-act', 2000);
  await pg.evaluate(() => document.querySelector('#rb-cr-panel [data-skip]').click()); await sleep(2000);
  ok(await kpOpen(pg), 'khoá học Tự bấm: phím mở'); ok(await visible(pg, '.rb-kpb.restart'), 'khoá: Làm lại'); ok(await visible(pg, '.rb-kpb.undo'), 'khoá: Hoàn tác');
  await T.layout(pg, 'khoá-drill'); await shot(pg, 'khoa-414x715');
  await tap(pg, '.rb-kpb.hide', 700); ok(!(await kpOpen(pg)) && (await visible(pg, '#rb-kp-open')), 'khoá: ẩn rồi có nút mở lại'); await tap(pg, '#rb-kp-open', 700); ok(await kpOpen(pg), 'khoá: mở lại');
  await pg.evaluate(() => document.querySelector('#rb-cr-hud [data-a="skip"]').click()); await sleep(2000);
  ok(await visible(pg, '.rb-kpb.hint'), 'Áp vào khối: Gợi ý');
  await tap(pg, '#rb-back', 1200); ok(await pg.evaluate(() => location.pathname === '/rubik/' && !document.body.classList.contains('rb-crs') && !RB.keypad.isOpen()), '← trong khoá: đóng bài, đóng phím');
};
