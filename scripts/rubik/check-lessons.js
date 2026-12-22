// Kiểm khoá học Rubik: node scripts/rubik/check-lessons.js (chỉ in lỗi). Với mỗi bài: khởi đầu CHƯA đạt, mục tiêu bài trước ĐÃ đạt,
// lời giải mẫu đưa tới đạt, thuật toán hiển thị parse được, chữ vi+en đầy đủ.
var path = require('path'), root = path.join(__dirname, '../../landing/rubik/js/');
var N = require(root + 'rb-notation.js'), S = require(root + 'rb-state.js'), G = require(root + 'rb-lesson-goal.js'), D = require(root + 'data/lessons.json');
var errs = [];
function eq(c, m) { if (!c) errs.push(m); }
eq(D.lessons.length === 8, 'phải có 8 bài');
D.lessons.forEach(function (l, i) {
  var tag = 'bài ' + l.id + ': ';
  eq(l.id === i, tag + 'id lệch');
  var st = S.applySeq(S.SOLVED, l.setup || '');
  var goal = G.make(l.goal, st);
  eq(!goal(st), tag + 'khởi đầu đã đạt sẵn');
  if (i > 1) { var prev = G.make(D.lessons[i - 1].goal, st); eq(prev(st), tag + 'khởi đầu chưa đạt mục tiêu bài trước'); }
  var end = S.applySeq(st, l.solution);
  eq(goal(end), tag + 'lời giải mẫu không đạt mục tiêu');
  if (l.alg) { eq(N.parse(l.alg).length > 0, tag + 'alg không parse'); var a = S.applySeq(S.SOLVED, l.alg); eq(a !== S.SOLVED, tag + 'alg không đổi khối'); }
  if (l.focus) l.focus.split(' ').forEach(function (n) { eq(G.pos(n).every(function (v) { return Math.abs(v) <= 1; }) && /^[URFDLB]+$/.test(n), tag + 'focus sai ' + n); });
  [l.name, l.short, l.hint].forEach(function (p) { eq(p.length === 2 && p[0] && p[1], tag + 'thiếu vi/en'); });
  eq(l.body.length === 2 && l.body[0].length && l.body[0].length === l.body[1].length, tag + 'body vi/en lệch');
  l.say.forEach(function (p) { eq(p.length === 2 && p[0] && p[1], tag + 'say vi/en'); });
});

// Bài 6: quy trình dạy (tìm góc đúng -> đặt sau-trái -> thuật toán, tối đa 3 lần + xoay lớp dưới) phải đúng với MỌI 24 hoán vị góc lớp cuối
(function () {
  var A = N.parse(D.lessons[6].alg), CYC = 'FRBL', FIX = ['DBL', 'DFL', 'DFR', 'DBR'], T = [[], ['D'], ['D2'], ["D'"]];
  eq(D.lessons[6].alg === require(root + 'rb-lbl.js').algs.corners, 'bài 6: alg khác rb-lbl.js');
  var map = function (k) { return A.map(function (x) { var p = N.split(x), i = CYC.indexOf(p.face); return i < 0 ? x : N.join(CYC.charAt((i + k) % 4), p.turns); }); };
  var goal = G.make(D.lessons[6].goal), seen = {}, q = [S.SOLVED], cnt = {}, perms = {};
  seen[S.SOLVED] = 1;
  for (var i = 0; i < q.length; i++) ['D', A.join(' ')].forEach(function (m) { var t = S.applySeq(q[i], m); if (!seen[t]) { seen[t] = 1; q.push(t); } });
  var matches = function (s) { return ['DFR', 'DFL', 'DBR', 'DBL'].filter(function (n) { return G.make(n)(s); }); };
  // góc đúng "dùng được" = ở một độ xoay lớp dưới có đúng 1 góc khớp, hoặc 2 góc khớp KỀ nhau (chéo nhau thì coi như chưa có)
  var adj = function (m) { return [0, 1, 2, 3].some(function (k) { return m.indexOf(FIX[k]) >= 0 && m.indexOf(FIX[(k + 1) % 4]) >= 0; }); };
  var usable = function (s) { var r = null, j, m; for (j = 0; j < 4; j++) { m = matches(S.applySeq(s, T[j])); if (m.length === 1 || (m.length === 2 && adj(m))) { if (!r || m.length === 1) r = { t: S.applySeq(s, T[j]), m: m }; } } return r; };
  q.forEach(function (s0) {
    var s = s0, reps = 0, k, u, m, ok = false, had = !!usable(s0), j;
    perms[['DFR', 'DFL', 'DBR', 'DBL'].map(function (n) { return S.CUBIES.filter(function (c) { return c.pos.join() === G.pos(n).join(); })[0].facelets.map(function (f) { return s0.charAt(f); }).sort().join(''); }).join('|')] = 1;
    while (reps <= 3) {
      for (j = 0; j < 4; j++) if (goal(S.applySeq(s, T[j]))) { ok = true; break; }
      if (ok) break;
      u = null; k = 0;
      for (j = 0; j < 4; j++) { m = matches(S.applySeq(s, T[j])); if (m.length && (!u || (m.length === 1 && u.m.length !== 1))) u = { t: S.applySeq(s, T[j]), m: m }; }
      if (u) { s = u.t; k = u.m.length === 1 ? FIX.indexOf(u.m[0]) : [0, 1, 2, 3].filter(function (x) { return u.m.indexOf(FIX[x]) >= 0 && u.m.indexOf(FIX[(x + 1) % 4]) >= 0; }).pop() || 0; }
      s = S.applySeq(s, map(k)); reps++;
    }
    eq(ok && reps <= (had ? 2 : 3), 'bài 6: ca ' + (had ? 'có góc đúng cần > 2 lần' : 'không có góc đúng cần > 3 lần'));
  });
  eq(Object.keys(perms).length === 24, 'bài 6: chỉ phủ ' + Object.keys(perms).length + '/24 hoán vị góc');
})();
if (errs.length) { console.log(errs.join('\n')); process.exit(1); }
console.log('✓ check-lessons đạt (' + D.lessons.length + ' bài)');
