/* rb-lesson-run.js - chạy MỘT bài học trên khối: màn "Xem" (RB.player tự chạy thuật toán) -> "Tới bạn" (làm trên khối) -> thắng (sao + huy hiệu). Bài Cơ bản 1-7 (lesson.practice)
 * đi bốn nhịp ở rb-lesson-practice.js; ở đây giữ khung chung (thẻ, nút, đóng bài) và bài nhập môn / khoá học.
* API: createRun(deps) -> { start(lesson, opts{onProgress,onNext,onExit}), exit(), isActive(), lesson() }. Bài khoá học cấp 2-4 dùng lại: L.last = true (nút cuối 'Về danh sách'), L.eyebrow =
 * [vi,en].
 * deps = { anim, player, tape, scene, input, hl, sheet }. Khối là nguồn sự thật = RB.state qua anim.getState(); xong thoát thì trả khối về như trước khi vào bài. */
import { createMascot, say, cheer, setMood } from './rb-mascot.js';
import { describe } from './rb-tape.js';
import { createLessonTools } from './rb-lesson-tools.js';
import { createFaceLabels } from './rb-face-labels.js';
import { figure } from './rb-lesson-fig.js';
import { createPractice } from './rb-lesson-practice.js';
import { createFirst } from './rb-first-solve.js';
import { createVoiceButton } from './rb-voice-btn.js';
import { createReal } from './rb-real.js';
import { toast } from './rb-toast.js';

const I = {
  undo: '<path d="M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 010 11H11"/>', reset: '<path d="M20 12a8 8 0 11-2.5-5.8M20 4v5h-5"/>',
  hint: '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0012 3z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>'
};
const STAR = 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8L12 2.5z';
const lang = () => (window.RB.i18n && window.RB.i18n.lang) || document.documentElement.lang || 'vi';
export const tr = (vi, en) => (lang() === 'en' ? en : vi);
export const pick = (pair) => (Array.isArray(pair) ? pair[lang() === 'en' ? 1 : 0] : pair);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function createRun({ anim, player, tape, scene, input, hl, sheet }) {
  const S = window.RB.state, N = window.RB.notation, G = window.RB.lessonGoal, ROT = ['', 'y', 'y2', "y'", 'x', "x'"];
  const reduce = () => !!scene.reduce;
  const mascot = createMascot(44);
  sheet.peek.innerHTML = '<div class="rb-pk-m"></div><div class="rb-pk-t"><div class="rb-eyebrow"></div><div class="rb-say" aria-live="polite"></div></div>' +
    '<button class="rb-pk-act" type="button"></button>';
  sheet.peek.querySelector('.rb-pk-m').appendChild(mascot);
  const eyebrow = sheet.peek.querySelector('.rb-eyebrow'), bubble = sheet.peek.querySelector('.rb-say'), act = sheet.peek.querySelector('.rb-pk-act');
  const ctl = document.createElement('div'); ctl.id = 'rb-lesson-ctl'; ctl.hidden = true;
  const btn = (id, ic, label) => '<button class="rb-cb rb-round" id="' + id + '" type="button" aria-label="' + label + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + ic + '</svg><span>' + label
    + '</span></button>';
  ctl.innerHTML = '<div class="rb-bar">' + btn('rb-l-undo', I.undo, tr('Hoàn tác', 'Undo')) + btn('rb-l-hint', I.hint, tr('Gợi ý', 'Hint')) +
    btn('rb-l-reset', I.reset, tr('Làm lại bài', 'Restart')) + '</div>';
  const xbtn = document.createElement('button'); xbtn.id = 'rb-ls-x'; xbtn.type = 'button'; xbtn.hidden = true; xbtn.setAttribute('aria-label', tr('Đóng bài học', 'Close lesson'));
  xbtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + I.x + '</svg>';
  const win = document.createElement('div'); win.id = 'rb-win'; win.hidden = true; win.setAttribute('aria-hidden', 'true');
  win.innerHTML = '<svg viewBox="0 0 24 24" class="rb-win-star"><path d="' + STAR + '"/></svg>' + [0, 1, 2, 3, 4, 5].map((i) => '<svg viewBox="0 0 24 24" class="rb-win-s s' + i
    + '"><path d="' + STAR + '"/></svg>').join('');
  document.body.append(ctl, xbtn, win);
  const flabels = createFaceLabels(scene);   // nhãn U D L R F B nổi trên khối (bài có labels:true)
  const tools = createLessonTools({ ctl, sheet });   // Bàn phím + con mắt (rb-lesson-tools.js); chung nút tròn với tab Chơi
  const bUndo = ctl.querySelector('#rb-l-undo'), bReset = ctl.querySelector('#rb-l-reset'), bHint = ctl.querySelector('#rb-l-hint');

  let stepMv = [], stepSt = [], stepIdx = 0;   // bài có steps: nước phải bấm lần lượt + trạng thái sau mỗi nước (báo từng bước)
  let L = null, opts = {}, savedDim = 3, mode = null, startSt = S.SOLVED, goal = null, hist = [], won = false, saved = null, hintStage = 0, token = 0, resume = null, savedFaces;
  const speakTo = (txt) => { say(bubble, txt); if (window.RB.voice) window.RB.voice.say(bubble, txt); };
  async function idle() { for (let i = 0; i < 80 && anim.isBusy(); i++) await wait(30); }
  async function resetTo(st) { if (input.setEnabled) input.setEnabled(false); anim.clear(); await idle(); anim.setState(st, L && L.noorient ? window.RB.home.WHITE : window.RB.home.LESSON);
    hl.refresh(); if (input.setEnabled) input.setEnabled(true); }
  const setMode = (m) => { mode = m; document.body.dataset.lmode = m || ''; queueKeys(); };
  let keysQueued = false;
  function queueKeys() { if (!keysQueued) { keysQueued = true; queueMicrotask(syncKeys); } }
  function syncKeys() {   // pha người học tự xoay ('tay', hàng nút đang hiện, chưa thắng) -> bàn phím tự mở; 'load' giữ nguyên để khỏi nháy
    keysQueued = false; const k = window.RB.lessonKeys; if (!k || (L && mode === 'load')) return;
    const self = !!L && mode === 'tay' && !won && !ctl.hidden;
    k.want(self ? { kind: 'lesson', moves: [L.alg, L.steps, L.tape, L.solution].concat(L.recipes || []) } : null);
    if (self) act.toggleAttribute('data-dup', act.classList.contains('alt') && (!L.demo || !!L.solveRun));   // "Làm lại"/"Để sau" trùng nút Làm lại/✕
  }
  new MutationObserver(queueKeys).observe(ctl, { attributes: true, attributeFilter: ['hidden'] });
  const voiceBtn = createVoiceButton();

  const holdNote = () => (window.RB.home.custom() && !L.noorient ? '<p class="rb-hold-note"><b>' + window.RB.home.note('lesson') + '</b></p>' : '');
  function fillBody() {
    const c = sheet.body, alg = L.alg ? N.parse(L.alg) : [];
    c.innerHTML = '<h2>' + pick(L.name) + '</h2>' + (L.fig === 'grip' ? figure(L.fig) : '') + holdNote() + L.body[lang() === 'en' ? 1 : 0].map((p) => '<p>' + p.replace(/</g,
      '&lt;') + '</p>').join('') +
      (alg.length ? '<h3>' + tr('Thuật toán', 'Algorithm') + '</h3><div class="rb-alg" role="text" aria-label="' + alg.map(describe).join(', ') + '">' +
        alg.map((m) => '<span>' + m + '</span>').join('') + '</div>' : '') + (L.fig && L.fig !== 'grip' ? figure(L.fig) : '');
    if (L.compare) c.querySelector('h2').after(tools.compareCard());
  }
  const kp = (m) => { const k = window.RB.keypad; if (k && k.highlight) { try { k.highlight(m); } catch (e) { /* bỏ qua */ } } };
  function stepsInit() {
    stepMv = L.steps ? N.parse(L.steps) : []; stepSt = [startSt]; stepIdx = 0;
    stepMv.forEach((m) => stepSt.push(S.applySeq(stepSt[stepSt.length - 1], [m]))); kp(stepMv[0] || null);
  }
  function stepCheck(st) {   // báo đúng/chưa đúng sau mỗi nước tay (nước 'X2' = hai lần X: có báo nửa chừng)
    const j = stepSt.indexOf(st);
    if (j >= 0) {
      const adv = j > stepIdx; stepIdx = j; tape.setCurrent(j - 1);
      if (j < stepMv.length) { kp(stepMv[j]); if (adv) { speakTo(tr('Đúng rồi! Tiếp theo: ', 'Correct! Next: ') + describe(stepMv[j]) + ' (' + stepMv[j] + ').'); setMood(mascot, 'happy'); } }
      return;
    }
    const m = stepMv[stepIdx] || '';
    if (/2$/.test(m)) { const b = m.charAt(0), h = [S.applyMove(stepSt[stepIdx], b), S.applyMove(stepSt[stepIdx], b + "'")]; if (h.indexOf(st) >= 0) { speakTo(tr('Mới nửa vòng, làm thêm một lần nữa: ', 'Only a quarter so far, once more: ') + m + '.'); return; } }
    speakTo(tr('Chưa đúng, bấm hoàn tác rồi thử lại. Nước cần làm: ', 'Not quite, tap undo and retry. The move to do: ') + describe(m) + ' (' + m + ').'); setMood(mascot, 'think');
  }
  /* băng ký hiệu ở "Tới bạn" = thuật toán của bài (tham khảo); controls.js đặt lại băng mỗi nước tay nên phủ lại sau mỗi commit */
  function applyTape() {
    const seq = L.alg || L.tape || L.steps || '';
    if (seq) { tape.setSequence(seq); tape.setCurrent(L.steps ? stepIdx - 1 : -1); } else tape.setPlaceholder(pick(L.short));
    tape.onJump(() => {});
  }
  function labelAct(text, cls) { act.textContent = text; act.className = 'rb-pk-act' + (cls ? ' ' + cls : ''); act.setAttribute('aria-label', text); queueKeys(); }

  const keep = (st) => {   // bài tự do đang dở: nhớ khối + lịch sử để rời trang (nút nhà) rồi quay lại làm tiếp
    if (window.RB.resume && L && L.id !== 100 && !L.size) window.RB.resume.set({ lrun: st ? { id: L.id, now: st, hist: window.RB.controls ? window.RB.controls.history() : hist } : null });
  };
  async function startXem() {
    if (!L.demo) { startTay(); return; }   // bài tự khám phá (khoá học): không có mẫu, vào thẳng "Tới bạn"
    const my = ++token; setMode('load'); won = false; win.hidden = true; ctl.hidden = true; tools.closeKeys();
    if (player.isActive()) player.close();
    await resetTo(startSt); if (my !== token) return;
    setMode('xem'); setMood(mascot, 'idle'); speakTo(pick(L.name) + '. ' + pick(L.say[0])); labelAct(tr('Tới bạn', 'Your turn') + ' ›', 'go');
    player.load(L.demo, { autoplay: !L.noauto, onDone: () => {
      if (mode === 'xem') { speakTo(tr('Xong rồi! Giờ tới bạn nhé.', 'Done! Now it is your turn.')); act.classList.add('pulse'); }
    } });
  }
  async function startTay() {
    const my = ++token; setMode('tay'); won = false; hist = []; hintStage = 0; win.hidden = true;
    if (player.isActive()) player.close();
    const res = resume; resume = null; if (!res) keep(null);
    await resetTo(res ? res.now : startSt); if (my !== token) return;
    const rc = window.RB.controls; if (rc && rc.reset) { rc.reset(); if (res && res.hist.length) rc.setHistory(res.hist); }
    ctl.hidden = false; bUndo.disabled = !(res && res.hist.length); bHint.disabled = false; tools.setHint(!!L.hint);
    stepsInit(); if (res) { const j = stepSt.indexOf(res.now); if (j > 0) { stepIdx = j; kp(stepMv[j] || null); } } applyTape();
    setMood(mascot, 'idle'); speakTo(pick(L.say[1])); labelAct(L.demo ? tr('Xem lại', 'Watch again') : tr('Làm lại', 'Restart'), 'alt');
  }
  function celebrate() {
    win.hidden = false; win.classList.remove('on'); void win.offsetWidth; win.classList.add('on');
    setTimeout(() => { win.hidden = true; }, reduce() ? 1800 : 2600);
  }
  function win_() {
    won = true; hist = []; kp(null); queueKeys();
    if (window.RB.resume) window.RB.resume.clear('lrun'); bUndo.disabled = true; bHint.disabled = true; setMood(mascot, 'happy'); cheer(mascot, 4000);
    const last = L.last || L.id === 7;
    speakTo(L.id === 7 ? tr('Bạn đã giải được cả khối Rubik! Tuyệt vời!', 'You solved the whole cube! Amazing!')
      : tr('Giỏi quá! Bạn hoàn thành bài này rồi.', 'Great job! Lesson complete.'));
    labelAct(opts.stepDone ? tr('Tiếp', 'Continue') + ' ›' : last ? tr('Về danh sách', 'Back to list') : tr('Bài tiếp', 'Next') + ' ›', 'go pulse');
    celebrate();
    if (opts.onProgress) opts.onProgress(L.id, 'done');
  }
  anim.on('commit', (c) => {
    if (drv()) { drv().commit(c); return; }
    if (!L || mode !== 'tay' || won || c.source === 'player') return;   // nước còn sót của player (bấm Tới bạn khi demo đang chạy) không tính
    if (c.source === 'user') hist.push(c.move); else if (c.source === 'undo') hist.pop();   // 'undo' = ↶ (nút bài hoặc ↶ của bàn phím) qua RB.controls.undo
    if (c.source === 'user' || c.source === 'undo') bUndo.disabled = !undoable();
    if (opts.onState && /^(user|undo|redo)$/.test(c.source)) opts.onState(c.state, window.RB.controls ? window.RB.controls.history() : hist);
    if (L.steps && (c.source === 'user' || c.source === 'undo') && !goal(c.state)) stepCheck(c.state);
    applyTape();
    if (goal(c.state)) win_(); else keep(c.state);
  });
  addEventListener('rb:solver-ready', () => { if (drv()) drv().tape(); else if (L && mode === 'tay') applyTape(); });
  player.onChange((st) => {
    if (drv()) { if (mode === 'xem' && !st.active) drv().afterDemo(); else if (mode === 'tay' && !st.active) drv().tape(); return; }
    if (L && mode === 'xem' && !st.active) startTay(); else if (L && mode === 'tay' && !st.active) applyTape(); });   // controls.refresh (chạy trước) đặt lại băng: phủ lại băng bài
  const undoable = () => { const c = window.RB.controls; return c && c.history ? c.history().length > 0 : hist.length > 0; };
  bUndo.addEventListener('click', () => {   // một nguồn hoàn tác với bàn phím: RB.controls.undo (nước 'undo' -> commit ở trên bỏ hist)
    if (!undoable() || won || anim.isBusy()) return; const c = window.RB.controls;
    if (c && c.undo) { c.undo(1.6); return; }
    const m = hist.pop(); bUndo.disabled = !hist.length; anim.move(N.invert([m])[0], { speed: 1.6, noHistory: true, source: 'lesson' }); });
  bReset.addEventListener('click', () => { if (drv()) drv().restart(); else startTay(); });
  bHint.addEventListener('click', async () => {
    if (drv()) { drv().hint(); return; }
    if (won) return; const st = anim.getState();
    if (L.hintFn) { speakTo(L.hintFn(window.RB.controls ? window.RB.controls.history() : hist)); setMood(mascot, 'think'); return; }
    if (hintStage === 0 || L.size || !window.RB.solver || !window.RB.solver.hint) {
      hintStage = 1; const first = L.alg ? N.parse(L.alg)[0] : null;
      speakTo(pick(L.hint) + (first && st === startSt ? ' ' + tr('Bắt đầu: ', 'Start: ') + first + '.' : '')); setMood(mascot, 'think'); return;
    }
    hintStage = 0; setMood(mascot, 'think');
    const lb = window.RB.lbl && window.RB.lbl.next(st);   // gợi ý kiểu người học (đúng phương pháp khoá Cơ bản), không dùng Kociemba
    if (lb && !lb.done && lb.moves.length) { tape.setSequence(lb.moves); tape.setCurrent(-1); speakTo(pick([lb.explain.vi, lb.explain.en])); return; }
    speakTo(tr('Mình đang nghĩ…', 'Thinking…'));
    try {
      const m = await window.RB.solver.hint(st);
      if (m && mode === 'tay' && !won) { tape.setSequence([m]); tape.setCurrent(-1); speakTo(tr('Gợi ý thật: ', 'Real hint: ') + describe(m) + ' (' + m + ').'); } else speakTo(pick(L.hint));
    } catch (e) { speakTo(pick(L.hint)); }
  });
  act.addEventListener('click', () => {
    if (!L) return;   // nút dùng chung với rb-course-run.js: bài khoá học tự xử lý khi bài học cơ bản không chạy
    if (drv()) { drv().act(); return; }
    if (mode === 'xem') startTay(); else if (won) { if (opts.stepDone) opts.stepDone(); else if (L.last || L.id === 7) api.exit(); else if (opts.onNext) opts.onNext(L.id + 1); } else if (mode === 'tay') startXem();
  });
  xbtn.addEventListener('click', () => api.exit());
  const sh = { anim, player, scene, input, hl, tools, mascot, sheet, eyebrow, act, win, ctl,
    undoBtn: bUndo, hintBtn: bHint, scroll: tape,
    say: speakTo, setMode, resetTo, labelAct, kp, celebrate, undoable, setWon(v) { won = v; queueKeys(); }, exit: () => api.exit() };
  const practice = createPractice(sh), first = createFirst(sh), real = createReal(sh);
  const drv = () => (practice.active() ? practice : first.active() ? first : real.active() ? real : null);

  // setup không mở đầu bằng z2 thì áp lên khối đã giải ở hướng chuẩn; riêng bài "Cầm khối" (noorient) giữ trắng trên
  const onHome = () => !L.noorient && !/^z2\b/.test(L.setup || '');
  const base = (e) => (onHome() ? window.RB.home.state(e, window.RB.home.LESSON) : e.SOLVED);
  function startOf(setup) {   // setup có xoay cả khối (lời giải mẫu dùng y): bài "giải xong" xoay sẵn khối gốc để thế đầu vẫn vàng trên, xanh lá trước
    const H = window.RB.home, at = (r) => S.applySeq(S.applySeq(base(S), r), setup), first = at('');
    if (!onHome() || L.goal !== 'solved') return first;
    const r = ROT.concat(ROT.map((q) => ('x2 ' + q).trim()), ROT.map((q) => ('z ' + q).trim()), ROT.map((q) => ("z' " + q).trim()))
      .find((q) => H.read('', at(q), 3) === H.LESSON);
    return r === undefined ? first : at(r);
  }
  function goalOf(spec, start) {   // mục tiêu theo tên mảnh so màu với SOLVED (trắng trên): đổi màu về hệ đó trước khi chấm
    if (!onHome()) return G.make(spec, start);
    const swap = (st) => window.RB.home.paint(st, window.RB.home.LESSON), f = G.make(spec, swap(start)); return (st) => f(swap(st));
  }
  const api = {
    sheet, isActive: () => !!L, lesson: () => L, practice: () => practice.info(), first: () => first.info(), real: () => real.info(),
    start(lesson, o = {}) {
      if (L) return; L = lesson; opts = o; resume = o.resume || null; saved = anim.getState(); savedFaces = anim.faces(); savedDim = window.RB.dim ? window.RB.dim.get() : 3;
      if (L.size && window.RB.dim) {   // bài cỡ 2×2/4×4/5×5: tự đổi cỡ khối khi mở, trả về cỡ cũ khi thoát
        window.RB.dim.set(L.size); const e = window.RB.dim.eng(); startSt = e.applySeq(base(e), L.setup || ''); goal = window.RB.sizeGoal.make(L.goal, e, startSt);
      } else { startSt = startOf(L.setup || ''); goal = goalOf(L.goal, startSt); }
      document.body.classList.add('rb-lesson'); scene.setActive(true); scene.setSpin(false); if (input.resetView) input.resetView();
      eyebrow.textContent = L.eyebrow ? pick(L.eyebrow) : (L.group ? tr('Ký hiệu', 'Notation') : tr('Bài ', 'Lesson ') + (L.n != null ? L.n : L.id)) + ' · ' + pick(L.name); xbtn.hidden = false;
      window.RB.lessonNow = L; fillBody(); sheet.show(); voiceBtn.show(true); if (holdNote()) toast(window.RB.home.note('lesson'));
      if (L.solveRun) { flabels.show(false); first.start(L, o); return; }
      if (L.realRun) { flabels.show(false); real.start(L, o); return; }
      if (L.practice && !L.size) { flabels.show(false); practice.start(L, o); if (o.onProgress) o.onProgress(L.id, 'seen'); return; }
      hl.set(L.track || L.focus, { state: startSt, home: !!L.track, mark: L.mark, ori: L.markOri }); tools.setLesson(L); flabels.show(!!L.labels); if (resume) startTay(); else startXem();
      if (o.onProgress) o.onProgress(L.id, 'seen');
    },
    async exit() {
      if (!L) return; token++; const cb = opts.onExit, sized = !!L.size; if (window.RB.lessonKeys) window.RB.lessonKeys.want(null); if (drv()) drv().exit(); if (window.RB.voice) window.RB.voice.stop(); voiceBtn.show(false); setMode(null); L = null; window.RB.lessonNow = null;
      if (player.isActive()) player.close();
      anim.clear(); await idle(); if (sized && window.RB.dim) window.RB.dim.set(savedDim); anim.setState(saved, savedFaces); hl.clear();
      kp(null); flabels.show(false); tools.closeKeys(); tools.setLesson(null); sheet.hide(); ctl.hidden = true; xbtn.hidden = true; win.hidden = true; document.body.classList.remove('rb-lesson');
      scene.setSpin(!reduce()); scene.setActive(document.body.dataset.tab === 'choi');
      const c = window.RB.controls; if (c) { if (c.reset) c.reset(); else if (c.refresh) c.refresh(); }
      if (cb) cb();
    }
  };
  return api;
}
