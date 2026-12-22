/* rb-cross-trainer.js - luyện chữ thập (V7c): xáo khối, người dùng làm chữ thập ở mặt đáy (màu của tâm D, xoay cả khối thoải mái), so với số nước TỐI ƯU
 * từ RB.crossCore (BFS ≤ 8 nước). Xong chữ thập thì hiện số nước của bạn / tối ưu / lời giải tối ưu và xem lại trên khối 3D.
 * Lưu máy 'rb-cross' = { n: số lượt, opt: số lượt tối ưu, best: ít thừa nước nhất }. Phát sự kiện 'rb:cross-done' {detail:{opt, extra, n}}.
 * API: RB.cross = { open(), start(), stats() }. Cần RB.rec (ghi phiên), RB.panel, RB.analyze, RB.crossCore, RB.stats (xáo). */
(function () {
  var RB = window.RB = window.RB || {}, P = RB.panel, KEY = 'rb-cross', t = function (a, b) { return RB.tt(a, b); }, esc = function (s) { return P.esc(s); };
  function stats() { try { return JSON.parse(localStorage.getItem(KEY)) || { n: 0, opt: 0, best: null }; } catch (e) { return { n: 0, opt: 0, best: null }; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* bỏ qua */ } }
  function pick() {   // công thức xáo mà chữ thập cần 4-8 nước
    var i, sc, d;
    RB.crossCore.init();
    for (i = 0; i < 60; i++) {
      sc = RB.stats.scramble(20); d = RB.crossCore.depth(RB.state.applySeq(RB.state.SOLVED, sc));
      if (d >= 4 && d <= 8) return { scr: sc, depth: d };
    }
    return { scr: sc, depth: d };
  }
  function start() {
    var p = pick(), st = RB.state.applySeq(RB.state.SOLVED, p.scr);
    RB.rec.run({ kind: 'cross', scramble: p.scr, target: 'cross', label: t('Chữ thập', 'Cross'),
      onDone: function (r) { done(r, p, st); }, onCancel: function () { RB.ui.select('gio'); } });
  }
  function done(r, p, st) {
    var mine = RB.analyze.metric(r.m), opt = RB.crossCore.solve(st) || [], extra = mine - opt.length, s = stats();
    s.n++; if (extra <= 0) s.opt++; if (s.best === null || extra < s.best) s.best = Math.max(0, extra); save(s);
    dispatchEvent(new CustomEvent('rb:cross-done', { detail: { opt: extra <= 0, extra: extra, n: s.n } }));
    P.open({ mode: 'card', cls: 'rba-res', title: function () { return extra <= 0 ? t('Chữ thập tối ưu!', 'Optimal cross!') : t('Xong chữ thập', 'Cross done'); }, render: function (body) {
      body.innerHTML = '<div class="rba-sum">' + tile(t('Bạn', 'You'), mine + ' ' + t('nước', 'moves')) + tile(t('Tối ưu', 'Optimal'), opt.length + ' ' + t('nước', 'moves')) +
        tile(t('Thời gian', 'Time'), P.fmt(r.total) + 's') + '</div><p class="rba-note">' + esc(extra <= 0 ? t('Bạn đã đi đúng số nước ít nhất có thể.', 'You used the fewest moves possible.')
        : t('Thừa ' + extra + ' nước. Lời giải tối ưu: ', extra + ' extra moves. Optimal solution: ')) + (extra <= 0 ? '' : '<b class="rba-seq">' + esc(opt.join(' ')) + '</b>') + '</p>';
      var a = document.createElement('div'); a.className = 'rba-acts';
      a.innerHTML = '<button type="button" class="rba-btn pri" data-a="again">' + P.icon('cross') + '<span>' + esc(t('Luyện tiếp', 'Next scramble')) + '</span></button>' +
        '<button type="button" class="rba-btn" data-a="opt">' + P.icon('play') + '<span>' + esc(t('Xem tối ưu', 'Show optimal')) + '</span></button>';
      a.addEventListener('click', function (e) {
        var b = e.target.closest('[data-a]'); if (!b) return;
        if (b.dataset.a === 'again') start(); else RB.rec.replay({ scr: p.scr.join(' '), m: opt.join(' '), w: [], total: 0 });
      });
      body.appendChild(a);
    } });
  }
  function tile(l, v) { return '<div><span>' + esc(l) + '</span><b>' + esc(v) + '</b></div>'; }
  function open() {
    P.open({ mode: 'page', cls: 'rba-cr', title: function () { return t('Luyện chữ thập', 'Cross trainer'); }, render: function (body, api) {
      var s = stats();
      body.innerHTML = '<div class="rba-sum">' + tile(t('Số lượt', 'Attempts'), String(s.n)) + tile(t('Tối ưu', 'Optimal'), String(s.opt)) +
        tile(t('Tỉ lệ', 'Rate'), s.n ? Math.round(s.opt * 100 / s.n) + '%' : '-') + '</div>' +
        '<p class="rba-note">' + esc(t('Khối được xáo. Hãy làm chữ thập quanh tâm D (mặt đáy, màu của tâm D) với ít nước nhất. Xoay cả khối thoải mái, chỉ nước xoay lớp được tính. ' +
          'Xong chữ thập là tự dừng và so với số nước tối ưu (tìm bằng BFS, tối đa 8 nước).',
            'The cube is scrambled. Build the cross on the D centre colour using as few moves as you can. ' +
          'Whole-cube rotations are free; only layer turns count. It stops when the cross is done and compares with the optimal count (BFS, up to 8 moves).')) + '</p>';
      var a = document.createElement('div'); a.className = 'rba-acts';
      a.innerHTML = '<button type="button" class="rba-btn pri" data-a="go">' + P.icon('cross') + '<span>' + esc(t('Bắt đầu', 'Start')) + '</span></button>';
      a.addEventListener('click', function () { start(); }); body.appendChild(a);
    } });
  }
  RB.cross = { open: open, start: start, stats: stats };
})();
