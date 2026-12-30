/* rb-real-plan.js - "Làm cùng khối thật": từ màu quét (hệ chuẩn trắng trên, xanh lá trước) -> hướng cầm sau khi lật (trắng đáy, xanh lá trước) -> chuỗi nước theo từng tầng.
 * UMD (Node + trang). RB.realPlan = { FLIP:'z2', held(scanned) -> state, plan(held) -> [{m, k}] | null (k = tầng 1..7) , after(held, list, i) -> state sau i nước }. */
(function (root, factory) {
  var nd = typeof module === 'object' && module.exports;
  var api = factory(nd ? require('./rb-notation.js') : root.RB.notation, nd ? require('./rb-state.js') : root.RB.state,
    nd ? require('./rb-lbl.js') : root.RB.lbl, nd ? require('./rb-case-gen.js') : root.RB.caseGen);
  if (nd) module.exports = api; else { root.RB = root.RB || {}; root.RB.realPlan = api; }
})(typeof self !== 'undefined' ? self : this, function (N, S, L, C) {
  var FLIP = 'z2';   // xoay quanh trục trước-sau nửa vòng: mặt trước giữ nguyên, trên xuống đáy
  function held(scanned) { return S.applyMove(scanned, FLIP); }
  function plan(state) {   // gộp nước trong cùng một tầng (R R -> R2, R R' biến mất)
    var st = state, out = [], buf = [], cur = 0, guard = 0;
    function flush() { C.merge(buf).forEach(function (m) { out.push({ m: m, k: cur }); }); buf = []; }
    while (!S.isSolved(st)) {
      var nx = L.next(st); if (!nx || !nx.moves.length || guard++ > 80) return null;
      var k = Math.min(7, Math.max(1, nx.step)); if (k !== cur) flush(); cur = k;
      buf = buf.concat(nx.moves); st = S.applySeq(st, nx.moves);
    }
    flush();
    return out;
  }
  function after(state, list, i) { var st = state; for (var j = 0; j < i && j < list.length; j++) st = S.applyMove(st, list[j].m); return st; }
  return { FLIP: FLIP, held: held, plan: plan, after: after };
});
