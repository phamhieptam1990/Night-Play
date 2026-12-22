/* rb-nxn-greedy.js - vòng chọn macro tham lam cho pha Tâm / Cạnh của bộ giải rút gọn (rb-nxn-solve.js).
 * run(sim, col, cands, kind, tgt, out, maxPl) -> true khi xong pha (col được cập nhật tại chỗ, nước ghi vào out), false nếu kẹt.
 *  kind 'centers': điểm = số ô tâm đúng màu đích tgt. kind 'edges': N=5 mỗi cánh khớp cạnh giữa = 1 điểm; N=4 điểm theo hai cánh cùng màu từng mặt.
 *  Mỗi vòng chọn macro có (điểm tăng / số nước) lớn nhất; không có thì (Tâm) đi bừa trên bằng phẳng, (Cạnh) thử nhìn trước 2 macro (hoán tử + hoán tử), rồi tới maxPl bước bằng phẳng.
 * paired(col, slot) = khe cạnh đã ghép. UMD. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.RB = root.RB || {}; root.RB.nxnGreedy = api; }
})(typeof self !== 'undefined' ? self : this, function () {
  function lcg(seed) { var s = seed; return function () { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }
  function paired(col, s) {
    var a = s.w[0], b = s.w[1], m = s.m;
    return col[a[0]] === col[b[0]] && col[a[1]] === col[b[1]] && (!m || (col[a[0]] === col[m[0]] && col[a[1]] === col[m[1]]));
  }
  function pairScore(col, s) {
    var a = s.w[0], b = s.w[1], m = s.m, v = 0;
    if (m) return (col[a[0]] === col[m[0]] && col[a[1]] === col[m[1]] ? 1 : 0) + (col[b[0]] === col[m[0]] && col[b[1]] === col[m[1]] ? 1 : 0);
    if (paired(col, s)) return 4;
    if (col[a[0]] === col[b[0]]) v += 1;
    if (col[a[1]] === col[b[1]]) v += 1;
    return v * 0.2;
  }
  function run(sim, col, cands, kind, tgt, out, maxPl) {
    var slotOf = [], rng = lcg(7), guard = 0, plateau = 0, isC = kind === 'centers', goal = sim.N === 4 ? 24 : 48, sv = [], od = [];
    sim.slots.forEach(function (s, si) { s.w.concat(s.m ? [s.m] : []).forEach(function (w) { slotOf[w[0]] = si; slotOf[w[1]] = si; }); });
    function done() {
      if (!isC) return sim.slots.every(function (s) { return paired(col, s); });
      var e = 0, i; for (i = 0; i < sim.LEN; i++) if (tgt[i] && (sim.cls[i] === 'X' || sim.cls[i] === 'T') && col[i] === tgt[i]) e++;
      return e === goal;
    }
    function slotsOf(c) {
      if (c.sl) return c.sl; var seen = {}, l = [], j, k;
      for (j = 0; j < c.src.length; j++) [c.src[j], c.dst[j]].forEach(function (x) { k = slotOf[x]; if (k !== undefined && !seen[k]) { seen[k] = 1; l.push(sim.slots[k]); } });
      return (c.sl = l);
    }
    function put(c) { var n = c.src.length, j; for (j = 0; j < n; j++) { sv[j] = col[c.src[j]]; od[j] = col[c.dst[j]]; } for (j = 0; j < n; j++) col[c.dst[j]] = sv[j]; }
    function undo(c) { var j; for (j = 0; j < c.src.length; j++) col[c.dst[j]] = od[j]; }
    function gain(c) {
      var j, d = 0, n = c.src.length, sl, before = 0, after = 0;
      if (isC) { for (j = 0; j < n; j++) d += (col[c.src[j]] === tgt[c.dst[j]] ? 1 : 0) - (col[c.src[j]] === tgt[c.src[j]] ? 1 : 0); return d; }
      sl = slotsOf(c); for (j = 0; j < sl.length; j++) before += pairScore(col, sl[j]);
      put(c); for (j = 0; j < sl.length; j++) after += pairScore(col, sl[j]); undo(c);
      return after - before;
    }
    function play(c) { var t = col.slice(), j; for (j = 0; j < c.src.length; j++) col[c.dst[j]] = t[c.src[j]]; c.seq.forEach(function (m) { out.push(m); }); }
    function look2() {   // nhìn trước 2 macro: c1 lấy mẫu ngẫu nhiên, c2 duyệt hết; chọn cặp có tổng điểm tăng / tổng nước lớn nhất
      var bp = null, bs = 0, k, i, g1, g2, c1, sv1, od1;
      for (k = 0; k < 500; k++) {
        c1 = cands[Math.floor(rng() * cands.length)]; g1 = gain(c1); put(c1); sv1 = sv.slice(0, c1.src.length); od1 = od.slice(0, c1.src.length);
        for (i = 0; i < cands.length; i++) { g2 = gain(cands[i]); if (g1 + g2 > 1e-9 && (g1 + g2) / (c1.len + cands[i].len) > bs) { bs = (g1 + g2) / (c1.len + cands[i].len); bp = [c1, cands[i]]; } }
        od = od1; undo(c1); sv = sv1;
        if (bp && k > 80) break;
      }
      return bp;
    }
    while (!done()) {
      if (++guard > 150) return false;
      var best = null, bs = 0, ties = [], i, g, bp;
      for (i = 0; i < cands.length; i++) {
        g = gain(cands[i]);
        if (g > 1e-9 && g / cands[i].len > bs) { bs = g / cands[i].len; best = cands[i]; } else if (Math.abs(g) < 1e-9 && ties.length < 3000) ties.push(cands[i]);
      }
      if (!best && !isC) { bp = look2(); if (bp) { play(bp[0]); best = bp[1]; } }
      if (!best) {
        if (!isC && (++plateau > (maxPl || 0) || !ties.length)) return false;
        best = ties[Math.floor(rng() * ties.length)] || cands[Math.floor(rng() * cands.length)];
      } else plateau = 0;
      play(best);
    }
    return true;
  }
  return { run: run, paired: paired };
});
