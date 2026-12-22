/* rb-lbl.js - bộ giải "kiểu người học" (phương pháp từng lớp, đúng khoá Cơ bản): trắng trên, vàng dưới. UMD (trình duyệt + Node).
 * RB.lbl = { stage(state)->0..7 (số bước đã xong, -1 = khối sai), next(state)->{stage, step, done, stageName{vi,en}, target[tên mảnh thật],
 *   focus (chuỗi cho rb-lesson-hl), moves[] (áp được lên khối hiện tại), explain{vi,en}} | null, names:[{vi,en}x7] }.
 * Bước: 1 chữ thập trắng, 2 góc trắng (R' D' R D), 3 tầng giữa (2 thuật toán), 4 chữ thập vàng, 5 Sune, 6 hoán vị góc, 7 hoán vị cạnh.
 * Bước 6 dùng hoán vị 3 góc R' B R' F2 R B' R' F2 R2 (thuật toán 14 nước của bài 6 chỉ đổi chỗ 2 cặp góc, không giải được mọi ca).
 * Khối có tâm lệch được xoay chuẩn (RB.state.normalize), tính, rồi đổi nước + tên mảnh về hệ khối thật. Mỗi next() chỉ trả MỘT bước nhỏ. */
(function (root, factory) {
  var nd = typeof module === 'object' && module.exports;
  var api = factory(nd ? require('./rb-notation.js') : root.RB.notation, nd ? require('./rb-state.js') : root.RB.state,
    nd ? require('./rb-lesson-goal.js') : root.RB.lessonGoal);
  if (nd) module.exports = api; else { root.RB = root.RB || {}; root.RB.lbl = api; }
})(typeof self !== 'undefined' ? self : this, function (N, S, G) {
  var FACES = 'URFDLB', CYC = 'FRBL', OPP = [3, 4, 5, 0, 1, 2];
  var CN = { U: ['trắng', 'white'], R: ['đỏ', 'red'], F: ['xanh lá', 'green'], D: ['vàng', 'yellow'], L: ['cam', 'orange'], B: ['xanh dương', 'blue'] };
  var NAMES = [['Chữ thập trắng', 'White cross'], ['Bốn góc trắng', 'White corners'], ['Tầng giữa', 'Middle layer'], ['Chữ thập vàng', 'Yellow cross'],
    ['Cả mặt vàng', 'Whole yellow face'], ['Góc vàng về đúng chỗ', 'Yellow corners in place'], ['Cạnh vàng về đúng chỗ', 'Yellow edges in place']]
    .map(function (p) { return { vi: p[0], en: p[1] }; });
  var SPEC = ['UF UR UL UB', 'UFR UFL UBR UBL', 'FR FL BR BL', 'o:DF o:DR o:DL o:DB', 'f:D', 'DFR DFL DBR DBL'], acc = '';
  var GOAL = SPEC.map(function (s) { acc += (acc ? ' ' : '') + s; return G.make(acc); }); GOAL.push(G.make('solved'));

  var TAG = '', i0; for (i0 = 0; i0 < 54; i0++) TAG += String.fromCharCode(65 + i0);
  var MOVES = [], DEST = {};
  FACES.split('').forEach(function (f) {
    ['', "'", '2'].forEach(function (s) {
      var m = f + s, t = S.applyMove(TAG, m), d = [], j; MOVES.push(m);
      for (j = 0; j < 54; j++) d[j] = t.indexOf(TAG.charAt(j));
      DEST[m] = d;
    });
  });
  function run(st, mv) {
    var s = st.split(''), i, j, d, t;
    for (i = 0; i < mv.length; i++) { d = DEST[mv[i]]; t = new Array(54); for (j = 0; j < 54; j++) t[d[j]] = s[j]; s = t; }
    return s.join('');
  }
  function mapAlg(moves, k) {   // xoay khối quanh trục dọc k lần: F->R->B->L->F (thuật toán dùng cho khe khác)
    return moves.map(function (m) { var p = N.split(m), i = CYC.indexOf(p.face); return i < 0 ? m : N.join(CYC.charAt((i + k) % 4), p.turns); });
  }
  var BYPOS = {}; S.CUBIES.forEach(function (c) { BYPOS[c.pos.join(',')] = c; });
  function cols(st, c) { return c.facelets.map(function (i) { return st.charAt(i); }).sort().join(''); }
  function locate(st, name) {
    var want = name.split('').sort().join(''), i;
    for (i = 0; i < S.CUBIES.length; i++) if (S.CUBIES[i].type !== 'center' && cols(st, S.CUBIES[i]) === want) return S.CUBIES[i];
    return null;
  }
  function posName(p) { return (p[1] > 0 ? 'U' : p[1] < 0 ? 'D' : '') + (p[2] > 0 ? 'F' : p[2] < 0 ? 'B' : '') + (p[0] > 0 ? 'R' : p[0] < 0 ? 'L' : ''); }
  function isHome(st, name) { return BYPOS[G.pos(name).join(',')].facelets.every(function (i) { return st.charAt(i) === S.SOLVED.charAt(i); }); }
  function cnt(st, names) { return names.filter(function (n) { return isHome(st, n); }).length; }
  function cname(l, k) { return l.split('').map(function (c) { return CN[c][k]; }).join('-'); }
  var DT = [['D'], ['D2'], ["D'"]], PRE = [[]].concat(DT);

  // ---- bước 1: tìm kiếm ngắn trên trạng thái trừu tượng của các cạnh (24 trạng thái mỗi cạnh) ----
  var EP = S.CUBIES.filter(function (c) { return c.type === 'edge'; }), EPI = {}, FPOS = {}, ETR = [];
  EP.forEach(function (c, p) { EPI[c.pos.join(',')] = p; c.facelets.forEach(function (f, w) { FPOS[f] = { p: p, w: w }; }); });
  EP.forEach(function (c, p) {
    [0, 1].forEach(function (o) { var row = []; MOVES.forEach(function (m, mi) { var n = FPOS[DEST[m][c.facelets[o]]]; row[mi] = n.p * 2 + n.w; }); ETR[p * 2 + o] = row; });
  });
  function edgeState(st, side) {
    var c = locate(st, 'U' + side); return EPI[c.pos.join(',')] * 2 + (st.charAt(c.facelets[0]) === 'U' ? 0 : 1);
  }
  var DIST = {};
  function dist(h) {
    if (DIST[h]) return DIST[h];
    var d = DIST[h] = [], q = [h], i, m, n; for (i = 0; i < 24; i++) d[i] = 99; d[h] = 0;
    for (i = 0; i < q.length; i++) for (m = 0; m < 18; m++) { n = ETR[q[i]][m]; if (d[n] === 99) { d[n] = d[q[i]] + 1; q.push(n); } }
    return d;
  }
  function search(cur, home, maxLim) {
    var tabs = home.map(dist), path = [], lim, c = cur.slice(), fd = 0;
    function dfs(d, last) {
      var h = 0, i, m, f, save, v;
      for (i = 0; i < c.length; i++) { v = tabs[i][c[i]]; if (v > h) h = v; }
      if (h === 0) { fd = d; return true; } if (d + h > lim) return false;
      for (m = 0; m < 18; m++) {
        f = (m / 3) | 0; if (f === last || (OPP[f] === last && f < last)) continue;
        save = c.slice(); for (i = 0; i < c.length; i++) c[i] = ETR[c[i]][m];
        path[d] = m; if (dfs(d + 1, f)) return true; c = save;
      }
      return false;
    }
    for (lim = 1; lim <= maxLim; lim++) { c = cur.slice(); if (dfs(0, -1)) return path.slice(0, fd).map(function (m) { return MOVES[m]; }); }
    return null;
  }
  function stepCross(st) {
    var sides = ['F', 'R', 'L', 'B'], best = null;
    var st0 = sides.map(function (s) { return edgeState(st, s); }), hm = sides.map(function (s) { return edgeState(S.SOLVED, s); });
    sides.forEach(function (s, i) {
      if (st0[i] === hm[i]) return;
      var cur = [st0[i]], home = [hm[i]];
      sides.forEach(function (t, j) { if (j !== i && st0[j] === hm[j]) { cur.push(st0[j]); home.push(hm[j]); } });
      var p = search(cur, home, best ? best.mv.length - 1 : 9); if (p) best = { mv: p, side: s };
    });
    var c = locate(st, 'U' + best.side), mv = N.format(best.mv);
    return { moves: best.mv, target: [posName(c.pos), 'U' + best.side], vi: 'Đưa cạnh ' + cname('U' + best.side, 0) + ' về giữa tâm trắng và tâm ' + CN[best.side][0] +
      ' mà không làm hỏng cạnh đã xong: ' + mv + '.', en: 'Bring the ' + cname('U' + best.side, 1) + ' edge between the white centre and the ' + CN[best.side][1] +
      ' centre without breaking finished edges: ' + mv + '.' };
  }

  // ---- bước 2: góc trắng, lặp R' D' R D ----
  var A2 = N.parse("R' D' R D"), C2 = [['UFR', 0], ['UBR', 1], ['UBL', 2], ['UFL', 3]], CK = { UFR: 0, UBR: 1, UBL: 2, UFL: 3 };
  function repeat(alg, r) { var o = [], i; for (i = 0; i < r; i++) o = o.concat(alg); return o; }
  function stepCorners(st) {
    var put = null, pop = null, before = cnt(st, C2.map(function (e) { return e[0]; }));
    C2.forEach(function (e) {
      var name = e[0], loc = locate(st, name), y = loc.pos[1], j, s, r, k, alg, seq, ok;
      if (isHome(st, name)) return;
      if (y === -1) {
        var sp = G.pos(name), under = [sp[0], -1, sp[2]].join(','); alg = mapAlg(A2, e[1]);
        for (j = 0; j < 4; j++) { s = run(st, PRE[j]); if (locate(s, name).pos.join(',') === under) break; }
        for (r = 1; r <= 6; r++) {
          seq = PRE[j].concat(repeat(alg, r)); s = run(st, seq);
          if (isHome(s, name)) { if (GOAL[0](s) && cnt(s, C2.map(function (x) { return x[0]; })) > before && (!put || seq.length < put.moves.length)) put = { moves: seq, name: name, r: r,
            pre: j, from: loc }; break; }
        }
      } else if (!pop) {
        for (k = 0; k < 4; k++) if (G.pos(C2[k][0]).join(',') === loc.pos.join(',')) break;
        alg = mapAlg(A2, k);
        for (r = 1; r <= 3; r++) {
          seq = repeat(alg, r); s = run(st, seq); ok = locate(s, name).pos[1] === -1 && GOAL[0](s) && cnt(s, C2.map(function (x) { return x[0]; })) >= before;
          if (ok) { pop = { moves: seq, name: name, r: r, from: loc, k: k }; break; }
        }
      }
    });
    var b = put || pop, nm = b.name, h = posName(G.pos(nm)), a = N.format(mapAlg(A2, put ? CK[nm] : b.k)), vn = cname(nm, 0), en = cname(nm, 1);
    if (put) return { moves: b.moves, target: [posName(b.from.pos), h], vi: 'Đưa góc ' + vn + ' xuống ngay dưới ô trống của nó, rồi lặp ' + a + ' ' + b.r + ' lần cho tới khi góc vào chỗ: ' +
      N.format(b.moves) + '.', en: 'Put the ' + en + ' corner right under its slot, then repeat ' + a + ' ' + b.r + ' times until it drops in: ' + N.format(b.moves) + '.' };
    return { moves: b.moves, target: [posName(b.from.pos), h],
      vi: 'Góc ' + vn + ' đang ở tầng trên nhưng sai chỗ hoặc sai hướng: lặp ' + a + ' để đưa nó xuống tầng dưới: ' + N.format(b.moves) + '.',
      en: 'The ' + en + ' corner sits in the top layer but is wrong: repeat ' + a + ' to send it down: ' + N.format(b.moves) + '.' };
  }

  // ---- bước 3: tầng giữa, 2 thuật toán (sang phải / sang trái), đối xứng qua mapAlg ----
  var AR = N.parse("D R D' R' D' B' D B"), AL = N.parse("D' L' D L D B D' B'"), MID = ['FR', 'FL', 'BR', 'BL'];
  function slotOf(d, k) {
    var key = [mapAlg(['B'], k)[0], mapAlg([d ? 'L' : 'R'], k)[0]].sort().join('');
    return MID.filter(function (n) { return n.split('').sort().join('') === key; })[0];
  }
  function stepMiddle(st) {
    var cur = cnt(st, MID), ins = null, pop = null;
    [0, 1].forEach(function (d) { [0, 1, 2, 3].forEach(function (k) {
      var alg = mapAlg(d ? AL : AR, k), slot = slotOf(d, k), occ = cols(st, BYPOS[G.pos(slot).join(',')]);
      PRE.forEach(function (pre) {
        var mv = pre.concat(alg), s = run(st, mv), sc; if (!GOAL[1](s)) return; sc = cnt(s, MID);
        if (sc > cur) { if (!ins || mv.length < ins.mv.length) ins = { mv: mv, d: d, slot: slot, s: s }; }
        else if (sc === cur && !isHome(st, slot) && locate(s, occ).pos[1] === -1 && (!pop || mv.length < pop.mv.length)) pop = { mv: mv, d: d, slot: slot, occ: occ };
      });
    }); });
    if (ins) {   // mảnh vừa được xếp đúng = mảnh ở khe ins.slot sau khi làm
      var pc = cols(ins.s, BYPOS[G.pos(ins.slot).join(',')]), fromC = locate(st, pc), dir = ins.d ? ['trái', 'left'] : ['phải', 'right'];
      return { moves: ins.mv, target: [posName(fromC.pos), ins.slot], vi: 'Cạnh ' + cname(pc, 0) + ' ở lớp vàng: xoay lớp vàng cho màu bên khớp tâm, rồi dùng thuật toán sang ' +
        dir[0] + ': ' + N.format(ins.mv) + '.', en: 'The ' + cname(pc, 1) + ' edge is in the yellow layer: turn it to match its side centre, then use the ' + dir[1] + ' algorithm: '
          + N.format(ins.mv) + '.' };
    }
    return { moves: pop.mv, target: [pop.slot], vi: 'Cạnh ' + cname(pop.occ, 0) + ' đang ở tầng giữa nhưng sai chỗ: dùng thuật toán để đẩy nó xuống lớp vàng: ' + N.format(pop.mv) + '.',
      en: 'The ' + cname(pop.occ, 1) + ' edge is in the middle layer but wrong: use the algorithm to kick it down to the yellow layer: ' + N.format(pop.mv) + '.' };
  }

  // ---- bước 4-7: lớp cuối, xoay lớp vàng + thuật toán, tìm kiếm theo số lần làm ----
  var ALG_CORNERS = "R' B R' F2 R B' R' F2 R2";   // hoán vị 3 góc vàng (góc đúng ở sau-trái); nguồn chung với bài 6 (build-lessons.js)
  var LL = { 3: ["B R D R' D' B'", [0], 4], 4: ["R D R' D R D2 R'", [0], 5], 5: [ALG_CORNERS, [0, 1, 2, 3], 4], 6: ["R D' R D R D R D' R' D' R2", [0, 1, 2, 3], 4] };
  function lastLayer(st, stage) {
    var cfg = LL[stage], alg = N.parse(cfg[0]), target = GOAL[stage], keep = GOAL[stage - 1], seen = {}, level, depth, t0 = fin(st);
    function fin(s) { var j; for (j = 0; j < 4; j++) if (target(run(s, PRE[j]))) return PRE[j]; return null; }
    if (t0 && t0.length) return { moves: t0, k: 0 }; if (t0) return null;
    level = [{ st: st, first: null, len: 0 }]; seen[st] = 1;
    for (depth = 1; depth <= cfg[2]; depth++) {
      var nx = [], best = null;
      level.forEach(function (n) {
        cfg[1].forEach(function (k) { PRE.forEach(function (pre) {
          var a = pre.concat(mapAlg(alg, k)), s = run(n.st, a); if (!keep(s)) return;
          var first = n.first || { moves: a, k: k }, t = fin(s);
          if (t) { var tot = n.len + a.length + t.length; if (!best || tot < best.tot) best = { tot: tot, moves: depth === 1 ? a.concat(t) : first.moves, k: first.k }; }
          else if (!seen[s]) { seen[s] = 1; nx.push({ st: s, first: first, len: n.len + a.length }); }
        }); });
      });
      if (best) return best; level = nx;
    }
    return null;
  }
  var LLT = [['DF', 'DR', 'DL', 'DB'], ['DFR', 'DFL', 'DBR', 'DBL'], ['DFR', 'DFL', 'DBR', 'DBL'], ['DF', 'DR', 'DL', 'DB']];
  function yDown(st, names) {   // số mảnh có ô vàng hướng xuống
    return names.filter(function (n) {
      var f = BYPOS[G.pos(n).join(',')].facelets.filter(function (i) { return S.FACELETS[i].face === 'D'; });
      return f.length && st.charAt(f[0]) === 'D';
    }).length;
  }
  function stepLast(st, stage) {
    var r = lastLayer(st, stage) || { moves: mapAlg(N.parse(LL[stage][0]), 0), k: 0 }, mv = N.format(r.moves), d3 = stage === 3 ? yDown(st, LLT[0]) : 0, d4 = stage === 4 ? 4 - yDown(st,
      LLT[1]) : 0, back = '';
    if (stage >= 5 && r.k) back = [' Mặt ' + CN[CYC.charAt((r.k + 3) % 4)][0] + ' đóng vai mặt sau.', ' The ' + CN[CYC.charAt((r.k + 3) % 4)][1] + ' face plays the back.'];
    var V = [
      'Mặt vàng ' + (d3 === 0 ? 'mới chỉ có chấm' : d3 === 2 ? 'đang là chữ L hoặc đường thẳng' : 'chưa đủ chữ thập') + ': xoay lớp vàng cho khớp hình rồi làm B R D R\' D\' B\': ' + mv + '.',
      'Còn ' + d4 + ' góc chưa hướng xuống mặt vàng: xoay lớp vàng cho khớp rồi làm Sune (R D R\' D R D2 R\'): ' + mv + '.',
      'Hoán vị các góc vàng cho khớp màu hai tâm bên cạnh: ' + mv + '.' + (back ? back[0] : ''), 'Hoán vị 4 cạnh vàng cuối: ' + mv + '.' + (back ? back[0] : '')
    ];
    var E = [
      'The yellow face is ' + (d3 === 0 ? 'just a dot' : d3 === 2 ? 'an L or a line' : 'not a cross yet') + ': turn the bottom to match the shape and do B R D R\' D\' B\': ' + mv + '.',
      d4 + ' corners are not facing yellow yet: turn the bottom and do Sune (R D R\' D R D2 R\'): ' + mv + '.',
      'Swap the yellow corners until each matches both side centres: ' + mv + '.', 'Swap the last 4 yellow edges: ' + mv + '.'
    ];
    return { moves: r.moves, target: LLT[stage - 3], vi: V[stage - 3], en: E[stage - 3] + (back ? back[1] : '') };
  }

  function stageOf(st) { var s = 0; while (s < 7 && GOAL[s](st)) s++; return s; }
  var posMaps = {};
  function posMap(rot) {
    var key = rot.join(' '); if (posMaps[key]) return posMaps[key];
    var t = S.applySeq(TAG, rot), m = {}; S.CUBIES.forEach(function (c) { m[c.pos.join(',')] = S.FACELETS[t.charCodeAt(c.facelets[0]) - 65].pos; });
    return (posMaps[key] = m);
  }
  function stage(state) { var nz = typeof state === 'string' && state.length === 54 ? S.normalize(state) : null; return nz ? stageOf(nz.state) : -1; }
  function next(state) {
    var nz = typeof state === 'string' && state.length === 54 ? S.normalize(state) : null; if (!nz) return null;
    var st = nz.state, sg = stageOf(st), r;
    if (sg === 7) return { stage: 7, step: 7, done: true, stageName: { vi: 'Xong rồi', en: 'Solved' }, target: [], focus: '', moves: [],
      explain: { vi: 'Khối đã giải xong. Chúc mừng bạn!', en: 'The cube is solved. Congratulations!' } };
    r = sg === 0 ? stepCross(st) : sg === 1 ? stepCorners(st) : sg === 2 ? stepMiddle(st) : stepLast(st, sg);
    var pm = posMap(nz.rot), tg = r.target.map(function (n) { return posName(pm[G.pos(n).join(',')]); });
    return { stage: sg, step: sg + 1, done: false, stageName: NAMES[sg], target: tg, focus: tg.join(' '), moves: S.mapMoves(nz.rot, r.moves), explain: { vi: r.vi, en: r.en } };
  }
  return { stage: stage, next: next, names: NAMES, algs: { corners: ALG_CORNERS } };
});
