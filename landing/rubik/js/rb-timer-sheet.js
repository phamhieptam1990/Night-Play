/* rb-timer-sheet.js - sheet LỊCH SỬ kiểu iOS của tab Hẹn giờ: tay nắm kéo 2 nấc (vừa/cao), kéo xuống để đóng; biểu đồ đường các lần gần nhất;
 * mỗi dòng vuốt trái (hoặc chạm / Enter) để hiện +2 · DNF · Xoá.
 * API: RB.timerSheet(host, { list() -> mảng lần giải, mutate(i, 'p2'|'dnf'|'del'), clearAll(), onClose() }) -> { open(), close(), isOpen(), refresh() }. */
(function () {
  var RB = window.RB = window.RB || {}, T = RB.stats, t = function (a, b) { return RB.tt(a, b); }, esc = RB.tEsc;
  RB.timerSheet = function (host, api) {
    var el = document.createElement('div'), isOpen = false, tall = false, openRow = null, drag = null;
    el.className = 'rbt-sheet'; el.hidden = true;
    host.appendChild(el);
    function chart(list) {
      var v = list.slice(-30).map(T.eff).map(function (x) { return x === Infinity ? null : x / 1000; }), ok = v.filter(function (x) { return x !== null; });
      if (ok.length < 2) return '';
      var lo = Math.min.apply(null, ok), hi = Math.max.apply(null, ok), W = 300, H = 70, n = v.length, pts = [], dots = '', i, x, y, last;
      for (i = 0; i < n; i++) {
        if (v[i] === null) continue;
        x = n === 1 ? W / 2 : 6 + (W - 12) * i / (n - 1); y = 8 + (H - 16) * (hi === lo ? .5 : (v[i] - lo) / (hi - lo)); pts.push(x.toFixed(1) + ',' + y.toFixed(1)); last = [x, y];
      }
      dots = '<circle cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="4.5" class="rbt-ch-dot"/>';
      return '<svg class="rbt-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' +
        esc(t('Biểu đồ ' + n + ' lần gần nhất, từ ', 'Chart of the last ' + n + ' solves, from ') +
        T.fmt(ok[0] * 1000) + t(' đến ', ' to ') + T.fmt(ok[ok.length - 1] * 1000)) + '"><polyline points="' + pts.join(' ') + '" class="rbt-ch-line"/>' + dots + '</svg>';
    }
    function row(e, i, list) {
      var a5 = T.avg(list, 5, i), n = i + 1, p2 = e.p === 2, dnf = e.p === 'dnf';
      return '<li class="rbt-row" data-i="' + i + '"><div class="rbt-act">' +
        '<button type="button" class="rbt-ab" data-act="p2" aria-pressed="' + p2 + '" aria-label="' + esc(t('Cộng 2 giây cho lần ' + n, 'Add 2 seconds to solve ' + n)) + '">+2</button>' +
        '<button type="button" class="rbt-ab" data-act="dnf" aria-pressed="' + dnf + '" aria-label="' + esc(t('Đánh dấu DNF cho lần ' + n, 'Mark solve ' + n + ' as DNF')) + '">DNF</button>' +
        '<button type="button" class="rbt-ab rbt-ab-del" data-act="del" aria-label="' + esc(t('Xoá lần ' + n, 'Delete solve ' + n)) + '">' + esc(t('Xoá', 'Delete')) + '</button></div>' +
        '<div class="rbt-fg" tabindex="0" role="button" aria-expanded="false" aria-label="' +
        esc(t('Lần ' + n + ': ', 'Solve ' + n + ': ') + T.fmtEntry(e) + t('. Chạm để sửa', '. Tap to edit')) + '">' +
        '<span class="rbt-n">' + n + '</span><span class="rbt-v' + (dnf ? ' dnf' : '') + '">' + T.fmtEntry(e) + '</span>' +
        '<span class="rbt-a">' + (a5 === null ? '' : 'ao5 ' + T.fmt(a5)) + '</span></div></li>';
    }
    function sum(s) {
      var c = function (l, v) { return '<div><span>' + l + '</span><b>' + T.fmt(v) + '</b></div>'; };
      return c(t('Tốt nhất', 'Best'), s.pb) + c(t('Ao5 tốt nhất', 'Best Ao5'), s.bestAo5) + c(t('Ao12 tốt nhất', 'Best Ao12'), s.bestAo12) + c(t('Trung bình', 'Mean'), s.mean);
    }
    function render() {
      var list = api.list(), s = T.summary(list), rows = list.map(function (e, i) { return row(e, i, list); }).reverse().join('');
      el.innerHTML = '<div class="rbt-back" data-close></div><div class="rbt-panel" role="dialog" aria-modal="true" aria-labelledby="rbt-sh-title">' +
        '<button type="button" class="rbt-grab" aria-label="' + esc(t('Kéo lên để mở rộng, kéo xuống để đóng', 'Drag up to expand, down to close')) + '"><i></i></button>' +
        '<div class="rbt-sh-head"><h3 id="rbt-sh-title">' + esc(t('Lịch sử', 'History')) + ' <small>' + list.length + '</small></h3>' +
        '<button type="button" class="rbt-sh-x" data-close>' + esc(t('Xong', 'Done')) + '</button></div>' +
        '<div class="rbt-sh-body">' + chart(list) + '<div class="rbt-sum">' + sum(s) + '</div>' + (RB.hub ? RB.hub.linksHtml() : '') +
        '<ol class="rbt-rows">' + (rows || '<li class="rbt-empty">' + esc(t('Chưa có lần giải nào.', 'No solves yet.')) + '</li>') + '</ol>' +
        (list.length ? '<button type="button" class="rbt-clear" data-clear>' + esc(t('Xoá tất cả', 'Delete all')) + '</button>' : '') + '</div></div>';
      el.classList.toggle('tall', tall); openRow = null;
    }
    function setRow(li, v) {
      if (openRow && openRow !== li) setRow(openRow, false);
      li.classList.toggle('open', v); li.querySelector('.rbt-fg').setAttribute('aria-expanded', String(v)); li.querySelector('.rbt-fg').style.transform = '';
      openRow = v ? li : (openRow === li ? null : openRow);
    }
    function open() { render(); isOpen = true; el.hidden = false; var g = el.querySelector('.rbt-grab'); if (g) g.focus(); }
    function close() { if (!isOpen) return; isOpen = false; el.hidden = true; api.onClose(); }
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-act]'), li = ev.target.closest('.rbt-row');
      if (ev.target.closest('[data-close]')) { close(); return; }
      var hb = ev.target.closest('[data-go]'); if (hb && RB.hub) { close(); RB.hub.go(hb.dataset.go); return; }
      if (ev.target.closest('[data-clear]')) { api.clearAll(function () { render(); }); return; }
      if (b && li) { api.mutate(+li.dataset.i, b.dataset.act); render(); return; }
      if (ev.target.closest('.rbt-grab') && !el.dataset.swiped) { tall = !tall; el.classList.toggle('tall', tall); return; }
      if (ev.target.closest('.rbt-fg') && li && !el.dataset.swiped) setRow(li, !li.classList.contains('open'));
    });
    el.addEventListener('keydown', function (ev) {
      if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList.contains('rbt-fg')) { ev.preventDefault();
        setRow(ev.target.parentNode, !ev.target.parentNode.classList.contains('open')); }
    });
    addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && isOpen) close(); });
    /* kéo: tay nắm/đầu sheet (dọc) và vuốt ngang trên dòng */
    el.addEventListener('pointerdown', function (ev) {
      var fg = ev.target.closest('.rbt-fg'), hd = ev.target.closest('.rbt-grab, .rbt-sh-head');
      if (ev.target.closest('button:not(.rbt-grab)') && !fg) return;
      if (fg) drag = { k: 'row', x: ev.clientX, y: ev.clientY, li: fg.parentNode, fg: fg, w: fg.previousSibling.offsetWidth, moved: false, was: fg.parentNode.classList.contains('open') };
      else if (hd) drag = { k: 'sheet', y: ev.clientY, moved: false, panel: el.querySelector('.rbt-panel') };
    });
    addEventListener('pointermove', function (ev) {
      if (!drag) return;
      var dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
      if (drag.k === 'row') {
        if (!drag.moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { drag.moved = true; drag.fg.classList.add('drag'); drag.li.classList.add('sw');
          try { drag.fg.setPointerCapture(ev.pointerId); } catch (e) { /* bỏ qua */ } }
        if (drag.moved) drag.fg.style.transform = 'translateX(' + Math.max(-drag.w, Math.min(0, (drag.was ? -drag.w : 0) + dx)) + 'px)';
      } else if (Math.abs(dy) > 6) { drag.moved = true; drag.panel.classList.add('drag'); drag.panel.style.transform = 'translateY(' + Math.max(0, dy) + 'px)'; drag.dy = dy; }
    });
    function end() {
      if (!drag) return;
      var d = drag; drag = null;
      if (d.k === 'row' && d.moved) {
        d.fg.classList.remove('drag'); d.li.classList.remove('sw'); var cur = d.fg.getBoundingClientRect().left - d.li.getBoundingClientRect().left;
        el.dataset.swiped = '1'; setTimeout(function () { delete el.dataset.swiped; }, 60); setRow(d.li, cur < -d.w * .45);
      } else if (d.k === 'sheet' && d.moved) {
        d.panel.classList.remove('drag'); d.panel.style.transform = '';
        if (d.dy > 0) { if (tall && d.dy <= 200) { if (d.dy > 60) { tall = false; el.classList.remove('tall'); } } else if (d.dy > (tall ? 200 : 90)) close(); }
        else if (d.dy < -40) { tall = true; el.classList.add('tall'); }
        el.dataset.swiped = '1'; setTimeout(function () { delete el.dataset.swiped; }, 60);
      }
    }
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    return { open: open, close: close, isOpen: function () { return isOpen; }, refresh: function () { if (isOpen) render(); } };
  };
})();
