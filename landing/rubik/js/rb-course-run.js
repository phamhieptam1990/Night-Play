/* rb-course-run.js - chạy MỘT bài của khoá học cấp 2-4. kind: 'play' = dùng lại rb-lesson-run.js (xem -> tới bạn); 'info' = sheet đọc + nút "Đã hiểu";
 * 'cases' = giới thiệu (sheet + hình) rồi từng ca: Nhận dạng -> Tự bấm theo -> Áp vào khối (rb-course-stage.js); 'fmc' = rb-course-fmc.js.
 * Dùng chung sheet/linh vật Rubi của rb-lesson-run.js (peek: eyebrow, lời thoại, nút). API: createCourseRun(deps) -> { open(unit, level, { onExit }), exit(), isActive() }.
 * Khối là của màn này khi mở (lưu trạng thái, trả lại khi thoát). Bài xong ghi rb-course-store.js; thoát về danh sách cấp. */
import { say, setMood } from './rb-mascot.js';
import { store } from './rb-course-store.js';
import { createStages } from './rb-course-stage.js';
import { createFmc } from './rb-course-fmc.js';
import { figure } from './rb-course-fig.js';
import { toast } from './rb-toast.js';
import { tr, pick } from './rb-lesson-run.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function createCourseRun({ run, sheet, anim, player, tape, scene, input }) {
  const RB = window.RB, byId = {}; let U = null, lv = null, opts = {}, saved = null, phase = null, stages = null, fmc = null, token = 0, algsData = null;
  const eyebrow = sheet.peek.querySelector('.rb-eyebrow'), bubble = sheet.peek.querySelector('.rb-say'), act = sheet.peek.querySelector('.rb-pk-act'),
    mascotBox = sheet.peek.querySelector('.rb-pk-m');
  const mascot = mascotBox.firstElementChild, reduce = () => !!scene.reduce, lvNo = () => (lv ? ['mid', 'adv', 'pro'].indexOf(lv.id) + 2 : 0);
  async function loadAlgs() {
    if (algsData) return; algsData = await (await fetch(new URL('data/algs.json', import.meta.url))).json(); algsData.algs.forEach((a) => { byId[a.id] = a; });
    stages = createStages({ anim, tape, input, scene, byId, hands: (await (await fetch(new URL('data/course.json', import.meta.url))).json()).hands });
    fmc = createFmc({ stages, anim, tape }); stages.x.addEventListener('click', () => api.exit());
  }
  const idle = async () => { for (let i = 0; i < 80 && anim.isBusy(); i++) await wait(30); };
  const label = (t, cls) => { act.textContent = t; act.className = 'rb-pk-act' + (cls ? ' ' + cls : ''); };
  function fillBody() {
    const lang = (RB.i18n && RB.i18n.lang) === 'en' ? 1 : 0;
    sheet.body.innerHTML = '<h2>' + esc(pick(U.name)) + '</h2>' + (RB.home.custom() ? '<p class="rb-hold-note"><b>' + RB.home.note('lesson') + '</b></p>' : '') + (U.fig ?
      '<div class="rb-fig">' + figure(U.fig) + '</div>' : '') + U.body[lang].map((p) => '<p>' + esc(p)
      + '</p>').join('') +
      (U.kind === 'cases' ? '<h3>' + tr('Các ca trong bài', 'Cases in this lesson') + '</h3><div class="rb-alg">' + U.cases.map((id) => '<span>' + esc(pick([byId[id].vi, byId[id].en]))
        + '</span>').join('') + '</div>' : '');
  }
  function intro() {
    const kind = U.kind; phase = 'intro'; setMood(mascot, 'idle'); eyebrow.textContent = tr('Cấp ', 'Level ') + lvNo() + ' · ' + pick(lv.name);
    say(bubble, kind === 'info' ? pick(U.short) : kind === 'fmc' ? tr('Không có giờ, chỉ có số nước.',
      'No clock, only the move count.') : tr('Mỗi ca có 3 màn: nhận dạng, tự bấm theo, áp vào khối.', 'Each case has 3 screens: recognise, type it, apply.'));
    label(kind === 'info' ? tr('Đã hiểu', 'Got it') + ' ✓' : tr('Bắt đầu', 'Start') + ' ›', 'go'); fillBody(); stages.hide(); sheet.show(); sheet.setDetent(kind === 'info' ? 'mid' : 'peek');
      if (RB.home.custom()) toast(RB.home.note('lesson'));
    stages.x.hidden = false; store.setUnit(U.id, 1);
  }
  async function playCases() {
    const my = ++token, list = U.cases.map((id) => byId[id]), pool = list; phase = 'cases'; sheet.hide(); document.body.classList.add('rb-crs');
    for (let i = 0; i < list.length; i++) {
      const a = list[i], info = { i: i + 1, n: list.length };
      for (const step of ['recog', 'drill', 'apply']) {
        let r;
        do { r = step === 'recog' ? await stages.recog(a, pool, info) : step === 'drill' ? await stages.drill(a, info, !!U.hands) : await stages.apply(a, info); } while (r === 'redo' && my === token);
        if (r === 'exit' || my !== token) return;
      }
    }
    if (my !== token) return; store.setUnit(U.id, 2);
    const r = await stages.done(pick(U.name), tr(list.length + ' ca đã luyện xong. Giỏi lắm!', list.length + ' cases practised. Well done!')); if (my === token && r !== 'exit') api.exit();
  }
  async function playFmc() {
    const my = ++token; phase = 'fmc'; sheet.hide(); document.body.classList.add('rb-crs');
    const r = await fmc.run(U); if (my === token && r === 'done') api.exit();
  }
  act.addEventListener('click', () => {
    if (!U || phase !== 'intro') return;
    if (U.kind === 'info') { store.setUnit(U.id, 2); api.exit(); } else if (U.kind === 'cases') playCases(); else if (U.kind === 'fmc') playFmc();
  });
  const api = {
    isActive: () => !!U,
    async open(unit, level, o = {}) {
      if (U || run.isActive()) return; lv = level; opts = o;
      if (unit.kind === 'play') {   // dùng lại bộ chạy bài học: khối xem -> tới bạn
        const p = unit.play, L = { id: 100, last: true, eyebrow: [tr('Cấp ', 'Level ') + lvNo() + ' · ' + level.name[0], 'Level ' + lvNo() + ' · ' + level.name[1]], name: unit.name,
          short: unit.short, body: unit.body,
          alg: '', demo: p.demo, setup: p.setup, solution: p.solution, goal: p.goal, focus: p.focus, track: p.focus, say: p.say, hint: p.hint };
        run.start(L, { onProgress: (id, k) => { store.setUnit(unit.id, k === 'done' ? 2 : 1); }, onExit: o.onExit }); return;
      }
      U = unit; await loadAlgs(); saved = [anim.getState(), anim.faces()];
      document.body.classList.add('rb-crs'); scene.setActive(true); scene.setSpin(false); if (input.resetView) input.resetView(); intro();
    },
    async exit() {
      if (!U) { if (run.isActive()) run.exit(); return; }
      token++; const cb = opts.onExit; U = null; phase = null; stages.abort(); if (player.isActive()) player.close();
      anim.clear(); await idle(); anim.setState(...saved); sheet.hide(); document.body.classList.remove('rb-crs', 'rb-crs-play'); document.documentElement.style.setProperty('--cr-h', '0px');
      scene.setSpin(!reduce()); scene.setActive(document.body.dataset.tab === 'choi'); const c = RB.controls; if (c) { if (c.reset) c.reset(); else if (c.refresh) c.refresh(); }
      if (cb) cb();
    }
  };
  return api;
}
