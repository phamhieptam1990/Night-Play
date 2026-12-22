/* rb-panel.js - khung màn phụ dùng chung cho phân tích / hub / huy hiệu / chữ thập / thử thách ngày (V7, V12, V14). Chỉ token iOS (css/rb-analyze.css).
 * API: RB.panel = { open({ mode:'page'|'card', title: chuỗi|hàm, cls, render(body, api), onClose() }) -> { body, close(), rerender(), setTitle() }, close(), isOpen(),
 *   toast(vi, en), icon(name) -> svg, esc(s), fmt(ms) -> '12.34' | '1:05.4' }. 'page' = toàn màn hình có nút ← ; 'card' = tờ nổi dưới có nút ✕. Esc đóng; đóng xong trả tiêu điểm.
 * Vẽ lại khi đổi ngôn ngữ (sự kiện 'rb:lang'). Một lúc chỉ một khung; mở khung mới thì khung cũ đóng không trả tiêu điểm. */
(function () {
  var RB = window.RB = window.RB || {}, cur = null, toastEl = null, tt = 0;
  var P = {
    back: '<path d="M15 5l-7 7 7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', share: '<path d="M12 15V4M8 8l4-4 4 4M5 12v6.5A1.5 1.5 0 006.5 20h11a1.5 1.5 0 001.5-1.5V12"/>',
    play: '<path fill="currentColor" stroke="none" d="M8 5.2v13.6a.6.6 0 00.9.5l10.8-6.8a.6.6 0 000-1L8.9 4.7a.6.6 0 00-.9.5z"/>', chev: '<path d="M9 5l7 7-7 7"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', cross: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3z"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
      trophy: '<path d="M7 4h10v5a5 5 0 01-10 0V4zM7 6H4v1.5A3.5 3.5 0 007.5 11M17 6h3v1.5A3.5 3.5 0 0116.5 11M12 14v4M8.5 20h7"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>', cube: '<path d="M12 3l8 4.2v9.6L12 21l-8-4.2V7.2L12 3z"/><path d="M4 7.2l8 4.3 8-4.3M12 11.5V21"/>'
  };
  RB.panel = {
    icon: function (n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || '') + '</svg>'; },
    esc: function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); },
    fmt: function (ms) {
      var s = ms / 1000, m;
      if (!isFinite(s) || s < 0) return '-';
      if (s >= 60) { m = Math.floor(s / 60); return m + ':' + ('0' + (s - m * 60).toFixed(1)).slice(-4); }
      return s.toFixed(2);
    },
    isOpen: function () { return !!cur; },
    close: function () { if (cur) cur.close(); },
    toast: function (vi, en) {
      if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'rba-toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
      toastEl.textContent = RB.tt(vi, en); toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { toastEl.classList.remove('on'); }, 2400);
    },
    open: function (o) {
      if (cur) cur.close(true);
      var back = document.activeElement, el = document.createElement('div'), card = o.mode === 'card', api, body, ti;
      el.className = 'rba-ov ' + (card ? 'rba-card' : 'rba-page') + (o.cls ? ' ' + o.cls : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
      el.innerHTML = card ? '<div class="rba-scrim" data-x></div><div class="rba-cd"><div class="rba-ch"><h2 class="rba-ti"></h2><button type="button" class="rba-x" data-x>' +
        RB.panel.icon('x') + '</button></div><div class="rba-bd"></div></div>'
        : '<header class="rba-hd"><button type="button" class="rba-bk" data-x>' + RB.panel.icon('back') + '</button><h2 class="rba-ti"></h2></header><div class="rba-bd"></div>';
      document.body.appendChild(el); body = el.querySelector('.rba-bd'); ti = el.querySelector('.rba-ti');
      function title() {
        var s = typeof o.title === 'function' ? o.title() : o.title; ti.textContent = s; el.setAttribute('aria-label', s);
        el.querySelector('[data-x]:not(.rba-scrim)').setAttribute('aria-label', RB.tt(card ? 'Đóng' : 'Quay lại', card ? 'Close' : 'Back'));
      }
      function rerender() { title(); body.innerHTML = ''; if (o.render) o.render(body, api); }
      function close(quiet) {
        if (cur !== api) return; cur = null; removeEventListener('keydown', key); removeEventListener('rb:lang', rerender); el.remove();
        if (o.onClose) o.onClose(); if (!quiet && back && back.focus && document.contains(back)) try { back.focus(); } catch (e) { /* bỏ qua */ }
      }
      function key(ev) { if (ev.key === 'Escape') close(); }
      api = { body: body, el: el, close: close, rerender: rerender, setTitle: function (s) { o.title = s; title(); } };
      cur = api; addEventListener('keydown', key); addEventListener('rb:lang', rerender);
      el.addEventListener('click', function (ev) { if (ev.target.closest('[data-x]')) close(); });
      rerender();
      var f = el.querySelector('.rba-bk, .rba-x'); if (f) f.focus({ preventScroll: true });
      return api;
    }
  };
})();
