/* rb-badges-ui.js - màn Huy hiệu (V14): lưới huy chương SVG khắc nét; chưa mở thì mờ, đã mở sáng + ngày mở. Đầu màn: số đã mở, chuỗi ngày luyện.
 * API: RB.badgesUI = { open() }. Cần RB.badges, RB.badgeIcon, RB.panel. */
(function () {
  var RB = window.RB = window.RB || {}, P = RB.panel, t = function (a, b) { return RB.tt(a, b); };
  function open() {
    P.open({ mode: 'page', cls: 'rba-bd-pg', title: function () { return t('Huy hiệu', 'Badges'); }, render: function (body) {
      var u = RB.badges.unlocked(), lang = RB.i18n && RB.i18n.lang === 'en' ? 'en' : 'vi',
        fmt = new Intl.DateTimeFormat(lang === 'en' ? 'en' : 'vi-VN', { day: 'numeric', month: 'numeric' });
      body.innerHTML = '<div class="rba-sum"><div><span>' + P.esc(t('Đã mở', 'Unlocked')) + '</span><b>' + RB.badges.count() + '/' + RB.badges.total() + '</b></div>' +
        '<div><span>' + P.esc(t('Chuỗi ngày luyện', 'Practice streak')) + '</span><b>' + RB.badges.streak() + '</b></div></div><ul class="bd-grid">' +
        RB.badges.DEFS.map(function (b) {
          var on = !!u[b.id];
          return '<li class="bd t' + b.tier + (on ? ' on' : '') + '">' + RB.badgeIcon(b.id) + '<strong>' + P.esc(b[lang][0]) + '</strong><span>' + P.esc(b[lang][1]) + '</span><em>' +
            (on ? P.esc(fmt.format(new Date(u[b.id]))) : P.esc(t('Chưa mở', 'Locked'))) + '</em></li>';
        }).join('') + '</ul>';
    } });
    RB.badges.check(false);
  }
  RB.badgesUI = { open: open };
})();
