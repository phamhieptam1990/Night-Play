/* rb-timer-menu.js - menu thả xuống kiểu iOS (nút ⋯ ở đầu tab Hẹn giờ): hàng 44px, tích ✓ cho mục bật, mục nguy hiểm màu đỏ.
 * API: RB.timerMenu(host, btn, items) -> { open(), close(), isOpen() }; items() trả mảng { label, icon, checked?, danger?, run() } mỗi lần mở. Đóng khi chạm ngoài / Esc. */
(function () {
  var RB = window.RB = window.RB || {};
  RB.timerMenu = function (host, btn, items) {
    var el = document.createElement('div'), on = false, cur = [];
    el.className = 'rbt-menu'; el.hidden = true; el.setAttribute('role', 'menu'); host.appendChild(el);
    function open() {
      cur = items(); on = true; el.hidden = false; btn.setAttribute('aria-expanded', 'true');
      el.innerHTML = cur.map(function (m, i) {
        return '<button type="button" role="menuitem' + (m.checked === undefined ? '' : 'checkbox" aria-checked="' + m.checked) +
          '" class="rbt-mi' + (m.danger ? ' danger' : '') + '" data-i="' + i + '">' +
          '<span>' + RB.tEsc(m.label) + '</span>' + (m.checked ? RB.tIcon('check') : RB.tIcon(m.icon)) + '</button>';
      }).join('');
      el.querySelector('button').focus();
    }
    function close(back) { if (!on) return; on = false; el.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (back) btn.focus(); }
    btn.addEventListener('click', function () { if (on) close(true); else open(); });
    el.addEventListener('click', function (ev) { var b = ev.target.closest('.rbt-mi'); if (!b) return; var m = cur[+b.dataset.i]; close(true); m.run(); });
    el.addEventListener('keydown', function (ev) {
      var bs = [].slice.call(el.querySelectorAll('button')), i = bs.indexOf(document.activeElement);
      if (ev.key === 'ArrowDown') { ev.preventDefault(); bs[(i + 1) % bs.length].focus(); } else if (ev.key === 'ArrowUp') { ev.preventDefault(); bs[(i + bs.length - 1) % bs.length].focus();
        }
    });
    addEventListener('keydown', function (ev) { if (ev.key === 'Escape') close(true); });
    addEventListener('pointerdown', function (ev) { if (on && !el.contains(ev.target) && !btn.contains(ev.target)) close(); }, true);
    return { open: open, close: close, isOpen: function () { return on; } };
  };
})();
