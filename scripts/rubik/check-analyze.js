// Kiểm V7/V12: tách pha CFOP, BFS chữ thập tối ưu, scramble hằng ngày ổn định, link chia sẻ mã hoá/giải mã đối xứng. Chạy: node scripts/rubik/check-analyze.js
var path = require('path'), root = path.join(__dirname, '../../landing/rubik/js/');
var N = require(root + 'rb-notation.js'), S = require(root + 'rb-state.js'), A = require(root + 'rb-analyze.js'), C = require(root + 'rb-cross-core.js');
var T = require(root + 'rb-stats.js'), D = require(root + 'rb-daily.js'), SH = require(root + 'rb-share.js');
var bad = [];
function fail(m) { if (bad.length < 25) bad.push(m); }
function eq(a, b, m) { if (a !== b) fail(m + ': ' + a + ' != ' + b); }
var FACES = 'URFDLB', SUF = ['', "'", '2'];
function rnd(n) { var o = [], f, l = ''; while (o.length < n) { f = FACES.charAt(Math.floor(Math.random() * 6)); if (f !== l) { o.push(f + SUF[Math.floor(Math.random() * 3)]); l = f; } } return o; }

// 1. Tách pha trên lời giải dựng từ các bước CFOP (scramble = nghịch đảo của cả lời giải)
var SEGS = ['F R2 D2 L', "R' U R", "U R U' R'", "y' F' U' F", "y' R U' R'", "F R U R' U' F'", "R U' R U R U R U' R' U' R2"];
function phase(segs) {
  var sol = segs.join(' '), scr = N.format(N.invert(sol)), mv = N.parse(sol), ts = mv.map(function (_, i) { return i * 300; });
  eq(S.isSolved(S.applySeq(S.applySeq(S.SOLVED, scr), sol)), true, 'lời giải mẫu phải xong khối');
  return { r: A.phases(scr, mv, ts, mv.length * 300), n: mv.length };
}
function ends(segs) { var c = 0; return segs.map(function (s) { c += N.parse(s).length; return c; }); }
var base = phase(SEGS), want = ends(SEGS);
eq(JSON.stringify(base.r.rows.map(function (x) { return x.to; })), JSON.stringify(want), 'mốc 7 pha');
eq(base.r.face, 'D', 'mặt chữ thập'); eq(base.r.moves, N.parse(SEGS.join(' ')).filter(function (m) { return !/^[xyz]/.test(m); }).length, 'đếm nước');
var sum = 0; base.r.rows.forEach(function (x) { sum += x.ms; }); eq(sum, base.r.ms, 'tổng thời gian các pha = tổng');
eq(base.r.rows[0].moves, 4, 'chữ thập 4 nước'); eq(base.r.rows[5].moves, 6, 'OLL 6 nước'); eq(base.r.rows[6].moves, 11, 'PLL 11 nước');
// thêm hai xoay cả khối y y' (triệt tiêu) giữa chừng không làm lệch mốc (chỉ dịch +1 từ pha sau)
var rot = SEGS.slice(); rot[4] = "y y' " + rot[4]; var pr = phase(rot), w2 = ends(rot);
eq(JSON.stringify(pr.r.rows.map(function (x) { return x.to; })), JSON.stringify(w2), 'mốc khi có xoay khối');
eq(pr.r.moves, base.r.moves, 'xoay khối không tính nước');
// metric gộp
eq(A.metric('R R U'), 2, 'R R = R2 một nước'); eq(A.metric('x R y U'), 2, 'bỏ xoay khối'); eq(A.metric("R U R'"), 3, 'R U R\'');
// ts thật: pha cuối nhận thời gian nghỉ trước nó
var t2 = A.phases(N.format(N.invert('R U')), 'U\' R\'', [0, 5000], 5200);
eq(t2.ms, 5200, 'tổng'); eq(t2.rows[6].ms >= 0, true, 'pha PLL không âm');

// 2. BFS chữ thập: độ sâu <= 8, lời giải áp được, so với IDDFS trên trạng thái thật cho scramble ngắn
C.init(); eq(C.count, 190080, 'số trạng thái chữ thập');
for (var i = 0; i < 200; i++) {
  var sc = rnd(20), st = S.applySeq(S.SOLVED, sc), d = C.depth(st), sol = C.solve(st);
  if (d < 0 || d > 8) fail('độ sâu ' + d + ' ngoài 0..8: ' + sc.join(' '));
  eq(sol.length, d, 'độ dài lời giải = độ sâu');
  eq(A.crossSolved(S.applySeq(st, sol), 'D'), true, 'lời giải chữ thập đúng');
}
function iddfs(st, left, last) {
  if (A.crossSolved(st, 'D')) return true;
  if (!left) return false;
  for (var f = 0; f < 6; f++) { if (f === last) continue; for (var k = 0; k < 3; k++) if (iddfs(S.applyMove(st, FACES.charAt(f) + SUF[k]), left - 1, f)) return true; }
  return false;
}
for (var j = 0; j < 40; j++) {
  var sh = rnd(1 + (j % 4)), s2 = S.applySeq(S.SOLVED, sh), dd = C.depth(s2), min = 0;
  while (!iddfs(s2, min, -1)) min++;
  eq(dd, min, 'BFS = vét cạn (' + sh.join(' ') + ')');
}

// 3. Scramble hằng ngày
var a = D.scrambleFor('2026-12-22'), b = D.scrambleFor('2026-12-22'), c = D.scrambleFor('2026-12-23');
eq(a.join(' '), b.join(' '), 'cùng ngày cùng công thức'); eq(a.join(' ') === c.join(' '), false, 'khác ngày khác công thức'); eq(a.length, 20, '20 nước');
eq(D.dayKey(new Date(2026, 11, 5)), '2026-12-05', 'dayKey');
var data = { '2026-12-20': { st: 'done' }, '2026-12-21': { st: 'done' }, '2026-12-22': { st: 'done' }, '2026-12-18': { st: 'done' } };
eq(D.streak('2026-12-22', data), 3, 'chuỗi ngày'); eq(D.streak('2026-12-23', data), 3, 'chuỗi chưa làm hôm nay'); eq(D.streak('2026-12-25', data), 0, 'đứt chuỗi');

// 4. Link chia sẻ
for (var q = 0; q < 100; q++) {
  var scr = rnd(20), st3 = S.applySeq(S.SOLVED, scr), solN = C.solve(st3).concat(['U', 'R2', "R'", 'M', 'x', 'y2', 'Rw', 'u']);
  var mv = solN, r = { scr: scr.join(' '), m: mv.join(' '), w: mv.map(function (_, k) { return k * 240; }), total: mv.length * 240 + 90 };
  var enc = SH.encode(r), dc = SH.decode('#' + enc);
  if (!dc) { fail('decode null ' + enc); continue; }
  eq(dc.scr, r.scr, 'scr đối xứng'); eq(dc.m, r.m.replace('Rw', 'r'), 'm đối xứng');
  eq(dc.w.length, mv.length, 'w độ dài'); eq(dc.total, r.total, 'total');
  if (Math.abs(dc.w[dc.w.length - 1] - r.w[r.w.length - 1]) > 25 * mv.length) fail('lệch nhịp quá lớn');
  eq(enc.indexOf('%'), -1, 'không cần mã hoá %'); if (enc.length > 220) fail('link dài ' + enc.length);
}
var good = SH.decode('#' + SH.encode({ scr: "R U R' U'", m: N.format(N.invert("R U R' U'")), w: [0, 100, 200, 300], total: 400 })); eq(good.valid, true, 'link hợp lệ xong khối');
eq(SH.decode('#s=DAEG&m=AAAA&t=1').valid, false, 'lời giải sai bị đánh dấu không hợp lệ'); eq(SH.decode('#s=!!&m=A'), null, 'ký tự lạ'); eq(SH.decode('#x=1'), null, 'thiếu s');
eq(SH.decode('#s=' + new Array(70).join('A') + '&m='), null, 'quá dài');

console.log(bad.length ? '✗ ' + bad.join('\n  ') : '✓ phân tích pha, chữ thập tối ưu, thử thách ngày, link chia sẻ đạt');
process.exit(bad.length ? 1 : 0);
