/* rb-bld-trainer.js - "Luyện bắn chữ": hiện một chữ (cạnh/góc) -> người dùng tự nhập setup + alg + hoàn tác bằng bàn phím/kéo; đúng khi khối bằng B.shot(khối đầu, loại, chữ).
 * Gợi ý (Tự bấm theo): phím kế sáng theo tiến độ so với đường đi mẫu (so khớp theo TRẠNG THÁI nên setup khác nhưng cùng kết quả vẫn được chấm đúng).
 * API: createTrainer({stage, view, anim, tape}) -> { open(onExit) }. Thống kê: store 'shot'. */
import { store, fmt } from './rb-bld-store.js';

const tr = (vi, en) => (window.RB.i18n && window.RB.i18n.lang === 'en' ? en : vi);
const ic = (p) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
const I = { hint: '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0012 3z"/>', reset: '<path d="M20 12a8 8 0 11-2.5-5.8M20 4v5h-5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', play: '<path d="M7 5.5v13a.5.5 0 00.8.4l10-6.5a.5.5 0 000-.8l-10-6.5a.5.5 0 00-.8.4z" fill="currentColor"/>' };
const KINDS = [['EC', 'Cả hai', 'Both'], ['E', 'Cạnh', 'Edges'], ['C', 'Góc', 'Corners']];
const KNAME = { E: ['Cạnh', 'Edge'], C: ['Góc', 'Corner'] };

export function createTrainer({ stage, view, anim, tape }) {
  const RB = window.RB, S = RB.state, N = RB.notation, B = RB.bld, L = RB.bldLetters;
  let kinds = 'EC', hint = false, cur = null, t0 = 0, timer = 0, solved = false, onExit = null, states = [], steps = [], last = '';
  const kp = () => RB.keypad;
  const pool = () => {
    const out = []; kinds.split('').forEach((k) => Object.keys(k === 'E' ? L.EDGE : L.CORNER).forEach((l) => {
      if (L.pieceStickers(k, k === 'E' ? L.EDGE_BUFFER : L.CORNER_BUFFER).indexOf(l) < 0) out.push([k, l]);
    })); return out;
  };
  function pickNext() {
    const p = pool(); let c; do { c = p[Math.floor(Math.random() * p.length)]; } while (p.length > 1 && c.join() === last); last = c.join(); return c;
  }
  function plan() {   // đường đi mẫu: danh sách nước (X2 tách thành 2 nửa) + trạng thái sau từng nửa
    const m = B.shotMoves(cur.kind, cur.letter); cur.target = S.applySeq(S.SOLVED, m.moves); cur.setup = m.setup; cur.alg = m.alg;
    steps = []; N.parse(m.moves).forEach((x) => { if (x.charAt(1) === '2') steps.push({ m: x.charAt(0), hl: x }, { m: x.charAt(0), hl: x.charAt(0) }); else steps.push({ m: x, hl: x }); });
    states = [S.SOLVED]; let s = S.SOLVED; steps.forEach((x) => { s = S.applyMove(s, x.m); states.push(s); });
    cur.seq = (m.setup ? '(' + m.setup + ') ' : '') + '(' + m.alg + ')' + (m.setup ? ' (' + N.format(N.parse(N.invert(m.setup))) + ')' : '');
  }
  function guide() {
    const k = kp(); if (!k || !k.highlight) return; const st = anim.getState(); let j = -1;
    for (let x = states.length - 1; x >= 0; x--) if (states[x] === st) { j = x; break; }
    if (!hint || solved || j < 0 || j >= steps.length) { k.highlight(null); hudMsg(hint && !solved && j < 0 ? tr('Lệch đường mẫu: bấm ↶ hoặc làm lại',
      'Off the sample path: undo or restart') : ''); return; }
    k.highlight(steps[j].hl); hudMsg('');
  }
  const hudMsg = (t) => { if (t) tape.setPlaceholder(t); else if (!hint && cur) tape.setPlaceholder(tr('Bắn chữ ', 'Shoot letter ') + cur.letter); };
  function hudHtml() {
    return '<span class="rb-hd-chip" aria-label="' + tr(KNAME[cur.kind][0] + ' chữ ', KNAME[cur.kind][1] + ' letter ') + cur.letter + '"><small>' + tr(KNAME[cur.kind][0],
      KNAME[cur.kind][1]) + '</small>' + cur.letter +
      '</span><span class="rb-hd-tm" aria-live="polite">0.0s</span>' +
      '<button class="rb-hd-i' + (hint ? ' on' : '') + '" data-a="hint" type="button" aria-pressed="' + hint + '" aria-label="' + tr('Gợi ý: phím kế tiếp sáng lên',
        'Hint: the next key lights up') + '">' + ic(I.hint) + '</button>' +
      '<button class="rb-hd-i" data-a="redo" type="button" aria-label="' + tr('Làm lại chữ này', 'Retry this letter') + '">' + ic(I.reset) + '</button>';
  }
  async function begin(newLetter) {
    if (newLetter || !cur) { const [k, l] = pickNext(); cur = { kind: k, letter: l }; plan(); }
    solved = false; await stage.reset(S.SOLVED); const b = k0(cur.kind);
    view.set({ letters: cur.kind, focus: [[cur.kind, b], [cur.kind, cur.letter]], gray: false }); stage.lock(false);
    stage.hud.innerHTML = hudHtml(); stage.keypadOn(() => { clearInterval(timer); showReady(); });
    if (hint) { tape.setSequence(cur.seq); tape.setCurrent(-1); } else tape.setPlaceholder(tr('Bắn chữ ', 'Shoot letter ') + cur.letter);
    t0 = performance.now(); clearInterval(timer);
    timer = setInterval(() => { const e = stage.hud.querySelector('.rb-hd-tm'); if (e && !solved) e.textContent = fmt(performance.now() - t0); }, 100); guide();
  }
  const k0 = (k) => (k === 'E' ? L.EDGE_BUFFER : L.CORNER_BUFFER);
  function check() {
    if (solved || !cur || !stage.isOpen()) return; if (anim.getState() !== cur.target) { guide(); return; }
    solved = true; clearInterval(timer); const ms = performance.now() - t0; store.rec('shot', { ok: true, ms, kind: cur.kind });
    const tm = stage.hud.querySelector('.rb-hd-tm'); if (tm) { tm.textContent = '✓ ' + fmt(ms); tm.classList.add('ok'); } const k = kp(); if (k && k.highlight) k.highlight(null);
    setTimeout(() => { if (solved && stage.isOpen() && document.body.classList.contains('rb-bld-in')) begin(true); }, 1300);
  }
  anim.on('commit', (c) => { if (cur && !solved && document.body.classList.contains('rb-bld-in') && c.source !== 'scramble') setTimeout(check, 0); });
  function showReady() {
    stage.keypadOff(); view.set({ letters: kinds, focus: null }); const sm = store.summary('shot');
    stage.panel.setAttribute('aria-label', tr('Luyện bắn chữ', 'Letter shooting drill'));
    stage.panel.innerHTML = '<div class="rb-bd-top"><b>' + tr('Luyện bắn chữ', 'Letter shooting drill') + '</b><small>' + (sm.n ? tr(sm.n + ' lần · TB ' + fmt(sm.avg || 0), sm.n +
      ' runs · avg ' + fmt(sm.avg || 0)) : '') + '</small></div>' +
      '<p class="rb-bd-tx">' + tr('Hiện một chữ, bạn tự nhập setup, thuật toán rồi hoàn tác setup. Đúng khi khối giống như bắn chữ đó.',
        'A letter appears; you enter the setup, the algorithm and the undo. Correct when the cube matches that shot.') + '</p><p class="rb-bd-tx">' + window.RB.home.note('bld') + '</p>' +
      '<div class="rb-seg rb-bd-seg" role="tablist">' + KINDS.map((k) => '<button type="button" role="tab" data-k="' + k[0] + '" aria-selected="' + (k[0] === kinds) + '">' + tr(k[1], k[2]) +
        '</button>').join('') + '</div>' +
      '<div class="rb-bd-acts"><button class="rb-bd-go" data-a="start" type="button">' + ic(I.play) + '<span>' + tr('Bắt đầu', 'Start') + '</span></button></div>'; stage.publish();
  }
  stage.panel.addEventListener('click', (e) => {
    if (!onExit) return; const a = e.target.closest('[data-a]'), k = e.target.closest('[data-k]');
    if (k) { kinds = k.dataset.k; showReady(); } else if (a && a.dataset.a === 'start') begin(true);
  });
  stage.hud.addEventListener('click', (e) => {
    const b = onExit && e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'hint') { hint = !hint; stage.hud.innerHTML = hudHtml(); if (hint) { tape.setSequence(cur.seq); tape.setCurrent(-1); } else tape.setPlaceholder(tr('Bắn chữ ',
      'Shoot letter ') + cur.letter); guide(); }
    else if (b.dataset.a === 'redo') begin(false);
  });
  addEventListener('rb:lang', () => { if (onExit && cur && !stage.hud.hidden) { stage.hud.innerHTML = hudHtml(); } });
  return {
    open(cb) { onExit = cb || (() => {}); cur = null; solved = false; stage.enter(() => { clearInterval(timer); onExit = null; cur = null; if (cb) cb(); }); stage.lock(false);
      stage.reset(S.SOLVED).then(showReady); }
  };
}
