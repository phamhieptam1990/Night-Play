/* rb-lesson-goal.js - điều kiện đạt của bài học + tên mảnh -> vị trí. UMD (trình duyệt + Node).
 * RB.lessonGoal = { pos(name)->[x,y,z], make(goalSpec, startState?)->fn(state)->bool, names(spec)->mảng vị trí [x,y,z] }.
 * Tên mảnh = các chữ mặt: "U" (tâm), "UF" (cạnh), "UFR" (góc), thứ tự chữ tuỳ ý.
 * goalSpec = chuỗi các mục cách nhau bằng dấu cách: "UF" = mảnh đó đúng chỗ + đúng hướng; "o:DF" = mặt D của mảnh ở vị trí DF
 * có màu D (đúng hướng, chưa cần đúng chỗ); "f:D" = cả mặt D đúng màu D; "moves:R U'" = trạng thái bằng trạng thái bắt đầu + chuỗi nước đó.
 * Thêm cho khoá học (không phụ thuộc hướng khối): "c:DF" = mảnh ở vị trí đó khớp màu các TÂM kề nó (đúng ở mọi hướng khối, kể cả đã x2);
 * "y:UF" = ô mặt U của mảnh đúng màu tâm U; "a:U" = cả mặt U cùng màu tâm U (cho hướng trắng dưới, vàng trên); "k:F=L" = tâm mặt F có màu mặt L gốc (hướng cầm khối); "solved" = cả khối xong (isSolved); "eo" = cả 12 cạnh đã định hướng theo trục F/B (kiểu ZZ, học từ bước đi chỉ U D R L F2 B2). */
(function (root, factory) {
  var api = factory(typeof module === 'object' && module.exports ? require('./rb-state.js') : root.RB.state);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.RB = root.RB || {}; root.RB.lessonGoal = api; }
})(typeof self !== 'undefined' ? self : this, function (S) {
  function pos(name) {
    var p = [0, 0, 0];
    name.split('').forEach(function (f) { var n = S.NORMAL[f]; p[0] += n[0]; p[1] += n[1]; p[2] += n[2]; });
    return p;
  }
  function same(a, b) { return a[0] === b[0] && a[1] === b[1] && a[2] === b[2]; }
  function at(name) { var p = pos(name); return S.FACELETS.filter(function (f) { return same(f.pos, p); }); }
  function tokens(spec) { return (spec || '').split(/\s+/).filter(Boolean); }
  function names(spec) {
    return tokens(spec).filter(function (t) { return /^[URFDLB]+$/.test(t); }).map(pos);
  }
  var eoGood = null;   // tập (vị trí + 2 màu) của cạnh "tốt": thu bằng bước đi ngẫu nhiên chỉ U D R L F2 B2 (giữ định hướng cạnh)
  function edgeKeys(st) {
    var by = {}; S.FACELETS.forEach(function (f) { var z = Math.abs(f.pos[0]) + Math.abs(f.pos[1])
      + Math.abs(f.pos[2]); if (z === 2) { var k = f.pos.join(','); (by[k] = by[k] || []).push(f.face + st.charAt(f.index)); } });
    return Object.keys(by).map(function (k) { return k + ':' + by[k].sort().join(''); });
  }
  function eoSet() {
    if (eoGood) return eoGood; eoGood = {}; var st = S.SOLVED, M = ['U', "U'", 'D', "D'", 'R', "R'", 'L', "L'", 'F2', 'B2'], seed = 7, i;
    for (i = 0; i < 4000; i++) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; st = S.applyMove(st, M[seed % M.length]); edgeKeys(st).forEach(function (k) { eoGood[k] = 1; }); }
    return eoGood;
  }
  function centreOf(face, st) { var f = S.FACELETS.filter(function (x) { return x.face === face && Math.abs(x.pos[0]) + Math.abs(x.pos[1])
    + Math.abs(x.pos[2]) === 1; })[0]; return st.charAt(f.index); }
  function make(spec, start) {
    if (spec.indexOf('moves:') === 0) {
      var want = S.applySeq(start, spec.slice(6).trim());
      return function (st) { return st === want; };
    }
    var checks = tokens(spec).map(function (t) {
      if (t === 'solved') return function (st) { return S.isSolved(st); };
      if (t === 'eo') return function (st) { var g = eoSet(); return edgeKeys(st).every(function (k) { return g[k]; }); };
      if (t.indexOf('k:') === 0) {   // "k:F=L" = tâm ở mặt F mang màu của mặt L ban đầu (hướng cả khối, dùng cho bài cầm khối)
        var kf = S.FACELETS.filter(function (f) { return f.face === t.charAt(2) && Math.abs(f.pos[0]) + Math.abs(f.pos[1]) + Math.abs(f.pos[2]) === 1; })[0];
        return function (st) { return st.charAt(kf.index) === t.charAt(4); };
      }
      if (t.indexOf('y:') === 0) {   // "y:UF" = mặt U của mảnh ở vị trí đó có màu tâm U (đúng hướng ở lớp trên, chưa cần đúng chỗ)
        var yf = S.FACELETS.filter(function (f) { return same(f.pos, pos(t.slice(2))) && f.face === 'U'; })[0];
        return function (st) { return st.charAt(yf.index) === centreOf('U', st); };
      }
      if (t.indexOf('a:') === 0) {   // "a:U" = cả 9 ô mặt U cùng màu tâm U
        var af = S.FACELETS.filter(function (f) { return f.face === t.charAt(2); });
        return function (st) { var c = centreOf(t.charAt(2), st); return af.every(function (f) { return st.charAt(f.index) === c; }); };
      }
      if (t.indexOf('c:') === 0) {
        var fl2 = at(t.slice(2));
        return function (st) { return fl2.every(function (f) { return st.charAt(f.index) === centreOf(f.face, st); }); };
      }
      if (t.indexOf('o:') === 0) {
        var n = t.slice(2), p = pos(n), face = n.indexOf('D') >= 0 ? 'D' : n.charAt(0);
        var fl = S.FACELETS.filter(function (f) { return same(f.pos, p) && f.normal[1] === S.NORMAL[face][1] && f.normal[0] === S.NORMAL[face][0] && f.normal[2] === S.NORMAL[face][2]; })[0];
        return function (st) { return st.charAt(fl.index) === face; };
      }
      if (t.indexOf('f:') === 0) {
        var fc = t.charAt(2), idx = S.FACELETS.filter(function (f) { return f.face === fc; }).map(function (f) { return f.index; });
        return function (st) { return idx.every(function (i) { return st.charAt(i) === fc; }); };
      }
      var ids = at(t).map(function (f) { return f.index; });
      return function (st) { return ids.every(function (i) { return st.charAt(i) === S.SOLVED.charAt(i); }); };
    });
    return function (st) { return checks.every(function (c) { return c(st); }); };
  }
  return { pos: pos, make: make, names: names };
});
