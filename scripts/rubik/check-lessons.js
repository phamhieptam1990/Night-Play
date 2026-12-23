// Kiểm khoá học Rubik: node scripts/rubik/check-lessons.js (chỉ in lỗi). Với mỗi bài: khởi đầu CHƯA đạt, mục tiêu bài trước ĐÃ đạt,
// lời giải mẫu đưa tới đạt, thuật toán hiển thị parse được, chữ vi+en đầy đủ.
var path = require('path'), root = path.join(__dirname, '../../landing/rubik/js/');
var N = require(root + 'rb-notation.js'), S = require(root + 'rb-state.js'), G = require(root + 'rb-lesson-goal.js'), D = require(root + 'data/lessons.json');
var errs = [];
function eq(c, m) { if (!c) errs.push(m); }
eq(D.lessons.length === 12, 'phải có 12 bài');
var ids = D.lessons.map(function (l) { return l.id; });
eq(ids.join() === '0,8,9,10,11,1,2,3,4,5,6,7', 'thứ tự id phải 0,8,9,10,11,1..7 (id cố định cho tiến độ đã lưu)');
var byId = function (id) { return D.lessons.filter(function (l) { return l.id === id; })[0]; };
D.lessons.forEach(function (l, i) {
  var tag = 'bài ' + l.id + ': ';
  eq(/^moves:/.test(l.goal) ? l.setup === 'z2' : true, tag + 'bài moves: setup phải là z2 (trắng đáy)');
  if (l.steps) { var stc = S.SOLVED; N.parse(l.steps).forEach(function (m) { stc = S.applySeq(stc, [m]); }); eq(G.make(l.goal, S.SOLVED)(stc), tag + 'steps không dẫn tới goal'); }
  var st = S.applySeq(S.SOLVED, l.setup || '');
  var goal = G.make(l.goal, st);
  eq(!goal(st), tag + 'khởi đầu đã đạt sẵn');
  if (l.id > 1 && l.id < 8) { var prev = G.make(byId(l.id - 1).goal, st); eq(prev(st), tag + 'khởi đầu chưa đạt mục tiêu bài trước'); }
  var end = S.applySeq(st, l.solution);
  eq(goal(end), tag + 'lời giải mẫu không đạt mục tiêu');
  if (l.alg) { eq(N.parse(l.alg).length > 0, tag + 'alg không parse'); var a = S.applySeq(S.SOLVED, l.alg); eq(a !== S.SOLVED, tag + 'alg không đổi khối'); }
  if (l.focus) l.focus.split(' ').forEach(function (n) { eq(G.pos(n).every(function (v) { return Math.abs(v) <= 1; }) && /^[URFDLB]+$/.test(n), tag + 'focus sai ' + n); });
  [l.name, l.short, l.hint].forEach(function (p) { eq(p.length === 2 && p[0] && p[1], tag + 'thiếu vi/en'); });
  eq(l.body.length === 2 && l.body[0].length && l.body[0].length === l.body[1].length, tag + 'body vi/en lệch');
  l.say.forEach(function (p) { eq(p.length === 2 && p[0] && p[1], tag + 'say vi/en'); });
});

// Bài 6: quy trình dạy (tìm góc đúng -> đặt trên-trước-trái -> thuật toán Aa, tối đa 3 lần + xoay tầng trên) phải đúng với MỌI 24 hoán vị góc lớp cuối
(function () {
  var A = N.parse(byId(6).alg), CYC = 'FRBL', CORN = ['UFR', 'UFL', 'UBR', 'UBL'], T = ['', 'U', 'U2', "U'"];
  eq(byId(6).alg === "R' F R' B2 R F' R' B2 R2", 'bài 6: alg khác Aa-perm trong algs.json');
  var rot = function (k) { return A.map(function (x) { var p = N.split(x), i = CYC.indexOf(p.face); return i < 0 ? x : N.join(CYC.charAt((i + k) % 4), p.turns); }); };
  var keep = G.make('UF UR UL UB c:DF c:DR c:DL c:DB c:DFR c:DFL c:DBR c:DBL c:FR c:FL c:BR c:BL'.replace(/UF UR UL UB /, ''));
  var mt = function (s) { return CORN.filter(function (n) { return G.make('c:' + n)(s); }); };
  var fixed = [0, 1, 2, 3].map(function (k) { var s = S.applySeq(S.SOLVED, rot(k)); eq(keep(s), 'bài 6: alg xoay ' + k + ' làm hỏng hai tầng dưới'); var f = mt(s); eq(f.length === 1, 'bài 6: alg xoay ' + k + ' phải giữ đúng 1 góc'); return f[0]; });
  var goal = G.make(byId(6).goal), seen = {}, q = [S.SOLVED], perms = {}, cnt = 0;
  seen[S.SOLVED] = 1;
  for (var i = 0; i < q.length; i++) ['U'].concat([0, 1, 2, 3].map(function (k) { return rot(k).join(' '); })).forEach(function (m) { var t = S.applySeq(q[i], m); if (!seen[t]) { seen[t] = 1; q.push(t); } });
  var ckey = function (s) { return CORN.map(function (n) { return S.CUBIES.filter(function (c) { return c.pos.join() === G.pos(n).join(); })[0].facelets.map(function (f) { return s.charAt(f); }).sort().join(''); }).join('|'); };
  q.forEach(function (s0) { perms[ckey(s0)] = s0; });
  Object.keys(perms).forEach(function (key) {
    var s = perms[key], reps = 0, ok = false, j;
    while (reps <= 3 && !ok) {
      for (j = 0; j < 4; j++) if (goal(S.applySeq(s, T[j]))) { ok = true; break; }
      if (ok) break;
      var best = null; T.forEach(function (t) { var e = S.applySeq(s, t), m = mt(e); if (m.length && m.length < 4 && (!best || m.length < best.m.length)) best = { e: e, m: m }; });
      var k = 0; if (best) { s = best.e; k = fixed.indexOf(best.m[0]); }
      s = S.applySeq(s, rot(k)); reps++;
    }
    eq(ok, 'bài 6: có ca cần > 3 lần');
  });
  eq(Object.keys(perms).length === 24, 'bài 6: chỉ phủ ' + Object.keys(perms).length + '/24 hoán vị góc');
})();
if (errs.length) { console.log(errs.join('\n')); process.exit(1); }
console.log('✓ check-lessons đạt (' + D.lessons.length + ' bài)');
