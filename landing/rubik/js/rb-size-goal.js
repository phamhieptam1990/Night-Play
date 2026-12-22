/* rb-size-goal.js - điều kiện đạt của bài học cỡ 2×2/4×4/5×5 (không phụ thuộc hướng khối). UMD (trình duyệt + Node).
 * RB.sizeGoal = { make(spec, eng, start) -> fn(state)->bool, project(eng, st) -> chuỗi 54 ô của khối 3×3 "rút gọn" }.
 * spec = các mục cách nhau dấu cách: "solved" (cả khối xong, isSolved) · "uniform:U" (mặt U một màu) · "layer:D" (mặt D một màu + các cạnh sườn lớp D khớp từng cặp, cỡ 2×2)
 * · "centres" (tâm mỗi mặt một màu, 6 màu khác nhau) · "edges" (mọi cạnh đã ghép cặp: các mảnh cùng một cạnh cùng cặp màu) · "reduced" = centres + edges · "moves:R U'" (bằng start + chuỗi nước). */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.RB = root.RB || {}; root.RB.sizeGoal = api; }
})(typeof self !== 'undefined' ? self : this, function () {
  function kind(f, k) {   // vai trò ô: 'c' góc, 'e' cạnh, 'm' tâm (đo bằng số toạ độ nằm ở lớp ngoài trừ trục pháp tuyến)
    var out = 0, i; for (i = 0; i < 3; i++) if (f.normal[i] === 0 && Math.abs(f.pos[i]) === k) out++;
    return out === 2 ? 'c' : out === 1 ? 'e' : 'm';
  }
  function faceIdx(eng, face) { return eng.FACELETS.filter(function (f) { return f.face === face; }); }
  function centres(eng) {
    var k = (eng.N - 1) / 2, by = {}; eng.FACELETS.forEach(function (f) { if (kind(f, k) === 'm') (by[f.face] = by[f.face] || []).push(f.index); }); return by;
  }
  function wings(eng) {   // nhóm theo cạnh: khoá = hai mặt (đã sắp), mỗi mảnh = [chỉ số ô mặt a, chỉ số ô mặt b]
    var k = (eng.N - 1) / 2, byPos = {}, groups = {};
    eng.FACELETS.forEach(function (f) { if (kind(f, k) === 'e') { var p = f.pos.join(','); (byPos[p] = byPos[p] || []).push(f); } });
    Object.keys(byPos).forEach(function (p) {
      var a = byPos[p].sort(function (x, y) { return x.face < y.face ? -1 : 1; }), g = a[0].face + a[1].face; (groups[g] = groups[g] || []).push([a[0].index, a[1].index]);
    });
    return groups;
  }
  function make(spec, eng, start) {
    if (spec.indexOf('moves:') === 0) { var want = eng.applySeq(start, spec.slice(6).trim()); return function (st) { return st === want; }; }
    var k = (eng.N - 1) / 2, C = centres(eng), W = wings(eng), checks = spec.split(/\s+/).filter(Boolean).map(function (t) {
      if (t === 'solved') return function (st) { return eng.isSolved(st); };
      if (t.indexOf('uniform:') === 0) { var u = faceIdx(eng, t.charAt(8)); return function (st) { return u.every(function (f) { return st.charAt(f.index) === st.charAt(u[0].index); }); }; }
      if (t.indexOf('layer:') === 0) {
        var ly = t.charAt(6), ax = { U: [1, 1], D: [1, -1], R: [0, 1], L: [0, -1], F: [2, 1], B: [2, -1] }[ly], top = faceIdx(eng, ly);
        var opp = { U: 'D', D: 'U', R: 'L', L: 'R', F: 'B', B: 'F' }[ly], side = eng.FACELETS.filter(function (f) { return f.face !== ly && f.face !== opp && f.pos[ax[0]] === ax[1] * k; });
        return function (st) {
          if (!top.every(function (f) { return st.charAt(f.index) === st.charAt(top[0].index); })) return false;
          var by = {}; side.forEach(function (f) { (by[f.face] = by[f.face] || []).push(st.charAt(f.index)); });
          return Object.keys(by).every(function (fc) { return by[fc].every(function (c) { return c === by[fc][0]; }); });
        };
      }
      if (t === 'centres' || t === 'reduced') return function (st) {
        var cols = Object.keys(C).map(function (fc) { var c = C[fc].map(function (i) { return st.charAt(i); }); return c.every(function (x) { return x === c[0]; }) ? c[0] : null; });
        return cols.every(Boolean) && cols.filter(function (c, i) { return cols.indexOf(c) === i; }).length === 6;
      };
      return null;
    }), ed = /(^|\s)(edges|reduced)(\s|$)/.test(spec);
    checks = checks.filter(Boolean);
    if (ed) checks.push(function (st) { return Object.keys(W).every(function (g) { var l = W[g].map(function (w) { return st.charAt(w[0]) + st.charAt(w[1]); }); return l.every(function (x) { return x === l[0]; }); }); });
    return function (st) { return checks.every(function (c) { return c(st); }); };
  }
  function project(eng, st) {   // 3×3 rút gọn: lấy một ô đại diện của mỗi vị trí 3×3 (chỉ có nghĩa khi đã "reduced")
    var S3 = (typeof require === 'function' && typeof module === 'object') ? require('./rb-state.js') : window.RB.state, k = (eng.N - 1) / 2, out = S3.SOLVED.split(''), seen = {};
    eng.FACELETS.forEach(function (f) {
      var t = f.pos.map(function (v, i) { return f.normal[i] !== 0 ? Math.sign(v) : (Math.abs(v) === k ? Math.sign(v) : 0); }), key = f.face + t.join(','); if (seen[key]) return; seen[key] = 1;
      var g = S3.FACELETS.filter(function (x) { return x.face === f.face && x.pos.join() === t.join(); })[0]; if (g) out[g.index] = st.charAt(f.index);
    });
    return out.join('');
  }
  return { make: make, project: project, kind: kind };
});
