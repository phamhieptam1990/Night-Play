/* rb-analyze.js - lõi phân tích lời giải theo pha CFOP (không đụng DOM, UMD). Dò trạng thái 54 ô sau mỗi nước, KHÔNG phụ thuộc hướng cầm khối:
 * mọi so khớp là "ô khớp màu tâm hiện tại" nên xoay khối x y z vẫn đúng. Chữ thập = mặt đầu tiên có đủ 4 cạnh đúng; F2L = số cặp (góc+cạnh) đúng khi chữ thập còn nguyên;
 * OLL = mặt đối diện cùng màu; PLL = đến khi xong khối. Thời gian pha = mốc nước cuối pha (nghỉ trước pha kế tính cho pha kế: nhận dạng thuộc pha đó).
 * API: RB.analyze = { phases(scramble, moves, ts, total) -> { rows[7], groups[4], moves, ms, tps, face, colour } , crossSolved(state, face), f2lCount(state, face),
 *   topOriented(state, face), faceOfColour(state, colour), metric(moves) (số nước tính TPS: bỏ x y z, gộp R R -> R2), ROWS }
 *   scramble/moves = chuỗi hoặc mảng nước; ts[i] = mili-giây (từ nước đầu) lúc nước i được nhập; total = mili-giây lúc khối xong. */
(function (root, factory) {
  var api = factory(typeof module === 'object' && module.exports ? require('./rb-notation.js') : root.RB.notation,
    typeof module === 'object' && module.exports ? require('./rb-state.js') : root.RB.state);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.RB = root.RB || {}; root.RB.analyze = api; }
})(typeof self !== 'undefined' ? self : this, function (N, S) {
  var FACES = 'URFDLB', F = S.FACELETS, NORM = S.NORMAL, CEN = {}, BY = {}, OPP = { U: 'D', D: 'U', R: 'L', L: 'R', F: 'B', B: 'F' };
  F.forEach(function (f) {
    var nz = f.pos.filter(function (v) { return v !== 0; }).length;
    if (nz === 1) CEN[f.face] = f.index;
    (BY[f.pos.join(',')] = BY[f.pos.join(',')] || []).push(f);
  });
  function at(a, b, c) { var p = [0, 0, 0], i; [a, b, c].forEach(function (n) { if (n) for (i = 0; i < 3; i++) p[i] += NORM[n][i]; }); return BY[p.join(',')]; }
  function cubieOk(st, list) { return list.every(function (f) { return st.charAt(f.index) === st.charAt(CEN[f.face]); }); }
  function sides(X) { return FACES.split('').filter(function (f) { return f !== X && f !== OPP[X]; }); }
  function crossSolved(st, X) { return sides(X).every(function (s) { return cubieOk(st, at(X, s)); }); }
  function f2lCount(st, X) {
    var sd = sides(X), n = 0, i, j;
    for (i = 0; i < 4; i++) for (j = i + 1; j < 4; j++) {
      if (OPP[sd[i]] === sd[j]) continue;
      if (cubieOk(st, at(X, sd[i], sd[j])) && cubieOk(st, at(sd[i], sd[j]))) n++;
    }
    return n;
  }
  function topOriented(st, X) {
    var Y = OPP[X], c = st.charAt(CEN[Y]);
    return F.every(function (f) { return f.face !== Y || st.charAt(f.index) === c; });
  }
  function faceOfColour(st, colour) { for (var i = 0; i < 6; i++) if (st.charAt(CEN[FACES.charAt(i)]) === colour) return FACES.charAt(i); return null; }
  function metric(moves) {
    var n = 0, prev = null;
    N.parse(moves).forEach(function (m) {
      var p = N.split(m);
      if (/^[xyz]$/.test(p.face)) return;
      if (prev && prev === p.face) return;
      n++; prev = p.face;
    });
    return n;
  }
  var ROWS = ['cross', 'f2l1', 'f2l2', 'f2l3', 'f2l4', 'oll', 'pll'];
  function phases(scr, movesIn, ts, total) {
    var moves = N.parse(movesIn), n = moves.length, st = [S.applySeq(S.SOLVED, scr)], i, X, k, ci = n, colour = null, face = null;
    for (i = 0; i < n; i++) st.push(S.applyMove(st[i], moves[i]));
    total = total || (ts && ts.length ? ts[ts.length - 1] : 0);
    find: for (i = 0; i <= n; i++) {
      var best = -1;
      for (k = 0; k < 6; k++) { X = FACES.charAt(k); if (crossSolved(st[i], X)) { var c = f2lCount(st[i], X); if (c > best) { best = c; face = X; } } }
      if (best >= 0) { ci = i; colour = st[i].charAt(CEN[face]); break find; }
    }
    var ev = [ci], pc = [], oe = n, cur;
    for (i = ci; i <= n; i++) {
      cur = faceOfColour(st[i], colour);
      pc[i] = cur && crossSolved(st[i], cur) ? f2lCount(st[i], cur) : -1;
    }
    for (k = 1; k <= 4; k++) {
      var e = n, from = ev[ev.length - 1];
      for (i = from; i <= n; i++) if (pc[i] >= k) { e = i; break; }
      ev.push(e);
    }
    for (i = ev[4]; i <= n; i++) {
      cur = faceOfColour(st[i], colour);
      if (pc[i] === 4 && topOriented(st[i], cur)) { oe = i; break; }
    }
    ev.push(oe); ev.push(n);
    var tb = function (b) { return b <= 0 ? 0 : b >= n ? total : Math.min(total, ts[b - 1] || 0); };
    var rows = ROWS.map(function (id, j) {
      var from = j === 0 ? 0 : ev[j - 1], to = ev[j], mv = moves.slice(from, to), ms = Math.max(0, tb(to) - tb(from)), mc = metric(mv);
      return { id: id, from: from, to: to, moves: mc, raw: mv.length, ms: ms, tps: ms > 0 ? mc / (ms / 1000) : 0 };
    });
    var g = function (id, a, b) {
      var rs = rows.slice(a, b), mc = 0, ms = 0; rs.forEach(function (r) { mc += r.moves; ms += r.ms; });
      return { id: id, moves: mc, ms: ms, tps: ms > 0 ? mc / (ms / 1000) : 0 };
    };
    var mAll = metric(moves);
    return { rows: rows, groups: [g('cross', 0, 1), g('f2l', 1, 5), g('oll', 5, 6), g('pll', 6, 7)], moves: mAll, ms: total, tps: total > 0 ? mAll / (total / 1000) : 0,
      face: face, colour: colour, found: colour !== null };
  }
  return { phases: phases, crossSolved: crossSolved, f2lCount: f2lCount, topOriented: topOriented, faceOfColour: faceOfColour, metric: metric, ROWS: ROWS, CEN: CEN };
});
