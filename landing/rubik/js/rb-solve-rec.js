/* rb-solve-rec.js - ghi lời giải ẩn trên khối ảo (V7): chuỗi nước + mốc thời gian, lưu máy 'rb-recs' (30 gần nhất), phát lại, phiên có chấm giờ.
 * Hai cách ghi: (1) tự động sau nút Xáo (nước nguồn 'scramble' = công thức xáo; nước 'user' đầu tiên bắt đầu bấm giờ; khối xong = dừng; Hoàn tác/Giải giúp/đặt lại = bỏ ghi);
 * (2) phiên chủ động run({ kind:'timer'|'daily'|'cross', scramble, target:'solved'|'cross', label, onStart, onDone(r), onCancel(started) }): đặt khối theo công thức, sang tab Chơi, HUD giờ.
 * Nguồn nước: RB.anim.on('commit') + sự kiện 'rb:user-move' (lấy mốc lúc nhập). Chỉ nghe sự kiện, không sửa tệp điều khiển.
 * API: RB.rec = { run(opts), cancel(), active(), recent(), list(), get(id), replay(r), put(r), remove(id) }. r = { id, kind, scr (chuỗi), m (chuỗi nước), w:[ms mỗi nước], total, d }.
 * Sự kiện window: 'rb:rec-done' {detail:r} (xong khối). Khối xong có pháo giấy RB.fx và thẻ kết quả RB.analyzeUI.result(r) nếu kind='free'. */
(function () {
  var RB = window.RB = window.RB || {}, KEY = 'rb-recs', S, N, A, sess = null, pas = { scr: null, moves: [], ts: [], t0: 0, done: false }, lastUM = null, own = false, hud = null, hudT = 0;
  var t = function (a, b) { return RB.tt(a, b); }, anim = null;
  function E() { return RB.dim.eng(); }   // bộ trạng thái đúng cỡ khối đang chơi (2..5)
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save(l) { try { localStorage.setItem(KEY, JSON.stringify(l.slice(-30))); } catch (e) { /* đầy bộ nhớ: bỏ qua */ } }
  function put(r) { var l = load().filter(function (x) { return x.id !== r.id; }); l.push(r); save(l); return r; }
  function mono(ts) { for (var i = 1; i < ts.length; i++) if (ts[i] < ts[i - 1]) ts[i] = ts[i - 1]; return ts; }
  function crossDone(st) { var f = A.faceOfColour(st, RB.home.colour('D')); return !!f && A.crossSolved(st, f); }

  function feed(s, c) {   // thêm một nước đã commit; trả true khi đạt mục tiêu
    var now = performance.now(), tm = lastUM && lastUM.m === c.move && now - lastUM.t < 1500 ? lastUM.t : now - 110;
    if (!s.moves.length) { s.t0 = tm; if (s.onStart) s.onStart(); }
    s.moves.push(c.move); s.ts.push(Math.max(0, Math.round(tm - s.t0)));
    return (s.target === 'cross' ? crossDone(c.state) : E().isSolved(c.state)) && s.moves.length > 0;
  }
  function make(s, kind) {
    var total = Math.round(performance.now() - s.t0);
    return { id: Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), kind: kind, scr: s.scr.join(' '), m: s.moves.join(' '), w: mono(s.ts.slice()), total: total,
      d: Date.now(), n: RB.dim.get() };
  }
  function finish(s, kind) {
    var r = make(s, kind);
    if (kind !== 'cross') put(r);
    dispatchEvent(new CustomEvent('rb:rec-done', { detail: r }));
    if (kind !== 'cross' && RB.fx && RB.fx.confetti) RB.fx.confetti();
    return r;
  }
  function onCommit(c) {
    if (sess) {
      if (c.source !== 'user') { if (['undo', 'redo', 'player', 'solve', 'lesson', 'drill'].indexOf(c.source) >= 0) cancel(); return; }
      if (feed(sess, c)) {
        var s = sess, r; sess = null; hideHud(); r = finish(s, s.kind); if (s.onDone) s.onDone(r);
      }
      return;
    }
    if (c.source === 'scramble') {
      if (!pas.scr || pas.moves.length || pas.done) pas = { scr: [], moves: [], ts: [], t0: 0, done: false };
      pas.scr.push(c.move); return;
    }
    if (!pas.scr || pas.done) return;
    if (c.source !== 'user') { pas = { scr: null, moves: [], ts: [], t0: 0, done: false }; return; }
    pas.target = 'solved';
    if (feed(pas, c)) {
      pas.done = true;
      if (pas.scr.length >= 8 && pas.moves.length >= 3) { var r = finish(pas, 'free'); if (RB.dim.is3() && RB.analyzeUI && RB.analyzeUI.result) RB.analyzeUI.result(r); }
    }
  }
  function ready() {
    anim = RB.anim; S = RB.state; N = RB.notation; A = RB.analyze;
    anim.on('commit', onCommit);
    addEventListener('rb:user-move', function (e) { lastUM = { m: e.detail.move, t: e.detail.t }; });
    addEventListener('rb:state-set', function () { if (!own) pas = { scr: null, moves: [], ts: [], t0: 0, done: false }; });
    new MutationObserver(function () { if (sess && document.body.dataset.tab !== 'choi') cancel(); }).observe(document.body, { attributes: true, attributeFilter: ['data-tab'] });
  }
  /* HUD giờ */
  function showHud(s) {
    if (!hud) {
      hud = document.createElement('div'); hud.className = 'rba-hud'; hud.setAttribute('role', 'timer');
      hud.innerHTML = '<span class="rba-hk"></span><b class="rba-ht">0.00</b><button type="button" class="rba-hx">' + RB.panel.icon('x') + '</button>';
      hud.querySelector('.rba-hx').addEventListener('click', function () { cancel(); });
      document.body.appendChild(hud);
    }
    hud.hidden = false; hud.querySelector('.rba-hk').textContent = s.label; hud.querySelector('.rba-hx').setAttribute('aria-label', t('Huỷ lượt này', 'Cancel this attempt'));
    clearInterval(hudT); hudT = setInterval(tick, 80); tick();
  }
  function tick() {
    if (!hud || !sess) return;
    var el = hud.querySelector('.rba-ht'), n = sess.moves.length;
    el.textContent = n ? RB.panel.fmt(performance.now() - sess.t0) + (sess.target === 'cross' ? ' · ' + A.metric(sess.moves) + ' ' + t('nước', 'moves') : '') : t('Đi nước đầu', 'Make a move');
    hud.classList.toggle('wait', !n);
  }
  function hideHud() { clearInterval(hudT); if (hud) hud.hidden = true; }
  function cancel() {
    if (!sess) return; var s = sess; sess = null; hideHud(); if (s.onCancel) s.onCancel(s.moves.length > 0);
  }
  function idle() { return new Promise(function (res) { var n = 0; (function w() { if (!anim.isBusy() && !anim.pending() || n++ > 50) res(); else setTimeout(w, 30); })(); }); }
  function setCube(scrStr) {
    if (RB.player && RB.player.isActive()) RB.player.close();
    if (anim.clear) anim.clear();
    return idle().then(function () { own = true; anim.setState(RB.home.apply(scrStr, E())); dispatchEvent(new CustomEvent('rb:state-set', { detail: {} })); own = false; });
  }
  function run(o) {
    if (!anim) return; cancel(); pas = { scr: null, moves: [], ts: [], t0: 0, done: false };
    var s = { kind: o.kind, scr: N.parse(o.scramble), target: o.target || 'solved', label: o.label || '', moves: [], ts: [], t0: 0, onStart: o.onStart, onDone: o.onDone,
      onCancel: o.onCancel };
    sess = s; RB.panel.close(); if (RB.ui) RB.ui.select('choi');
    setCube(s.scr.join(' ')).then(function () { if (sess === s) showHud(s); });
  }
  function replay(r) {
    if (!anim) return; cancel(); RB.panel.close(); if (RB.ui) RB.ui.select('choi');
    var mv = N.parse(r.m), str = '', ph;
    if ((r.n || 3) === 3) {
      ph = A.phases(r.scr, mv, r.w || [], r.total);
      str = ph.rows.filter(function (x) { return x.to > x.from; }).map(function (x) { return '(' + N.format(mv.slice(x.from, x.to)) + ')'; }).join(' ');
    }
    setCube(r.scr).then(function () { return new Promise(function (res) { setTimeout(res, 350); }); }).then(function () { RB.player.load(str || r.m, { autoplay: true, label: t('Lời giải',
      'Solution') }); });
  }
  RB.rec = { run: run, cancel: cancel, active: function () { return !!sess; }, list: load, put: put, replay: replay, setCube: setCube,
    recent: function () { return load().filter(function (r) { return r.kind !== 'cross' && (r.n || 3) === RB.dim.get(); }).reverse(); },
    get: function (id) { return load().filter(function (r) { return r.id === id; })[0] || null; },
    remove: function (id) { save(load().filter(function (r) { return r.id !== id; })); } };
  addEventListener('rb:lang', function () { if (sess && hud && !hud.hidden) { hud.querySelector('.rba-hx').setAttribute('aria-label', t('Huỷ lượt này', 'Cancel this attempt')); tick(); } });
  (function wait(n) { if (RB.anim && RB.state && RB.analyze && RB.panel) ready(); else if (n < 200) setTimeout(function () { wait(n + 1); }, 50); })(0);
})();
