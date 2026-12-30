// Kiểm khối kính, dấu chỉ đường và màn so sánh: NODE_PATH=<puppeteer-core> BASE=http://localhost:8131 node scripts/rubik/check-lesson-glass.js (chỉ in lỗi + số đo)
const path = require('path'), R = path.join(__dirname, '../../landing/rubik/js/');
const N = require(R + 'rb-notation.js'), S = require(R + 'rb-state.js'), G = require(R + 'rb-lesson-goal.js'), D = require(R + 'data/lessons.json');
const { launch, open, idle, lesson } = require('./check-page.js');
const errs = [], eq = (c, m) => { if (!c) errs.push(m); };

(function data() {   // mỗi thế so sánh sinh từ nước thật: khối hợp lệ, chưa xong sẵn, lời giải đạt mục tiêu bài, tầng đã xong còn nguyên
  const byId = {}; D.lessons.forEach((l) => { byId[l.id] = l; });
  const at = (st, i) => st.charAt(i), top = (st) => [1, 3, 5, 7].map((i) => (at(st, i) === 'D' ? '1' : '0')).join('');
  D.lessons.filter((l) => l.compare).forEach((l) => l.compare.forEach((p, k) => {
    const states = p.sides.map((s) => S.applySeq(S.SOLVED, 'z2 ' + N.format(N.invert(N.parse(s.solve)))));
    p.sides.forEach((s, i) => { const tag = 'so sánh bài ' + l.id + '.' + k + '.' + i + ': ', st = states[i], goal = G.make(l.goal, st);
      eq(!goal(st), tag + 'đã xong sẵn'); eq(goal(S.applySeq(st, s.solve)), tag + 'solve không đạt mục tiêu');
      if (l.id > 1) eq(G.make(byId[l.id - 1].goal, st)(st), tag + 'tầng trước bị lệch');
      eq(s.name.length === 2 && s.note.length === 2 && s.track && s.mark, tag + 'thiếu chữ vi/en hoặc track/mark'); });
    eq(states[0] !== states[1], 'so sánh bài ' + l.id + ': hai thế giống nhau');
    if (l.id === 4) { const got = states.map(top).join(' '); eq(got === (k === 0 ? '1100 0110' : '0000 1100'), 'bài 4 cặp ' + k + ' sai hình vàng: ' + got); }
  }));
  eq(D.lessons.filter((l) => l.compare).map((l) => l.id).join() === '2,3,4,5', 'bài có so sánh phải là 2,3,4,5');
})();

const probe = (pg) => pg.evaluate(() => {   // đặc/kính của từng mảnh theo bộ màu của nó + vật liệu nhãn có đúng màu trạng thái
  const sc = RB.scene, S = RB.state, st = RB.anim.getState(), solid = [], glass = [], bad = [];
  sc.cube.cubies.forEach((cb) => {
    const c = S.CUBIES.find((q) => q.pos.join() === cb.pos.join()), key = c.facelets.map((i) => st[i]).sort().join(''), isSolid = !cb.group.children[0].material.transparent;
    // đặc = không trong suốt (nền sáng dùng thân xám đá)
    (isSolid ? solid : glass).push(key);
    cb.stickers.forEach((s) => { const i = c.facelets.find((k) => S.FACELETS[k].normal.join() === S.NORMAL[s.face].join()), base = sc.mats.stickers[st[i]];
      if (isSolid ? s.mesh.material !== base : (s.mesh.material === base || !s.mesh.material.transparent)) bad.push(cb.pos.join() + s.face);
      if (!isSolid && !s.mesh.material.map) bad.push('kính thiếu viền ' + cb.pos.join() + s.face);
    });
  });
  const info = RB.lessonGlass.info(), core = sc.cube.group.children.find((o) => o.name === 'glass-core');
  return { solid: solid.sort().join(' '), glass: glass.length, bad, info, core: !!core && core.visible };
});

async function main() {
  const br = await launch(), perr = [];
  const pg = await open(br, { errs: perr });
  const saved = await pg.evaluate(() => { RB.anim.setState(RB.state.applySeq(RB.state.SOLVED, "R U F' L2")); return RB.anim.getState(); });
  const calls = () => pg.evaluate(() => { RB.scene.frame(); return RB.scene.renderer.info.render.calls; });
  const time = () => pg.evaluate(() => { const r = RB.scene.renderer, gl = r.getContext(), px = new Uint8Array(4); const t = performance.now();
    for (let i = 0; i < 120; i++) { r.render(RB.scene.scene, RB.scene.camera); } gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return +((performance.now() - t) / 120).toFixed(2); });
  await lesson(pg, 1);
  const a = await probe(pg);
  eq(a.info.on && a.core, 'bài 1: kính phải bật, có lõi'); eq(a.solid === a.info.keys.slice().sort().join(' '), 'bài 1: mảnh đặc khác danh sách đang học: ' + a.solid);
  eq(a.info.keys.length === 9 && a.glass === 17, 'bài 1: phải 9 đặc / 17 kính, thấy ' + a.info.keys.length + '/' + a.glass); eq(!a.bad.length, 'bài 1: vật liệu sai ' + a.bad.join(' '));
  eq(a.info.eyes > 0 && a.info.eyes <= 4 && a.info.arrow && a.info.ghost, 'bài 1: thiếu dấu mắt/mũi tên ' + JSON.stringify(a.info));
  const where = await pg.evaluate(() => { const i = RB.lessonGlass.info(), S = RB.state, st = RB.anim.getState();
    const cols = (p) => S.CUBIES.find((q) => q.pos.join() === p.join()).facelets.map((k) => st[k]).sort().join('');
    const centre = (p) => p.map((v, a) => { if (!v) return ''; const n = [0, 0, 0]; n[a] = v; return cols(n); }).sort().join('');
    return { lead: cols(i.from), home: centre(i.to) }; });
  eq(where.lead === where.home, 'bài 1: mũi tên không chỉ từ mảnh tới đúng đích: ' + JSON.stringify(where));
  // đang xoay (đo giữa nước): mảnh đặc vẫn đúng mảnh đó; hết nước cũng vậy
  for (const mv of ['R', 'U', 'F2', "M'"]) {
    const before = await probe(pg);
    await pg.evaluate((m) => { RB.anim.move(m, { speed: 0.25, source: 'lesson' }); }, mv);
    await new Promise((r) => setTimeout(r, 90));
    const mid = await pg.evaluate(() => ({ busy: RB.anim.isBusy(), info: RB.lessonGlass.info(), solid: RB.scene.cube.group.getObjectByProperty('name', 'marks') &&
      (() => { let n = 0; RB.scene.cube.group.traverse((o) => { if (o.isMesh && o.material === RB.scene.mats.body) n++; }); return n; })() }));
    eq(mid.busy && mid.solid === 9, mv + ' giữa nước: số mảnh đặc ' + mid.solid); eq(!mid.info.arrow && !mid.info.ghost, mv + ' giữa nước: mũi tên phải ẩn');
    await idle(pg); const after = await probe(pg);
    eq(after.solid === before.solid && !after.bad.length, mv + ' sau nước: mảnh đặc đổi hoặc vật liệu sai ' + after.bad.join(' '));
  }
  // tắt / bật bằng nút, nhớ lựa chọn
  await pg.click('.rb-kpb.glass'); let b = await probe(pg);
  eq(b.glass === 0 && !b.core && !b.bad.length && !b.info.arrow && b.info.eyes === 0, 'tắt kính: khối phải bình thường ' + JSON.stringify([b.glass, b.core, b.bad.length, b.info.eyes]));
  eq(await pg.evaluate(() => JSON.parse(localStorage.getItem('rb-set')).glass === false && document.querySelector('.rb-kpb.glass').getAttribute('aria-pressed') === 'false'),
    'tắt kính: chưa nhớ lựa chọn');
  const off = { calls: await calls(), ms: await time() };
  await pg.click('.rb-kpb.glass'); b = await probe(pg); eq(b.glass === 17 && b.info.eyes > 0, 'bật lại kính không khôi phục');
  const on = { calls: await calls(), ms: await time() };
  // bộ màu, kiểu khối, theme, khung trong suốt
  for (const [name, fn] of [['mù màu', () => RB.themes.set('mumau')], ['chuẩn', () => RB.themes.set('chuan')], ['viền đen', () => RB.cubeStyle.set({ kind: 'border' })],
    ['sáng', () => { localStorage.setItem('theme', 'light'); RB.ui.setTheme(); }], ['tối', () => { localStorage.setItem('theme', 'dark'); RB.ui.setTheme(); }]]) {
    await pg.evaluate(fn); await pg.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const c = await probe(pg); eq(c.glass === 17 && !c.bad.length && c.info.eyes > 0, 'đổi ' + name + ': kính sai ' + c.glass + ' ' + c.bad.slice(0, 4).join(' '));
  }
  await pg.evaluate(() => { RB.xray.setStyle('frame'); RB.xray.setAlways(true); }); let f = await probe(pg);
  eq(f.glass === 0 && !f.core && f.info.eyes === 0, 'khung trong suốt bật: kính phải nhường ' + f.glass);
  await pg.evaluate(() => { RB.xray.setAlways(false); RB.xray.setStyle('flip'); }); f = await probe(pg); eq(f.glass === 17, 'tắt khung trong suốt: kính không trở lại');
  // thoát bài: nguyên như trước
  await pg.evaluate(() => RB.lessons.exit()); await pg.waitForFunction(() => !document.body.classList.contains('rb-lesson') && !RB.anim.isBusy());
  const z = await probe(pg);
  eq(z.glass === 0 && !z.core && !z.bad.length && z.info.eyes === 0 && !z.info.arrow && !z.info.ghost, 'thoát bài: khối chưa trở lại nguyên ' + z.glass + ' ' + z.info.eyes);
  eq(await pg.evaluate(() => RB.anim.getState()) === saved, 'thoát bài: trạng thái khối không trả lại');
  // bài không có focus: khối bình thường, không có nút
  await lesson(pg, 9); const n = await probe(pg); eq(n.glass === 0 && !n.core, 'bài 9 (không focus) vẫn có kính');
  eq(await pg.evaluate(() => document.getElementById('rb-l-glass').hidden && document.getElementById('rb-l-vs').hidden), 'bài 9: nút kính/so sánh phải ẩn');
  await pg.evaluate(() => RB.lessons.exit()); await pg.waitForFunction(() => !document.body.classList.contains('rb-lesson'));
  // từng bài có kính: đúng số mảnh đặc
  const want = { 2: 13, 3: 8, 4: 5, 5: 9, 6: 9, 7: 9 };
  for (const id of Object.keys(want)) {
    await lesson(pg, +id); const c = await probe(pg); eq(26 - c.glass === want[id] && !c.bad.length, 'bài ' + id + ': đặc ' + (26 - c.glass) + ' (cần ' + want[id] + ')');
    eq(c.info.eyes > 0, 'bài ' + id + ': không có dấu mắt'); await pg.evaluate(() => RB.lessons.exit()); await pg.waitForFunction(() => !document.body.classList.contains('rb-lesson'));
  }
  // so sánh
  await lesson(pg, 4); await pg.click('.rb-kpb.vs'); await pg.waitForFunction(() => window.RB.compare && RB.compare.isOpen());
  const st0 = await pg.evaluate(() => [RB.compare.view().state(0), RB.compare.view().state(1)]); eq(st0[0] !== st0[1], 'VS: hai thế giống nhau');
  await pg.click('.rb-vs-side[data-i="1"]'); eq(await pg.evaluate(() => RB.compare.view().playing(1)), 'VS: bấm một bên không chạy lời giải');
  await pg.waitForFunction(() => !RB.compare.view().playing(1), { timeout: 15000 });
  const st1 = await pg.evaluate(() => [RB.compare.view().state(0), RB.compare.view().state(1), RB.compare.view().info()]);
  const l4 = D.lessons.find((l) => l.id === 4); eq(st1[0] === st0[0] && G.make(l4.goal, st0[1])(st1[1]), 'VS: lời giải bên phải không ra chữ thập hoặc bên kia bị đổi');
  const y0 = st1[2].yaw, box = await (await pg.$('.rb-vs-side[data-i="0"]')).boundingBox();
  await pg.mouse.move(box.x + 40, box.y + 40); await pg.mouse.down(); await pg.mouse.move(box.x + 120, box.y + 50, { steps: 5 }); await pg.mouse.up();
  const after = await pg.evaluate(() => [RB.compare.view().info().yaw, RB.compare.view().playing(0)]); eq(Math.abs(after[0] - y0) > 0.3 && !after[1], 'VS: kéo phải xoay chung và không tự chạy giải');
  await pg.keyboard.press('2'); eq(await pg.evaluate(() => RB.compare.view().playing(1)), 'VS: phím 2 không chạy');
  await pg.keyboard.press('Escape'); eq(await pg.evaluate(() => !RB.compare.isOpen() && document.body.classList.contains('rb-lesson')), 'VS: Esc phải chỉ đóng so sánh, giữ bài');
  await br.close();
  errs.push(...perr);
  console.log('draw call kính tắt/bật: ' + off.calls + '/' + on.calls + ' · ms mỗi khung tắt/bật: ' + off.ms + '/' + on.ms);
}
main().catch((e) => { errs.push(String(e.stack || e)); }).then(() => { if (errs.length) { console.log(errs.join('\n')); process.exit(1); } console.log('✓ check-lesson-glass đạt'); });
