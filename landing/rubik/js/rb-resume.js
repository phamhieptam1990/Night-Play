/* rb-resume.js - V17 nhớ trạng thái: khối đang xoay, tab đang mở, lịch sử hoàn tác, bài học dở (localStorage 'rb-resume'); mở lại thì khôi phục.
 * Thẻ "Tiếp tục" (bài dở, khối đang xáo, thử thách hôm nay, công thức cần ôn) hiện ở tab Học (đầu danh sách) và tab Chơi (nút 1 dòng thay chữ gợi ý của băng nước đi
 * (tự mất khi có nước đi)).
 * API: RB.resume = { get(), set(patch), clear(key), items() }. Không khôi phục khi mở link chia sẻ (#s=). */
(function () {
  var RB = window.RB = window.RB || {}, KEY = 'rb-resume', P = function () { return RB.panel; }, t = function (a, b) { return RB.tt ? RB.tt(a, b) : a; };
  function read() { try { var d = JSON.parse(localStorage.getItem(KEY)); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; } }
  function write(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* bỏ qua */ } }
  var data = read(), timer = 0;
  function save() { clearTimeout(timer); timer = setTimeout(function () { write(data); }, 150); }
  function set(patch) { Object.keys(patch).forEach(function (k) { if (patch[k] == null) delete data[k]; else data[k] = patch[k]; }); save(); }
  var validCube = function (s, n) {
    var q = n * n; return typeof s === 'string' && s.length === 6 * q && /^[URFDLB]+$/.test(s) && 'URFDLB'.split('').every(function (c) { return s.split(c).length === q + 1; });
  };
  var shared = /^#s=/.test(location.hash);

  function unfinished(id) {   // bài Cơ bản đang dở nhịp (rb-practice-store.js)
    try { var r = JSON.parse(localStorage.getItem('rb-practice-v1'))[id]; return !!r && (r.top || 0) < 4; } catch (e) { return false; }
  }
  function items() {
    var out = [], S = RB.dim ? RB.dim.eng() : RB.state, L = RB.lessons, i, l, prog;
    if (L && L.list && data.lesson) {
      l = L.list().filter(function (x) { return x.id === data.lesson; })[0]; prog = L.progress();
      if (l && (prog[l.id] !== 2 || (l.practice && unfinished(l.id)))) out.push({ go: 'lesson', ic: 'list',
        title: l.group ? t('Tiếp tục ký hiệu', 'Continue notation') : t('Tiếp tục bài ', 'Continue lesson ') + l.n, detail: RB.tt(l.name[0], l.name[1]) });
    }
    if (S && RB.anim && !S.isSolved(RB.anim.getState())) out.push({ go: 'cube', ic: 'play', title: t('Khối đang xáo', 'Scrambled cube'), detail: t('Giải tiếp', 'Keep solving') });
    if (RB.daily && !RB.daily.get(RB.daily.dayKey())) out.push({ go: 'daily', ic: 'cal', title: t('Thử thách hôm nay', "Today's challenge"), detail: t('Chưa làm', 'To do') });
    var due = RB.srs && RB.srs.due ? RB.srs.due().length : 0;
    if (due) out.push({ go: 'review', ic: 'chart', title: t('Ôn hôm nay', 'Review today'), detail: due + t(' công thức', ' algorithms') });
    return out;
  }
  function go(g) {
    var L = RB.lessons, i;
    if (g === 'lesson' && L) { RB.ui.select('hoc'); i = L.list().findIndex(function (x) { return x.id === data.lesson; }); if (i >= 0) L.open(i); }
    else if (g === 'daily' && RB.daily) RB.daily.open();
    else if (g === 'review' && L) { RB.ui.select('hoc'); L.view('algs'); }
    else RB.ui.select('choi');
  }
  function html(list) {
    var ic = function (n) { return P() ? P().icon(n) : ''; }, es = function (v) { return P() ? P().esc(v) : v; };
    return list.map(function (x) {
      return '<button type="button" class="rba-row rb-rs-row" data-go="' + x.go + '"><span class="rba-ri">' + ic(x.ic) + '</span><span class="rba-rt">' + es(x.title) +
        '</span><span class="rba-rd">' + es(x.detail) + '</span><span class="rba-rc">' + ic('chev') + '</span></button>';
    }).join('');
  }
  function wire(el, after) { el.addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (b) { if (after) after(); go(b.dataset.go); } }); }

  /* tab Học: khối thẻ đầu danh sách (vẽ lại khi tab dựng xong hoặc đổi ngôn ngữ / tiến độ) */
  function mountHoc() {
    var root = document.getElementById('rb-screen-hoc'); if (!root) return;
    function draw() {
      var slot = root.querySelector('.rb-rs-slot'), box = root.querySelector('.rb-rs-hoc');   // dưới các thẻ của hub ("Học tiếp · 3 phút" đã lo bài dở)
      var list = items().filter(function (x) { return x.go !== 'cube' && x.go !== 'lesson'; }).slice(0, 2);
      if (!slot || document.body.dataset.tab !== 'hoc' && box) return;
      if (!list.length) { if (box) box.remove(); return; }
      if (!box) { box = document.createElement('div'); box.className = 'rb-rs rb-rs-hoc rba-list'; wire(box); slot.appendChild(box); }
      box.innerHTML = html(list);
    }
    new MutationObserver(function () { if (!root.querySelector('.rb-rs-hoc')) draw(); }).observe(root, { childList: true });
    ['rb:lang', 'rb:course', 'rb:daily-done', 'rb:badge'].forEach(function (n) { addEventListener(n, draw); });
    new MutationObserver(draw).observe(document.body, { attributes: true, attributeFilter: ['data-tab'] }); draw();
  }
  /* tab Chơi: thay chữ gợi ý "Kéo vào khối để xoay lớp" của băng nước đi bằng 1 nút 1 dòng;
     có nước đi / chạm khối / đổi tab thì băng vẽ lại, nút tự mất */
  function showPlay() {
    var list = items().filter(function (x) { return x.go !== 'cube'; }).slice(0, 1), ph = document.querySelector('.rb-tape-ph'), b, x = list[0];
    if (!x || !ph || document.body.dataset.tab !== 'choi') return;
    b = document.createElement('button'); b.type = 'button'; b.className = 'rb-rs-ph'; b.dataset.go = x.go;
    b.innerHTML = '<span class="rb-rs-pi">' + (P() ? P().icon(x.ic) : '') + '</span><span class="rb-rs-pt">' + (P() ? P().esc(x.title) : x.title) + '</span><span class="rb-rs-pc">' + (P() ?
  P().icon('chev') : '') + '</span>';
    b.addEventListener('click', function () { go(x.go); });
    ph.textContent = ''; ph.appendChild(b);
  }
  function boot() {
    if (!RB.anim || !RB.ui) { mountHoc(); return; }   // không có WebGL: chỉ thẻ ở tab Học
    if (!shared) {
      if ((data.dim || 3) === RB.dim.get() && validCube(data.cube, RB.dim.get())) {
        // bản cũ để khối đã giải, trắng trên, không lịch sử: bỏ, giữ khối ở hướng chuẩn. Khối dở giữ nguyên (bản cũ chưa lưu faces = trắng trên).
        var hist = Array.isArray(data.hist) ? data.hist : [], old = data.cube.charAt(0) === 'U' && !hist.length && RB.dim.eng().isSolved(data.cube);
        if (!old) {
          RB.anim.setState(data.cube, /^[URFDLB]{6}$/.test(data.faces) ? data.faces : RB.home.WHITE);
          if (RB.controls && RB.controls.setHistory) RB.controls.setHistory(hist);
        }
      }
      if (data.tab && data.tab !== 'choi' && document.getElementById('rb-tab-' + data.tab)) RB.ui.select(data.tab);
    }
    var borrowed = function () { return document.body.matches('.rb-lesson, .rb-crs, .rb-bld, .rb-algd'); };   // bài đang mượn khối: không ghi đè khối đang chơi
    RB.anim.on('commit', function (c) { if (!borrowed()) set({ dim: RB.dim.get(), cube: c.state, faces: RB.anim.faces(), hist: RB.controls ? RB.controls.history().slice(-200) : [] }); });
    RB.anim.on('idle', function () { if (!borrowed()) set({ dim: RB.dim.get(), cube: RB.anim.getState(), faces: RB.anim.faces(), hist: RB.controls ? RB.controls.history().slice(-200) : [] }); });
    document.querySelectorAll('.rb-tab').forEach(function (b) { b.addEventListener('click', function () { set({ tab: b.dataset.tab }); }); });
    addEventListener('pagehide', function () { write(data); });
    mountHoc(); setTimeout(showPlay, 700); addEventListener('rb:lang', function () { setTimeout(showPlay, 0); });
  }
  RB.resume = { get: function () { return Object.assign({}, data); }, set: set, clear: function (k) { set((function (o) { o[k] = null; return o; })({})); }, items: items };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
