/* rb-hub.js - màn "Luyện tập & huy hiệu" (V7/V14): lối vào thử thách ngày, luyện chữ thập, huy hiệu, giải trên khối ảo, và danh sách lời giải ảo gần đây (chạm = phân tích).
 * Lối vào: nút ⋯ ở tab Hẹn giờ, dòng trong sheet thống kê (linksHtml + go) và một dòng trong tab Học (tự chèn sau khi tab dựng xong, không sửa tệp tab Học).
 * API: RB.hub = { open(), go(name: 'hub'|'daily'|'cross'|'badges'|'analyze'), linksHtml() }. */
(function () {
  var RB = window.RB = window.RB || {}, P = RB.panel, t = function (a, b) { return RB.tt(a, b); }, esc = function (s) { return P.esc(s); };
  var KIND = { free: ['Tự do', 'Free'], timer: ['Hẹn giờ', 'Timer'], daily: ['Thử thách ngày', 'Daily'] };
  function row(a, ic, title, detail) {
    return '<button type="button" class="rba-row" data-go="' + a + '"><span class="rba-ri">' + P.icon(ic) + '</span><span class="rba-rt">' + esc(title) + '</span>' +
      '<span class="rba-rd">' + esc(detail || '') + '</span><span class="rba-rc">' + P.icon('chev') + '</span></button>';
  }
  function dailyDetail() {
    var d = RB.daily.get(RB.daily.dayKey()), s = RB.daily.streak();
    return (d && d.r ? P.fmt(d.r.total) + 's' : d ? 'DNF' : t('Chưa làm', 'To do')) + (s ? ' · ' + s + t(' ngày', ' d') : '');
  }
  function recRows() {
    var l = RB.rec.recent().slice(0, 10), lang = RB.i18n && RB.i18n.lang === 'en' ? 'en' : 'vi', f = new Intl.DateTimeFormat(lang === 'en' ? 'en' : 'vi-VN', { day: 'numeric',
      month: 'numeric', hour: '2-digit', minute: '2-digit' });
    if (!l.length) return '<p class="rba-note">' + esc(t('Chưa có lời giải nào. Bấm Xáo ở tab Chơi rồi tự giải, hoặc chọn "Giải trên khối ảo" trong Hẹn giờ.',
      'No solves yet. Tap Scramble on the Play tab and solve it, or pick "Solve on the virtual cube" in Timer.')) + '</p>';
    return '<div class="rba-list">' + l.map(function (r) {
      return '<button type="button" class="rba-row" data-rec="' + r.id + '"><span class="rba-rt">' + P.fmt(r.total) + 's<small>' + esc(KIND[r.kind] ? t(KIND[r.kind][0], KIND[r.kind][1]) : '') +
        '</small></span><span class="rba-rd">' + RB.analyze.metric(r.m) + ' ' + esc(t('nước', 'moves')) + ' · ' + esc(f.format(new Date(r.d))) + '</span><span class="rba-rc">' +
          P.icon('chev') + '</span></button>';
    }).join('') + '</div>';
  }
  function open() {
    P.open({ mode: 'page', cls: 'rba-hub', title: function () { return t('Luyện tập & huy hiệu', 'Practice & badges'); }, render: function (body) {
      var cs = RB.cross.stats();
      body.innerHTML = '<div class="rba-list">' + row('daily', 'cal', t('Thử thách hằng ngày', 'Daily challenge'), dailyDetail()) +
        row('cross', 'cross', t('Luyện chữ thập', 'Cross trainer'), cs.n ? cs.opt + '/' + cs.n + t(' tối ưu', ' optimal') : '') +
        row('virtual', 'cube', t('Giải trên khối ảo', 'Solve on the virtual cube'), t('Bấm giờ', 'Timed')) +
        row('badges', 'trophy', t('Huy hiệu', 'Badges'), RB.badges.count() + '/' + RB.badges.total()) + '</div>' +
        '<h3 class="rba-h">' + esc(t('Lời giải gần đây', 'Recent solves')) + '</h3>' + recRows();
      RB.badges.check(false);
    } }).el.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]'), r = e.target.closest('[data-rec]');
      if (g) go(g.dataset.go); else if (r) { var x = RB.rec.get(r.dataset.rec); if (x) RB.analyzeUI.open(x); }
    });
  }
  function go(n) {
    if (n === 'daily') RB.daily.open(); else if (n === 'cross') RB.cross.open(); else if (n === 'badges') RB.badgesUI.open();
    else if (n === 'virtual') { P.close(); if (RB.timer && RB.timer.virtualSolve) { RB.ui.select('gio'); RB.timer.virtualSolve(); } else RB.ui.select('choi'); } else open();
  }
  function linksHtml() {
    return '<div class="rba-links">' + row('analyze', 'chart', t('Phân tích lời giải', 'Solve analysis'), t('Theo pha CFOP', 'CFOP phases')) +
      row('badges', 'trophy', t('Huy hiệu', 'Badges'), RB.badges.count() + '/' + RB.badges.total()) + '</div>';
  }
  /* dòng lối vào trong tab Học: chèn giữa phần đầu và thanh chuyển mục khi tab đã dựng */
  function mountHoc() {
    var root = document.getElementById('rb-screen-hoc'); if (!root) return;
    function ensure() {
      var seg = root.querySelector('.rb-seg'), ent = root.querySelector('.rba-hoc');
      if (!seg || ent) return;
      ent = document.createElement('button'); ent.type = 'button'; ent.className = 'rba-hoc'; ent.dataset.go = 'hub'; draw(ent);
      ent.addEventListener('click', open); seg.parentNode.insertBefore(ent, seg.nextSibling);
    }
    function draw(ent) { ent.innerHTML = '<span class="rba-ri">' + P.icon('trophy') + '</span><span class="rba-rt">' + esc(t('Huy hiệu & luyện tập', 'Badges & practice')) +
      '</span><span class="rba-rd">' +
      RB.badges.count() + '/' + RB.badges.total() + '</span><span class="rba-rc">' + P.icon('chev') + '</span>'; }
    new MutationObserver(ensure).observe(root, { childList: true }); ensure();
    addEventListener('rb:lang', function () { var e = root.querySelector('.rba-hoc'); if (e) draw(e); });
    addEventListener('rb:badge', function () { var e = root.querySelector('.rba-hoc'); if (e) draw(e); });
    new MutationObserver(function () { var e = root.querySelector('.rba-hoc'); if (e && document.body.dataset.tab === 'hoc') draw(e); }).observe(document.body, { attributes: true,
      attributeFilter: ['data-tab'] });
  }
  RB.hub = { open: open, go: go, linksHtml: linksHtml };
  mountHoc();
})();
