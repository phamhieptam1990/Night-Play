// Kiểm bộ giải Kociemba + RB.validate. Chạy: node scripts/rubik/check-solver.js
var path = require('path'), root = path.join(__dirname, '../../landing/rubik/');
var S = require(root + 'js/rb-state.js'), N = require(root + 'js/rb-notation.js'), V = require(root + 'js/rb-validate.js');
var Cube = require(root + 'lib/cubejs/cube.js'); require(root + 'lib/cubejs/solve.js');
var bad = [];
function fail(m) { if (bad.length < 20) bad.push(m); }
var t0 = Date.now(); Cube.initSolver(); var initMs = Date.now() - t0;

function solve(state) {
  if (state === S.SOLVED) return [];
  return new Cube(Cube.fromString(state).toJSON()).solve(25).split(' ').filter(Boolean);
}
var sum = 0, max = 0, tmax = 0, tsum = 0, N_RUN = 1000, i;
for (i = 0; i < N_RUN; i++) {
  var st = S.applySeq(S.SOLVED, S.scramble(25).join(' '));
  if (!V(st).ok) { fail('validate từ chối khối hợp lệ #' + i + ': ' + V(st).message); continue; }
  var t = Date.now(), mv = solve(st), dt = Date.now() - t;
  tsum += dt; tmax = Math.max(tmax, dt);
  if (!S.isSolved(S.applySeq(st, mv.join(' ')))) fail('giải sai #' + i + ' ' + st);
  sum += mv.length; max = Math.max(max, mv.length);
  if (mv.length > 25) fail('lời giải dài ' + mv.length);
}
// khối có tâm lệch (x/y/z/M/E/S trộn vào): chuẩn hoá -> giải -> đổi hệ nước -> xong
function solveAny(state) {
  if (S.isSolved(state)) return [];
  var nz = S.normalize(state); if (!nz) throw new Error('không chuẩn hoá được');
  return S.mapMoves(nz.rot, solve(nz.state));
}
var ROT = ['x', 'y', 'z', 'M', 'E', 'S', 'r', 'u', 'l', 'Rw', 'x2', "y'", "M'", 'z2'], mixed = 0;
for (i = 0; i < 300; i++) {
  var seq = S.scramble(18), k;
  for (k = 0; k < 4 + (i % 6); k++) seq.splice(Math.floor(Math.random() * seq.length), 0, ROT[Math.floor(Math.random() * ROT.length)]);
  var ms = S.applySeq(S.SOLVED, seq.join(' '));
  if (ms.charAt(4) !== 'U' || ms.charAt(13) !== 'R' || ms.charAt(22) !== 'F') mixed++;
  if (!V(ms).ok) { fail('validate từ chối khối tâm lệch #' + i + ' ' + seq.join(' ') + ': ' + V(ms).message); continue; }
  var sv = solveAny(ms);
  if (!S.isSolved(S.applySeq(ms, sv.join(' ')))) fail('giải khối tâm lệch sai #' + i + ': ' + seq.join(' '));
}
if (mixed < 100) fail('ít khối tâm lệch (' + mixed + ')');
// 2 tâm đổi chỗ -> centers
if (V(swap(S.SOLVED, 4, 13)).code !== 'centers') fail('đổi 2 tâm phải báo centers');
if (solve(S.SOLVED).length) fail('khối xong phải trả []');
if (!V(S.SOLVED).ok) fail('khối xong phải hợp lệ');

// khối không hợp lệ
function swap(s, a, b) { var c = s.split(''); var t = c[a]; c[a] = c[b]; c[b] = t; return c.join(''); }
function set(s, a, ch) { var c = s.split(''); c[a] = ch; return c.join(''); }
var SV = S.SOLVED;
var cases = [
  ['count', set(SV, 0, 'R'), 'count'],
  ['length', SV.slice(1), 'length'],
  ['chars', set(SV, 0, 'X'), 'chars'],
  ['flip', swap(SV, 5, 10), 'flip'],                      // lật cạnh UR
  ['twist', swap(swap(SV, 8, 9), 9, 20), 'twist'],         // xoay góc URF
  ['parity', swap(swap(SV, 5, 7), 10, 19), 'parity'],      // đổi chỗ 2 cạnh UR, UF
  ['corners', swap(SV, 8, 29), 'corners'],
  ['centers', swap(SV, 4, 13), 'centers']
];
cases.forEach(function (c) {
  var r = V(c[1]);
  if (r.ok || r.code !== c[2]) fail('validate "' + c[0] + '" mong ' + c[2] + ' nhận ' + (r.ok ? 'ok' : r.code));
  else if (!/[à-ỹ]/i.test(r.message) || /parity/i.test(r.message)) fail('thông báo không phải tiếng Việt dễ hiểu: ' + r.message);
});
// hoán vị lẻ thật sự: R có thể giải => đổi 2 góc để kiểm không ok
var twoCorners = SV.split(''); [[8, 6], [9, 18], [20, 38]].forEach(function (p) { var t = twoCorners[p[0]]; twoCorners[p[0]] = twoCorners[p[1]]; twoCorners[p[1]] = t; });
if (V(twoCorners.join('')).ok) fail('đổi chỗ 2 góc phải bị bắt');

console.log('khởi tạo ' + initMs + ' ms; ' + N_RUN + ' khối: độ dài TB ' + (sum / N_RUN).toFixed(1) + ', max ' + max +
  '; giải TB ' + (tsum / N_RUN).toFixed(0) + ' ms, max ' + tmax + ' ms');
if (bad.length) { bad.forEach(function (m) { console.log('✗ ' + m); }); process.exit(1); }
console.log('✓ tất cả đạt');
