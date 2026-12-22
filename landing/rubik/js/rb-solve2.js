/* rb-solve2.js - bộ giải TỐI ƯU khối 2×2 (chỉ R U F, giữ góc DLB đứng yên, tối đa 11 nước HTM). Bảng cắt tỉa đầy đủ 5040·729 = 3 674 160 trạng thái
 * (BFS từ khối xong, ~0.3 s lần đầu), rồi đi xuống theo khoảng cách chính xác = IDA* với heuristic hoàn hảo (không cần quay lui).
 * Khối đã xoay cả khối (x y z) cũng giải được: đích T = khối xong xoay sao cho góc DLB khớp. Trạng thái = chuỗi 24 ký tự của RB.nxn.make(2).
 * API: RB.solve2 = { init(), solve(state24) -> ['R',"U'",'F2',...] }. UMD (Worker/Node). */
(function (root, factory) {
  var api = factory(typeof module === 'object' && module.exports ? require('./rb-nxn.js') : root.RB.nxn);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.RB = root.RB || {}; root.RB.solve2 = api; }
})(typeof self !== 'undefined' ? self : this, function (Nxn) {
  var E = Nxn.make(2), NP = 5040, NO = 729, dist = null, MV = [], mp = [], mo = [], corner = [], where = [], rots = null, FAC = [1, 1, 2, 6, 24, 120, 720];
  var MOVES = [];
  ['R', 'U', 'F'].forEach(function (f) { MOVES.push(f, f + '2', f + "'"); });

  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function build() {
    var groups = {}, key, i, c, s, codes = '', quarter = {};
    E.FACELETS.forEach(function (f) { key = f.pos.map(function (v) { return v > 0 ? 1 : 0; }).join(''); (groups[key] = groups[key] || []).push(f); });
    Object.keys(groups).forEach(function (k) {   // slot 0 = ô mặt U/D; slot 1,2 theo cùng chiều quay ở mọi góc
      var g = groups[k], f0 = g.filter(function (f) { return f.normal[1] !== 0; })[0], rest = g.filter(function (f) { return f !== f0; });
      if (dot(cross(f0.normal, rest[0].normal), rest[1].normal) < 0) rest.reverse();
      corner.push({ k: k, slots: [f0.index, rest[0].index, rest[1].index], pos: f0.pos });
    });
    corner.sort(function (a, b) { var ad = a.k === '000' ? 1 : 0, bd = b.k === '000' ? 1 : 0; return ad - bd; });   // góc DLB (000) cuối = chỉ số 7
    corner.forEach(function (cc, ci) { cc.slots.forEach(function (fi, si) { where[fi] = [ci, si]; }); });
    for (i = 0; i < 24; i++) codes += String.fromCharCode(300 + i);
    ['R', 'U', 'F'].forEach(function (f) {
      var out = E.applyMove(codes, f), d = [], j; for (j = 0; j < 24; j++) d[out.charCodeAt(j) - 300] = j;
      var to = [], sm = [];
      for (c = 0; c < 8; c++) { to[c] = where[d[corner[c].slots[0]]][0]; sm[c] = []; for (s = 0; s < 3; s++) sm[c][s] = where[d[corner[c].slots[s]]][1]; }
      quarter[f] = { to: to, sm: sm };
    });
    return quarter;
  }
  function rankP(p) { var r = 0, i, j, n; for (i = 0; i < 7; i++) { n = 0; for (j = i + 1; j < 7; j++) if (p[j] < p[i]) n++; r += n * FAC[6 - i]; } return r; }
  function unrankP(r) {
    var p = [], pool = [0, 1, 2, 3, 4, 5, 6], i, q;
    for (i = 0; i < 7; i++) { q = Math.floor(r / FAC[6 - i]); r %= FAC[6 - i]; p.push(pool.splice(q, 1)[0]); }
    return p;
  }
  function rankO(o) { var r = 0, i; for (i = 0; i < 6; i++) r = r * 3 + o[i]; return r; }
  function unrankO(r) { var o = [], i, sum = 0; for (i = 5; i >= 0; i--) { o[i] = r % 3; r = (r - o[i]) / 3; sum += o[i]; } o[6] = (3 - sum % 3) % 3; o[7] = 0; return o; }

  function init() {
    if (dist) return; var q = build(), m, x, p, o, np, no, c, face, t, k;
    for (m = 0; m < 9; m++) {
      face = ['R', 'U', 'F'][Math.floor(m / 3)]; t = m % 3 + 1; mp[m] = new Int16Array(NP); mo[m] = new Int16Array(NO);
      for (x = 0; x < NP; x++) {
        p = unrankP(x).concat([7]); np = [];
        for (k = 0; k < t; k++) { np = []; for (c = 0; c < 8; c++) np[q[face].to[c]] = p[c]; p = np; }
        mp[m][x] = rankP(p);
      }
      for (x = 0; x < NO; x++) {
        o = unrankO(x);
        for (k = 0; k < t; k++) { no = []; for (c = 0; c < 8; c++) no[q[face].to[c]] = q[face].sm[c][o[c]]; o = no; }
        mo[m][x] = rankO(o);
      }
    }
    dist = new Uint8Array(NP * NO).fill(255); var queue = new Int32Array(NP * NO), h = 0, tl = 0, s, d, ns;
    dist[0] = 0; queue[tl++] = 0;
    while (h < tl) {
      s = queue[h++]; d = dist[s] + 1; x = Math.floor(s / NO); o = s - x * NO;
      for (m = 0; m < 9; m++) { ns = mp[m][x] * NO + mo[m][o]; if (dist[ns] === 255) { dist[ns] = d; queue[tl++] = ns; } }
    }
  }
  function rotations() {   // 24 hướng khối xong
    if (rots) return rots; var seen = {}, out = [], q = [E.SOLVED], s, i, nx;
    seen[E.SOLVED] = 1; out.push(E.SOLVED);
    while (q.length) { s = q.pop(); ['x', 'y'].forEach(function (m) { nx = E.applyMove(s, m); if (!seen[nx]) { seen[nx] = 1; out.push(nx); q.push(nx); } }); }
    return (rots = out);
  }
  function encode(st) {
    var dlb = corner[7].slots, T = null, i, c, s, cp = [], co = [], key = {}, col;
    rotations().forEach(function (r) { if (!T && dlb.every(function (fi) { return r.charAt(fi) === st.charAt(fi); })) T = r; });
    if (!T) throw new Error('Khối 2×2 không hợp lệ');
    for (c = 0; c < 8; c++) key[corner[c].slots.map(function (fi) { return T.charAt(fi); }).sort().join('')] = c;
    for (c = 0; c < 8; c++) {
      col = corner[c].slots.map(function (fi) { return st.charAt(fi); }); i = key[col.slice().sort().join('')];
      if (i === undefined) throw new Error('Khối 2×2 không hợp lệ');
      cp[c] = i; for (s = 0; s < 3; s++) if (col[s] === T.charAt(corner[i].slots[0])) co[c] = s;
    }
    var sum = 0; for (c = 0; c < 8; c++) sum += co[c];
    if (sum % 3 || cp[7] !== 7) throw new Error('Khối 2×2 không hợp lệ');
    return rankP(cp.slice(0, 7)) * NO + rankO(co);
  }
  function solve(st) {
    init(); var s = encode(st), d = dist[s], out = [], x, o, m, ns;
    if (d === 255) throw new Error('Khối 2×2 không hợp lệ');
    while (d > 0) {
      x = Math.floor(s / NO); o = s - x * NO;
      for (m = 0; m < 9; m++) { ns = mp[m][x] * NO + mo[m][o]; if (dist[ns] === d - 1) { out.push(MOVES[m]); s = ns; d--; break; } }
    }
    return out;
  }
  return { init: init, solve: solve };
});
