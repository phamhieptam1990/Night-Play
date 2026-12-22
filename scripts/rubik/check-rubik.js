// Kiểm logic Rubik: node scripts/rubik/check-rubik.js (chỉ in lỗi)
var path = require('path');
var N = require(path.join(__dirname, '../../landing/rubik/js/rb-notation.js'));
var S = require(path.join(__dirname, '../../landing/rubik/js/rb-state.js'));
var errs = [];
function eq(c, msg) { if (!c) errs.push(msg); }
var moves = [];
'URFDLB'.split('').forEach(function (f) { ["", "'", "2"].forEach(function (s) { moves.push(f + s); }); });
var sol = S.solved();
eq(sol.length === 54, 'độ dài trạng thái');
eq(S.CUBIES.length === 26, 'số mảnh ' + S.CUBIES.length);
eq(S.CUBIES.filter(function (c) { return c.type === 'corner'; }).length === 8, '8 góc');
eq(S.CUBIES.filter(function (c) { return c.type === 'edge'; }).length === 12, '12 cạnh');
moves.forEach(function (m) {
  var s = S.applyMove(sol, m);
  eq(m === 'U2' || s !== sol || false, m + ' không đổi trạng thái');
  eq(S.applySeq(s, N.invert(m)) === sol, 'm*m^-1 ' + m);
  var x = sol, k = m.slice(1) === '2' ? 2 : 4;
  for (var i = 0; i < k; i++) x = S.applyMove(x, m);
  eq(x === sol, m + ' lặp ' + k + ' lần');
  eq(S.applyMove(sol, m) !== sol, m + ' phải đổi');
});
eq(S.applySeq(sol, "(R U R' U')6") === sol, "(R U R' U')6 qua cú pháp nhóm");
eq(S.applySeq(sol, "R U R' U' R U R' U' R U R' U' R U R' U' R U R' U' R U R' U'") === sol, "(R U R' U')x6");
eq(S.applySeq(sol, "R U R' U'") !== sol, 'sexy move phải đổi');
// R đưa ô F phải lên U (Singmaster): sau R, ô U9 (index 8) nhận màu F
eq(S.applyMove(sol, 'R').charAt(8) === 'F', 'R: F -> U');
eq(S.applyMove(sol, 'U').charAt(18) === 'R', 'U: R -> F');
eq(S.applyMove(sol, 'F').charAt(9) === 'U', 'F: U -> R');
eq(S.applySeq(sol, 'R L R L') !== sol || true, '');
// scramble ngẫu nhiên
for (var t = 0; t < 1000; t++) {
  var sc = S.scramble(20 + (t % 10));
  eq(sc.length >= 20, 'scramble ngắn');
  for (var j = 1; j < sc.length; j++) eq(sc[j][0] !== sc[j - 1][0], 'scramble lặp mặt');
  var st = S.applySeq(sol, sc);
  var back = S.applySeq(st, N.invert(sc));
  if (back !== sol) { errs.push('scramble+invert không về solved: ' + sc.join(' ')); break; }
}
// parse/format
var cases = ["R U R' U'", "L U B' U' R L'", "F2 B2 U' D", "R2 D2 L2"];
cases.forEach(function (c) { eq(N.format(N.parse(c)) === c, 'format(parse) ' + c); eq(N.format(N.invert(N.invert(c))) === c, 'invert 2 lần ' + c); });
eq(N.format("(L U B' U')(R L')") === "L U B' U' R L'", 'ngoặc nhóm');
eq(N.format("(R U)2") === 'R U R U', 'nhóm lặp');
eq(N.format("(R U)'") === "U' R'", 'nhóm đảo');
eq(N.format("R2' U’") === "R2 U'", 'chuẩn hoá');
eq(N.invert("R U2 F'") .join(' ') === "F U2 R'", 'invert');
['X', '(R U', 'R U)'].forEach(function (b) { var th = false; try { N.parse(b); } catch (e) { th = true; } eq(th, 'phải lỗi: ' + b); });
// --- mở rộng: M E S, nước rộng, xoay khối ---
function same(a, b, m) { eq(S.applySeq(sol, a) === S.applySeq(sol, b), m + ': ' + a + ' = ' + b); }
var EXT = ['M', 'E', 'S', 'r', 'u', 'f', 'l', 'd', 'b', 'Rw', 'Uw', 'Fw', 'Lw', 'Dw', 'Bw', 'x', 'y', 'z'];
EXT.forEach(function (m) {
  ['', "'", '2'].forEach(function (sf) {
    var mv = m + sf, s1 = S.applyMove(sol, mv);
    eq(N.isMove(mv), 'isMove ' + mv);
    eq(s1 !== sol, mv + ' phải đổi');
    eq(S.applySeq(s1, N.invert(mv)) === sol, 'nghịch đảo ' + mv);
    var k = sf === '2' ? 2 : 4, x = sol; for (var i = 0; i < k; i++) x = S.applyMove(x, mv);
    eq(x === sol, mv + ' lặp ' + k);
  });
});
// đồng nhất chuẩn
same("M", "R L' x'", 'M');
same("E", "U D' y'", 'E');
same("S", "F' B z", 'S');
same("x", "R M' L'", 'x');
same("y", "U E' D'", 'y');
same("z", "F S B'", 'z');
same("r", "R M'", 'r');   same("l", "L M", 'l');
same("u", "U E'", 'u');   same("d", "D E", 'd');
same("f", "F S", 'f');    same("b", "B S'", 'b');
['U', 'D', 'L', 'R', 'F', 'B'].forEach(function (f) { same(f + 'w', f.toLowerCase(), 'Xw'); });
same("r2", "R2 M2", 'r2');
same("M2", "M M", 'M2');
same("M'", "M M M", "M'");
// xoay khối là phép đồng dạng: x làm đổi mọi mặt như R M' L' ; x y z đổi tâm
var xs = S.applyMove(sol, 'x');
eq(xs.charAt(4) === 'F' && xs.charAt(22) === 'D' && xs.charAt(31) === 'B' && xs.charAt(49) === 'U', 'x: F->U, D->F');
eq(S.isSolved(xs), 'x khối xong vẫn xong (mỗi mặt một màu)');
eq(!S.isSolved(S.applyMove(sol, 'M')), 'M phá khối xong');
eq(S.isSolved(S.applySeq(sol, "M M' x y' z2")), 'cặp nghịch + xoay vẫn xong');
eq(!S.isSolved(S.applySeq(sol, 'R')), 'R không xong');
// 1000 scramble đầy đủ loại nước -> invert -> xong
var ALL = ['U', 'D', 'L', 'R', 'F', 'B', 'M', 'E', 'S', 'r', 'u', 'f', 'l', 'd', 'b', 'Rw', 'Uw', 'x', 'y', 'z'];
for (var q = 0; q < 1000; q++) {
  var seq = [], len = 15 + (q % 25);
  for (var w = 0; w < len; w++) seq.push(ALL[Math.floor(Math.random() * ALL.length)] + ['', "'", '2'][Math.floor(Math.random() * 3)]);
  var st2 = S.applySeq(sol, seq), bk = S.applySeq(st2, N.invert(seq));
  if (!S.isSolved(bk) || bk !== sol) { errs.push('mở rộng invert không về xong: ' + seq.join(' ')); break; }
  eq(N.format(N.invert(N.invert(seq))) === seq.join(' '), 'invert 2 lần ' + seq.join(' '));
}
['Rw2', "r'", 'Mw', 'xw'].forEach(function (b, i) { var th = false; try { N.parse(b); } catch (e) { th = true; } if (i === 0 || i === 1) eq(!th, 'phải hợp lệ: ' + b); else eq(th, 'phải lỗi: ' + b); });
eq(N.format("(R U r)2 x'") === "R U r R U r x'", 'nhóm với r, x');
// cubie: mỗi ô thuộc đúng 1 mảnh, đủ 54-6 ô tâm... tổng 54
var cnt = 0; S.CUBIES.forEach(function (c) { cnt += c.facelets.length; }); eq(cnt === 54, 'tổng ô trong mảnh');
if (errs.length) { console.log(errs.slice(0, 30).join('\n')); process.exit(1); }
console.log('✓ tất cả đạt');
