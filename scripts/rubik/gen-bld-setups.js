// Sinh landing/rubik/js/rb-bld-setups.js: setup ngắn nhất (nước mặt ngoài) đưa ô chữ về vị trí đích của alg
// mà không làm dịch mảnh buffer và hai mảnh chịu tác dụng phụ. Chạy: node scripts/rubik/gen-bld-setups.js
var fs = require('fs'), path = require('path'), root = path.join(__dirname, '../../landing/rubik/js/');
var S = require(root + 'rb-state.js'), N = require(root + 'rb-notation.js'), L = require(root + 'rb-bld-letters.js');
var MOVES = []; 'URFDLB'.split('').forEach(function (f) { ['', "'", '2'].forEach(function (s) { MOVES.push(f + s); }); });
var ID = []; for (var i = 0; i < 54; i++) ID.push(String.fromCharCode(48 + i));
ID = ID.join('');
var PERM = MOVES.map(function (m) { var r = S.applyMove(ID, m), p = []; for (var j = 0; j < 54; j++) p[r.charCodeAt(j) - 48] = j; return p; });
function search(targetIdx, goalIdx, fixed) {
  var start = [targetIdx].concat(fixed), seen = {}, q = [{ pos: start, path: [] }]; seen[start.join()] = 1;
  var goal = [goalIdx].concat(fixed).join();
  for (var h = 0; h < q.length; h++) {
    var n = q[h]; if (n.pos.join() === goal) return n.path;
    for (var k = 0; k < MOVES.length; k++) {
      if (n.path.length && n.path[n.path.length - 1].charAt(0) === MOVES[k].charAt(0)) continue;
      var np = n.pos.map(function (x) { return PERM[k][x]; }), key = np.join();
      if (!seen[key]) { seen[key] = 1; q.push({ pos: np, path: n.path.concat(MOVES[k]) }); }
    }
  }
  throw new Error('không có setup');
}
function stk(kind, letters) {
  var map = kind === 'E' ? L.EDGE : L.CORNER, out = [];
  letters.forEach(function (l) { L.pieceStickers(kind, l).forEach(function (x) { out.push(map[x]); }); });
  return out;
}
// Bảng setup Old Pochmann PHỔ BIẾN (sách/video quốc tế). Mỗi mục được kiểm bằng cùng điều kiện như BFS (buffer + 2 mảnh phụ đứng yên,
// ô chữ về đúng ô đích); mục nào không hợp lệ với bảng chữ/alg của trang này thì bỏ và dùng BFS (dự phòng).
var CURATED = {
  E: { A: "R2 U' R2", C: 'R2 U R2', E: "U B U' L", F: "U' F U", H: "U B' U'", J: 'U2 R U2', K: "F L' F'", L: "L'", N: "U B U'", P: "U' F' U", R: 'L',
    S: "B' L B", T: "U2 R' U2", U: "D' L2", V: 'D2 L2', W: 'D L2', X: 'L2' },
  C: { B: "R D'", C: 'F', D: "F R'", F: 'F2', H: 'D2', L: 'D', M: "R'", N: 'R2', O: 'R', T: "D'", U: "F'", V: "R' D'", W: 'R2 F', X: "D F'" }
};
function applyPos(pos, moves) { return N.parse(moves).reduce(function (p, m) { return p.map(function (x) { return PERM[MOVES.indexOf(m)][x]; }); }, pos); }
// extra = ô tác dụng phụ của alg (T: góc UFR,UBR ; Y biến thể: cạnh UB,UL) cũng phải đứng yên => tác dụng phụ luôn cùng 1 cặp mảnh
var curated = 0;
function table(kind, map, goalLetter, bufLetter, extra) {
  var fixed = stk(kind, [bufLetter]).concat(extra), out = {};
  Object.keys(map).forEach(function (l) {
    if (L.pieceStickers(kind, bufLetter).indexOf(l) >= 0) return;
    var cu = CURATED[kind][l], ok = false;
    if (cu !== undefined) { ok = applyPos([map[l]].concat(fixed), cu).join() === [map[goalLetter]].concat(fixed).join(); if (ok) curated++;
      else console.log('bỏ mục thường gặp (không hợp lệ):', kind, l, cu); }
    out[l] = ok ? cu : N.format(search(map[l], map[goalLetter], fixed));
  });
  return out;
}
var E = table('E', L.EDGE, 'D', 'B', stk('C', ['C', 'B'])), C = table('C', L.CORNER, 'P', 'A', stk('E', ['A', 'D']));
var js = '/* rb-bld-setups.js - SINH TỰ ĐỘNG bởi scripts/rubik/gen-bld-setups.js, đừng sửa tay.\n' +
  ' * Setup (chỉ nước mặt ngoài) đưa ô chữ tới ô đích: cạnh -> chữ D (UL) cho T-perm, góc -> chữ P (RDF) cho Y-perm biến thể; buffer không dịch.\n' +
  ' * API: RB.bldSetups = { E:{letter:"setup"}, C:{letter:"setup"} } */\n' +
  '(function (root, api) {\n  if (typeof module === \'object\' && module.exports) module.exports = api;\n' +
  '  else { root.RB = root.RB || {}; root.RB.bldSetups = api; }\n})(typeof self !== \'undefined\' ? self : this, ' +
  JSON.stringify({ E: E, C: C }, null, 1).replace(/\n\s*/g, ' ').replace(/", "/g, '",\n  "') + ');\n';
fs.writeFileSync(root + 'rb-bld-setups.js', js);
var all = Object.keys(E).map(function (k) { return N.parse(E[k]).length; }), all2 = Object.keys(C).map(function (k) { return N.parse(C[k]).length; });
console.log('mục theo bảng phổ biến:', curated, '| cạnh', Object.keys(E).length, 'max', Math.max.apply(0, all), '| góc', Object.keys(C).length, 'max', Math.max.apply(0, all2));
