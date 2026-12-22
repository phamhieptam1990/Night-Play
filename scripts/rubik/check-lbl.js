// Kiểm bộ giải kiểu người học: node scripts/rubik/check-lbl.js [số scramble]. 500 scramble -> lặp next() -> xong; stage không giảm; đạt điều kiện bài học.
var path = require('path'), root = path.join(__dirname, '../../landing/rubik/js/');
var N = require(root + 'rb-notation.js'), S = require(root + 'rb-state.js'), G = require(root + 'rb-lesson-goal.js'), L = require(root + 'rb-lbl.js'), D = require(root + 'data/lessons.json');
var n = +process.argv[2] || 500, errs = [], total = 0, max = 0, seed = 12345, t0 = Date.now(), perStage = [0, 0, 0, 0, 0, 0, 0, 0];
function rng() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
function eq(c, m) { if (!c && errs.length < 12) errs.push(m); }
var goals = D.lessons.slice(1).map(function (l) { return G.make(l.goal); });
for (var t = 0; t < n; t++) {
  var sc = S.scramble(25, rng), st = S.applySeq(S.SOLVED, sc);
  if (t % 5 === 4) st = S.applySeq(st, ['x', 'y2', "z'"][t % 3]);   // khối xoay hướng khác (tâm lệch)
  var prev = L.stage(st), steps = 0, len = 0, nz = null;
  while (!S.isSolved(st) && steps < 80) {
    var r = L.next(st); if (!r || r.done) { eq(false, 'scramble ' + t + ': next null/done khi chưa xong'); break; }
    eq(r.moves.length > 0 && r.explain.vi && r.explain.en && r.stageName.vi && r.target.length, 'scramble ' + t + ': thiếu trường ' + JSON.stringify(r).slice(0, 120));
    var s2 = S.applySeq(st, r.moves); len += r.moves.length; steps++;
    var cur = L.stage(s2); eq(cur >= prev, 'scramble ' + t + ': stage giảm ' + prev + '->' + cur + ' (' + r.moves.join(' ') + ')');
    if (cur > prev) { perStage[cur]++; nz = S.normalize(s2); for (var k = prev; k < cur && k < 7; k++) if (k >= 0) eq(goals[k](nz.state), 'scramble ' + t + ': không đạt điều kiện bài ' + (k + 1)); }
    prev = cur; st = s2;
  }
  eq(S.isSolved(st), 'scramble ' + t + ': chưa xong sau ' + steps + ' bước'); total += len; if (len > max) max = len;
}
console.log('trung bình ' + (total / n).toFixed(1) + ' nước, max ' + max + ', ' + ((Date.now() - t0) / n).toFixed(0) + ' ms/khối');
if (errs.length) { console.log('LỖI:\n' + errs.join('\n')); process.exit(1); } else console.log('✓ check-lbl đạt (' + n + ' scramble)');
