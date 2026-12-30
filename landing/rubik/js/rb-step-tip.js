/* rb-step-tip.js - "Rubi chỉ ra bước tốn nhất": chia một lần tự giải thành 7 bước của khoá Cơ bản (số nước + thời gian), sau đủ 5 lần thì chọn bước tốn nhất
 * và bài Trung cấp giúp bước đó. Thuần tính toán. UMD. RB.stepTip = { NEED, UNIT[7], split(scramble, moves, ts, total) -> {ms[7], mv[7]} | null, judge(list) -> {k, ms, mv} | null }. */
(function (root, factory) {
  var nd = typeof module === 'object' && module.exports;
  var api = factory(nd ? require('./rb-notation.js') : root.RB.notation, nd ? require('./rb-state.js') : root.RB.state, nd ? require('./rb-lbl.js') : root.RB.lbl);
  if (nd) module.exports = api; else { root.RB = root.RB || {}; root.RB.stepTip = api; }
})(typeof self !== 'undefined' ? self : this, function (N, S, L) {
  var NEED = 5, UNIT = ['m-cross', 'm-f2l-basic', 'm-f2l-basic', 'm-oll2-edges', 'm-oll2-corners', 'm-pll2-corners', 'm-pll2-edges'];
  var zero = function () { return [0, 0, 0, 0, 0, 0, 0]; };
  function split(scramble, moves, ts, total) {
    var st = S.applySeq(S.SOLVED, scramble), list = N.parse(moves), ms = zero(), mv = zero(), done = Math.max(0, L.stage(st)), prev = 0;
    for (var i = 0; i < list.length && done < 7; i++) {
      st = S.applyMove(st, list[i]);
      var t = ts && ts[i] != null ? ts[i] : prev;
      ms[done] += Math.max(0, t - prev); prev = t; if (!/^[xyz]/.test(list[i])) mv[done]++;
      var s = L.stage(st); if (s > done) done = s;   // tầng đã đạt không tính lùi: công thức làm lệch tạm là chuyện thường
    }
    if (done < 7 || !S.isSolved(st)) return null;
    return { ms: ms, mv: mv };
  }
  function median(a) { var s = a.slice().sort(function (x, y) { return x - y; }), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
  function judge(list) {
    if (!list || list.length < NEED) return null;   // ít dữ liệu thì không phán
    var last = list.slice(-NEED), best = 0, ms = zero(), mv = zero(), k;
    for (k = 0; k < 7; k++) { ms[k] = median(last.map(function (r) { return r.ms[k]; })); mv[k] = median(last.map(function (r) { return r.mv[k]; })); }
    for (k = 1; k < 7; k++) if (ms[k] > ms[best] || (ms[k] === ms[best] && mv[k] > mv[best])) best = k;
    if (!ms[best] && !mv[best]) return null;
    return { k: best + 1, ms: ms[best], mv: Math.round(mv[best]) };
  }
  return { NEED: NEED, UNIT: UNIT, split: split, judge: judge };
});
