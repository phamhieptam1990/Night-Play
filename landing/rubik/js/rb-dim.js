/* rb-dim.js - cỡ khối đang chơi N (2..5), nhớ trong RB.set 'size' (localStorage 'rb-set'); mặc định 3.
 * API: RB.dim = { get(), set(n), eng(), is3(), SIZES, label(n) }. eng() = bộ trạng thái đúng cỡ (3×3: RB.state 54 ô; khác: RB.nxn.make(N)), cùng API
 * (SOLVED, applyMove, applySeq, isSolved, scramble, def, valid, FACELETS, NORMAL, FACES, N). Đổi cỡ phát window 'rb:dim' {detail: N}; việc dựng lại khối 3D ở rb-size.js. */
(function () {
  var RB = window.RB = window.RB || {}, SIZES = [2, 3, 4, 5];
  function read() { try { var v = JSON.parse(localStorage.getItem('rb-set')); return v && SIZES.indexOf(+v.size) >= 0 ? +v.size : 3; } catch (e) { return 3; } }
  var N = read();
  function sync() { var n = read(); if (n === N) return; N = n; dispatchEvent(new CustomEvent('rb:dim', { detail: N })); }
  addEventListener('rb:set', function (e) { var k = e.detail && e.detail.key; if (k === 'size' || k === '*') sync(); });
  RB.dim = {
    SIZES: SIZES, get: function () { return N; }, is3: function () { return N === 3; },
    set: function (n) {
      n = +n; if (SIZES.indexOf(n) < 0 || n === N) return;
      if (RB.set) { RB.set.set('size', n); return; }
      try { var o = JSON.parse(localStorage.getItem('rb-set')) || {}; o.size = n; localStorage.setItem('rb-set', JSON.stringify(o)); } catch (e) { /* bỏ qua */ }
      sync();
    },
    eng: function () { return N === 3 ? RB.state : RB.nxn.make(N); },
    label: function (n) { n = n || N; return n + '×' + n; }
  };
})();
