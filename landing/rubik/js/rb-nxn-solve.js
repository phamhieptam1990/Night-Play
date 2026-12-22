/* rb-nxn-solve.js - giải rút gọn 4×4 / 5×5 (chạy được trong Worker lẫn Node): Tâm -> Cạnh (ghép cánh) -> Parity (chỉ 4×4, nếu cần) -> 3×3.
 * Mỗi pha chọn tham lam macro (hoán tử 3 mảnh, rb-nxn-lib.js) làm điểm mục tiêu tăng nhiều nhất trên mỗi nước; macro chỉ đụng đúng loại mảnh của pha nên pha trước không hỏng.
 * Pha 3×3: gom về 54 ô (cạnh = cánh/cạnh giữa, tâm = tâm), kiểm bằng RB.validate (flip = parity OLL, parity = PLL), cuối cùng giao cho bộ giải 3×3 do bên gọi đưa vào.
 * API: RB.nxnSolve = { solve(N, state, { solve3(state54)->moves, validate(state54) }) -> { moves:[...], phases:[{ id, from, to }] } } id = centers|edges|parity|cube3. UMD. */
(function (root, factory) {
  var isN = typeof module === 'object' && module.exports;
  var api = factory(isN ? require('./rb-nxn-sim.js') : root.RB.nxnSim, isN ? require('./rb-nxn-lib.js') : root.RB.nxnLib, isN ? require('./rb-notation.js') : root.RB.notation,
    isN ? require('./rb-nxn-greedy.js') : root.RB.nxnGreedy);
  if (isN) module.exports = api; else { root.RB = root.RB || {}; root.RB.nxnSolve = api; }
})(typeof self !== 'undefined' ? self : this, function (Sim, Lib, Nt, Greedy) {
  var run = Greedy.run;
  var OLL = "Rw U2 x Rw U2 Rw U2 Rw' U2 Lw U2 Rw' U2 Rw U2 Rw' U2 Rw'", PLL = '2R2 U2 2R2 Uw2 2R2 Uw2';

  function merge(list) {   // gộp nước liền kề cùng lớp: R R -> R2, R R' -> bỏ
    var out = [];
    list.forEach(function (m) {
      var p = Nt.split(m), q = out.length ? Nt.split(out[out.length - 1]) : null;
      if (q && q.face === p.face) { var j = Nt.join(p.face, p.turns + q.turns); out.pop(); if (j) out.push(j); } else out.push(m);
    });
    return out;
  }
  function targets(sim, st) {   // tgt[i] = màu đích của ô i (N lẻ: theo tâm thật; N chẵn: theo hướng góc DLB)
    var E = sim.E, tgt = [], i, T = null, seen = {}, q = [E.SOLVED], cen = {};
    if (sim.N % 2) {
      E.FACELETS.forEach(function (f) { if (sim.cls[f.index] === 'F') cen[f.face] = st[f.index]; });
      for (i = 0; i < sim.LEN; i++) tgt[i] = cen[E.FACELETS[i].face];
      return tgt;
    }
    var dlb = E.FACELETS.filter(function (f) { return sim.cls[f.index] === 'C' && f.pos.every(function (v) { return v < 0; }); });
    var match = function (r) { return dlb.every(function (f) { return r.charAt(f.index) === st[f.index]; }); };
    seen[E.SOLVED] = 1; if (match(E.SOLVED)) T = E.SOLVED;
    while (q.length && !T) {
      var s = q.pop();
      ['x', 'y'].forEach(function (m) { var nx = E.applyMove(s, m); if (!seen[nx]) { seen[nx] = 1; q.push(nx); if (!T && match(nx)) T = nx; } });
    }
    if (!T) throw new Error('Khối 4×4 không hợp lệ');
    for (i = 0; i < sim.LEN; i++) tgt[i] = T.charAt(i);
    return tgt;
  }
  function to54(sim, col) {   // gom khối N×N về 54 ô Kociemba theo màu tâm
    var N = sim.N, mid = N === 4 ? 1 : 2, idx = [0, mid, N - 1], cen = {}, fi, r, c, o = '', NN = N * N;
    'URFDLB'.split('').forEach(function (f, i) { cen[col[i * NN + mid * N + mid]] = f; });
    for (fi = 0; fi < 6; fi++) for (r = 0; r < 3; r++) for (c = 0; c < 3; c++) o += cen[col[fi * NN + idx[r] * N + idx[c]]] || '?';
    return o;
  }
  function solve(N, state, io) {
    var sim = Sim.make(N), lib = Lib.make(sim), col = state.split(''), out = [], phases = [], tgt = targets(sim, col);
    function phase(id, fn) {
      var start = out.length, seg; fn(); seg = merge(out.slice(start)); out.length = start;
      seg.forEach(function (m) { out.push(m); }); if (out.length > start) phases.push({ id: id, from: start, to: out.length });
    }
    function play(list) { sim.apply(col, sim.seq(list)); list.forEach(function (m) { out.push(m); }); }   // áp lên bản mô phỏng + ghi lời giải
    phase('centers', function () { if (!run(sim, col, lib.centers, 'centers', tgt, out)) throw new Error('Không ghép được tâm'); });
    phase('edges', function () {   // kẹt chẵn lẻ (cần hoán vị cánh lẻ): xoay 1/4 lớp trong 2R đổi chẵn lẻ, ghép lại tâm rồi ghép cạnh tiếp
      for (var t = 0; t < 4 && !run(sim, col, lib.wings, 'edges', tgt, out); t++) {
        if (t === 3) throw new Error('Không ghép được cạnh'); play(['2R']);
        if (!run(sim, col, lib.centers, 'centers', tgt, out)) throw new Error('Không ghép được tâm');
      }
    });
    if (N === 4) phase('parity', function () {
      for (var t = 0; t < 3; t++) {
        var v = io.validate(to54(sim, col)); if (v.ok) return;
        if (v.code === 'flip') play(Nt.parse(OLL)); else if (v.code === 'parity') play(Nt.parse(PLL)); else throw new Error('Khối 4×4 không giải được (' + v.code + ')');
      }
    });
    phase('cube3', function () {
      var s54 = to54(sim, col), v = io.validate(s54);
      if (!v.ok) throw new Error('Khối ' + N + '×' + N + ' không giải được (' + v.code + ')');
      play(io.solve3(s54));
    });
    if (!sim.E.isSolved(col.join(''))) throw new Error('Bộ giải ' + N + '×' + N + ' chưa về đích');
    return { moves: out, phases: phases };
  }
  return { solve: solve };
});
