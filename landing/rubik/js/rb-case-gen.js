/* rb-case-gen.js - sinh thế luyện cho bước k (1..7) của khoá Cơ bản. UMD (Node + trang). Hướng cầm: trắng ở đáy, xanh lá trước.
 * Bước 1-3: khối xong tới bước k, phần trên trộn bằng cụm giữ nguyên, rồi "đẩy ra" đúng `left` mảnh của bước k bằng cụm không làm hỏng tầng dưới.
 * Lời giải do RB.lbl.
 * Bước 4-7: hai tầng đã xong, trộn lớp vàng bằng công thức giữ nguyên các bước trước. Có seed (cùng seed = cùng thế).
 * RB.caseGen = { make(k, {seed, left, kind, avoid}) -> {seed,k,kind,sig,state,solution[]}, solve(state,k), kind(state,k), merge(moves), rng(seed),
 *   spec(k, beat, i, round) -> {left, kind}, KINDS, TRICKY }. */
(function (root, factory) {
  var nd = typeof module === 'object' && module.exports;
  var api = factory(nd ? require('./rb-notation.js') : root.RB.notation, nd ? require('./rb-state.js') : root.RB.state,
    nd ? require('./rb-lesson-goal.js') : root.RB.lessonGoal, nd ? require('./rb-lbl.js') : root.RB.lbl);
  if (nd) module.exports = api; else { root.RB = root.RB || {}; root.RB.caseGen = api; }
})(typeof self !== 'undefined' ? self : this, function (N, S, G, L) {
  var BASE = S.applySeq(S.SOLVED, ['z2']), CYC = 'FRBL', PRE = [[], ['U'], ['U2'], ["U'"]];
  var KINDS = { 1: ['top', 'mid', 'bottom'], 2: ['side', 'up', 'stuck'], 3: ['right', 'left', 'stuck'], 4: ['dot', 'l', 'line'], 5: ['sune', 'anti', 'c2', 'c0'],
    6: ['one', 'none'], 7: ['one', 'none'] };
  var TRICKY = { 1: 'bottom', 2: 'up', 3: 'stuck', 4: 'dot', 5: 'anti', 6: 'none', 7: 'none' };   // thế người học hay nhầm
  var DEMO = { 1: 'top', 2: 'side', 3: 'right', 4: 'line', 5: 'sune', 6: 'one', 7: 'one' };
  var GUIDE = { 1: 'top', 2: 'side', 3: 'left', 4: 'l', 5: 'sune', 6: 'one', 7: 'one' };
  var SELF = { 1: ['mid', 'top', 'bottom'], 2: ['side', 'stuck', 'up'], 3: ['right', 'left', 'stuck'], 4: ['l', 'line', 'dot'], 5: ['sune', 'c2', 'c0'],
    6: ['one', 'none', 'one'], 7: ['one', 'none', 'one'] };
  var SLOTS = { 1: ['DF', 'DR', 'DB', 'DL'], 2: ['DFR', 'DBR', 'DBL', 'DFL'], 3: ['FR', 'BR', 'BL', 'FL'] };
  var RIGHT = "U R U' R' U' F' U F", LEFT = "U' L' U L U F U' F'", SEXY = "R U R' U'";
  var SUNE = "R U R' U R U2 R'", CROSS = "F R U R' U' F'", UA = "R U' R U R U R U' R' U' R2";

  function rng(seed) {   // mulberry32
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var int = function (r, n) { return Math.floor(r() * n); };
  function mapAlg(alg, k) {   // xoay công thức quanh trục dọc: F->R->B->L
    return N.parse(alg).map(function (m) { var p = N.split(m), i = CYC.indexOf(p.face); return i < 0 ? m : N.join(CYC.charAt((i + k) % 4), p.turns); });
  }
  function merge(moves) {   // gộp hai nước liền nhau cùng mặt (U U -> U2, U U' -> bỏ)
    var out = [];
    moves.forEach(function (m) {
      var last = out[out.length - 1];
      if (last && N.split(last).face === N.split(m).face) {
        out.pop(); var j = N.join(N.split(m).face, N.split(last).turns + N.split(m).turns); if (j) out.push(j);
      } else out.push(m);
    });
    return out;
  }
  function solve(state, k) {   // nước của RB.lbl từ thế này tới hết bước k; null = không giải được
    var st = state, all = [], i, nx;
    for (i = 0; i < 90; i++) {
      if (L.stage(st) >= k) return merge(all);
      nx = L.next(st); if (!nx || !nx.moves.length) return null;
      st = S.applySeq(st, nx.moves); all = all.concat(nx.moves);
    }
    return null;
  }
  function home(state, name) { return G.make('c:' + name)(state); }
  function pending(state, k) { return SLOTS[k].filter(function (n) { return !home(state, n); }); }
  function facelet(name, face) {
    var p = G.pos(name).join();
    return S.FACELETS.filter(function (f) { return f.face === face && f.pos.join() === p; })[0].index;
  }
  function topCount(state, ids) { var y = state.charAt(4); return ids.filter(function (i) { return state.charAt(i) === y; }).length; }
  function kind(state, k) {
    var nx, name, c, n, sol;
    if (k <= 3) {
      nx = L.next(state); if (!nx || !nx.target.length) return '';
      name = nx.target[0]; var y = G.pos(name)[1];
      if (k === 1) return y > 0 ? 'top' : y < 0 ? 'bottom' : 'mid';
      if (k === 2) return y < 0 ? 'stuck' : state.charAt(facelet(name, 'U')) === state.charAt(31) ? 'up' : 'side';
      var t = nx.explain.en; return /right algorithm/.test(t) ? 'right' : /left algorithm/.test(t) ? 'left' : 'stuck';
    }
    if (k === 4) {
      var e = [1, 3, 5, 7].filter(function (i) { return state.charAt(i) === state.charAt(4); });
      return e.length === 0 ? 'dot' : e.join() === '1,7' || e.join() === '3,5' ? 'line' : 'l';
    }
    if (k === 5) {
      n = topCount(state, [0, 2, 6, 8]);
      if (n !== 1) return n === 0 ? 'c0' : 'c2';
      for (c = 0; c < 4; c++) if (L.stage(S.applySeq(state, PRE[c].concat(N.parse(SUNE)))) >= 5) return 'sune';
      return 'anti';
    }
    sol = (k === 6 ? ['UFR', 'UFL', 'UBR', 'UBL'] : ['UF', 'UR', 'UL', 'UB']).filter(function (s) { return home(state, s); });
    return sol.length ? 'one' : 'none';
  }
  function signature(state, k) {   // "hình dạng" của thế: chỉ phần người học phải nhìn
    if (k >= 4) return [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 18, 19, 20, 36, 37, 38, 45, 46, 47].map(function (i) { return state.charAt(i); }).join('');
    return pending(state, k).map(function (slot) {   // mảnh thuộc khe này đang ở đâu, quay ra sao
      var cols = slot.split('').map(function (f) { return state.charAt(centreIndex(f)); }).sort().join('');
      var cb = S.CUBIES.filter(function (q) { return q.type !== 'center' && q.facelets.map(function (i) { return state.charAt(i); }).sort().join('') === cols; })[0];
      return slot + '@' + cb.pos.join('') + ':' + cb.facelets.map(function (i) { return state.charAt(i); }).join('');
    }).join('|');
  }
  function centreIndex(face) { return 'URFDLB'.indexOf(face) * 9 + 4; }

  function disturb(st, k, slot, want, r) {   // đẩy mảnh ở khe slot ra khỏi chỗ, không đụng khe khác ở tầng dưới
    var j = SLOTS[k].indexOf(slot), seq = [];
    if (k === 1) {
      seq = mapAlg(want === 'bottom' ? "F D' L D" : want === 'mid' ? (r() < 0.5 ? 'F' : "F'") : 'F2', j).concat(want === 'top' ? PRE[int(r, 4)] : []);
    } else if (k === 2) {
      var reps = 1 + int(r, 5), base = mapAlg(SEXY, j), i;
      for (i = 0; i < reps; i++) seq = seq.concat(base);
      seq = seq.concat(PRE[int(r, 4)]);
    } else {
      var a = mapAlg(r() < 0.5 ? RIGHT : LEFT, j);
      seq = want === 'stuck' ? a.concat(['U2'], a) : a.concat(PRE[int(r, 4)]);
    }
    return S.applySeq(st, seq);
  }
  function lower(r, k) {   // bước 1-3: từ khối xong, trộn mọi thứ TRÊN bước k bằng cụm giữ nguyên tầng 1..k (không cần tìm kiếm nên rất nhanh)
    var ll = [SUNE, L.algs.corners, UA, CROSS], algs = k === 1 ? [SEXY, RIGHT, LEFT].concat(ll) : k === 2 ? [RIGHT, LEFT].concat(ll) : ll, st = BASE, i, j;
    var n = 14 + int(r, 6);
    for (i = 0; i < n; i++) {
      var alg = algs[int(r, algs.length)], reps = alg === SEXY ? 1 + int(r, 5) : 1, seq = PRE[int(r, 4)], one = mapAlg(alg, int(r, 4));
      for (j = 0; j < reps; j++) seq = seq.concat(one);
      st = S.applySeq(st, seq);
    }
    return S.applySeq(st, PRE[int(r, 4)]);
  }
  function upper(r, k) {   // bước 4-7: trộn lớp vàng
    var algs = k === 4 ? [CROSS, SUNE, L.algs.corners, UA] : k === 5 ? [SUNE, L.algs.corners] : k === 6 ? [L.algs.corners, UA] : [UA];
    var st = BASE, i, n = 3 + int(r, 7);
    for (i = 0; i < n; i++) {
      var seq = mapAlg(algs[int(r, algs.length)], int(r, 4));
      st = S.applySeq(st, k === 7 ? seq : PRE[int(r, 4)].concat(seq));
    }
    return k === 7 ? st : S.applySeq(st, PRE[int(r, 4)]);
  }
  function build(r, k, left, want) {
    var st;
    if (k >= 4) {
      st = upper(r, k); return L.stage(st) === k - 1 ? st : null;
    }
    st = lower(r, k);
    var slots = SLOTS[k].slice(), n = left || 2, i, j, t;
    for (i = slots.length - 1; i > 0; i--) { j = int(r, i + 1); t = slots[i]; slots[i] = slots[j]; slots[j] = t; }
    var w = want || KINDS[k][int(r, 3)];
    for (i = 0; i < n; i++) st = disturb(st, k, slots[i], w, r);
    return pending(st, k).length === n && L.stage(st) === k - 1 ? st : null;
  }
  function make(k, o) {
    o = o || {};
    var seed = o.seed == null ? Math.floor(Math.random() * 4294967296) : o.seed >>> 0, r = rng(seed), avoid = o.avoid || [], best = null, i;
    var cap = k >= 4 ? 260 : 30;
    for (i = 0; i < cap || (i < 300 && !(best && best.fit)); i++) {   // chưa gặp đúng loại yêu cầu thì thử thêm (seed cũ đã đúng loại không đổi thế)
      var st = build(r, k, o.left, o.kind); if (!st) continue;
      var kd = kind(st, k), fit = !o.kind || kd === o.kind;
      if (!fit && best) continue;
      if (k >= 4) {   // bỏ thế chỉ cần xoay tầng trên (kiểm sau khi đã đúng loại cho nhanh)
        var nx = L.next(st); if (!nx || nx.moves.every(function (m) { return m.charAt(0) === 'U'; })) continue;
      }
      var sig = signature(st, k), fresh = avoid.indexOf(sig) < 0;
      if (!best || (fit && !best.fit) || (fit && fresh && !best.fresh)) best = { state: st, kind: kd, sig: sig, fit: fit, fresh: fresh };
      if (best.fit && best.fresh) break;
      if (i > 90 && best.fit) break;
    }
    if (!best) return null;
    return { seed: seed, k: k, kind: best.kind, sig: best.sig, state: best.state, solution: solve(best.state, k) };
  }
  function spec(k, beat, i, round) {
    if (beat === 0) return { left: 1, kind: DEMO[k] };
    if (beat === 1) return { left: k === 2 ? 1 : 2, kind: GUIDE[k] };
    if (beat === 3) return { left: k === 2 || k === 3 ? 1 : 2, kind: TRICKY[k] };
    var list = SELF[k];
    return { left: k === 1 ? 2 : i === 2 && k < 4 ? 2 : 1, kind: list[(i + (round || 0)) % list.length] };
  }
  return { make: make, solve: solve, kind: kind, merge: merge, rng: rng, spec: spec, mapAlg: mapAlg, pending: pending, sig: signature, KINDS: KINDS, TRICKY: TRICKY, BASE: BASE };
});
