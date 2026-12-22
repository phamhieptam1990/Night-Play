/* rb-help-lbl.js - ngăn "Kiểu người học" của tờ Giải giúp: thanh tiến độ 7 bước, câu giải thích, tô sáng mảnh đang xử lý (rb-lesson-hl.js),
 * nút "Chạy bước này" (phát các nước của bước bằng RB.player qua onRun) và "Bước tiếp" (chạy nhanh 4× rồi sang bước sau). Dùng RB.lbl.next.
 * API: createLearner({ el, onRun(moves), isSolved }) -> { show(), hide(), refresh(), render() }. Sau mỗi lần player chạy xong tự làm mới sang bước kế. */
import { createHL } from './rb-lesson-hl.js';

const lang = () => (window.RB.i18n && window.RB.i18n.lang) || document.documentElement.lang || 'vi';
const tr = (vi, en) => (lang() === 'en' ? en : vi);

export function createLearner({ el, onRun, isSolved }) {
  el.innerHTML = '<div class="rbl-prog" role="progressbar" aria-valuemin="1" aria-valuemax="7">' + '<i></i>'.repeat(7) + '</div><p class="rbl-step"></p><p class="rbl-mv"></p>' +
    '<p class="rbl-say" role="status" aria-live="polite"></p><div class="rbh-row"><button class="rbh-btn fill" type="button" data-a="run"></button>' +
    '<button class="rbh-btn" type="button" data-a="skip"></button></div>';
  const prog = el.querySelector('.rbl-prog'), segs = prog.querySelectorAll('i'), stepEl = el.querySelector('.rbl-step'), sayEl = el.querySelector('.rbl-say'),
    mvEl = el.querySelector('.rbl-mv');
  const bRun = el.querySelector('[data-a="run"]'), bSkip = el.querySelector('[data-a="skip"]');
  let hl = null, cur = null, busy = false, waiting = false, saved = 1, shown = false;
  const getHL = () => { if (!hl && window.RB.scene && window.RB.anim) hl = createHL(window.RB.scene, window.RB.anim); return hl; };
  const pick = (o) => (o ? o[lang() === 'en' ? 'en' : 'vi'] : '');

  function render() {
    bRun.textContent = tr('Chạy bước này', 'Run this step'); bSkip.textContent = tr('Bước tiếp', 'Next step');
    bSkip.setAttribute('aria-label', tr('Chạy nhanh bước này rồi sang bước tiếp', 'Run this step fast, then go to the next one'));
    if (!cur) { stepEl.textContent = ''; mvEl.textContent = ''; sayEl.textContent = tr('Khối này chưa hợp lệ nên chưa gợi ý được.', 'This cube is not valid, so no hint yet.'); }
    else {
      const n = cur.done ? 7 : cur.step;
      segs.forEach((s, i) => { s.className = i < n - (cur.done ? 0 : 1) ? 'done' : i === n - 1 ? 'now' : ''; });
      prog.setAttribute('aria-valuenow', String(n));
        prog.setAttribute('aria-valuetext', cur.done ? tr('Xong 7 bước', 'All 7 steps done') : tr('Bước ', 'Step ') + n + '/7: ' + pick(cur.stageName));
      stepEl.textContent = cur.done ? tr('Xong rồi!', 'Done!') : tr('Bước ', 'Step ') + n + '/7 · ' + pick(cur.stageName);
      sayEl.textContent = pick(cur.explain); mvEl.textContent = cur.done ? '' : window.RB.notation.format(cur.moves); mvEl.hidden = cur.done;
    }
    const off = busy || !cur || cur.done; bRun.disabled = off; bSkip.disabled = off;
  }
  function refresh() {
    busy = false; waiting = false; cur = window.RB.lbl ? window.RB.lbl.next(window.RB.anim.getState()) : null; render();
    const h = getHL(); if (h) { if (cur && !cur.done && shown) h.set(cur.focus); else h.clear(); }
  }
  function go(fast) {
    if (busy || !cur || cur.done) return; const P = window.RB.player;
    busy = true; waiting = true; saved = P.state().speed; if (fast) P.setSpeed(4); else if (saved > 2) P.setSpeed(1);
    const h = getHL(); if (h) h.clear(); render(); onRun(cur.moves.slice());
    if (!P.isActive()) { P.setSpeed(saved); refresh(); }
  }
  let hooked = false;   // RB.player chưa có lúc dựng tờ (createControls chạy trước): móc nghe ở lần mở đầu
  function hook() {
    if (hooked) return; hooked = true;
    window.RB.player.onChange((st) => {
      if (!waiting || !shown) return;
      if (!st.active || (!st.playing && st.n > 0 && st.pos >= st.n)) { waiting = false; window.RB.player.setSpeed(saved); refresh(); }
    });
  }
  bRun.addEventListener('click', () => go(false)); bSkip.addEventListener('click', () => go(true));
  addEventListener('rb:lang', render);
  return { show() { shown = true; hook(); if (isSolved()) { cur = null; render(); return; } refresh(); },
      hide() { shown = false; waiting = false; busy = false; if (hl) hl.clear(); }, refresh, render };
}
