/* rb-daily.js - thử thách hằng ngày (V7d): công thức xáo cố định theo NGÀY (seed từ ngày địa phương), mỗi ngày MỘT lượt chính thức bấm giờ trên khối ảo
 * (giờ chạy từ nước đầu tiên đến khi khối xong; đã đi nước đầu mà bỏ dở = DNF, không làm lại được). Lưu máy 'rb-daily' = { 'YYYY-MM-DD': { st:'start'|'done'|'dnf', r? } }.
 * Core (UMD, chạy được trong Node): RB.daily = { dayKey(date), scrambleFor(day) -> mảng 20 nước, get(day), streak(today) -> số ngày liền xong, list() }.
 * Giao diện: RB.daily.open() mở màn thử thách; phát sự kiện 'rb:daily-done' {detail:{day, r, streak}}. */
(function (root, factory) {
  var node = typeof module === 'object' && module.exports, api = factory(node ? require('./rb-stats.js') : root.RB.stats);
  if (node) module.exports = api; else { root.RB = root.RB || {}; root.RB.daily = api; if (api.boot) api.boot(root); }
})(typeof self !== 'undefined' ? self : this, function (T) {
  var KEY = 'rb-daily';
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function seed(str) {   // xmur3
    var h = 1779033703 ^ str.length, i;
    for (i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^ (h >>> 16)) >>> 0;
  }
  function rng(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function scrambleFor(day) { return T.scramble(20, rng(seed('rubik-daily-' + day))); }
  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function write(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* bỏ qua */ } }
  function prev(day) { var p = day.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2] - 1); return dayKey(d); }
  function streak(today, data) {
    data = data || read(); var d = today || dayKey(), n = 0;
    if (!data[d] || data[d].st !== 'done') d = prev(d);
    while (data[d] && data[d].st === 'done') { n++; d = prev(d); }
    return n;
  }
  return { dayKey: dayKey, scrambleFor: scrambleFor, get: function (d) { return read()[d] || null; }, set: function (d, v) { var x = read(); x[d] = v; write(x); }, streak: streak,
    list: function () { var x = read(); return Object.keys(x).sort().reverse().map(function (k) { return { day: k, v: x[k] }; }); }, boot: typeof document === 'undefined' ? null : boot };

  function boot(win) {
    var RB = win.RB, api = RB.daily, P = RB.panel, t = function (a, b) { return RB.tt(a, b); }, esc = function (s) { return P.esc(s); };
    function tile(l, v) { return '<div><span>' + esc(l) + '</span><b>' + esc(v) + '</b></div>'; }
    function dots(today) {
      var d = today, out = [], i, v;
      for (i = 0; i < 7; i++) { v = api.get(d); out.unshift('<i class="' + (v && v.st === 'done' ? 'on' : v && v.st === 'dnf' ? 'bad' : '') + '" title="' + d + '"></i>'); d = prev(d); }
      return '<div class="rba-days" role="img" aria-label="' + esc(t('7 ngày gần nhất', 'Last 7 days')) + '">' + out.join('') + '</div>';
    }
    function start(day) {
      var scr = api.scrambleFor(day);
      RB.rec.run({ kind: 'daily', scramble: scr, label: t('Thử thách ngày', 'Daily challenge'),
        onStart: function () { api.set(day, { st: 'start' }); },
        onCancel: function (started) { if (started) { api.set(day, { st: 'dnf' }); P.toast('Lượt hôm nay tính là DNF', 'Today\'s attempt counts as DNF'); } },
        onDone: function (r) {
          api.set(day, { st: 'done', r: r });
          dispatchEvent(new CustomEvent('rb:daily-done', { detail: { day: day, r: r, streak: api.streak(day) } }));
          if (RB.analyzeUI) RB.analyzeUI.result(r);
        } });
    }
    function open() {
      var day = api.dayKey();
      P.open({ mode: 'page', cls: 'rba-dl', title: function () { return t('Thử thách hằng ngày', 'Daily challenge'); }, render: function (body, ctl) {
        var v = api.get(day), sk = api.streak(day), r = v && v.r, scr = api.scrambleFor(day);
        body.innerHTML = '<div class="rba-sum">' + tile(t('Hôm nay', 'Today'), day.slice(5).replace('-', '/')) + tile(t('Chuỗi ngày', 'Day streak'), String(sk)) +
          tile(t('Kết quả', 'Result'), r ? P.fmt(r.total) + 's' : v && v.st !== 'done' ? 'DNF' : '-') + '</div>' + dots(day) +
          '<h3 class="rba-h">' + esc(t('Công thức hôm nay', 'Today\'s scramble')) + '</h3><p class="rba-seq big">' + esc(scr.join(' ')) + '</p>' +
          '<p class="rba-note">' + esc(t('Mỗi ngày một lượt chính thức, ai cũng cùng một công thức. Giờ chạy từ nước đi đầu tiên đến khi khối xong; bỏ dở sau khi đã đi nước đầu là DNF.',
            'One official attempt a day, with the same scramble for everyone. The clock runs from your first move until the cube is solved; quitting after the first move is a DNF.')) + '</p>';
        var a = document.createElement('div'); a.className = 'rba-acts';
        if (!v) a.innerHTML = '<button type="button" class="rba-btn pri" data-a="go">' + P.icon('cal') + '<span>' + esc(t('Bắt đầu lượt hôm nay', 'Start today\'s attempt')) + '</span></button>';
        else if (r) a.innerHTML = '<button type="button" class="rba-btn pri" data-a="an">' + P.icon('chart') + '<span>' + esc(t('Phân tích', 'Analyze')) + '</span></button>' +
          '<button type="button" class="rba-btn" data-a="rp">' + P.icon('play') + '<span>' + esc(t('Xem lại', 'Replay')) + '</span></button>' +
          '<button type="button" class="rba-btn" data-a="sh">' + P.icon('share') + '<span>' + esc(t('Chia sẻ', 'Share')) + '</span></button>';
        else a.innerHTML = '<p class="rba-note">' + esc(t('Lượt hôm nay đã dùng. Hẹn bạn ngày mai!', 'Today\'s attempt is used. See you tomorrow!')) + '</p>';
        a.addEventListener('click', function (e) {
          var b = e.target.closest('[data-a]'); if (!b) return;
          if (b.dataset.a === 'go') start(day); else if (b.dataset.a === 'an') RB.analyzeUI.open(r); else if (b.dataset.a === 'rp') RB.rec.replay(r); else RB.share.share(r);
        });
        body.appendChild(a);
      } });
    }
    api.open = open;
  }
});
