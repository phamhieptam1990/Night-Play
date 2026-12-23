/* rb-suggest-logic.js - "đúng lúc này nên làm công thức nào" cho khối 3×3 theo phương pháp từng lớp (trắng ĐÁY, vàng TRÊN, xanh lá trước = khoá Cơ bản). UMD (trình duyệt + Node).
 * RB.suggest = { analyse(state) -> { stage (0..7 = số bước xong của RB.lbl.stage, -1 = khối không hợp lệ), name{vi,en}, items:[{ id, name{vi,en}, note{vi,en}, moves[] (áp được lên khối THẬT, đã gồm U xoay trước), frame[] (cùng nước, hệ trắng-đáy), prefix[] }], top (trạng thái hệ trắng-đáy để vẽ hình), sure }, generic }.
 * Không đoán: bước tầng 2/chữ thập vàng/mặt vàng/góc/cạnh chọn công thức bằng NHÌN TRƯỚC (mô phỏng từng ứng viên với U xoay trước 0-3 lần, chấm số mảnh đúng); chỉ gợi ý khi điểm tăng. Chữ thập trắng + tầng 1 tự do (stage 0-1) => sure:false, hiện các cụm hay dùng.
 * Nước trả về đã đổi về hệ khối thật bằng RB.state.mapMoves (khối cầm lệch hướng vẫn đúng). */
(function (root, factory) {
  var nd = typeof module === 'object' && module.exports, R = nd ? null : root.RB;
  var api = factory(nd ? require('./rb-notation.js') : R.notation, nd ? require('./rb-state.js') : R.state, nd ? require('./rb-lesson-goal.js') : R.lessonGoal, nd ? require('./rb-lbl.js') : R.lbl);
  if (nd) module.exports = api; else { root.RB = root.RB || {}; root.RB.suggest = api; }
})(typeof self !== 'undefined' ? self : this, function (N, S, G, LBL) {
  var RIGHT = "U R U' R' U' F' U F", LEFT = "U' L' U L U F U' F'", YC = "F R U R' U' F'", SUNE = "R U R' U R U2 R'", ANTI = "R U2 R' U' R U' R'";
  var AA = "R' F R' B2 R F' R' B2 R2", UA = "R U' R U R U R U' R' U' R2", UB = "R2 U R U R' U' R' U' R' U R'";
  var P = function (vi, en) { return { vi: vi, en: en }; };
  var TURNS = [[], ['U'], ['U2'], ["U'"]];
  var cache = {};
  function cnt(spec) { var gs = spec.split(' ').map(function (t) { return G.make(t); }); return function (s) { return gs.filter(function (g) { return g(s); }).length; }; }
  var SC = { mid: cnt('c:FR c:FL c:BR c:BL'), yc: cnt('y:UF y:UR y:UL y:UB'), yf: cnt('y:UFR y:UFL y:UBR y:UBL'), co: cnt('c:UFR c:UFL c:UBR c:UBL'), ed: cnt('c:UF c:UR c:UL c:UB') };
  function yrot(alg, k) { var CYC = 'FRBL'; return N.parse(alg).map(function (x) { var p = N.split(x), i = CYC.indexOf(p.face); return i < 0 ? x : N.join(CYC.charAt((i + k) % 4), p.turns); }); }
  function scoreMax(sc, s) { var b = 0; TURNS.forEach(function (t) { b = Math.max(b, sc(S.applySeq(s, t))); }); return b; }
  function best(ns, cands, sc) {   // nhìn trước: U xoay trước (0-3) + ứng viên + U xoay sau; chọn điểm cao nhất, hoà thì ưu tiên ít xoay U. Không tăng thì nhìn trước 2 công thức (L -> gạch -> chữ thập, 2 góc vàng -> Sune 2 lần)
    var base = scoreMax(sc, ns), top = null, two = null;
    TURNS.forEach(function (p) { cands.forEach(function (c) {
      var s1 = S.applySeq(ns, p.concat(c.moves)), v = scoreMax(sc, s1);
      if (v > base && (!top || v > top.v)) top = { v: v, p: p, c: c };
      if (!top && !two) TURNS.forEach(function (p2) { cands.forEach(function (c2) {
        if (two) return; var v2 = scoreMax(sc, S.applySeq(s1, p2.concat(c2.moves))); if (v2 > base) two = { v: v2, p: p, c: c, step: 1 };
      }); });
    }); });
    return top || two;
  }
  var CS = {
    mid: [{ id: 'mid-right', name: P('Cạnh sang phải', 'Edge to the right'), moves: N.parse(RIGHT) }, { id: 'mid-left', name: P('Cạnh sang trái', 'Edge to the left'), moves: N.parse(LEFT) }],
    yc: [{ id: 'yc', name: P('Chữ thập vàng', 'Yellow cross'), moves: N.parse(YC) }],
    yf: [{ id: 'sune', name: P('Sune', 'Sune'), moves: N.parse(SUNE) }, { id: 'antisune', name: P('Antisune', 'Antisune'), moves: N.parse(ANTI) }],
    co: [0, 1, 2, 3].map(function (k) { return { id: 'aa' + k, name: P('Hoán 3 góc (Aa)', '3-corner cycle (Aa)'), moves: yrot(AA, k) }; }),
    ed: [0, 1, 2, 3].map(function (k) { return { id: 'ua' + k, name: P('U-perm a', 'U-perm a'), moves: yrot(UA, k) }; }).concat([0, 1, 2, 3].map(function (k) { return { id: 'ub' + k, name: P('U-perm b', 'U-perm b'), moves: yrot(UB, k) }; }))
  };
  var STAGE = [P('Chữ thập trắng', 'White cross'), P('Góc trắng', 'White corners'), P('Tầng giữa', 'Middle layer'), P('Chữ thập vàng', 'Yellow cross'), P('Mặt vàng', 'Yellow face'), P('Góc vàng', 'Yellow corners'), P('Cạnh vàng', 'Yellow edges'), P('Đã giải xong', 'Solved')];
  var GEN = [{ id: 'g-sexy', name: P('Cụm sexy', 'Sexy move'), moves: N.parse("R U R' U'") }, { id: 'g-rev', name: P('Sexy ngược', 'Reverse sexy'), moves: N.parse("U R U' R'") }, { id: 'g-yc', name: P('Chữ thập vàng', 'Yellow cross'), moves: N.parse(YC) }];
  function ycNote(ns) {
    var y = ['UF', 'UR', 'UB', 'UL'].filter(function (n) { return G.make('y:' + n)(ns); });
    return y.length === 0 ? P('Chấm', 'Dot') : y.length === 2 ? (((y.indexOf('UF') >= 0) === (y.indexOf('UB') >= 0)) ? P('Gạch', 'Line') : P('Chữ L', 'L-shape')) : null;
  }
  function analyse(state) {
    var n = S.normalize(state); if (!n) return { stage: -1, items: [], sure: false };
    var rot = n.rot.concat(['z2']), ns = S.applySeq(state, rot), st = LBL.stage(state), out = { stage: st, name: STAGE[Math.max(0, Math.min(7, st))], items: [], top: ns, sure: false };
    var real = function (m) { return S.mapMoves(rot, m); };
    var pack = function (t, extra) { var fr = t.p.concat(t.c.moves); return Object.assign({ id: t.c.id, name: t.c.name, prefix: t.p, frame: fr, moves: real(fr) }, extra || {}); };
    var key = ['', '', 'mid', 'yc', 'yf', 'co', 'ed'][st], t;
    if (key && (t = best(ns, CS[key], SC[key]))) {
      var extra = (t.step ? { step: P('Bước 1/2: làm tiếp sau khi xong', 'Step 1 of 2: repeat when done') } : {}); Object.assign(extra, key === 'yc' ? { note: ycNote(ns) } : key === 'ed' ? { name: P(/^ub/.test(t.c.id) ? 'U-perm b' : 'U-perm a', /^ub/.test(t.c.id) ? 'U-perm b' : 'U-perm a') } : {});
      out.items.push(pack(t, extra)); out.sure = true;
    } else if (st >= 2 && st < 7) out.sure = false;
    if (!out.sure && st < 7) out.items = GEN.map(function (g) { return { id: g.id, name: g.name, prefix: [], frame: g.moves, moves: real(g.moves) }; });
    return out;
  }
  return { analyse: analyse, generic: GEN, STAGE: STAGE };
});
