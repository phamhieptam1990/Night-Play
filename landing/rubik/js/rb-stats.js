/* rb-stats.js - lõi tính toán cho tab Hẹn giờ (không đụng DOM): scramble kiểu WCA, ao5/ao12, PB, định dạng giờ, lưu máy.
 * RB.stats = { scramble(n=20,rng)->mảng nước, eff(e), fmt(ms), fmtEntry(e), avg(list,n,endIdx?), best(list), bestAvg(list,n),
 *   summary(list)->{count,ao5,ao12,pb,bestAo5,bestAo12,mean}, load(), save(list), KEY }.
 * Một lần giải e = { t: ms thô, p: 0|2|'dnf' (phạt), s: scramble (chuỗi), d: epoch ms }. DNF = Infinity khi tính. UMD. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.RB = root.RB || {}; root.RB.stats = api; }
})(typeof self !== 'undefined' ? self : this, function () {
  var KEY = 'rb-times', FACES = 'URFDLB', AXIS = { U: 0, D: 0, R: 1, L: 1, F: 2, B: 2 }, SUF = ['', "'", '2'];

  // 20 nước: không hai nước liên tiếp cùng mặt; không ba nước liên tiếp cùng trục (R L R vô nghĩa)
  function scramble(n, rng) {
    n = n || 20; rng = rng || Math.random;
    var out = [], f, l1 = '', l2 = '';
    while (out.length < n) {
      f = FACES.charAt(Math.floor(rng() * 6));
      if (f === l1) continue;
      if (l1 && l2 && AXIS[f] === AXIS[l1] && AXIS[l1] === AXIS[l2]) continue;
      out.push(f + SUF[Math.floor(rng() * 3)]); l2 = l1; l1 = f;
    }
    return out;
  }
  function eff(e) { return e.p === 'dnf' ? Infinity : e.t + (e.p === 2 ? 2000 : 0); }
  function fmt(ms) {
    if (ms === null || ms === undefined) return '–';
    if (ms === Infinity) return 'DNF';
    var cs = Math.floor(ms / 10), m = Math.floor(cs / 6000), s = Math.floor(cs / 100) % 60, c = cs % 100;
    return (m ? m + ':' + (s < 10 ? '0' : '') + s : String(s)) + '.' + (c < 10 ? '0' : '') + c;
  }
  function fmtEntry(e) { return e.p === 'dnf' ? 'DNF' : fmt(eff(e)) + (e.p === 2 ? '+' : ''); }
  // trung bình n lần kết thúc ở endIdx (mặc định lần cuối): bỏ 1 tốt nhất + 1 tệ nhất; nếu còn DNF -> DNF; không đủ n -> null
  function avg(list, n, endIdx) {
    var end = endIdx === undefined ? list.length : endIdx + 1;
    if (end < n) return null;
    var v = list.slice(end - n, end).map(eff).sort(function (a, b) { return a - b; }).slice(1, n - 1), s = 0, i;
    for (i = 0; i < v.length; i++) { if (v[i] === Infinity) return Infinity; s += v[i]; }
    return s / v.length;
  }
  function best(list) {
    var b = null; list.forEach(function (e) { var x = eff(e); if (x !== Infinity && (b === null || x < b)) b = x; });
    return b;
  }
  function bestAvg(list, n) {
    var b = null, i, a;
    for (i = n - 1; i < list.length; i++) { a = avg(list, n, i); if (a !== null && a !== Infinity && (b === null || a < b)) b = a; }
    return b;
  }
  function summary(list) {
    var ok = list.map(eff).filter(function (x) { return x !== Infinity; }), s = 0;
    ok.forEach(function (x) { s += x; });
    return { count: list.length, ao5: avg(list, 5), ao12: avg(list, 12), pb: best(list), bestAo5: bestAvg(list, 5), bestAo12: bestAvg(list, 12), mean: ok.length ? s / ok.length : null };
  }
  function key() { var n = 3; try { n = window.RB.dim.get(); } catch (e) { /* Node */ } return n === 3 ? KEY : KEY + '-' + n; }   // giờ giải ghi riêng theo cỡ khối (3×3 giữ khoá cũ)
  function load() {
    try {
      var a = JSON.parse(localStorage.getItem(key()) || '[]');
      return Array.isArray(a) ? a.filter(function (e) { return e && typeof e.t === 'number'; }) : [];
    } catch (e) { return []; }
  }
  function save(list) { try { localStorage.setItem(key(), JSON.stringify(list.slice(-1000))); } catch (e) { /* bỏ qua */ } }
  return { scramble: scramble, eff: eff, fmt: fmt, fmtEntry: fmtEntry, avg: avg, best: best, bestAvg: bestAvg, summary: summary, load: load, save: save, KEY: KEY };
});
