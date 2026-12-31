/* rb-bld-memo.js - hai màn: "Luyện ghi nhớ" (mode 'memo': xem khối xáo + đếm giờ -> gõ chuỗi chữ cạnh/góc -> chấm) và "Bịt mắt" đầy đủ (mode 'bld': ghi nhớ -> bấm "Bịt mắt"
 * thì khối chuyển xám (chỉ còn hình) -> thực hiện bằng bàn phím/kéo -> "Xong" hiện màu lại, báo đúng/sai, giờ ghi nhớ và giờ thực hiện tách riêng).
 * Chấm chuỗi chữ bằng mô phỏng: áp B.ideal từng chữ rồi xem loại mảnh đó đã xong chưa (nên đáp án hợp lệ khác trình tự mẫu vẫn đúng). Thống kê: store 'memo' / 'bld'.
 * API: createMemo({stage, view, anim, tape}) -> { open(mode, onExit), grade(state, {E,C}) -> {E:bool,C:bool} }. */
import { store, fmt } from './rb-bld-store.js';
import { createPad, pairs } from './rb-bld-pad.js';

const tr = (vi, en) => (window.RB.i18n && window.RB.i18n.lang === 'en' ? en : vi);
const ic = (p) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
const I = { play: '<path d="M7 5.5v13a.5.5 0 00.8.4l10-6.5a.5.5 0 000-.8l-10-6.5a.5.5 0 00-.8.4z" fill="currentColor"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  aa: '<path d="M3 18l5-12 5 12M5 14h6M15 18v-6a3 3 0 016 0v6M15 15h6"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', redo: '<path d="M20 12a8 8 0 11-2.5-5.8M20 4v5h-5"/>',
  ans: '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0012 3z"/>' };
const LEN = [6, 12, 25], LEN_LB = [['Ít', 'Few'], ['Vừa', 'Some'], ['Đủ', 'Full']];

export function createMemo({ stage, view, anim, tape }) {
  const RB = window.RB, S = RB.state, B = RB.bld, L = RB.bldLetters, pad = createPad();
  let mode = 'memo', li = 1, showL = false, showA = false, start = null, t0 = 0, t1 = 0, memoMs = 0, moves = 0, phase = '', timer = 0, onExit = null;
  const buf = { E: L.EDGE_BUFFER, C: L.CORNER_BUFFER };
  const q = (s) => stage.panel.querySelector(s), btn = (a, i, t, cls) => '<button class="' + (cls
    || 'rb-bd-b') + '" data-a="' + a + '" type="button">' + ic(i) + '<span>' + t + '</span></button>';
  const top = (t, s) => '<div class="rb-bd-top"><b>' + t + '</b><small class="rb-bd-clock">' + (s || '') + '</small></div>';
  const isBld = () => mode === 'bld', name = () => (isBld() ? tr('Bịt mắt', 'Blindfold') : tr('Luyện ghi nhớ', 'Memory drill'));

  function grade(st, ans) {   // áp từng chữ lý tưởng; đúng khi mọi mảnh loại đó về chỗ và buffer đúng
    const out = {};
    ['E', 'C'].forEach((k) => {
      let s = st, okk = true; const map = k === 'E' ? L.EDGE : L.CORNER;
      (ans[k] || '').split('').forEach((l) => { if (!map[l] || L.pieceStickers(k, buf[k]).indexOf(l) >= 0) okk = false; else s = B.ideal(s, k, l); });
      out[k] = okk && B.unsolved(s, k).length === 0 && L.pieceStickers(k, buf[k]).indexOf(B.homeLetter(s, k, buf[k])) >= 0;
    });
    return out;
  }
  const answer = () => { const t = B.trace(start); return { E: t.edges.join(''), C: t.corners.join(''), parity: t.parity }; };
  const clock = (ms) => { const c = q('.rb-bd-clock'); if (c) c.textContent = fmt(ms); };

  function readyPanel() {
    clearInterval(timer); phase = 'ready'; stage.keypadOff(); stage.lock(false); document.body.classList.remove('rb-bld-recall'); view.set({ letters: '', gray: false, focus: null });
    const sm = store.summary(mode), seg = LEN.map((n, i) => '<button type="button" role="tab" data-len="' + i + '" aria-selected="' + (i === li) + '">' + tr(LEN_LB[i][0], LEN_LB[i][1]) +
      '</button>').join('');
    stage.panel.setAttribute('aria-label', name());
    stage.panel.innerHTML = top(name(), sm.n ? tr(sm.ok + '/' + sm.n + ' đúng', sm.ok + '/' + sm.n + ' correct') : '') + '<p class="rb-bd-tx">' + (isBld()
      ? tr('Xem khối, nhớ chuỗi chữ, rồi bấm "Bịt mắt": khối chuyển xám và bạn giải bằng bàn phím hoặc kéo.',
        'Study the cube, memorise the letters, tap "Blindfold": the cube turns grey and you solve it with the keypad or drag.')
      : tr('Xem khối xáo, nhớ chuỗi chữ cạnh và góc, rồi gõ lại. Máy chấm đúng sai.',
        'Study the scrambled cube, memorise edge and corner letters, then type them back. It is graded for you.')) + ' ' + window.RB.home.note('bld') + '</p>' +
      '<div class="rb-seg rb-bd-seg" role="tablist" aria-label="' + tr('Độ dài xáo', 'Scramble length') + '">' + seg + '</div>' +
      '<div class="rb-bd-acts">' + btn('start', I.play, tr('Bắt đầu', 'Start'), 'rb-bd-go') + '</div>'; stage.publish();
  }
  async function begin(fresh) {
    if (fresh || !start) start = S.applySeq(S.SOLVED, S.scramble(LEN[li]).join(' '));
    phase = 'memo'; showA = false; document.body.classList.remove('rb-bld-recall'); stage.keypadOff(); stage.lock(true); await stage.reset(start);
    view.set({ letters: showL ? 'EC' : '', gray: false, focus: null }); tape.setPlaceholder(tr('Xoay khối để xem, nhớ chuỗi chữ', 'Turn the cube to look, memorise the letters'));
    memoPanel(); t0 = performance.now(); clearInterval(timer); timer = setInterval(() => clock(performance.now() - t0), 100);
  }
  function memoPanel() {
    const a = answer();
    stage.panel.innerHTML = top(tr('Ghi nhớ', 'Memorise'), fmt(performance.now() - t0)) + '<p class="rb-bd-tx">' + (showA ? tr('Cạnh: ', 'Edges: ') + (pairs(a.E) || '-') + ' · ' +
      tr('Góc: ', 'Corners: ') + (pairs(a.C) || '-') + (a.parity ? ' · parity' : '')
      : tr('Xoay góc nhìn tự do (kéo ra ngoài khối). Khi nhớ xong, bấm nút bên dưới.', 'Turn the view freely (drag outside the cube). When you are ready, tap the button below.')) +
        '</p><div class="rb-bd-acts">' +
      btn('letters', I.aa, showL ? tr('Ẩn chữ', 'Hide letters') : tr('Hiện chữ', 'Show letters')) + btn('ans', I.ans, tr('Đáp án', 'Answer')) +
      btn('go', isBld() ? I.eye : I.ok, isBld() ? tr('Bịt mắt', 'Blindfold') : tr('Đã nhớ', 'I remember'), 'rb-bd-go') + '</div>'; stage.publish();
  }
  function recall() {
    memoMs = performance.now() - t0; clearInterval(timer); phase = 'recall'; pad.clear(); view.set({ letters: '' }); document.body.classList.add('rb-bld-recall');
    stage.panel.innerHTML = top(tr('Gõ lại chuỗi chữ', 'Type the letters'), tr('nhớ ', 'memo ') + fmt(memoMs)) + '<div class="rb-bd-padhost"></div><div class="rb-bd-acts">' +
      btn('grade', I.ok, tr('Chấm', 'Check'), 'rb-bd-go') + '</div>'; q('.rb-bd-padhost').appendChild(pad.el); stage.publish();
  }
  function rowRes(k, mine, good, ans) {
    return '<div class="rb-bd-res ' + (good ? 'ok' : 'bad') + '"><small>' + (k === 'E' ? tr('Cạnh', 'Edges') : tr('Góc', 'Corners')) + '</small><span>' + (good ? tr('Đúng', 'Correct') :
      tr('Chưa đúng', 'Not yet')) +
      '</span><code>' + (pairs(mine) || '-') + '</code>' + (good && mine === ans ? '' : '<em>' + tr('Mẫu: ', 'Sample: ') + (pairs(ans) || '-') + '</em>') + '</div>';
  }
  function grading() {
    const v = pad.values(), g = grade(start, v), a = answer(), ok = g.E && g.C; store.rec('memo', { ok, ms: memoMs }); document.body.classList.remove('rb-bld-recall'); phase = 'result';
    stage.panel.innerHTML = top(ok ? tr('Đúng cả hai!', 'Both correct!') : tr('Gần được rồi', 'Almost there'), tr('nhớ ', 'memo ') + fmt(memoMs)) + rowRes('E', v.E, g.E, a.E) + rowRes('C',
      v.C, g.C, a.C) +
      '<div class="rb-bd-acts">' + btn('again', I.redo, tr('Thử lại', 'Retry')) + btn('new', I.play, tr('Khối mới', 'New cube'), 'rb-bd-go') + '</div>'; stage.publish();
  }
  async function exec() {
    memoMs = performance.now() - t0; clearInterval(timer); phase = 'exec'; moves = 0; view.set({ gray: true, letters: '', focus: null }); stage.lock(false);
      tape.setPlaceholder(tr('Bịt mắt: giải theo trí nhớ', 'Blindfolded: solve from memory'));
    stage.hud.innerHTML = '<span class="rb-hd-chip">' + tr('Bịt mắt', 'Blind') + '</span><span class="rb-hd-tm">0.0s</span><span class="rb-hd-msg">0</span>' +
      '<button class="rb-hd-done" data-a="done" type="button">' + tr('Xong', 'Done') + '</button>';
    stage.keypadOn(() => { if (phase === 'exec') pausePanel(); }); t1 = performance.now(); clearInterval(timer);
    timer = setInterval(() => { const e = stage.hud.querySelector('.rb-hd-tm'); if (e) e.textContent = fmt(performance.now() - t1); }, 100);
  }
  function pausePanel() {
    stage.keypadOff(); stage.panel.innerHTML = top(tr('Đang bịt mắt', 'Blindfolded'), '') + '<p class="rb-bd-tx">' + tr('Đồng hồ vẫn chạy. Tiếp tục nhập hoặc bấm Xong để xem kết quả.',
      'The clock is still running. Keep entering moves or tap Done to see the result.') +
      '</p><div class="rb-bd-acts">' + btn('resume', I.play, tr('Tiếp tục', 'Resume')) + btn('done', I.ok, tr('Xong', 'Done'), 'rb-bd-go') + '</div>'; stage.publish();
  }
  function done() {
    if (phase !== 'exec') return; const ms2 = performance.now() - t1; clearInterval(timer); phase = 'result'; stage.keypadOff(); view.set({ gray: false, letters: '', focus: null });
    const ok = S.isSolved(anim.getState()); store.rec('bld', { ok, ms: memoMs, ms2 }); const sm = store.summary('bld'), a = answer();
    stage.panel.innerHTML = top(ok ? tr('Đúng! Khối đã giải', 'Solved! Correct') : tr('Chưa đúng, khối chưa xong', 'Not solved yet'), '') + '<div class="rb-bd-times"><div><small>' +
      tr('Ghi nhớ', 'Memo') + '</small><b>' +
      fmt(memoMs) + '</b></div><div><small>' + tr('Thực hiện', 'Execution') + '</small><b>' + fmt(ms2) + '</b></div><div><small>' + tr('Tổng', 'Total') + '</small><b>' + fmt(memoMs + ms2) +
        '</b></div></div>' +
      '<p class="rb-bd-tx">' + tr('Chuỗi mẫu: ', 'Sample letters: ') + pairs(a.E || '-') + ' / ' + pairs(a.C
        || '-') + (sm.best ? ' · ' + tr('tốt nhất ', 'best ') + fmt(sm.best) : '') + '</p>' +
      '<div class="rb-bd-acts">' + btn('again', I.redo, tr('Thử lại', 'Retry')) + btn('new', I.play, tr('Khối mới', 'New cube'), 'rb-bd-go') + '</div>'; stage.publish();
  }
  const act = {
    start: () => begin(true), new: () => begin(true), again: () => begin(false), letters: () => { showL = !showL; view.letters(showL ? 'EC' : ''); memoPanel(); },
    ans: () => { showA = !showA; memoPanel(); }, go: () => (isBld() ? exec() : recall()), grade: grading, done, resume: () => { stage.panel.innerHTML = ''; exec2(); }
  };
  function exec2() { phase = 'exec'; stage.keypadOn(() => { if (phase === 'exec') pausePanel(); }); }
  anim.on('commit', (c) => { if (phase !== 'exec' || c.source === 'bld') return; moves++; const m = stage.hud.querySelector('.rb-hd-msg'); if (m) m.textContent = moves;
    m.setAttribute('aria-label', moves + ' ' + tr('nước', 'moves')); });
  const onClick = (e) => {
    if (!onExit) return; const l = e.target.closest('[data-len]'), a = e.target.closest('[data-a]');
    if (l) { li = +l.dataset.len; readyPanel(); } else if (a && act[a.dataset.a]) act[a.dataset.a]();
  };
  stage.panel.addEventListener('click', onClick); stage.hud.addEventListener('click', onClick);
  addEventListener('rb:lang', () => { if (onExit && phase === 'ready') readyPanel(); });
  return {
    grade, start: () => start,
    open(m, cb) {
      mode = m; start = null; onExit = cb || (() => {});
        stage.enter(() => { clearInterval(timer); document.body.classList.remove('rb-bld-recall'); phase = ''; onExit = null; if (cb) cb(); });
      stage.reset(S.SOLVED).then(readyPanel);
    }
  };
}
