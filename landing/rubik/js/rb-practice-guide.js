/* rb-practice-guide.js - dẫn từng nước theo TRẠNG THÁI khối + phát hiện lạc. UMD (Node + trang).
 * RB.practiceGuide = { create(state, k) -> { next() -> {move, back} | null, feed(state, move) -> 'on'|'half'|'off'|'replan'|'done', seq(), index() },
 *   lowerOk(state, k), broken(state) -> {vi,en}, LIMIT, limit(k) }. */
(function (root, factory) {
  var nd = typeof module === 'object' && module.exports;
  var api = factory(nd ? require('./rb-notation.js') : root.RB.notation, nd ? require('./rb-state.js') : root.RB.state,
    nd ? require('./rb-lbl.js') : root.RB.lbl, nd ? require('./rb-case-gen.js') : root.RB.caseGen);
  if (nd) module.exports = api; else { root.RB = root.RB || {}; root.RB.practiceGuide = api; }
})(typeof self !== 'undefined' ? self : this, function (N, S, L, C) {
  // số nước tối đa mà tầng đã xong được phép "lệch tạm" khi đang
  // làm công thức của bước k (hai lần công thức nối liền, chỗ nối gộp nước nên không "về đúng" giữa chừng)
  var LIMIT = { 1: 99, 2: 12, 3: 18, 4: 14, 5: 18, 6: 20, 7: 24 };

  function lowerOk(state, k) {   // các bước trước k còn nguyên? (bước 4-7: xoay riêng tầng trên không tính là lạc)
    if (k < 2) return true;
    if (L.stage(state) >= k - 1) return true;
    return k >= 4 && ['U', 'U2', "U'"].some(function (u) { return L.stage(S.applyMove(state, u)) >= k - 1; });
  }
  function broken(state) {
    var s = Math.max(0, L.stage(state));
    if (s < 2) return { vi: 'Tầng trắng vừa lệch', en: 'The white layer just slipped' };
    if (s === 2) return { vi: 'Tầng giữa vừa lệch', en: 'The middle layer just slipped' };
    return { vi: L.names[s].vi + ' vừa lệch', en: L.names[s].en + ': that just slipped' };
  }
  function create(state, k) {
    var seq = [], sts = [], idx = 0, wrong = [], half = null, cur = state;
    function plan(st) {
      var nx = L.stage(st) >= k ? null : L.next(st);
      seq = nx ? C.merge(nx.moves) : []; sts = [st]; idx = 0; wrong = []; half = null;
      seq.forEach(function (m) { sts.push(S.applySeq(sts[sts.length - 1], [m])); });
    }
    plan(state);
    return {
      next: function () {
        if (wrong.length) return { move: wrong[wrong.length - 1].inv, back: true };
        if (half) return { move: half, back: false };
        return idx < seq.length ? { move: seq[idx], back: false } : null;
      },
      feed: function (st, move) {
        var before = cur, j, m, p; cur = st;
        if (L.stage(st) >= k) { plan(st); return 'done'; }
        j = sts.indexOf(st);
        if (j >= 0) { idx = j; wrong = []; half = null; if (j === seq.length) plan(st); return 'on'; }
        if (wrong.length && wrong[wrong.length - 1].before === st) { wrong.pop(); return wrong.length ? 'off' : 'on'; }
        m = seq[idx];
        if (!wrong.length && m && /2$/.test(m)) {
          p = m.slice(0, -1);
          if (S.applyMove(sts[idx], p) === st) { half = p; return 'half'; }
          if (S.applyMove(sts[idx], p + "'") === st) { half = p + "'"; return 'half'; }
        }
        half = null;
        wrong.push({ before: before, inv: move ? N.invert([move])[0] : null });
        if (wrong.length > 3 || !move) { plan(st); return 'replan'; }
        return 'off';
      },
      seq: function () { return seq.slice(); },
      index: function () { return idx; },
      offCount: function () { return wrong.length; }
    };
  }
  return { create: create, lowerOk: lowerOk, broken: broken, LIMIT: LIMIT, limit: function (k) { return LIMIT[k]; } };
});
