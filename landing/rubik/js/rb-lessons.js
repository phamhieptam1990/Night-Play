/* rb-lessons.js - tab "Học": danh sách 12 bài (0, nhập môn 8-11, 1-7; id cố định để tiến độ cũ không hỏng, số bài hiển thị = vị trí) kiểu inset grouped có vòng tiến độ, mở dần theo tiến độ lưu máy (localStorage 'rb-lessons-v1').
 * Dữ liệu bài: js/data/lessons.json (sinh bằng scripts/rubik/build-lessons.js). Vào bài = khối full + sheet nhỏ (rb-sheet.js); luồng xem/tới bạn ở rb-lesson-run.js.
 * API: RB.lessons = { list(), progress(), open(i), exit(), reset() }. Tiến độ: 0 chưa, 1 đã xem, 2 đã xong (huy hiệu). */
import { createMascot, setMood } from './rb-mascot.js';
import { createSheet } from './rb-sheet.js';
import { createHL } from './rb-lesson-hl.js';
import { createRun, tr, pick } from './rb-lesson-run.js';
import { ringSvg, chevSvg } from './rb-course-ui.js';
import { createCourse } from './rb-course.js';
import { createCourseRun } from './rb-course-run.js';
import { createSizes } from './rb-sizes-course.js';
import { createHocHub } from './rb-hoc-hub.js';
import { get as practiceOf, reset as practiceReset } from './rb-practice-store.js';
import { createSession } from './rb-session.js';
import { createToday } from './rb-today.js';

const KEY = 'rb-lessons-v1';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const write = (p) => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* bỏ qua */ } };

async function boot() {
  const root = document.getElementById('rb-screen-hoc'); if (!root) return;
  let data;
  try { data = (await (await fetch(new URL('data/lessons.json', import.meta.url))).json()).lessons; } catch (e) { console.warn('Không tải được bài học', e); return; }
  const RB = window.RB; let prog = read(), run = null;
  let no = 0; data.forEach((l) => { l.n = l.group ? null : no++; });   // số bài hiển thị = vị trí trong đường chính; bài ký hiệu không đánh số (id chỉ để lưu tiến độ)
  let notationOpen = false;
  if (!prog.m) {   // migration 2026-12-23: bài nhập môn mới (id 8-11) chèn trước Chữ thập trắng; ai đã làm tới bài 1 thì coi như đã qua
    if (prog[1]) [8, 9, 10, 11].forEach((id) => { prog[id] = 2; }); prog.m = 1; write(prog);
  }
  const canRun = !!(RB.anim && RB.scene && RB.player && RB.tape && RB.lessonGoal);
  if (canRun) {
    const sheet = createSheet(document.body), hl = createHL(RB.scene, RB.anim);
    run = createRun({ anim: RB.anim, player: RB.player, tape: RB.tape, scene: RB.scene, input: RB.input, hl, sheet });
  }
  const cRun = canRun ? createCourseRun({ run, sheet: run.sheet, anim: RB.anim, player: RB.player, tape: RB.tape, scene: RB.scene, input: RB.input }) : null;
  const course = createCourse({ run: cRun || { open() { sub.textContent = tr('Cần trình duyệt hỗ trợ WebGL để học trên khối 3D.', 'WebGL is needed to learn on the 3D cube.'); } } });
  const sizes = createSizes({ run, canRun }); await Promise.all([course.ready, sizes.ready]); let lvl = null;
  root.classList.add('rb-lessons'); root.innerHTML = '';
  const head = document.createElement('div'); head.className = 'rb-ls-head';
  const mascot = createMascot(52);
  head.innerHTML = '<div class="rb-ls-t"><h2></h2><p aria-live="polite"></p></div>'; head.appendChild(mascot);
  const h2 = head.querySelector('h2'), sub = head.querySelector('p');
  const wrap = document.createElement('div'); wrap.className = 'rb-ls-scroll';
  const group = document.createElement('div'); group.className = 'rb-ls-group'; group.setAttribute('role',
    'list'); const card = document.createElement('div'); card.className = 'rb-ls-card'; wrap.append(card, group);
  const seg = document.createElement('div'); seg.className = 'rb-seg'; seg.setAttribute('role', 'tablist');
  seg.innerHTML = '<button type="button" role="tab" data-v="course"></button><button type="button" role="tab" data-v="algs"></button><button type="button" role="tab" data-v="bld"></button>';
  const pane = document.createElement('div'); pane.className = 'rb-algs-pane'; pane.hidden = true;
  const bpane = document.createElement('div'); bpane.className = 'rb-algs-pane'; bpane.hidden = true;   // mục Bịt mắt (rb-bld-ui.js)
  const hpane = document.createElement('div');   // hub 4 thẻ + tìm chung (rb-hoc-hub.js)
  const back = document.createElement('button'); back.type = 'button'; back.className = 'rb-hh-back'; back.hidden = true;
  root.append(head, back, seg, hpane, wrap, pane, bpane);
  const szw = RB.sizeSeg.mount(hpane, {});   // bộ chọn cỡ (chỉ ở hub), đặt dưới phần "Học tiếp": 3×3 = 4 thẻ như cũ, cỡ khác = bài của cỡ đó
  let view = 'hub', algsLoaded = false, bldLoaded = false;
  function setView(v, algId) {
    view = v; root.dataset.view = v; hpane.hidden = szw.hidden = v !== 'hub'; back.hidden = v === 'hub'; wrap.hidden = v !== 'course'; pane.hidden = v !== 'algs'; bpane.hidden = v !== 'bld';
    if (v === 'course') lvl = null;
    if (v === 'bld' && !bldLoaded) { bldLoaded = true; import('./rb-bld-ui.js').then((m) => m.mount(bpane)); }
    if (v === 'algs' && !algsLoaded) { algsLoaded = true; import('./rb-algs.js').then((m) => m.mount(pane)).then(() => { render(); if (algId && RB.algs) RB.algs.open(algId); }); }
    else if (v === 'algs' && algId && RB.algs) RB.algs.open(algId);
    render();
  }
  seg.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setView(b.dataset.v); });
  addEventListener('rb:algs-count', () => { if (view === 'algs') render(); });
  addEventListener('rb:course', () => { if (view === 'course' && !(run && run.isActive()) && !(cRun && cRun.isActive())) render(); });
  const gate = (i) => { for (let k = i - 1; k >= 0; k--) if (!data[k].opt) return data[k]; return null; };   // bài tuỳ chọn không chặn bài sau
  const unlocked = (i) => { const g = gate(i); return !g || prog[g.id] === 2; };
  const core = data.filter((l) => !l.opt), doneN = () => core.filter((l) => prog[l.id] === 2).length;

  const ring = (i, st, ok) => ringSvg(data[i].icon, st === 2 ? 1 : st === 1 ? 0.5 : 0, ok, st === 2);
  function renderAlgsHead() {
    const A = window.RB.algs, n = A ? A.count() : 174, d = A ? A.dueCount() : 0;
    h2.textContent = tr('Công thức Rubik', 'Rubik algorithms');
    sub.textContent = tr(n + ' công thức', n + ' algorithms') + (d ? tr(' · ' + d + ' cần ôn', ' · ' + d + ' to review') : '');
    setMood(mascot, d ? 'think' : 'idle');
  }
  const hubUI = createHocHub(hpane, { lessons: data, course, sizes, tr, pick, done: doneN, isOpen: unlocked,
    goView: (v, id) => { if (v === 'hub') { if (RB.hub) RB.hub.open(); } else setView(v, id); },
    openLesson: (i) => { lvl = 'basic'; setView('course'); open(i); }, openUnit: (id) => { setView('course'); course.openUnit(id, { refresh: render }); },
    openSize: (id) => { sizes.openUnit(id, { refresh: render }); } });
  hpane.insertBefore(szw, hpane.querySelector('.rb-hh-q'));
  back.addEventListener('click', () => setView('hub'));
  const session = run ? createSession({ run, lessons: data, prog: () => prog, onProgress, render: () => render() }) : null;
  const today = session ? createToday(hubUI.todayBox, { lessons: data, prog: () => prog, session,
    openLesson: (i) => { lvl = 'basic'; setView('course'); open(i, true); },
    unit: (id) => course.unit(id), openUnit: (id) => { setView('course'); course.openUnit(id, { refresh: render }); } }) : null;
  /* một đường quay lại: nút ← lùi từng cấp trong tab Học (bài Cơ bản -> 4 cấp -> hub), ở hub mới rời trang */
  document.getElementById('rb-back').addEventListener('click', (e) => {
    if (e.defaultPrevented) return;
    if ((run && run.isActive()) || (cRun && cRun.isActive())) { e.preventDefault(); if (cRun && cRun.isActive()) cRun.exit(); else run.exit(); return; }   // trong bài: ← = đóng bài (như ✕)
    if (document.body.dataset.tab !== 'hoc' || view === 'hub') return;
    e.preventDefault(); if (view === 'course' && lvl) { lvl = null; render(); } else setView('hub');
  });
  function render() {
    back.textContent = '‹ ' + tr('Học', 'Learn');
    if (view === 'hub') { h2.textContent = tr('Học', 'Learn'); sub.textContent = tr('Mỗi ngày 3 phút là đủ', 'Three minutes a day is enough'); setMood(mascot, 'idle'); hubUI.render();
      if (today) today.render(); return; }
    const lbl = [tr('Khoá học', 'Course'), tr('Công thức', 'Algorithms'), tr('Bịt mắt', 'Blindfold')];
    seg.querySelectorAll('button').forEach((b, i) => { b.textContent = lbl[i]; b.setAttribute('aria-selected', String(b.dataset.v === view)); });
    if (view === 'algs') { renderAlgsHead(); return; }
    if (view === 'bld') { h2.textContent = tr('Bịt mắt', 'Blindfold'); sub.textContent = tr('Nhớ khối, giải khi không nhìn', 'Memorise the cube, solve without looking'); setMood(mascot,
      'idle'); return; }
    h2.textContent = tr('Khoá học Rubik', 'Rubik course');
    const ctx = { basic: { done: doneN(), total: core.length }, onLevel: (id) => { lvl = id; wrap.scrollTop = 0; render(); }, onBack: () => { lvl = null; render(); }, refresh: render,
      sub: (t) => { sub.textContent = t; } };
    if (!lvl) { sub.textContent = tr('4 cấp: từ số 0 đến cao thủ', '4 levels: from zero to expert'); setMood(mascot, 'idle'); course.hub(card, group, ctx); return; }
    if (lvl !== 'basic') { const lv = course.levels().find((l) => l.id === lvl); h2.textContent = lv ? pick(lv.name) : h2.textContent; setMood(mascot, 'idle'); course.level(card, group,
      lvl, ctx); return; }
    h2.textContent = tr('Cơ bản', 'Basics'); group.className = 'rb-ls-group'; group.setAttribute('role', 'list');
    const n = doneN(); sub.textContent = n === core.length ? tr('Bạn đã học xong cả khoá!', 'You finished the whole course!') : tr('Từ số 0 đến tự giải được khối',
      'From zero to solving the cube');
    setMood(mascot, n === core.length ? 'happy' : 'idle');
    group.innerHTML = '';
    const ci = data.findIndex((l, i) => unlocked(i) && prog[l.id] !== 2 && !l.opt);
    card.hidden = false;
    card.innerHTML = '<button type="button" class="rb-lv-back">‹ ' + tr('Khoá học', 'Course') + '</button><div class="rb-al-dt"><b>' + tr(n + '/' + core.length + ' bài đã xong', n + '/'
      + core.length + ' lessons done') + '</b><span class="rb-al-prog"><i style="width:'
      + Math.round(100 * n / core.length) + '%"></i></span></div>' + (ci >= 0 ? '<button type="button" class="rb-al-go">' + (n ? tr('Tiếp tục', 'Continue') : tr('Bắt đầu', 'Start'))
        + '</button>' : '');
    card.querySelector('.rb-lv-back').addEventListener('click', ctx.onBack);
    const go = card.querySelector('.rb-al-go'); if (go) go.addEventListener('click', () => open(ci));
    const addRow = (l, i) => {
      const ok = unlocked(i), st = prog[l.id] || 0, b = document.createElement('button');
      b.type = 'button'; b.className = 'rb-ls-row' + (ok ? '' : ' locked') + (ok && st < 2 && !data.slice(0, i).some((x) => !x.opt && prog[x.id] !== 2) ? ' cur' : '');
      b.setAttribute('role', 'listitem'); if (!ok) b.setAttribute('aria-disabled', 'true');
      b.setAttribute('aria-label', (l.group ? tr('Ký hiệu', 'Notation') : tr('Bài ', 'Lesson ') + l.n) + ': ' + pick(l.name) + (st === 2 ? tr(', đã xong', ', done') : !ok ? tr(', chưa mở', ', locked') : ''));
      b.innerHTML = ring(i, st, ok) + '<span class="rb-ls-tx"><b>' + pick(l.name) + '</b><small>' + pick(l.short) + '</small>' + pips(l) + '</span>' + chevSvg;
      if (l.group) b.classList.add('sub');
      b.addEventListener('click', () => {
        if (!ok) { sub.textContent = tr('Hoàn thành bài trước để mở bài này.', 'Finish the previous lesson to unlock this one.'); mascot.classList.remove('jump'); void mascot.offsetWidth;
          mascot.classList.add('jump'); return; }
        open(i);
      });
      group.appendChild(b);
    };
    data.forEach((l, i) => {
      if (!l.group) { addRow(l, i); return; }
      if (data[i - 1] && data[i - 1].group) return;   // cả nhóm ký hiệu dựng ở bài đầu nhóm
      const many = data.filter((x) => x.group), t = document.createElement('button');
      t.type = 'button'; t.className = 'rb-ls-row rb-ls-group-t'; t.setAttribute('aria-expanded', String(notationOpen));
      t.innerHTML = ringSvg('cube', many.filter((x) => prog[x.id] === 2).length / many.length, true, false) + '<span class="rb-ls-tx"><b>' + tr('Ký hiệu', 'Notation') +
        '</b><small>' + tr('Cầm khối và đọc R U F, mở khi cần', 'Grip and reading R U F, when you need it') + '</small></span>' + chevSvg;
      t.addEventListener('click', (e) => { notationOpen = !notationOpen; const y = wrap.scrollTop; render(); wrap.scrollTop = y;
        if (e.detail === 0) group.querySelector('.rb-ls-group-t').focus({ preventScroll: true }); });   // chỉ trả tiêu điểm khi bấm bằng bàn phím
      group.appendChild(t); if (notationOpen) data.forEach((x, j) => { if (x.group) addRow(x, j); });
    });
  }
  function pips(l) {   // bốn nhịp của bài: chỉ hiện khi đã bắt đầu
    if (!l.practice) return '';
    const r = practiceOf(l.id), top = r ? r.top || 0 : prog[l.id] === 2 ? 2 : 0;
    if (!top && !r) return '';
    return '<span class="rb-beats" role="img" aria-label="' + tr('Đã xong ' + top + ' trong 4 nhịp', top + ' of 4 beats done') + '">' +
      [0, 1, 2, 3].map((n) => '<i class="' + (n < top ? 'done' : '') + '"></i>').join('') + '</span>';
  }
  function onProgress(id, kind) {   // 'seen' | 'done' (đã học: mở bài kế) | 'master' (xong cả bốn nhịp)
    const v = kind === 'done' || kind === 'master' ? 2 : 1, l = data.find((x) => x.id === id);
    if (RB.resume && (kind === 'master' || (kind === 'done' && !(l && l.practice)))) RB.resume.clear('lesson');
    if ((prog[id] || 0) < v) { prog[id] = v; write(prog); }
    render();
  }
  function nextOf(i) {   // bài kế: đường chính nhảy qua nhóm ký hiệu; đang trong nhóm ký hiệu thì đi tiếp lần lượt
    let j = i + 1; if (!data[i].group) while (data[j] && data[j].group) j++; return j;
  }
  function open(i, force) {
    if (!run || !data[i] || (!force && !unlocked(i))) { if (!run) sub.textContent = tr('Cần trình duyệt hỗ trợ WebGL để học trên khối 3D.', 'WebGL is needed to learn on the 3D cube.'); return; }
    if (RB.resume) RB.resume.set({ lesson: data[i].id });
    const kept = RB.resume && RB.resume.get().lrun;
    run.start(data[i], { resume: kept && kept.id === data[i].id ? kept : null, onProgress, onBeat: session.onBeat, done: prog[data[i].id] === 2, onNext: () => { run.exit().then(() => open(nextOf(i))); }, onExit: render });
  }
  document.querySelectorAll('.rb-tab').forEach((t) => t.addEventListener('click', () => { if (run && run.isActive()) run.exit(); if (cRun && cRun.isActive()) cRun.exit(); }));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (run && run.isActive()) run.exit(); else if (cRun && cRun.isActive()) cRun.exit(); } });
  root.dataset.view = 'hub'; wrap.hidden = pane.hidden = bpane.hidden = true; render(); addEventListener('rb:lang', render);   // đổi ngôn ngữ: vẽ lại danh sách bài (bài đang mở đổi ở lần mở sau)
  const deep = new URLSearchParams(location.search).get('lesson');   // ?lesson=<id>: mở thẳng bài (vd ?lesson=9 = Ký hiệu 6 mặt)
  window.RB.lessons = { course, sizes, session, first: () => run && run.first(),
    list: () => data, progress: () => Object.assign({}, prog), open, exit: () => run && run.exit(), practice: () => run && run.practice(), real: () => run && run.real(),
    reset() { prog = {}; write(prog); practiceReset(); RB.journey.patch({ ses: null, first: null, n: null, solved: null, splits: null }); render(); },
    view: setView, async openId(id) {
      const i = data.findIndex((l) => String(l.id) === String(id)); if (i < 0) return;
      if (run && run.isActive()) {   // đang mở đúng bài này: giữ nguyên; bài khác: đóng cho xong rồi mới mở (không để khối đứng giữa nước)
        const cur = run.lesson(); if (cur && cur.id === data[i].id) { if (document.body.dataset.tab !== 'hoc' && RB.ui) { RB.ui.select('hoc'); RB.scene.setActive(true); } return; }
        await run.exit();
      }
      if (RB.ui) RB.ui.select('hoc'); lvl = 'basic'; notationOpen = !!data[i].group || notationOpen; setView('course'); open(i, true); } };
  if (deep !== null) setTimeout(() => window.RB.lessons.openId(deep), 600);
}
boot();
