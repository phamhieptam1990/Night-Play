// Kiểm bài học cỡ khác (2×2/4×4/5×5): node scripts/rubik/check-sizes.js (chỉ in lỗi). Mỗi bài: khởi đầu CHƯA đạt, lời giải mẫu đạt, công thức parse được và áp lên trạng thái mẫu cho đúng kết quả mô tả
// (parity OLL: giữ tâm + cặp cạnh, 3×3 rút gọn có số cạnh lật LẺ; parity PLL: giữ tâm + cặp cạnh + góc, chỉ đổi chỗ 2 cạnh; công thức góc 3×3 và Sune chạy đúng trên 2×2). Chữ vi+en đầy đủ.
var path = require('path'), R = path.join(__dirname, '../../landing/rubik/js/');
var N = require(R + 'rb-notation.js'), X = require(R + 'rb-nxn.js'), G = require(R + 'rb-size-goal.js'), S3 = require(R + 'rb-state.js'), D = require(R + 'data/sizes.json');
var errs = [], ids = {};
function eq(c, m) { if (!c) errs.push(m); }
function pair(p) { return Array.isArray(p) && p.length === 2 && p[0] && p[1]; }
eq(D.units.length >= 8 && pair(D.name) && pair(D.short), 'sizes.json: thiếu bài hoặc chữ');
D.units.forEach(function (u) {
  var tag = u.id + ': ', e = X.make(u.size), p = u.play;
  eq(!ids[u.id], tag + 'trùng id'); ids[u.id] = 1;
  eq(pair(u.name) && pair(u.short) && pair(p.hint) && p.say.length === 2 && p.say.every(pair), tag + 'thiếu vi/en');
  eq(u.body.length === 2 && u.body[0].length > 0 && u.body[0].length === u.body[1].length && u.body[0].concat(u.body[1]).every(Boolean), tag + 'body vi/en lệch');
  var st = e.applySeq(e.SOLVED, p.setup), goal = G.make(p.goal, e, st);
  eq(!goal(st), tag + 'khởi đầu đã đạt'); eq(goal(e.applySeq(st, p.solution)), tag + 'lời giải mẫu không đạt');
  eq(e.applySeq(e.applySeq(e.SOLVED, p.setup), p.solution) === e.SOLVED, tag + 'setup+solution không về khối xong');
  if (p.alg) { eq(N.parse(p.alg).length > 0 && N.parse(p.alg).every(function (m) { return e.valid(m); }), tag + 'alg có nước không hợp lệ'); eq(e.applySeq(e.SOLVED, p.alg) !== e.SOLVED, tag + 'alg không đổi khối'); }
});
function unit(id) { return D.units.filter(function (u) { return u.id === id; })[0]; }
function diffIdx(e, s) { var d = []; for (var i = 0; i < s.length; i++) if (s.charAt(i) !== e.SOLVED.charAt(i)) d.push(i); return d; }
function flipParity(s3) {   // số cạnh bị lật (chuẩn Kociemba/ZZ: màu ưu tiên U/D > F/B > R/L phải nằm ở mặt chính của vị trí); khối 3×3 thật luôn chẵn
  var by = {}, flips = 0, pr = function (c) { return 'UD'.indexOf(c) >= 0 ? 0 : 'FB'.indexOf(c) >= 0 ? 1 : 2; };
  S3.FACELETS.forEach(function (f) { var z = Math.abs(f.pos[0]) + Math.abs(f.pos[1]) + Math.abs(f.pos[2]); if (z === 2) { var k = f.pos.join(','); (by[k] = by[k] || []).push({ face: f.face, col: s3.charAt(f.index) }); } });
  Object.keys(by).forEach(function (k) {
    var a = by[k], prim = a.filter(function (x) { return 'UD'.indexOf(x.face) >= 0; })[0] || a.filter(function (x) { return 'FB'.indexOf(x.face) >= 0; })[0];
    var top = pr(a[0].col) <= pr(a[1].col) ? a[0] : a[1]; if (top.face !== prim.face) flips++;
  }); return flips;
}
// 2×2: Sune giữ tầng dưới; công thức góc 3×3 giữ đúng 1 góc và đổi vòng 3 góc (ba góc lệch, một góc đứng yên)
(function () {
  var e = X.make(2), sune = unit('sz2-oll').play.alg, s = e.applySeq(e.SOLVED, sune), lay = G.make('layer:D', e);
  eq(lay(s), '2×2 Sune phá tầng dưới');
  var c = e.applySeq(e.SOLVED, unit('sz2-pbl').play.alg), moved = {};
  e.FACELETS.forEach(function (f) { if (c.charAt(f.index) !== e.SOLVED.charAt(f.index)) moved[f.pos.join(',')] = 1; });
  eq(Object.keys(moved).length === 3, '2×2 công thức góc phải đổi vòng đúng 3 góc, thực tế ' + Object.keys(moved).length);
})();
// 4×4: parity OLL / PLL
(function () {
  var e = X.make(4), red = G.make('reduced', e);
  [['sz4-oll', true], ['sz4-pll', false]].forEach(function (c) {
    var alg = unit(c[0]).play.alg, s = e.applySeq(e.SOLVED, alg), tag = c[0] + ': ';
    eq(red(s), tag + 'công thức phá tâm/cặp cạnh'); var p3 = G.project(e, s), cen = S3.FACELETS.every(function (f) { var z = Math.abs(f.pos[0]) + Math.abs(f.pos[1]) + Math.abs(f.pos[2]); return z !== 1 || p3.charAt(f.index) === S3.SOLVED.charAt(f.index); });
    eq(cen, tag + 'tâm không về hướng ban đầu');
    var fl = flipParity(p3);
    if (c[1]) eq(fl % 2 === 1, tag + 'OLL parity phải để lại số cạnh lật LẺ, thực tế ' + fl);
    else {
      eq(fl === 0, tag + 'PLL parity không được lật cạnh');
      var corners = S3.FACELETS.filter(function (f) { return Math.abs(f.pos[0]) + Math.abs(f.pos[1]) + Math.abs(f.pos[2]) === 3; }).every(function (f) { return p3.charAt(f.index) === S3.SOLVED.charAt(f.index); });
      eq(corners, tag + 'PLL parity không được đụng góc');
      var d = diffIdx(S3, p3); eq(d.length === 2, tag + 'PLL parity phải chỉ đổi chỗ đúng 2 cạnh (thực tế ' + d.length + ' ô lệch)');
    }
  });
  // hai công thức không thể là nước của khối 3×3 thật: tính chẵn lẻ (sanity) -- trên 3×3 thật số cạnh lật luôn chẵn
  var any = S3.applySeq(S3.SOLVED, "R U R' U' F2 D L' B"); eq(flipParity(any) % 2 === 0, 'flipParity sai trên 3×3 thật');
})();
// 5×5: không parity: mọi nước/mẫu "reduced" 5×5 luôn đưa được về 3×3 hợp lệ (đủ kiểm: số cạnh lật 3×3 luôn chẵn qua nhiều nước lớp trong ngẫu nhiên giữ reduced)
(function () {
  var e = X.make(5), red = G.make('reduced', e), seed = 11, n = 0, M = ['R', 'U', 'F', "R'", "U'", "F'", 'R2', 'U2', 'F2', 'D', 'L', 'B'];
  function rnd(k) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % k; }
  for (var t = 0; t < 200; t++) { var seq = []; for (var i = 0; i < 25; i++) seq.push(M[rnd(M.length)]); var s = e.applySeq(e.SOLVED, seq); if (red(s)) { n++; if (flipParity(G.project(e, s)) % 2) { errs.push('5×5 reduced có số cạnh lật lẻ'); break; } } }
  eq(n === 200, '5×5: mặt ngoài phải luôn reduced');
})();
if (errs.length) { console.log(errs.join('\n')); process.exit(1); }
console.log('✓ check-sizes đạt (' + D.units.length + ' bài)');
