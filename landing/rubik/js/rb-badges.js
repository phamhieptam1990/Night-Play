/* rb-badges.js - huy hiệu + chuỗi ngày luyện (V14). Lưu máy: 'rb-badges' = { u:{id: epoch ms}, init:1 }, 'rb-days' = ['YYYY-MM-DD', ...] (≤400 ngày có luyện).
 * Đọc nguồn có sẵn: 'rb-times' (Hẹn giờ), 'rb-recs' (lời giải ảo), 'rb-alg-stats' (thuộc công thức) + js/data/algs.json, 'rb-bld-v1' (bịt mắt), 'rb-cross', 'rb-daily'.
 * Lần chạy đầu mở lặng các huy hiệu đã đủ điều kiện (không pháo cho dữ liệu cũ). Sau đó mỗi sự kiện 'rb:rec-done' / 'rb:timer-solve' / 'rb:daily-done' / 'rb:cross-done',
 * và khi đổi tab, kiểm lại; huy hiệu mới -> linh vật Rubi chúc mừng (bong bóng, RB.fx.confetti nếu đang ở tab Chơi); chạm bong bóng mở màn huy hiệu.
 * API: RB.badges = { DEFS, check(celebrate) -> Promise<mảng id mới>, unlocked(), count(), total(), streak(), touch(), ctx() -> Promise<số liệu> }. Giao diện: rb-badges-ui.js. */
(function () {
  var RB = window.RB = window.RB || {}, KB = 'rb-badges', KD = 'rb-days', t = function (a, b) { return RB.tt(a, b); }, algs = null, busy = null, queue = [], celT = 0, cel = null;
  var base = ''; try { base = document.currentScript.src.replace(/[^\/]*$/, ''); } catch (e) { base = ''; }
  function jget(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } }
  function dayKey(d) { return RB.daily ? RB.daily.dayKey(d) : d.toISOString().slice(0, 10); }
  function touch() { var a = jget(KD, []), k = dayKey(new Date()); if (a.indexOf(k) < 0) { a.push(k); jset(KD, a.slice(-400)); } }
  function streak() {
    var a = jget(KD, []), d = new Date(), n = 0;
    if (a.indexOf(dayKey(d)) < 0) d.setDate(d.getDate() - 1);
    while (a.indexOf(dayKey(d)) >= 0) { n++; d.setDate(d.getDate() - 1); }
    return RB.journey ? RB.journey.current().n : n;   // có ngày nghỉ mỗi tuần (rb-journey.js)
  }
  var DEFS = [
    { id: 'first', tier: 1, vi: ['Lần giải đầu tiên', 'Giải xong một khối'], en: ['First solve', 'Finish one solve'], ok: function (c) { return c.n >= 1; } },
    { id: 'sub60', tier: 2, vi: ['Dưới 60 giây', 'Giải khối trong dưới 60 giây'], en: ['Under 60 seconds', 'Solve in under 60 seconds'], ok: function (c) { return c.best < 60000; } },
    { id: 'sub30', tier: 3, vi: ['Dưới 30 giây', 'Giải khối trong dưới 30 giây'], en: ['Under 30 seconds', 'Solve in under 30 seconds'], ok: function (c) { return c.best < 30000; } },
    { id: 'sub20', tier: 4, vi: ['Dưới 20 giây', 'Giải khối trong dưới 20 giây'], en: ['Under 20 seconds', 'Solve in under 20 seconds'], ok: function (c) { return c.best < 20000; } },
    { id: 'n10', tier: 1, vi: ['10 lần giải', 'Giải xong 10 lần'], en: ['10 solves', 'Finish 10 solves'], ok: function (c) { return c.n >= 10; } },
    { id: 'n100', tier: 3, vi: ['100 lần giải', 'Giải xong 100 lần'], en: ['100 solves', 'Finish 100 solves'], ok: function (c) { return c.n >= 100; } },
    { id: 'pll', tier: 4, vi: ['Thuộc hết PLL', 'Tự bấm xong cả 21 ca PLL'], en: ['All PLL learned', 'Drill all 21 PLL cases'],
      ok: function (c) { return c.pll.total > 0 && c.pll.known >= c.pll.total; } },
    { id: 'oll', tier: 5, vi: ['Thuộc hết OLL', 'Tự bấm xong cả 57 ca OLL'], en: ['All OLL learned', 'Drill all 57 OLL cases'],
      ok: function (c) { return c.oll.total > 0 && c.oll.known >= c.oll.total; } },
    { id: 's3', tier: 1, vi: ['Chuỗi 3 ngày', 'Luyện 3 ngày liên tiếp'], en: ['3-day streak', 'Practice 3 days in a row'], ok: function (c) { return c.streak >= 3; } },
    { id: 's7', tier: 2, vi: ['Chuỗi 7 ngày', 'Luyện 7 ngày liên tiếp'], en: ['7-day streak', 'Practice 7 days in a row'], ok: function (c) { return c.streak >= 7; } },
    { id: 's30', tier: 4, vi: ['Chuỗi 30 ngày', 'Luyện 30 ngày liên tiếp'], en: ['30-day streak', 'Practice 30 days in a row'], ok: function (c) { return c.streak >= 30; } },
    { id: 'bld', tier: 5, vi: ['Bịt mắt lần đầu', 'Giải bịt mắt thành công'], en: ['First blindfold solve', 'Finish a blindfold solve'], ok: function (c) { return c.bld >= 1; } },
    { id: 'cross', tier: 2, vi: ['Chữ thập tối ưu', 'Làm chữ thập đúng số nước ít nhất'], en: ['Optimal cross', 'Build a cross in the fewest moves'], ok: function (c) {
      return c.crossOpt >= 1; } },
    { id: 'cross10', tier: 3, vi: ['Thợ chữ thập', '10 chữ thập tối ưu'], en: ['Cross master', '10 optimal crosses'], ok: function (c) { return c.crossOpt >= 10; } },
    { id: 'daily', tier: 1, vi: ['Thử thách ngày đầu', 'Hoàn thành một thử thách hằng ngày'], en: ['First daily', 'Finish a daily challenge'], ok: function (c) { return c.daily >= 1; } },
    { id: 'daily3', tier: 3, vi: ['3 ngày thử thách', 'Hoàn thành thử thách 3 ngày liền'], en: ['3 dailies in a row', 'Finish the daily 3 days in a row'],
      ok: function (c) { return c.dailyStreak >= 3; } }
  ];
  /* huy hiệu gần (near = hiện ở tab Học): xong từng tầng, tự giải trọn, không gợi ý, dưới 5, 3, 2 phút */
  var FLOORS = [['Chữ thập trắng', 'White cross'], ['Tầng trắng', 'White layer'], ['Hai tầng', 'Two layers'], ['Chữ thập vàng', 'Yellow cross'], ['Mặt vàng', 'Yellow face'],
    ['Góc vàng về chỗ', 'Yellow corners'], ['Trọn bảy tầng', 'All seven floors']];
  FLOORS.forEach(function (f, i) {
    DEFS.push({ id: 'f' + (i + 1), tier: 1 + Math.floor(i / 2), near: 1, vi: [f[0], 'Học xong tầng ' + (i + 1)], en: [f[1], 'Learn floor ' + (i + 1)],
      ok: function (c) { return c.floors[i]; } });
  });
  DEFS.push({ id: 'full', tier: 3, near: 1, vi: ['Giải trọn khối', 'Đi hết 7 tầng trên một khối xáo'], en: ['Whole cube', 'All 7 floors on one scramble'],
    ok: function (c) { return c.solved.n >= 1; } });
  DEFS.push({ id: 'solo', tier: 4, near: 1, vi: ['Không cần gợi ý', 'Giải trọn khối, không hỏi lần nào'], en: ['No hints', 'Solve the whole cube without a hint'],
    ok: function (c) { return !!c.solved.solo; } });
  [5, 3, 2].forEach(function (m, i) {
    DEFS.push({ id: 'u' + m, tier: 2 + i, near: 1, vi: ['Dưới ' + m + ' phút', 'Giải khối trong dưới ' + m + ' phút'], en: ['Under ' + m + ' minutes', 'Solve in under ' + m + ' minutes'],
      ok: function (c) { return Math.min(c.best, c.solved.best || Infinity) < m * 60000; } });
  });
  function loadAlgs() {
    if (algs) return Promise.resolve(algs);
    return fetch(base + 'data/algs.json').then(function (r) { return r.json(); }).then(function (d) {
      algs = { pll: d.algs.filter(function (a) { return a.group === 'pll'; }).map(function (a) { return a.id; }), oll: d.algs.filter(function (a) { return a.group === 'oll';
        }).map(function (a) { return a.id; }) };
      return algs;
    }).catch(function () { algs = { pll: [], oll: [] }; return algs; });
  }
  function ctx() {
    return loadAlgs().then(function (A) {
      var times = RB.stats ? RB.stats.load().filter(function (e) { return e.p !== 'dnf'; }) : [],
        recs = RB.rec ? RB.rec.list().filter(function (r) { return r.kind === 'free' || r.kind === 'daily'; }) : [];
      var st = jget('rb-alg-stats', {}), bld = (jget('rb-bld-v1', {}).bld || []).filter(function (x) { return x.ok; }).length, cr = jget('rb-cross', { opt: 0 });
      var dl = RB.daily ? RB.daily.list().filter(function (x) { return x.v.st === 'done'; }).length : 0, known = function (ids) { return ids.filter(function (i) { return st[i] && st[i].best;
        }).length; };
      var best = Infinity; times.forEach(function (e) { best = Math.min(best, RB.stats.eff(e)); }); recs.forEach(function (r) { best = Math.min(best, r.total); });
      var les = jget('rb-lessons-v1', {}), solved = jget('rb-journey-v1', {}).solved || { n: 0 };
      return {
        floors: [1, 2, 3, 4, 5, 6, 7].map(function (k) { return les[k] === 2; }), solved: solved,
        n: times.length + recs.length + (solved.n || 0), best: best, streak: streak(), pll: { known: known(A.pll), total: A.pll.length }, oll: { known: known(A.oll), total: A.oll.length },
        bld: bld, crossOpt: cr.opt || 0, daily: dl, dailyStreak: RB.daily ? RB.daily.streak() : 0 };
    });
  }
  function check(celebrate) {
    if (busy) return busy;
    busy = ctx().then(function (c) {
      var d = jget(KB, { u: {}, init: 0 }), fresh = [];
      DEFS.forEach(function (b) { if (!d.u[b.id] && b.ok(c)) { d.u[b.id] = Date.now(); fresh.push(b.id); } });
      var quiet = !d.init; d.init = 1; jset(KB, d); busy = null;
      if (fresh.length && celebrate && !quiet) { queue = queue.concat(fresh); next(); dispatchEvent(new CustomEvent('rb:badge', { detail: { ids: fresh } })); }
      return quiet ? [] : fresh;
    }, function () { busy = null; return []; });
    return busy;
  }
  /* chúc mừng: Rubi + bong bóng, một huy hiệu mỗi lần */
  function next() {
    if (cel || !queue.length || !RB.mascot) return;
    if ((RB.rec && RB.rec.active())
      || document.body.classList.contains('rb-lesson') || document.querySelector('.rb-fc')) { setTimeout(next, 1500); return; }   // đang bấm giờ / đang trong bài: đợi xong
    var ids = queue.splice(0), lang = RB.i18n && RB.i18n.lang === 'en' ? 'en' : 'vi', bs = ids.map(function (id) { return DEFS.filter(function (x) { return x.id === id; })[0]; });
    var b = bs.sort(function (x, y) { return y.tier - x.tier; })[0];
    cel = document.createElement('button'); cel.type = 'button'; cel.className = 'rba-cel';
    cel.setAttribute('role', 'status');
    var m = RB.mascot.create(52), say = document.createElement('div'); say.className = 'rb-say'; RB.mascot.mood(m, 'happy');
    cel.appendChild(m); cel.insertAdjacentHTML('beforeend', '<div class="rba-cel-b"></div><div class="rba-cel-i">' + RB.badgeIcon(b.id) + '</div>');
    cel.querySelector('.rba-cel-b').appendChild(say);
    RB.mascot.bubble(say, bs.length > 1 ? t(bs.length + ' huy hiệu mới!', bs.length + ' new badges!') : t('Huy hiệu mới: ', 'New badge: ') + b[lang][0] + '!');
    cel.className += ' t' + b.tier; document.body.appendChild(cel);
    if (document.body.dataset.tab === 'choi' && RB.fx && RB.fx.confetti) RB.fx.confetti();
    RB.mascot.cheer(m);
    cel.addEventListener('click', function () { done(); if (RB.badgesUI) RB.badgesUI.open(); });
    celT = setTimeout(done, 5200);
  }
  function done() { clearTimeout(celT); if (cel) { cel.remove(); cel = null; } setTimeout(next, 400); }
  ['rb:rec-done', 'rb:timer-solve', 'rb:daily-done', 'rb:cross-done', 'rb:journey']
    .forEach(function (ev) { addEventListener(ev, function () { touch(); setTimeout(function () { check(true); }, 900); }); });
  new MutationObserver(function () { check(true); }).observe(document.body, { attributes: true, attributeFilter: ['data-tab'] });
  RB.badges = { DEFS: DEFS, check: check, ctx: ctx, touch: touch, streak: streak, unlocked: function () { return jget(KB, { u: {} }).u; },
    count: function () { return Object.keys(jget(KB, { u: {} }).u).length; }, total: function () { return DEFS.length; } };
  setTimeout(function () { check(false); }, 1800);
})();
