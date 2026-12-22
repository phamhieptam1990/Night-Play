/* rb-nxn-lib.js - thư viện macro cho bộ giải rút gọn 4×4/5×5: tìm bằng mô phỏng mọi hoán tử [A,B] và [A B A', C] (A,B,C là nước 1 lớp / lớp trong / lớp giữa của N lẻ)
 * rồi chỉ giữ macro mà MỌI ô bị đổi đều thuộc một lớp mục tiêu (tâm hoặc cánh), nên không làm hỏng góc / cạnh giữa / tâm thật. Mỗi macro gọn còn được bọc thêm bởi một
 * nước mặt ngoài (X macro X') để phủ nhiều cặp vị trí hơn.
 * make(sim) -> { centers, wings: [macro] }, macro = { seq:[nước], len, src:Int16Array (ô bị dời), dst:Int16Array (chỗ mới) }. Cache theo N. UMD. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.RB = root.RB || {}; root.RB.nxnLib = api; }
})(typeof self !== 'undefined' ? self : this, function () {
  var cache = {};
  var inv = function (m) { return m.slice(-1) === "'" ? m.slice(0, -1) : m.slice(-1) === '2' ? m : m + "'"; };
  var faceOf = function (m) { return m.replace(/['2]$/, ''); };

  function make(sim) {
    if (cache[sim.N]) return cache[sim.N];
    var N = sim.N, LEN = sim.LEN, moves = [], outer = [], P = {}, tab = { centers: {}, wings: {} }, cen = N === 4 ? 'X' : 'XT';
    'URFDLB'.split('').forEach(function (f) {
      (N === 5 ? [f, '2' + f, '3' + f] : [f, '2' + f, f + 'w']).forEach(function (b, i) { moves.push(b, b + "'", b + '2'); if (i === 0) outer.push(b, b + "'", b + '2'); });
    });
    moves.forEach(function (m) { P[m] = sim.perm(m); });
    function comp(seq) {
      var loc = new Int16Array(LEN), j, i, d;
      for (j = 0; j < LEN; j++) loc[j] = j;
      for (i = 0; i < seq.length; i++) { d = P[seq[i]]; for (j = 0; j < LEN; j++) loc[j] = d[loc[j]]; }
      return loc;
    }
    function hash(loc) { var h = 2166136261, j; for (j = 0; j < LEN; j++) if (loc[j] !== j) { h = Math.imul(h ^ j, 16777619); h = Math.imul(h ^ loc[j], 16777619); } return h >>> 0; }
    function put(seq, loc, mv, lim) {
      var c = sim.cls, j, onlyC = true, onlyW = true, t;
      for (j = 0; j < LEN; j++) if (loc[j] !== j) { t = c[j]; if (cen.indexOf(t) < 0) onlyC = false; if (t !== 'W') onlyW = false; }
      if ((!onlyC && !onlyW) || mv > lim) return;
      var tb = onlyC ? tab.centers : tab.wings;
      var key = hash(loc), o = tb[key];
      if (!o || o.seq.length > seq.length) tb[key] = { seq: seq.slice(), src: null, loc: loc };
    }
    function moved(loc) { var n = 0, j; for (j = 0; j < LEN; j++) if (loc[j] !== j) n++; return n; }
    moves.forEach(function (A) {
      moves.forEach(function (B) {
        if (faceOf(A) === faceOf(B)) return;
        var s = [A, B, inv(A), inv(B)], l = comp(s), mv = moved(l); if (mv && mv <= 12) put(s, l, mv, 12);
        moves.forEach(function (C) { s = [A, B, inv(A), C, A, inv(B), inv(A), inv(C)]; l = comp(s); mv = moved(l); if (mv && mv <= 12) put(s, l, mv, 12); });
      });
    });
    ['centers', 'wings'].forEach(function (k) {   // bọc thêm bởi nước mặt ngoài
      var tb = tab[k]; Object.keys(tb).slice().forEach(function (h) {
        var o = tb[h]; if (o.seq.length > 8) return;
        outer.forEach(function (X) { var s = [X].concat(o.seq, [inv(X)]), l = comp(s); put(s, l, moved(l), 12); });
      });
    });
    function pack(tb) {
      return Object.keys(tb).map(function (k) {
        var o = tb[k], src = [], dst = [], j;
        for (j = 0; j < LEN; j++) if (o.loc[j] !== j) { src.push(j); dst.push(o.loc[j]); }
        return { seq: o.seq, len: o.seq.length, src: Int16Array.from(src), dst: Int16Array.from(dst) };
      }).sort(function (a, b) { return a.len - b.len; });
    }
    return (cache[N] = { centers: pack(tab.centers), wings: pack(tab.wings) });
  }
  return { make: make };
});
