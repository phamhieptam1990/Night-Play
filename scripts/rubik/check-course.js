// Kiểm khoá học cấp 2-4: node scripts/rubik/check-course.js (chỉ in lỗi). Mọi bài có chữ vi+en; mọi id công thức tồn tại; bài "chơi" có khởi đầu CHƯA đạt,
// lời giải mẫu đạt, đạt trong <= 8 nước với bài chữ thập; FMC giải bằng nghịch đảo scramble; cấp có đủ bài; không trùng id.
var path = require('path'), root = path.join(__dirname, '../../landing/rubik/js/');
var N = require(root + 'rb-notation.js'), S = require(root + 'rb-state.js'), G = require(root + 'rb-lesson-goal.js');
var D = require(root + 'data/course.json'), ALGS = require(root + 'data/algs.json').algs, errs = [], ids = {}, seen = {}, byId = {};
ALGS.forEach(function (a) { byId[a.id] = a; });
function eq(c, m) { if (!c) errs.push(m); }
function pair(p) { return Array.isArray(p) && p.length === 2 && p[0] && p[1]; }
eq(D.levels.length === 3, 'phải có 3 cấp (Trung cấp, Nâng cao, Cực khó)');
eq(D.hands.length >= 8 && D.hands.every(function (h) { return pair(h.hand) && pair(h.how) && N.isMove(h.move); }), 'bảng ngón tay thiếu/sai');
D.levels.forEach(function (lv) {
  eq(pair(lv.name) && pair(lv.short) && lv.units.length >= 6, 'cấp ' + lv.id + ': thiếu chữ hoặc quá ít bài');
  lv.units.forEach(function (u) {
    var tag = lv.id + '/' + u.id + ': ';
    eq(!ids[u.id], tag + 'trùng id'); ids[u.id] = 1;
    eq(pair(u.name) && pair(u.short), tag + 'thiếu tên vi/en');
    eq(u.body.length === 2 && u.body[0].length > 0 && u.body[0].length === u.body[1].length && u.body[0].concat(u.body[1]).every(Boolean), tag + 'body vi/en lệch');
    eq(['info', 'cases', 'play', 'fmc'].indexOf(u.kind) >= 0, tag + 'kind lạ');
    if (u.kind === 'cases') {
      eq(u.cases && u.cases.length > 0, tag + 'không có ca');
      (u.cases || []).forEach(function (id) {
        var a = byId[id]; eq(a, tag + 'id công thức không tồn tại ' + id); if (!a) return; seen[id] = 1;
        var st = S.applySeq(S.SOLVED, N.invert(N.parse(a.alg)));   // ca đặt bằng nghịch đảo: chạy công thức phải về khối xong
        eq(S.applySeq(st, a.alg) === S.SOLVED && st !== S.SOLVED, tag + 'ca ' + id + ' không về khối xong');
      });
    }
    if (u.kind === 'play') {
      var p = u.play, st = S.applySeq(S.SOLVED, p.setup), goal = G.make(p.goal, st), end = S.applySeq(st, p.solution);
      eq(!goal(st), tag + 'khởi đầu đã đạt sẵn'); eq(goal(end), tag + 'lời giải mẫu không đạt');
      eq(N.parse(p.solution).length <= 8 || u.id.indexOf('cross') < 0, tag + 'chữ thập quá 8 nước');
      eq(pair(p.hint) && p.say.length === 2 && p.say.every(pair), tag + 'thiếu hint/say vi+en');
      if (p.focus) p.focus.split(' ').forEach(function (n) { eq(/^[URFDLB]+$/.test(n), tag + 'focus sai ' + n); });
    }
    if (u.kind === 'fmc') {
      var f = S.applySeq(S.SOLVED, u.fmc.setup); eq(f !== S.SOLVED && S.applySeq(f, u.fmc.solution) === S.SOLVED, tag + 'FMC: nghịch đảo scramble không giải được');
    }
  });
});
var need = ALGS.filter(function (a) { return a.group === 'f2l' || a.group === 'oll' || a.group === 'pll'; });
var miss = need.filter(function (a) { return !seen[a.id]; }).map(function (a) { return a.id; });
eq(miss.length === 0, 'Nâng cao/Trung cấp thiếu ca F2L/OLL/PLL: ' + miss.join(' '));
['oll2', 'pll2', 'coll'].forEach(function (g) { var m = ALGS.filter(function (a) { return a.group === g && !seen[a.id]; }); eq(!m.length, 'thiếu ca nhóm ' + g + ': '
  + m.map(function (a) { return a.id; })); });
if (errs.length) { console.log(errs.join('\n')); process.exit(1); }
console.log('✓ check-course đạt (' + D.levels.map(function (l) { return l.units.length + ' bài'; }).join(', ') + ')');
