/* rb-bld-letters.js - bảng chữ Speffz cho bịt mắt. Mỗi mặt 4 chữ liên tiếp, bắt đầu từ góc trên-trái khi nhìn vào mặt:
 * U=ABCD, L=EFGH, F=IJKL, R=MNOP, B=QRST, D=UVWX (xoay ngược kim đồng hồ từ góc trên-trái; mặt U nhìn từ trên, B từ sau, D từ dưới).
 * Cạnh: A=UB B=UR C=UF D=UL | E=LU F=LF G=LD H=LB | I=FU J=FR K=FD L=FL | M=RU N=RB O=RD P=RF | Q=BU R=BL S=BD T=BR | U=DF V=DR W=DB X=DL
 * Góc : A=UBL B=UBR C=UFR D=UFL | E=LUB F=LUF G=LDF H=LDB | I=FUL J=FUR K=FDR L=FDL | M=RUF N=RUB O=RDB P=RDF | Q=BUR R=BUL S=BDL T=BDR | U=DFL V=DFR W=DBR X=DBL
 * API: RB.bldLetters = { EDGE:{letter:faceletIndex}, CORNER:{...}, edgeOf(i)->letter|null, cornerOf(i)->letter|null,
 *   pieceStickers(kind,letter)->[chữ của các ô cùng mảnh, bắt đầu bằng chính nó theo thứ tự chữ], EDGE_BUFFER:'B', CORNER_BUFFER:'A' }. UMD. */
(function (root, factory) {
  var api = factory(typeof module === 'object' && module.exports ? require('./rb-state.js') : root.RB.state);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.RB = root.RB || {}; root.RB.bldLetters = api; }
})(typeof self !== 'undefined' ? self : this, function (S) {
  // [mặt, toạ độ ô theo thứ tự 4 chữ] ; toạ độ x(R+) y(U+) z(F+)
  var E4 = {
    U: [[0, 1, -1], [1, 1, 0], [0, 1, 1], [-1, 1, 0]], L: [[-1, 1, 0], [-1, 0, 1], [-1, -1, 0], [-1, 0, -1]],
    F: [[0, 1, 1], [1, 0, 1], [0, -1, 1], [-1, 0, 1]], R: [[1, 1, 0], [1, 0, -1], [1, -1, 0], [1, 0, 1]],
    B: [[0, 1, -1], [-1, 0, -1], [0, -1, -1], [1, 0, -1]], D: [[0, -1, 1], [1, -1, 0], [0, -1, -1], [-1, -1, 0]]
  };
  var C4 = {
    U: [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]], L: [[-1, 1, -1], [-1, 1, 1], [-1, -1, 1], [-1, -1, -1]],
    F: [[-1, 1, 1], [1, 1, 1], [1, -1, 1], [-1, -1, 1]], R: [[1, 1, 1], [1, 1, -1], [1, -1, -1], [1, -1, 1]],
    B: [[1, 1, -1], [-1, 1, -1], [-1, -1, -1], [1, -1, -1]], D: [[-1, -1, 1], [1, -1, 1], [1, -1, -1], [-1, -1, -1]]
  };
  var ORDER = 'ULFRBD', EDGE = {}, CORNER = {}, edgeLetter = {}, cornerLetter = {}, pieceOfLetter = { E: {}, C: {} };
  function find(face, p) {
    for (var i = 0; i < 54; i++) { var f = S.FACELETS[i]; if (f.face === face && f.pos.join() === p.join()) return i; }
    throw new Error('Không có ô ' + face + p);
  }
  var code = 65;
  ORDER.split('').forEach(function (face) {
    for (var k = 0; k < 4; k++) {
      var L = String.fromCharCode(code + k), ie = find(face, E4[face][k]), ic = find(face, C4[face][k]);
      EDGE[L] = ie; CORNER[L] = ic; edgeLetter[ie] = L; cornerLetter[ic] = L;
    }
    code += 4;
  });
  function pieceStickers(kind, letter) {
    var idx = (kind === 'E' ? EDGE : CORNER)[letter], pos = S.FACELETS[idx].pos.join(), map = kind === 'E' ? edgeLetter : cornerLetter, out = [];
    S.FACELETS.forEach(function (f) { if (f.pos.join() === pos && map[f.index]) out.push(map[f.index]); });
    return out.sort();
  }
  return { EDGE: EDGE, CORNER: CORNER, EDGE_BUFFER: 'B', CORNER_BUFFER: 'A', pieceStickers: pieceStickers,
    edgeOf: function (i) { return edgeLetter[i] || null; }, cornerOf: function (i) { return cornerLetter[i] || null; } };
});
