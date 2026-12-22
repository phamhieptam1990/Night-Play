/* rb-coach.js - V16: hướng dẫn lần đầu 4 bước (coach mark): vuốt lớp · giữ nút mắt xem mặt khuất · bàn phím xoay nhanh · Giải giúp.
 * Chỉ hiện lần đầu (localStorage 'rb-coach' = '1'), bấm Bỏ qua / Esc là tắt hẳn, xem lại ở Cài đặt > "Xem lại hướng dẫn" (RB.coach.start(true)).
 * Tôn trọng giảm chuyển động (không chạy hiệu ứng vào/ra). Không hiện khi mở link chia sẻ (#s=). API: RB.coach = { start(force), end(), active() }. */
(function () {
  var RB = window.RB = window.RB || {}, KEY = 'rb-coach', t = function (a, b) { return RB.tt ? RB.tt(a, b) : a; }, ov = null, ring, card, i = 0, steps, prevFocus;
  var seen = function () { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } };
  var mark = function () { try { localStorage.setItem(KEY, '1'); } catch (e) { /* bỏ qua */ } };
  var reduce = function () { var m = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return !!(m || (RB.scene && RB.scene.reduce) || (RB.set && RB.set.get && RB.set.get('reduce', null))); };
  function list() {
    return [
      { sel: '#rb-canvas', cube: true, ti: t('Vuốt để xoay lớp', 'Swipe to turn a layer'),
        tx: t('Kéo vào khối để xoay một lớp. Kéo ra ngoài khối để xoay cả khối; chụm hai ngón để thu phóng.',
        'Drag on the cube to turn one layer. Drag outside it to rotate the whole cube; pinch to zoom.') },
      { sel: '#rb-xray-btn', ti: t('Nút con mắt', 'The eye button'), tx: t('Giữ nút này để nhìn các mặt bị khuất phía sau; buông ra là về góc cũ.',
  'Hold this to see the hidden faces at the back; release to go back.') },
      { sel: '#rb-b-keys', ti: t('Bàn phím xoay nhanh', 'Quick-turn keypad'), tx: t('Mở bàn phím để xoay đủ 18 nước bằng hai ngón cái, như nhập công thức.',
  'Open the keypad to make all 18 moves with your thumbs, like typing an algorithm.') },
      { sel: '#rb-b-solve', ti: t('Giải giúp', 'Solve for me'), tx: t('Kẹt rồi? Bấm đây để xem gợi ý một nước hoặc cho máy giải cả khối từng bước.',
  'Stuck? Tap here for a one-move hint or let it solve the whole cube step by step.') }
    ].filter(function (s) { var e = document.querySelector(s.sel); return e && e.offsetWidth > 0; });
  }
  function rect(s) {
    var e = document.querySelector(s.sel), r = e.getBoundingClientRect(), p = s.cube ? 0 : 6;
    if (s.cube) { var w = Math.min(r.width * .7, 260), cx = r.left + r.width / 2, cy = r.top + r.height * .45; return { l: cx - w / 2, t: cy - w / 2, w: w, h: w, round: 28 }; }
    return { l: r.left - p, t: r.top - p, w: r.width + 2 * p, h: r.height + 2 * p, round: Math.min(r.width, r.height) / 2 + p };
  }
  function show() {
    var s = steps[i], r = rect(s), last = i === steps.length - 1, vh = innerHeight, above = r.t + r.h / 2 > vh * .5;
    ring.style.cssText = 'left:' + r.l + 'px;top:' + r.t + 'px;width:' + r.w + 'px;height:' + r.h + 'px;border-radius:' + r.round + 'px';
    card.style.top = above ? 'auto' : Math.min(vh - 200, r.t + r.h + 14) + 'px'; card.style.bottom = above ? Math.max(12, vh - r.t + 14) + 'px' : 'auto';
    card.innerHTML = '<p class="rb-co-n">' + (i + 1) + ' / ' + steps.length + '</p><h3 id="rb-co-t">' + s.ti + '</h3><p>' + s.tx +
  '</p><div class="rb-co-b"><button type="button" class="rb-co-skip">' +
      t('Bỏ qua', 'Skip') + '</button><button type="button" class="rb-co-next">' + (last ? t('Xong', 'Done') : t('Tiếp', 'Next')) + '</button></div>';
    card.querySelector('.rb-co-skip').addEventListener('click', end); card.querySelector('.rb-co-next').addEventListener('click', next); card.querySelector('.rb-co-next').focus();
  }
  function next() { if (i >= steps.length - 1) end(); else { i++; show(); } }
  function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); end(); } else if (e.key === 'Enter' && e.target === document.body) next(); }
  function end() {
    if (!ov) return; mark(); ov.remove(); ov = null; document.removeEventListener('keydown', onKey, true); removeEventListener('resize', onSize);
    if (prevFocus && prevFocus.focus) try { prevFocus.focus(); } catch (e) { /* bỏ qua */ }
  }
  function onSize() { if (ov) show(); }
  function start(force) {
    if (ov || (!force && seen()) || (RB.ui && document.body.dataset.tab !== 'choi')) return;
    if (force && RB.ui) RB.ui.select('choi');
    setTimeout(function () {
      steps = list(); if (!steps.length || ov) return; i = 0; prevFocus = document.activeElement;
      ov = document.createElement('div'); ov.className = 'rb-co' + (reduce() ? ' still' : ''); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-labelledby', 'rb-co-t');
      ring = document.createElement('div'); ring.className = 'rb-co-ring'; card = document.createElement('div'); card.className = 'rb-co-card';
      ov.append(ring, card); document.body.appendChild(ov); document.addEventListener('keydown', onKey, true); addEventListener('resize', onSize); show();
    }, force ? 350 : 0);
  }
  RB.coach = { start: start, end: end, active: function () { return !!ov; } };
  if (!/^#s=/.test(location.hash)) setTimeout(function () { start(false); }, 1600);
})();
