/* rb-cross-core.js - bộ tìm chữ thập tối ưu (BFS) cho mặt đáy D, không đụng DOM (UMD). 4 cạnh chữ thập, mỗi cạnh = (vị trí 0..11, hướng 0/1) = mã 0..23;
 * trạng thái = 24^4 = 331776 ô, ~190 nghìn trạng thái chạm tới; BFS từ chữ thập xong theo 18 nước mặt, sâu tối đa 8 (HTM). Dựng bảng lần đầu ~0,1-0,3 s.
 * API: RB.crossCore = { init(), depth(state) -> số nước tối ưu | -1, solve(state) -> mảng nước tối ưu | null, count (số trạng thái), MAXD }.
 * state = chuỗi 54 ô với tâm chuẩn (tâm D = 'D'); so khớp theo màu nên nước tối ưu áp được lên chính state đó. */
(function (root, factory) {
  var api = factory(typeof module === 'object' && module.exports ? require('./rb-state.js') : root.RB.state);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.RB = root.RB || {}; root.RB.crossCore = api; }
})(typeof self !== 'undefined' ? self : this, function (S) {
  var F = S.FACELETS, SIDE = 'FRBL', slots = [], slotOf = {}, MV = [], tbl = [], dist = null, count = 0, home = [], solvedCode = 0;
  S.CUBIES.forEach(function (c) { if (c.type === 'edge') slots.push(c.facelets.slice()); });
  slots.forEach(function (p, i) { slotOf[p[0]] = i; slotOf[p[1]] = i; });
  function dFacelet(side) {   // ô của cạnh DF/DR/DB/DL nằm trên mặt D
    var s = slots.filter(function (p) { var f = [F[p[0]].face, F[p[1]].face]; return f.indexOf('D') >= 0 && f.indexOf(side) >= 0; })[0];
    return F[s[0]].face === 'D' ? s[0] : s[1];
  }
  SIDE.split('').forEach(function (sd, i) { var fp = dFacelet(sd); home[i] = slots[slotOf[fp]].indexOf(fp) + 2 * slotOf[fp]; solvedCode = solvedCode * 24 + home[i]; });
  'URFDLB'.split('').forEach(function (f) {
    [1, 2, 3].forEach(function (k) {
      var name = f + (k === 1 ? '' : k === 2 ? '2' : "'"), lab = '', st, i, dest = [];
      for (i = 0; i < 54; i++) lab += String.fromCharCode(65 + i);
      st = S.applyMove(lab, name);
      for (i = 0; i < 54; i++) dest[i] = st.indexOf(lab.charAt(i));
      var t = new Uint8Array(24), s, o, fp, nf;
      for (s = 0; s < 12; s++) for (o = 0; o < 2; o++) {
        fp = slots[s][o]; nf = dest[fp]; t[s * 2 + o] = slotOf[nf] * 2 + slots[slotOf[nf]].indexOf(nf);
      }
      MV.push(name); tbl.push(t);
    });
  });
  function dec(c) { return [(c / 13824) | 0, ((c / 576) | 0) % 24, ((c / 24) | 0) % 24, c % 24]; }
  function step(c, m) { var d = dec(c), t = tbl[m]; return ((t[d[0]] * 24 + t[d[1]]) * 24 + t[d[2]]) * 24 + t[d[3]]; }
  function init() {
    if (dist) return;
    dist = new Int8Array(331776).fill(-1);
    var q = new Int32Array(200000), h = 0, tl = 0, c, d, m, nx;
    dist[solvedCode] = 0; q[tl++] = solvedCode; count = 1;
    while (h < tl) {
      c = q[h++]; d = dist[c];
      for (m = 0; m < 18; m++) { nx = step(c, m); if (dist[nx] < 0) { dist[nx] = d + 1; q[tl++] = nx; count++; } }
    }
  }
  function codeOf(st) {
    var c = 0, i, s, p, a, b;
    for (i = 0; i < 4; i++) {
      var side = SIDE.charAt(i), hs = slots[(home[i] / 2) | 0], other = F[hs[0]].face === 'D' ? hs[1] : hs[0], cp = 'D', cs = F[other].face, code = -1;
      for (s = 0; s < 12 && code < 0; s++) {
        p = slots[s]; a = st.charAt(p[0]); b = st.charAt(p[1]);
        if (a === cp && b === cs) code = s * 2; else if (b === cp && a === cs) code = s * 2 + 1;
      }
      if (code < 0) return -1;
      c = c * 24 + code;
    }
    return c;
  }
  function depth(st) { init(); var c = codeOf(st); return c < 0 ? -1 : dist[c]; }
  function solve(st) {
    init(); var c = codeOf(st), out = [], d, m, nx;
    if (c < 0) return null;
    d = dist[c];
    while (d > 0) {
      for (m = 0; m < 18; m++) { nx = step(c, m); if (dist[nx] === d - 1) { out.push(MV[m]); c = nx; d--; break; } }
    }
    return out;
  }
  return { init: init, depth: depth, solve: solve, MAXD: 8, get count() { return count; } };
});
