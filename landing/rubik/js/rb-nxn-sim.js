/* rb-nxn-sim.js - mô phỏng nhanh khối N×N bằng hoán vị ô (dùng cho bộ giải rút gọn 4×4/5×5 và bộ sinh macro). Chạy cả Node lẫn Worker.
 * make(N) -> { N, LEN, cls, perm(move)->Int16Array (dst[j] = chỗ mới của ô j), seq(moves)->dst gộp, apply(arr, dst) (tại chỗ), slots, inv(dst) }.
 * Lớp ô: C góc · W cánh (wing) · M cạnh giữa (N lẻ) · F tâm thật (N lẻ) · X tâm chéo · T tâm chữ thập (N=5). Ô trong cùng một mảnh cùng lớp.
 * slots: 12 khe cạnh: { f:[mặtX, mặtY], w:[[ôX,ôY],[ôX,ôY]] (hai cánh), m:[ôX,ôY]|null (cạnh giữa) } dùng để kiểm "đã ghép cặp". UMD. */
(function (root, factory) {
  var api = factory(typeof module === 'object' && module.exports ? require('./rb-nxn.js') : root.RB.nxn);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.RB = root.RB || {}; root.RB.nxnSim = api; }
})(typeof self !== 'undefined' ? self : this, function (Nxn) {
  var cache = {};
  function make(N) {
    if (cache[N]) return cache[N];
    var E = Nxn.make(N), LEN = 6 * N * N, k = (N - 1) / 2, cls = new Array(LEN), perms = {}, i, codes = '', slotMap = {}, slots = [];
    for (i = 0; i < LEN; i++) codes += String.fromCharCode(300 + i);
    E.FACELETS.forEach(function (fl) {
      var p = fl.pos, ex = [], rest = [], a;
      for (a = 0; a < 3; a++) { if (Math.abs(Math.abs(p[a]) - k) < 1e-6) ex.push(a); else rest.push(p[a]); }
      var c;
      if (ex.length === 3) c = 'C';
      else if (ex.length === 2) c = Math.abs(rest[0]) < 1e-6 ? 'M' : 'W';
      else c = Math.abs(rest[0]) < 1e-6 && Math.abs(rest[1]) < 1e-6 ? 'F' : Math.abs(Math.abs(rest[0]) - Math.abs(rest[1])) < 1e-6 ? 'X' : 'T';
      cls[fl.index] = c;
      if (ex.length === 2) {
        var ax = ex.map(function (e) { return (p[e] > 0 ? '+' : '-') + 'xyz'.charAt(e); }).join(''), al = rest[0], key = ax + '|' + (Math.round(al * 2) / 2);
        (slotMap[key] = slotMap[key] || { ax: ax, al: al, st: [] }).st.push({ i: fl.index, f: fl.face });
      }
    });
    var byAx = {};
    Object.keys(slotMap).forEach(function (key) { var s = slotMap[key]; s.st.sort(function (a, b) { return a.f < b.f ? -1 : 1; }); (byAx[s.ax] = byAx[s.ax] || []).push(s); });
    Object.keys(byAx).forEach(function (ax) {
      var l = byAx[ax], m = null, w = [];
      l.forEach(function (s) { if (Math.abs(s.al) < 1e-6) m = [s.st[0].i, s.st[1].i]; else w.push(s); });
      w.sort(function (a, b) { return a.al - b.al; });
      slots.push({ f: [w[0].st[0].f, w[0].st[1].f], w: w.map(function (s) { return [s.st[0].i, s.st[1].i]; }), m: m });
    });
    function perm(move) {
      if (perms[move]) return perms[move];
      var out = E.applyMove(codes, move), d = new Int16Array(LEN), j;
      for (j = 0; j < LEN; j++) d[out.charCodeAt(j) - 300] = j;
      return (perms[move] = d);
    }
    function seq(moves) {
      var loc = new Int16Array(LEN), j, m, d;
      for (j = 0; j < LEN; j++) loc[j] = j;
      for (m = 0; m < moves.length; m++) { d = perm(moves[m]); for (j = 0; j < LEN; j++) loc[j] = d[loc[j]]; }
      return loc;
    }
    function apply(arr, dst) { var t = arr.slice(), j; for (j = 0; j < LEN; j++) arr[dst[j]] = t[j]; return arr; }
    return (cache[N] = { N: N, LEN: LEN, E: E, cls: cls, perm: perm, seq: seq, apply: apply, slots: slots });
  }
  return { make: make };
});
