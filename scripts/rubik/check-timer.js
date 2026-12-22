// Kiểm lõi Hẹn giờ: scramble hợp lệ + áp được rồi invert về xong, ao5/ao12/PB/DNF/+2. Chạy: node scripts/rubik/check-timer.js
var path = require('path'), root = path.join(__dirname, '../../landing/rubik/js/');
var N = require(root + 'rb-notation.js'), S = require(root + 'rb-state.js'), T = require(root + 'rb-stats.js');
var bad = [], AX = { U: 0, D: 0, R: 1, L: 1, F: 2, B: 2 };
function fail(m) { if (bad.length < 20) bad.push(m); }
function eq(a, b, m) { if (a !== b) fail(m + ': ' + a + ' != ' + b); }
for (var i = 0; i < 2000; i++) {
  var sc = T.scramble(20), j;
  eq(sc.length, 20, 'độ dài');
  for (j = 0; j < sc.length; j++) if (!N.isMove(sc[j])) fail('nước sai ' + sc[j]);
  for (j = 1; j < sc.length; j++) if (sc[j][0] === sc[j - 1][0]) fail('liên tiếp cùng mặt ' + sc.join(' '));
  for (j = 2; j < sc.length; j++) if (AX[sc[j][0]] === AX[sc[j - 1][0]] && AX[sc[j - 1][0]] === AX[sc[j - 2][0]]) fail('3 nước cùng trục ' + sc.join(' '));
  var st = S.applySeq(S.SOLVED, sc.join(' '));
  if (S.isSolved(st) && i < 5) fail('scramble không làm xáo');
  eq(S.applySeq(st, N.format(N.invert(sc.join(' ')))) , S.SOLVED, 'invert về xong');
}
function mk(a) { return a.map(function (x) { return typeof x === 'object' ? x : { t: x, p: 0 }; }); }
eq(T.avg(mk([1000, 2000, 3000, 4000]), 5), null, 'ao5 thiếu lần');
eq(T.avg(mk([1000, 2000, 3000, 4000, 5000]), 5), 3000, 'ao5 cơ bản');
eq(T.avg(mk([9000, 1000, 5000, 5000, 5000]), 5), 5000, 'ao5 bỏ tốt/tệ nhất');
eq(T.avg(mk([1000, 2000, 3000, { t: 1, p: 'dnf' }, 5000]), 5), 3333.3333333333335, 'ao5 một DNF bị bỏ');
eq(T.avg(mk([1000, 2000, { t: 1, p: 'dnf' }, { t: 1, p: 'dnf' }, 5000]), 5), Infinity, 'ao5 hai DNF');
eq(T.avg(mk([1000, 2000, { t: 3000, p: 2 }, 4000, 5000]), 5), 3666.6666666666665, 'ao5 +2');
var l12 = mk([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (x) { return x * 1000; }));
eq(T.avg(l12, 12), 6500, 'ao12');
eq(T.avg(l12, 12, 10), null, 'ao12 chưa đủ ở lần 11');
eq(T.best(mk([5000, { t: 1000, p: 'dnf' }, { t: 3000, p: 2 }])), 5000, 'PB bỏ DNF, tính +2');
eq(T.bestAvg(mk([9000, 9000, 9000, 9000, 9000, 1000, 1000, 1000, 1000, 1000]), 5), 1000, 'best ao5');
eq(T.fmt(65430), '1:05.43', 'fmt phút'); eq(T.fmt(7050), '7.05', 'fmt giây'); eq(T.fmt(Infinity), 'DNF');
eq(T.fmtEntry({ t: 7050, p: 2 }), '9.05+', 'fmt +2'); eq(T.summary([]).pb, null, 'rỗng');
console.log(bad.length ? '✗ ' + bad.join('\n  ') : '✓ check-timer: scramble 2000 lần, ao5/ao12/PB/DNF/+2 đạt');
process.exit(bad.length ? 1 : 0);
