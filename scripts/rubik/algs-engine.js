/* algs-engine.js - bộ máy kiểm công thức (Node): tự mở rộng M E S r l u d f b x y z thành phép xoay hình học
 * trên 54 ô của RB.state, độc lập với rb-notation (không cần chờ V1). Dùng cho build-algs.js + check-algs.js.
 * Quy ước: mặt U = mặt lớp cuối (mặt vàng, đặt lên trên), trạng thái Kociemba U R F D L B.
 * API: tokens(str)->[{ax,layers,n}], apply(state,str), inverse(str), toks(str)->mảng chuỗi nước, solvedUp... */
var S = require('../../landing/rubik/js/rb-state.js');
var FL = S.FACELETS, KEY = {};
FL.forEach(function (f) { KEY[f.pos.join(',') + '|' + f.normal.join(',')] = f.index; });
var DEF = { // chữ -> [trục chiếu (pháp tuyến quay), các lớp theo toạ độ dọc pháp tuyến]
  R: [[1, 0, 0], [1]], L: [[-1, 0, 0], [1]], U: [[0, 1, 0], [1]], D: [[0, -1, 0], [1]], F: [[0, 0, 1], [1]], B: [[0, 0, -1], [1]],
  M: [[-1, 0, 0], [0]], E: [[0, -1, 0], [0]], S: [[0, 0, 1], [0]],
  r: [[1, 0, 0], [1, 0]], l: [[-1, 0, 0], [1, 0]], u: [[0, 1, 0], [1, 0]], d: [[0, -1, 0], [1, 0]], f: [[0, 0, 1], [1, 0]], b: [[0, 0, -1], [1, 0]],
  x: [[1, 0, 0], [1, 0, -1]], y: [[0, 1, 0], [1, 0, -1]], z: [[0, 0, 1], [1, 0, -1]]
};
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function rot(v, n) { var d = dot(n, v), c = cross(n, v); return [n[0] * d - c[0] + 0, n[1] * d - c[1] + 0, n[2] * d - c[2] + 0].map(function (a) { return a === 0 ? 0 : a; }); }
var PERM = {};
Object.keys(DEF).forEach(function (m) {
  var n = DEF[m][0], ls = DEF[m][1];
  PERM[m] = FL.map(function (f) {
    var l = dot(f.pos, n); // lớp ngược: với n âm, L layer ứng dot=1 cũng đúng (pos·n = 1 cho L)
    if (ls.indexOf(l) < 0) return f.index;
    return KEY[rot(f.pos, n).join(',') + '|' + rot(f.normal, n).join(',')];
  });
});
function toks(str) { // "R U2 (R' U)2 r" -> mảng nước phẳng, hỗ trợ ngoặc + hậu tố
  var s = String(str).replace(/[’´`]/g, "'"), st = [[]], i = 0, c, m;
  while (i < s.length) {
    c = s.charAt(i);
    if (/[\s,]/.test(c)) { i++; continue; }
    if (c === '(') { st.push([]); i++; continue; }
    if (c === ')') {
      var g = st.pop(); i++; var suf = '';
      while (i < s.length && /['0-9]/.test(s.charAt(i))) suf += s.charAt(i++);
      if (suf === "'") g = inv(g); else if (/^\d+$/.test(suf)) { var k = +suf, o = []; for (var q = 0; q < k; q++) o = o.concat(g); g = o; }
      st[st.length - 1] = st[st.length - 1].concat(g); continue;
    }
    if (!DEF[c]) throw new Error('ký tự lạ ' + c + ' trong ' + str);
    m = c; i++;
    if (s.charAt(i) === '2') { m += '2'; i++; if (s.charAt(i) === "'") i++; } else if (s.charAt(i) === "'") { m += "'"; i++; }
    st[st.length - 1].push(m);
  }
  if (st.length !== 1) throw new Error('ngoặc lệch ' + str);
  return st[0];
}
function inv(arr) { return arr.slice().reverse().map(function (m) { return m.length === 1 ? m + "'" : m.charAt(1) === "'" ? m.charAt(0) : m; }); }
function inverse(str) { return inv(toks(str)).join(' '); }
function step(state, m) {
  var p = PERM[m.charAt(0)], t = m.length === 1 ? 1 : m.charAt(1) === '2' ? 2 : 3, s = state, out;
  for (var k = 0; k < t; k++) { out = new Array(54); for (var j = 0; j < 54; j++) out[p[j]] = s.charAt(j); s = out.join(''); }
  return s;
}
function apply(state, str) { return toks(str).reduce(step, state); }
function faceOf(i) { return 'URFDLB'.charAt(Math.floor(i / 9)); }
function uniform(state, face) { var b = 'URFDLB'.indexOf(face) * 9, c = state.charAt(b); for (var k = 1; k < 9; k++) if (state.charAt(b + k) !== c) return false; return true; }
function isSolvedAny(state) { return 'URFDLB'.split('').every(function (f) { return uniform(state, f); }); }
function lowerIntact(state) { // mọi ô có y<=0 (2 lớp dưới) đúng như SOLVED; ô mặt U không xét
  return FL.every(function (f) { return f.pos[1] === 1 || f.face === 'U' ? true : state.charAt(f.index) === S.SOLVED.charAt(f.index); });
}
var AUF = ['', 'U', 'U2', "U'"];
var ROTS = []; ['', 'y', 'y2', "y'"].forEach(function (a) { ['', 'x', 'x2', "x'", 'z', "z'"].forEach(function (b) { ROTS.push((a + ' ' + b).trim()); }); });
var CEN = [4, 13, 22, 31, 40, 49];
function normRot(state) { // xoay cả khối về lại tâm đúng chỗ (công thức có y/x/z cuối)
  for (var i = 0; i < ROTS.length; i++) { var t = ROTS[i] ? apply(state, ROTS[i]) : state; if (CEN.every(function (c) { return t.charAt(c) === S.SOLVED.charAt(c); })) return t; }
  throw new Error('tâm không về chỗ');
}
module.exports = { S: S, FL: FL, DEF: DEF, toks: toks, inverse: inverse, apply: apply, step: step, uniform: uniform, isSolvedAny: isSolvedAny,
  lowerIntact: lowerIntact, normRot: normRot, AUF: AUF, faceOf: faceOf, SOLVED: S.SOLVED };
