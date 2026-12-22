/* rb-nxn.js - trạng thái logic khối N×N (N = 2..5), cùng API với rb-state.js để rb-anim dùng chung. Khối 3×3 vẫn dùng rb-state.js (54 ô, solver/bịt mắt/quét dựa vào).
 * Trạng thái = chuỗi 6·N·N ký tự, thứ tự mặt U R F D L B (như Kociemba), mỗi mặt N×N theo hàng; ký tự = nhãn mặt gốc.
 * Toạ độ ô/lớp theo "đơn vị mảnh": lc = chỉ số lớp - (N-1)/2 (N=3: -1,0,1; N=4: -1.5,-0.5,0.5,1.5). +x = R, +y = U, +z = F.
 * Ký hiệu: R L U D F B (lớp ngoài) · nR = lớp thứ n tính từ mặt R (2R) · Rw / r = 2 lớp · nRw = n lớp · M E S = mọi lớp GIỮA (N>=3) · x y z = cả khối.
 * API: RB.nxn.make(N) -> { N, SOLVED, FACES, NORMAL, FACELETS, def(face), valid(move), applyMove, applySeq, isSolved, scramble(n, rng), scrambleLen }. UMD. */
(function (root, factory) {
  var api = factory(typeof module === 'object' && module.exports ? require('./rb-notation.js') : root.RB.notation);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.RB = root.RB || {}; root.RB.nxn = api; }
})(typeof self !== 'undefined' ? self : this, function (Nt) {
  var FACES = 'URFDLB', NORMAL = { U: [0, 1, 0], R: [1, 0, 0], F: [0, 0, 1], D: [0, -1, 0], L: [-1, 0, 0], B: [0, 0, -1] };
  var SCR_LEN = { 2: 11, 3: 25, 4: 40, 5: 60 }, cacheEng = {};
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function rot(v, n) { var d = dot(n, v), c = cross(n, v); return [n[0] * d - c[0], n[1] * d - c[1], n[2] * d - c[2]]; }   // -90 độ quanh n
  function z0(v) { return v.map(function (a) { return a === 0 ? 0 : a; }); }
  function key(p, n) { return p.join(',') + '|' + n.join(','); }

  function make(N) {
    if (cacheEng[N]) return cacheEng[N];
    var k = (N - 1) / 2, NN = N * N, LEN = 6 * NN, FACELETS = [], keyIdx = {}, defs = {}, perms = {};
    var POS = {
      U: function (r, c) { return [c - k, k, r - k]; }, R: function (r, c) { return [k, k - r, k - c]; }, F: function (r, c) { return [c - k, k - r, k]; },
      D: function (r, c) { return [c - k, -k, k - r]; }, L: function (r, c) { return [-k, k - r, c - k]; }, B: function (r, c) { return [k - c, k - r, -k]; }
    };
    FACES.split('').forEach(function (f, fi) {
      for (var i = 0; i < NN; i++) {
        var p = POS[f](Math.floor(i / N), i % N), idx = fi * NN + i;
        FACELETS.push({ index: idx, face: f, pos: p, normal: NORMAL[f].slice() }); keyIdx[key(z0(p), NORMAL[f])] = idx;
      }
    });
    var SOLVED = FACES.split('').map(function (f) { return new Array(NN + 1).join(f); }).join('');

    function def(face) {   // { n: tên mặt có pháp tuyến xoay, layers: [lc theo dot(pos, normal)] } | null nếu không hợp lệ với N
      if (defs[face] !== undefined) return defs[face];
      var m = /^(\d*)([URFDLB])(w?)$/.exec(face), d = null, num, i, ls = [];
      if (!m && /^[urfdlb]$/.test(face)) m = [face, '', face.toUpperCase(), 'w'];
      if (m) {
        num = m[1] ? parseInt(m[1], 10) : 0;
        if (m[3]) { num = num || 2; if (num >= 1 && num <= N) for (i = 1; i <= num; i++) ls.push(k - (i - 1)); }
        else { num = num || 1; if (num >= 1 && num <= N) ls.push(k - (num - 1)); }
        if (ls.length) d = { n: m[2], layers: ls };
      } else if (face === 'M' || face === 'E' || face === 'S') {
        for (i = 1; i < N - 1; i++) ls.push(k - i);
        if (ls.length) d = { n: face === 'M' ? 'L' : face === 'E' ? 'D' : 'F', layers: ls };
      } else if (face === 'x' || face === 'y' || face === 'z') {
        for (i = 0; i < N; i++) ls.push(k - i);
        d = { n: face === 'x' ? 'R' : face === 'y' ? 'U' : 'F', layers: ls };
      }
      defs[face] = d; return d;
    }
    function perm(face) {
      if (perms[face]) return perms[face];
      var d = def(face), n = NORMAL[d.n], p = [];
      FACELETS.forEach(function (fl) {
        var dd = dot(fl.pos, n), on = d.layers.some(function (l) { return Math.abs(l - dd) < 1e-6; });
        p.push(on ? keyIdx[key(z0(rot(fl.pos, n)), z0(rot(fl.normal, n)))] : fl.index);
      });
      return (perms[face] = p);
    }
    function valid(move) { return Nt.isMove(move) && !!def(Nt.split(move).face); }
    function quarter(s, f) { var p = perm(f), out = new Array(LEN), j; for (j = 0; j < LEN; j++) out[p[j]] = s.charAt(j); return out.join(''); }
    function applyMove(state, move) {
      if (!valid(move)) throw new Error('Nước đi sai với khối ' + N + '×' + N + ': ' + move);
      var m = Nt.split(move), s = state, t; for (t = 0; t < m.turns; t++) s = quarter(s, m.face); return s;
    }
    function applySeq(state, seq) { var mv = Nt.parse(seq), s = state, i; for (i = 0; i < mv.length; i++) s = applyMove(s, mv[i]); return s; }
    function isSolved(s) {   // mỗi mặt một màu, 6 màu khác nhau (tâm 4×4 không cố định: không cần đúng hướng)
      if (s === SOLVED) return true;
      if (typeof s !== 'string' || s.length !== LEN) return false;
      var seen = '', f, i, c;
      for (f = 0; f < 6; f++) { c = s.charAt(f * NN); if (seen.indexOf(c) >= 0) return false; seen += c; for (i = 1; i < NN; i++) if (s.charAt(f * NN + i) !== c) return false; }
      return true;
    }
    function scramble(n, rng) {   // kiểu WCA: không lặp mặt liền nhau, không lặp mặt trong cùng một cụm trục (R L R)
      n = n || SCR_LEN[N] || 25; rng = rng || Math.random;
      var faces = N === 2 ? 'RUF' : FACES, wide = N >= 4, suf = ['', "'", '2'], out = [], run = [], lastAx = -1, f, ax, w;
      while (out.length < n) {
        f = faces.charAt(Math.floor(rng() * faces.length)); ax = 'RLUDFB'.indexOf(f) >> 1;   // R L = 0, U D = 1, F B = 2
        if (ax !== lastAx) { run = []; lastAx = ax; }
        if (run.indexOf(f) >= 0) continue;
        run.push(f); w = wide && rng() < 0.45 ? 'w' : '';
        out.push(f + w + suf[Math.floor(rng() * 3)]);
      }
      return out;
    }
    return (cacheEng[N] = { N: N, SOLVED: SOLVED, FACES: FACES, NORMAL: NORMAL, FACELETS: FACELETS, def: def, valid: valid, applyMove: applyMove, applySeq: applySeq,
      isSolved: isSolved, scramble: scramble, scrambleLen: SCR_LEN[N] || 25, facelet: function (i) { return FACELETS[i]; } });
  }
  return { make: make, SCR_LEN: SCR_LEN };
});
