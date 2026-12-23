// Kiểm "Công thức nhanh" gợi ý đúng lúc: node scripts/rubik/check-suggest.js
// Với khối ở từng bước (trắng đáy, rồi xoay hướng ngẫu nhiên): gợi ý áp lên khối THẬT phải đưa mảnh đúng nhiều hơn / sang bước sau, và nước áp trên khối thật = nước hệ chuẩn.
var path = require('path'), root = path.join(__dirname, '../../landing/rubik/js/');
var N = require(root + 'rb-notation.js'), S = require(root + 'rb-state.js'), SG = require(root + 'rb-suggest-logic.js'), L = require(root + 'rb-lbl.js');
var errs = [], seed = 99, hit = {}, miss = {}, firstMiss = {}, firstAll = {};
function rng() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
function eq(c, m) { if (!c && errs.length < 12) errs.push(m); }
var ROT = ['', 'x', 'y', "z'", 'x2', 'y2', "x y"];
for (var t = 0; t < 400; t++) {
  var st = S.applySeq(S.SOLVED, S.scramble(25, rng)), steps = 0;
  st = S.applySeq(st, ROT[t % ROT.length]);
  var lastStage = -9;
  while (!S.isSolved(st) && steps < 60) {
    var nx = L.next(st); if (!nx || nx.done) break;
    var a = SG.analyse(st), pre = L.stage(st);
    eq(a.stage === pre, 'stage lệch ' + a.stage + ' vs ' + pre);
    if (pre !== lastStage) { firstAll[pre] = (firstAll[pre] || 0) + 1; if (!a.sure) firstMiss[pre] = (firstMiss[pre] || 0) + 1; lastStage = pre; }
    if (a.sure) {
      var m = a.items[0], after = S.applySeq(st, m.moves), rot = S.normalize(st).rot.concat(['z2']);
      eq(S.applySeq(after, rot) === S.applySeq(S.applySeq(st, rot), m.frame), 'mapMoves sai (stage ' + pre + ')');
      var b = L.stage(after); eq(b >= pre, 'gợi ý làm lùi bước ' + pre + ' -> ' + b);
      hit[pre] = (hit[pre] || 0) + 1;
    } else miss[pre] = (miss[pre] || 0) + 1;
    st = S.applySeq(st, nx.moves); steps++;
  }
}
console.log('gợi ý chắc theo bước', JSON.stringify(hit), '| không chắc', JSON.stringify(miss));
console.log('đầu mỗi bước: tổng', JSON.stringify(firstAll), 'không chắc', JSON.stringify(firstMiss));
if (errs.length) { console.log(errs.join('\n')); process.exit(1); }
console.log('✓ check-suggest đạt');
