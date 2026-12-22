/* rb-bld.js - logic bịt mắt Old Pochmann chuẩn (chưa có UI). Người bịt mắt chỉ nhìn khối MỘT lần: trace() đọc CẢ chữ cạnh và chữ góc
 * từ khối ban đầu (mô phỏng lý tưởng: mỗi chữ = đổi chỗ mảnh buffer với mảnh đích, bỏ qua tác dụng phụ của alg).
 * Buffer cạnh UR (chữ B/M), đích T-perm = chữ D (UL). Buffer góc UBL (chữ A/E/R), đích Y-perm biến thể = chữ P (RDF).
 * Mọi setup chỉ nước mặt ngoài (bảng sinh rb-bld-setups.js) và chọn sao cho tác dụng phụ luôn là CÙNG một cặp mảnh:
 *   T-perm đổi thêm góc UFR<->UBR; Y biến thể đổi thêm cạnh UB<->UL. Nên khi số chữ cạnh lẻ (parity) còn thừa đúng 2 cặp đó:
 *   chèn 1 bước parity (Ra-perm 15 nước, tác dụng = đổi góc UFR<->UBR + cạnh UB<->UL) SAU cạnh, TRƯỚC góc.
 * Trình tự solve: cạnh (setup+T+undo) -> [parity nếu lẻ] -> góc (setup+Y+undo). Chu trình kẹt / mảnh xoay-lật: bắn vào ô đầu của 1 mảnh chưa giải.
 * API: RB.bld = { ALG:{E,C}, PARITY, trace(state)->{edges,corners,parity,steps}, solve(state)->{steps,moves,edges,corners,parity,length,solved},
*   shot(state,kind,letter), shotMoves(kind,letter)->{setup,alg,moves}, homeLetter(state,kind,letter), unsolved(state,kind), ideal(state,kind,letter) (đổi chỗ lý tưởng buffer<->đích, dùng
 * minh hoạ), letters }.
 *   kind 'E'|'C'; step = {kind:'E'|'C'|'P', letter, setup, alg, moves}. UMD. */
(function (root, factory) {
  var dep = typeof module === 'object' && module.exports
    ? [require('./rb-state.js'), require('./rb-notation.js'), require('./rb-bld-letters.js'), require('./rb-bld-setups.js')]
    : [root.RB.state, root.RB.notation, root.RB.bldLetters, root.RB.bldSetups];
  var api = factory.apply(null, dep);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.RB = root.RB || {}; root.RB.bld = api; }
})(typeof self !== 'undefined' ? self : this, function (S, N, L, SETUPS) {
  var ALG = { E: "R U R' U' R' F R2 U' R' U' R U R' F'", C: "R U' R' U' R U R' F' R U R' U' R' F R" };
  var PARITY = "R U' R' U' R U R D R' U' R D' R' U2 R' U'"; // Ra-perm (parity Old Pochmann thông dụng): đổi góc UFR<->UBR và cạnh UB<->UL
  var TARGET = { E: 'D', C: 'P' };
  var BUF = { E: L.EDGE_BUFFER, C: L.CORNER_BUFFER };
  var MAP = { E: L.EDGE, C: L.CORNER };
  var HOME = { E: {}, C: {} };
  ['E', 'C'].forEach(function (k) {
    Object.keys(MAP[k]).forEach(function (l) {
      var cols = L.pieceStickers(k, l).map(function (x) { return S.SOLVED.charAt(MAP[k][x]); }).sort().join('');
      HOME[k][cols + S.SOLVED.charAt(MAP[k][l])] = l;
    });
  });

  function shotMoves(kind, letter) {
    var su = SETUPS[kind][letter];
    if (su === undefined) throw new Error('Chữ không bắn được: ' + kind + letter);
    var moves = N.parse(su).concat(N.parse(ALG[kind]), N.parse(N.invert(su)));
    return { setup: su, alg: ALG[kind], moves: N.format(moves) };
  }
  function shot(state, kind, letter) { return S.applySeq(state, shotMoves(kind, letter).moves); }
  // chữ nơi ô ở vị trí `letter` thuộc về khi khối đã giải
  function homeLetter(state, kind, letter) {
    var cols = L.pieceStickers(kind, letter).map(function (x) { return state.charAt(MAP[kind][x]); }).sort().join('');
    return HOME[kind][cols + state.charAt(MAP[kind][letter])];
  }
  function pieceOk(state, kind, letter) {
    return L.pieceStickers(kind, letter).every(function (x) { return state.charAt(MAP[kind][x]) === S.SOLVED.charAt(MAP[kind][x]); });
  }
  function unsolved(state, kind) {
    var seen = {}, out = [], buf = L.pieceStickers(kind, BUF[kind]);
    Object.keys(MAP[kind]).forEach(function (l) {
      var ps = L.pieceStickers(kind, l);
      if (seen[ps[0]] || ps.indexOf(BUF[kind]) >= 0) return;
      seen[ps[0]] = 1;
      if (!pieceOk(state, kind, l)) out.push(ps[0]);
    });
    return out;
  }
  // đổi chỗ lý tưởng: chỉ mảnh buffer và mảnh đích hoán đổi (đúng chiều xoay), bỏ tác dụng phụ của alg
  var ID = ''; for (var q = 0; q < 54; q++) ID += String.fromCharCode(48 + q);
  function ideal(state, kind, letter) {
    var perm = S.applySeq(ID, shotMoves(kind, letter).moves), keep = {}, c = state.split('');
    L.pieceStickers(kind, BUF[kind]).concat(L.pieceStickers(kind, letter)).forEach(function (x) { keep[MAP[kind][x]] = 1; });
    Object.keys(keep).forEach(function (j) { c[j] = state.charAt(perm.charCodeAt(j) - 48); });
    return c.join('');
  }
  // dò chữ của 1 loại mảnh từ khối ban đầu
  function rawLetters(state, kind) {
    var out = [], bp = L.pieceStickers(kind, BUF[kind]), s = state;
    for (;;) {
      var t = homeLetter(s, kind, BUF[kind]), rest = unsolved(s, kind);
      if (bp.indexOf(t) >= 0) { if (!rest.length) break; t = rest[0]; }
      out.push(t); s = ideal(s, kind, t);
      if (out.length > 40) throw new Error('Chu trình không kết thúc');
    }
    return out;
  }
  function stepOf(kind, letter) { var m = shotMoves(kind, letter); return { kind: kind, letter: letter, setup: m.setup, alg: m.alg, moves: m.moves }; }
  function trace(state) {
    var e = rawLetters(state, 'E'), c = rawLetters(state, 'C'), steps = [];
    e.forEach(function (l) { steps.push(stepOf('E', l)); });
    var parity = e.length % 2 === 1;
    if (parity) steps.push({ kind: 'P', letter: '', setup: '', alg: PARITY, moves: PARITY });
    c.forEach(function (l) { steps.push(stepOf('C', l)); });
    return { edges: e, corners: c, parity: parity, steps: steps };
  }
  function solve(state) {
    var t = trace(state), all = t.steps.map(function (x) { return x.moves; }).join(' ');
    var moves = N.format(N.parse(all));
    return { steps: t.steps, moves: moves, edges: t.edges, corners: t.corners, parity: t.parity, length: N.parse(moves).length,
      solved: S.applySeq(state, moves) === S.SOLVED };
  }
  return { ALG: ALG, PARITY: PARITY, SETUPS: SETUPS, trace: trace, solve: solve, shot: shot, shotMoves: shotMoves, ideal: ideal, homeLetter: homeLetter,
    unsolved: unsolved, letters: L };
});
