/* rb-state.js - trạng thái logic 54 ô + applyMove duy nhất (Singmaster, thuận kim đồng hồ nhìn vào mặt).
 * Trạng thái = chuỗi 54 ký tự thứ tự Kociemba: U1-9 R1-9 F1-9 D1-9 L1-9 B1-9 (chỉ số 0..53),
 * mỗi ký tự là nhãn mặt gốc 'U','R','F','D','L','B' (màu = mặt nó thuộc về khi đã giải).
 * Hệ toạ độ 3D: +x = R, +y = U, +z = F (tay phải). Mỗi mảnh có toạ độ -1..1.
 * Hỗ trợ đủ: U D L R F B · lát M E S · rộng r u f l d b / Rw Uw… · xoay khối x y z (DEFS bên dưới). TÂM CÓ THỂ DI CHUYỂN:
 * isSolved = mỗi mặt một màu (bất kể hướng); normalize(state) -> {state,rot} (xoay khối về tâm chuẩn) | null; mapMoves(rot,moves)
 * đổi lời giải của khối đã chuẩn hoá về nước áp được lên khối gốc.
 * API: RB.state = { SOLVED, applyMove(state,move), applySeq(state,seq), solved(), isSolved(state), DEFS, normalize, mapMoves,
 *   scramble(n=25,rng)->mảng nước, FACELETS, CUBIES, facelet(index) }.
 *  - FACELETS[i] = { index, face:'U'..., pos:[x,y,z], normal:[nx,ny,nz] } : ô i nằm trên mảnh ở pos, nhìn về normal.
 *  - CUBIES = 26 mảnh (không có tâm khối): { pos:[x,y,z], type:'center'|'edge'|'corner', facelets:[chỉ số ô] },
 *    ô thuộc mảnh khi mảnh ở pos; sau nước đi, nhãn ô i = state[i] cho biết màu hiện tại ở chỗ đó.
 *    Để vẽ: cubie ở vị trí pos, mặt hướng normal có màu COLOR[state[index]].
 *  - applyMove trả chuỗi mới (không sửa tại chỗ). Dùng kèm RB.notation. UMD. */
(function (root, factory) {
  var api = factory(typeof module === 'object' && module.exports ? require('./rb-notation.js') : root.RB.notation);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.RB = root.RB || {}; root.RB.state = api; }
})(typeof self !== 'undefined' ? self : this, function (N) {
  var FACES = 'URFDLB';
  var NORMAL = { U: [0, 1, 0], R: [1, 0, 0], F: [0, 0, 1], D: [0, -1, 0], L: [-1, 0, 0], B: [0, 0, -1] };
  // (hàng r, cột c) -> toạ độ [x,y,z] theo cách nhìn vào mặt của Kociemba
  var POS = {
    U: function (r, c) { return [c - 1, 1, r - 1]; },
    R: function (r, c) { return [1, 1 - r, 1 - c]; },
    F: function (r, c) { return [c - 1, 1 - r, 1]; },
    D: function (r, c) { return [c - 1, -1, 1 - r]; },
    L: function (r, c) { return [-1, 1 - r, c - 1]; },
    B: function (r, c) { return [1 - c, 1 - r, -1]; }
  };
  var FACELETS = [], keyIdx = {};
  function key(p, n) { return p.join(',') + '|' + n.join(','); }
  FACES.split('').forEach(function (f, fi) {
    for (var k = 0; k < 9; k++) {
      var p = POS[f](Math.floor(k / 3), k % 3), i = fi * 9 + k;
      FACELETS.push({ index: i, face: f, pos: p, normal: NORMAL[f].slice() });
      keyIdx[key(p, NORMAL[f])] = i;
    }
  });
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // quay -90 độ quanh n (thuận kim đồng hồ khi nhìn từ ngoài vào mặt có pháp tuyến n)
  function rot(v, n) { var d = dot(n, v), c = cross(n, v); return [n[0] * d - c[0], n[1] * d - c[1], n[2] * d - c[2]]; }
  function z0(v) { return v.map(function (a) { return a === 0 ? 0 : a; }); }

  // Định nghĩa mỗi "mặt" nước đi: n = mặt cho pháp tuyến xoay, layers = các lớp (toạ độ dọc pháp tuyến) cùng xoay
  var DEFS = {};
  FACES.split('').forEach(function (f) {
    DEFS[f] = { n: f, layers: [1] };
    DEFS[f + 'w'] = DEFS[f.toLowerCase()] = { n: f, layers: [1, 0] };
  });
  DEFS.M = { n: 'L', layers: [0] }; DEFS.E = { n: 'D', layers: [0] }; DEFS.S = { n: 'F', layers: [0] };
  DEFS.x = { n: 'R', layers: [1, 0, -1] }; DEFS.y = { n: 'U', layers: [1, 0, -1] }; DEFS.z = { n: 'F', layers: [1, 0, -1] };

  // Bảng hoán vị 1/4 vòng cho mỗi loại nước: new[PERM[k][j]] = old[j]
  var PERM = {};
  Object.keys(DEFS).forEach(function (k) {
    var n = NORMAL[DEFS[k].n], ls = DEFS[k].layers, perm = [];
    FACELETS.forEach(function (fl) {
      if (ls.indexOf(dot(fl.pos, n)) >= 0) perm.push(keyIdx[key(z0(rot(fl.pos, n)), z0(rot(fl.normal, n)))]);
      else perm.push(fl.index);
    });
    PERM[k] = perm;
  });

  function quarter(s, f) {
    var p = PERM[f], out = new Array(54);
    for (var j = 0; j < 54; j++) out[p[j]] = s.charAt(j);
    return out.join('');
  }
  function applyMove(state, move) {
    if (!N.isMove(move) || !PERM[N.split(move).face]) throw new Error('Nước đi sai: ' + move);
    var m = N.split(move), s = state;
    for (var t = 0; t < m.turns; t++) s = quarter(s, m.face);
    return s;
  }
  function applySeq(state, seq) {
    var mv = N.parse(seq), s = state;
    for (var i = 0; i < mv.length; i++) s = applyMove(s, mv[i]);
    return s;
  }
  var SOLVED = FACES.split('').map(function (f) { return new Array(10).join(f); }).join('');
  function solved() { return SOLVED; }
  function isSolved(state) {   // mỗi mặt một màu, 6 màu khác nhau (tâm có thể lệch hướng)
    if (state === SOLVED) return true;
    if (typeof state !== 'string' || state.length !== 54) return false;
    var seen = '', f, k, c;
    for (f = 0; f < 6; f++) {
      c = state.charAt(f * 9);
      if (seen.indexOf(c) >= 0) return false;
      seen += c;
      for (k = 1; k < 9; k++) if (state.charAt(f * 9 + k) !== c) return false;
    }
    return true;
  }
  var CENTERS = [4, 13, 22, 31, 40, 49];
  function centersOk(s) { return CENTERS.every(function (i, f) { return s.charAt(i) === FACES.charAt(f); }); }
  // 24 phép xoay khối (BFS theo x,y,z): mỗi phép là mảng nước ngắn nhất
  var ROTS = [[]], seenR = {}, qi = 0;
  seenR[applySeq(SOLVED, [])] = 1;
  while (qi < ROTS.length) {
    var base = ROTS[qi++];
    ['x', 'y', 'z'].forEach(function (g) {
      var seq = base.concat([g]), st = applySeq(SOLVED, seq);
      if (!seenR[st]) { seenR[st] = 1; ROTS.push(seq); }
    });
  }
  function normalize(state) {
    for (var i = 0; i < ROTS.length; i++) {
      var t = applySeq(state, ROTS[i]);
      if (centersOk(t)) return { state: t, rot: ROTS[i].slice() };
    }
    return null;
  }
  // đổi lời giải (khối đã xoay bởi rot) về nước áp được lên khối gốc: W' = rot W rot^-1 (từng mặt sang mặt)
  function mapMoves(rot, moves) {
    var map = {}, inv = N.invert(rot);
    FACES.split('').forEach(function (f) {
      var res = applySeq(SOLVED, rot.concat([f], inv));
      FACES.split('').forEach(function (g) { if (applyMove(SOLVED, g) === res) map[f] = g; });
    });
    return moves.map(function (m) { var p = N.split(m); return N.join(map[p.face], p.turns); });
  }

  function scramble(n, rng) {
    n = n || 25; rng = rng || Math.random;
    var out = [], last = -1, suf = ['', "'", '2'], f;
    while (out.length < n) {
      f = Math.floor(rng() * 6);
      if (f === last) continue;
      last = f;
      out.push(FACES.charAt(f) + suf[Math.floor(rng() * 3)]);
    }
    return out;
  }

  // 26 mảnh theo toạ độ
  var CUBIES = [], map = {};
  FACELETS.forEach(function (fl) {
    var k = fl.pos.join(',');
    if (!map[k]) {
      map[k] = { pos: fl.pos.slice(), facelets: [] };
      CUBIES.push(map[k]);
    }
    map[k].facelets.push(fl.index);
  });
  CUBIES.forEach(function (c) { c.type = ['center', 'edge', 'corner'][c.facelets.length - 1]; });

  return { SOLVED: SOLVED, applyMove: applyMove, applySeq: applySeq, solved: solved, isSolved: isSolved,
    scramble: scramble, DEFS: DEFS, normalize: normalize, mapMoves: mapMoves, FACELETS: FACELETS, CUBIES: CUBIES, FACES: FACES, NORMAL: NORMAL, N: 3,
    def: function (f) { return DEFS[f] || null; }, valid: function (m) { return N.isMove(m) && !!PERM[N.split(m).face]; },
    facelet: function (i) { return FACELETS[i]; } };
});
