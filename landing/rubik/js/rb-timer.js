/* rb-timer.js - tab "Hẹn giờ" kiểu app bấm giờ: cả màn là vùng giữ-thả, số giờ lớn ở giữa, thẻ scramble kính mờ (kèm hình trải 6 mặt), một dòng thống kê.
 * Giữ (~0,3 s) -> đỏ -> xanh = sẵn sàng -> thả để chạy; chạm để dừng. Đang chạy = CHẾ ĐỘ TẬP TRUNG (ẩn mọi thứ, nền tối dần). Lõi tính ở rb-stats.js.
 * Phụ thuộc: rb-timer-ui.js (RB.tt, RB.tIcon), rb-scramble-net.js, rb-timer-menu.js (nút ⋯), rb-timer-sheet.js (lịch sử). Lưu localStorage 'rb-times' + 'rb-insp'. */
(function () {
  var host = document.getElementById('rb-screen-gio'); if (!host || !window.RB || !RB.stats || !RB.timerSheet) return;
  var T = RB.stats, t = RB.tt, HOLD_MS = 300, INSP = 15000;
  var list = T.load(), vrec = null, scr = [], phase = 'idle', hold = null, holdT = 0, t0 = 0, raf = 0, inspT0 = 0, inspPen = 0, ignoreUp = false, insp = true, fresh = false;
  try { insp = localStorage.getItem('rb-insp') !== '0'; } catch (e) { /* mặc định bật */ }
  var $ = function (s) { return host.querySelector(s); };
  host.innerHTML =
    '<div class="rbt-pad" id="rbt-pad" role="button" tabindex="0"></div>' +
    '<div class="rbt" id="rbt"><div class="rbt-card" id="rbt-card"><div class="rbt-scr" id="rbt-scr" role="group"></div><div class="rbt-netw" id="rbt-net"></div>' +
    '<button type="button" class="rbt-new" id="rbt-new">' + RB.tIcon('shuffle') + '</button><p class="rbt-wca" id="rbt-wca"></p></div>' +
    '<div class="rbt-mid"><div class="rbt-time" id="rbt-time" role="timer">0.00</div><div class="rbt-hint" id="rbt-hint" aria-live="polite"></div>' +
    '<div class="rbt-res" id="rbt-res" role="group"><button type="button" class="rbt-chip" data-act="p2" aria-pressed="false">+2</button>' +
    '<button type="button" class="rbt-chip" data-act="dnf" aria-pressed="false">DNF</button><button type="button" class="rbt-chip" data-act="del"></button>' +
    '<button type="button" class="rbt-chip" data-act="share"></button></div></div>' +
    '<button type="button" class="rbt-stats" id="rbt-stats" aria-haspopup="dialog"></button></div>' +
    '<button type="button" class="rbt-more" id="rbt-more" aria-haspopup="menu" aria-expanded="false">' + RB.tIcon('more') + '</button>';
  RB.sizeSeg.mount(host, { before: host.firstChild });   // bộ chọn cỡ chung đầu tab (cạnh nút ←, trái nút ⋯): giờ/thống kê/xáo theo cỡ này
  function labels() {
    var set = function (sel, k, v) { $(sel).setAttribute(k, v); };
    $('#rbt-wca').textContent = RB.home.note('wca');
    set('#rbt-pad', 'aria-label', t('Vùng bấm giờ: giữ rồi thả để bắt đầu, chạm để dừng', 'Timer area: hold then release to start, tap to stop'));
    set('#rbt-new', 'aria-label', t('Xáo công thức mới', 'New scramble')); set('#rbt-more', 'aria-label', t('Tuỳ chọn hẹn giờ', 'Timer options'));
    set('#rbt-res', 'aria-label', t('Sửa kết quả lần vừa rồi', 'Edit the last result')); set('[data-act=p2]', 'aria-label', t('Cộng 2 giây (phạt)', 'Add 2 seconds (penalty)'));
    set('[data-act=dnf]', 'aria-label', t('Không tính lần này (DNF)', 'Do not count this solve (DNF)'));
    set('[data-act=del]', 'aria-label', t('Xoá lần giải vừa rồi', 'Delete the last solve'));
    $('[data-act=del]').textContent = t('Xoá', 'Delete'); $('[data-act=share]').textContent = t('Chia sẻ', 'Share');
    set('[data-act=share]', 'aria-label', t('Chia sẻ lần giải vừa rồi', 'Share the last solve'));
  }
  var root = $('#rbt'), elScr = $('#rbt-scr'), elNet = $('#rbt-net'), pad = $('#rbt-pad'), elTime = $('#rbt-time'), elHint = $('#rbt-hint'), elRes = $('#rbt-res'), elStats = $('#rbt-stats');
  var sheet, menu, sheetOn = function () { return sheet && sheet.isOpen(); };

  function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* bỏ qua */ } }
  function newScramble() { scr = RB.dim.is3() ? T.scramble(20) : RB.dim.eng().scramble(); drawScr(); }
  function drawScr() {
    var g = '', i;
    for (i = 0; i < scr.length; i += 5) g += '<span class="rbt-g">' + scr.slice(i, i + 5).map(function (m) { return '<b>' + m + '</b>'; }).join('') + '</span>';
    elScr.innerHTML = g; elScr.setAttribute('aria-label', t('Công thức xáo: ', 'Scramble: ') + scr.join(' ')); elNet.innerHTML = RB.scrambleNet(scr);
  }
  function setPhase(p, h) {
    phase = p; hold = h || null; root.dataset.phase = p; host.dataset.phase = p; host.dataset.hold = hold || '';
    document.body.classList.toggle('rbt-focus', p === 'running' && document.body.dataset.tab === 'gio');
    document.body.classList.toggle('rbt-busy', (p !== 'idle' || !!hold) && document.body.dataset.tab === 'gio');   // quan sát / giữ tay / chạy: chạm nhầm nút nhà không rời trang
    var hints = { idle: insp ? t('Chạm để bắt đầu quan sát', 'Tap to start inspecting') : t('Giữ rồi thả để bắt đầu', 'Hold then release to start'),
      inspect: t('Quan sát. Giữ rồi thả để chạy', 'Inspecting. Hold then release to run'), running: '' };
    elHint.textContent = hold === 'wait' ? t('Giữ thêm chút nữa…', 'Keep holding…') : hold === 'ready' ? t('Thả tay để chạy', 'Release to run') : (hints[p] || '');
  }
  function setTime(s) { elTime.textContent = s; elTime.classList.toggle('long', s.length > 5); }
  function renderStats() {
    var s = T.summary(list), f = T.fmt, tip = t('Thống kê', 'Statistics');
    var sz = '<span class="rbt-szl">' + RB.dim.label() + '</span><i>·</i>';
    elStats.innerHTML = list.length ? sz + '<span>Ao5 <b>' + f(s.ao5) + '</b></span><i>·</i><span>Ao12 <b>' + f(s.ao12) + '</b></span><i>·</i><span>' + t('Tốt nhất', 'Best') + ' <b>' + f(s.pb) +
      '</b></span>'
      : sz + '<span>' + t('Chưa có lần giải', 'No solves yet') + '</span>';
    elStats.setAttribute('aria-label', tip + ' ' + RB.dim.label() + ': ' + (list.length ? 'Ao5 ' + f(s.ao5) + ', Ao12 ' + f(s.ao12) + ', ' + t('tốt nhất ', 'best ') + f(s.pb) + '. ' : '') +
       t('Mở lịch sử', 'Open history'));
  }
  function renderRes() {
    var e = list[list.length - 1], show = !!e && phase === 'idle' && fresh;
    elRes.classList.toggle('on', show); root.classList.toggle('res', show); [].forEach.call(elRes.querySelectorAll('button'), function (b) { b.tabIndex = show ? 0 : -1; });
    if (e) { $('[data-act=p2]').setAttribute('aria-pressed', String(e.p === 2)); $('[data-act=dnf]').setAttribute('aria-pressed', String(e.p === 'dnf')); }
  }
  function showLast() {
    var e = list[list.length - 1];
    setTime(e ? T.fmtEntry(e) : '0.00'); elTime.classList.toggle('dnf', !!e && e.p === 'dnf');
  }
  function commit() { T.save(list); renderStats(); if (sheet) sheet.refresh(); }
  function record(ms, pen, virt) {
    list.push({ t: ms, p: pen, s: scr.join(' '), d: Date.now() }); fresh = true; commit(); newScramble(); setPhase('idle'); showLast(); renderRes();
    if (!virt && pen !== 'dnf') dispatchEvent(new CustomEvent('rb:timer-solve', { detail: { ms: ms, p: pen } }));
  }
  function virtualSolve() {   // giải trên khối ảo: khối 3D đặt theo công thức đang hiện, giờ chạy từ nước đầu đến khi xong (rb-solve-rec.js)
    if (phase !== 'idle' || !RB.rec) return;
    var sc = scr.slice();
    RB.rec.run({ kind: 'timer', scramble: sc, label: t('Hẹn giờ', 'Timer'),
      onDone: function (r) { vrec = r; RB.ui.select('gio'); record(r.total, 0, true); },
      onCancel: function () { RB.ui.select('gio'); } });
  }

  function frame() {
    var now = performance.now();
    if (phase === 'running') { setTime(T.fmt(now - t0)); raf = requestAnimationFrame(frame); return; }
    if (phase === 'inspect') {
      var el = now - inspT0;
      if (el >= INSP + 2000) { cancelAnimationFrame(raf); record(0, 'dnf'); elHint.textContent = t('Quá 17 giây: DNF', 'Over 17 s: DNF'); return; }
      setTime(el < INSP ? String(Math.ceil((INSP - el) / 1000)) : '+2');
      elHint.textContent = el < INSP ? t('giây còn lại · giữ rồi thả để chạy', 'seconds left · hold then release to run') :
        t('Quá 15 giây: bị cộng 2 giây', 'Over 15 s: +2 s penalty');
      raf = requestAnimationFrame(frame);
    }
  }
  function startInspect() { vrec = null; inspT0 = performance.now(); fresh = false; renderRes(); elTime.classList.remove('dnf'); setPhase('inspect'); cancelAnimationFrame(raf); frame(); }
  function startRun() {
    inspPen = 0;
    if (phase === 'inspect') { var el = performance.now() - inspT0; inspPen = el >= INSP + 2000 ? 'dnf' : el >= INSP ? 2 : 0; }
    cancelAnimationFrame(raf); vrec = null; fresh = false; renderRes(); elTime.classList.remove('dnf');
    t0 = performance.now(); setPhase('running'); buzz(12); raf = requestAnimationFrame(frame);
  }
  function stopRun() { cancelAnimationFrame(raf); var ms = Math.round(performance.now() - t0); buzz(18); ignoreUp = true; record(ms, inspPen); }
  function down() {
    if (sheetOn() || menu.isOpen()) return;
    if (phase === 'running') { stopRun(); return; }
    clearTimeout(holdT); setPhase(phase, 'wait');
    holdT = setTimeout(function () { if (hold === 'wait') { setPhase(phase, 'ready'); buzz(8); } }, HOLD_MS);
  }
  function up() {
    clearTimeout(holdT);
    if (ignoreUp) { ignoreUp = false; setPhase(phase); return; }
    var h = hold; if (!h) return;
    if (h === 'ready') { startRun(); return; }
    if (phase === 'idle' && insp) { setPhase('idle'); startInspect(); return; }
    setPhase(phase);
  }
  pad.addEventListener('pointerdown', function (e) { e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } down(); });
  pad.addEventListener('pointerup', up);
  pad.addEventListener('pointercancel', function () { clearTimeout(holdT); ignoreUp = false; setPhase(phase); });
  addEventListener('keydown', function (e) {
    if (e.code !== 'Space' || document.body.dataset.tab !== 'gio' || e.repeat || sheetOn() || menu.isOpen()) return;
    if (e.target.closest && e.target.closest('button, [role=menuitem]') && e.target !== pad) return;
    e.preventDefault(); down();
  });
  addEventListener('keyup', function (e) { if (e.code === 'Space' && document.body.dataset.tab === 'gio' && !sheetOn() && hold) { e.preventDefault(); up(); } });

  function mutate(i, act) {
    var e = list[i]; if (!e) return;
    if (act === 'share') { if (RB.share) RB.share.share(vrec && vrec.scr === e.s ? vrec : { scr: e.s, m: '', w: [], total: T.eff(e) }); return; }
    if (act === 'p2') e.p = e.p === 2 ? 0 : 2; else if (act === 'dnf') e.p = e.p === 'dnf' ? 0 : 'dnf'; else if (act === 'del') list.splice(i, 1);
    if (!list.length) fresh = false;
    commit(); showLast(); renderRes();
  }
  elRes.addEventListener('click', function (ev) { var b = ev.target.closest('[data-act]'); if (b) mutate(list.length - 1, b.dataset.act); });
  $('#rbt-new').addEventListener('click', function () { if (phase === 'idle') newScramble(); });
  function toggleInsp() {
    insp = !insp; try { localStorage.setItem('rb-insp', insp ? '1' : '0'); } catch (e) { /* bỏ qua */ }
    if (phase === 'inspect' && !insp) { cancelAnimationFrame(raf); setPhase('idle'); showLast(); } else setPhase(phase);
  }
  sheet = RB.timerSheet(document.body, {
    list: function () { return list; }, mutate: mutate,
    clearAll: function (done) { if (confirm(t('Xoá hết ' + list.length + ' lần giải?', 'Delete all ' + list.length + ' solves?'))) { list = []; fresh = false; commit(); showLast();
      renderRes();
      done(); } },
    onClose: function () { document.body.classList.remove('rbt-sheet-on'); elStats.focus(); }
  });
  function openSheet() { if (phase === 'running') return; document.body.classList.add('rbt-sheet-on'); menu.close(); sheet.open(); }
  menu = RB.timerMenu(document.body, $('#rbt-more'), function () {
    return [{ label: t('Giải trên khối ảo', 'Solve on the virtual cube'), icon: 'cube', run: virtualSolve },
      { label: t('Luyện tập & huy hiệu', 'Practice & badges'), icon: 'trophy', run: function () { if (RB.hub) RB.hub.open(); } },
      { label: t('Quan sát 15 giây', '15-second inspection'), icon: 'eye', checked: insp, run: toggleInsp },
      { label: t('Xáo công thức mới', 'New scramble'), icon: 'shuffle', run: function () { if (phase === 'idle') newScramble(); } },
      { label: t('Lịch sử các lần giải', 'Solve history'), icon: 'list', run: openSheet },
      { label: t('Xoá tất cả', 'Delete all'), icon: 'trash', danger: true, run: function () { if (list.length) { openSheet();
        setTimeout(function () { var b = document.querySelector('.rbt-sheet [data-clear]'); if (b) b.click(); }, 0); } } }];
  });
  elStats.addEventListener('click', openSheet);
  new MutationObserver(function () {
    if (document.body.dataset.tab !== 'gio') {
      if (sheetOn()) sheet.close(); menu.close(); document.body.classList.remove('rbt-focus');
      if (phase === 'inspect') { cancelAnimationFrame(raf); setPhase('idle'); }
    }
  }).observe(document.body, { attributes: true, attributeFilter: ['data-tab'] });
  addEventListener('rb:reset', function () { insp = true; setPhase(phase); });
  addEventListener('rb:lang', function () { labels(); drawScr(); setPhase(phase, hold); renderStats(); sheet.refresh(); menu.close(); });
  addEventListener('rb:set', function (e) { if (e.detail && e.detail.key === 'color') elNet.innerHTML = RB.scrambleNet(scr); });
  addEventListener('rb:dim', function () { if (phase !== 'idle') return; list = T.load(); fresh = false; newScramble(); showLast(); renderRes(); renderStats(); if (sheet) sheet.refresh(); });
  labels();
  newScramble(); setPhase('idle'); renderStats(); showLast();
  RB.timer = { list: function () { return list.slice(); }, scramble: function () { return scr.slice(); }, virtualSolve: virtualSolve };
})();
