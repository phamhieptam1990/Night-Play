// Kiểm bịt mắt Old Pochmann. Chạy: node scripts/rubik/check-bld.js
var path = require('path'), root = path.join(__dirname, '../../landing/rubik/js/');
var S = require(root + 'rb-state.js'), N = require(root + 'rb-notation.js'), B = require(root + 'rb-bld.js'), L = require(root + 'rb-bld-letters.js');
var M = require(root + 'rb-bld-mem.js');
var bad = [];
function fail(m) { if (bad.length < 20) bad.push(m); }
var FACE = /^[URFDLB](2|')?$/;
function pieceOf(i) { return S.FACELETS[i].pos.join(); }
var MAP = { E: L.EDGE, C: L.CORNER };

// 1) bảng chữ: 24 chữ mỗi loại, đúng buffer, đủ mảnh
['E', 'C'].forEach(function (k) {
  var pcs = {};
  Object.keys(MAP[k]).forEach(function (l) { pcs[pieceOf(MAP[k][l])] = (pcs[pieceOf(MAP[k][l])] || 0) + 1; });
  if (Object.keys(MAP[k]).length !== 24 || Object.keys(pcs).length !== (k === 'E' ? 12 : 8)) fail('bảng chữ ' + k + ' sai');
});
if (L.pieceStickers('E', 'B').join() !== 'B,M' || L.pieceStickers('C', 'A').join() !== 'A,E,R') fail('buffer sai');

// 2) mọi chữ có setup hợp lệ: chỉ nước mặt ngoài, buffer đứng yên, chữ đích <-> buffer đổi chỗ đúng ô
['E', 'C'].forEach(function (k) {
  var buf = L.pieceStickers(k, B.letters[k === 'E' ? 'EDGE_BUFFER' : 'CORNER_BUFFER']);
  Object.keys(MAP[k]).forEach(function (t) {
    if (buf.indexOf(t) >= 0) return;
    var m = B.shotMoves(k, t);
    N.parse(m.moves).forEach(function (x) { if (!FACE.test(x)) fail('nước lạ ' + x); });
    var ID = ''; for (var i = 0; i < 54; i++) ID += String.fromCharCode(48 + i);
    var r = S.applySeq(ID, m.moves), bL = buf[0], from = function (l) { return r.indexOf(String.fromCharCode(48 + MAP[k][l])); };
    // nhãn ở vị trí t sau bắn phải là nhãn ban đầu của buffer và ngược lại (cùng ô tương ứng)
    if (r.charCodeAt(MAP[k][t]) - 48 !== MAP[k][bL] || r.charCodeAt(MAP[k][bL]) - 48 !== MAP[k][t]) fail('không đổi buffer<->' + k + t);
    var tp = L.pieceStickers(k, t);
    var moved = 0; for (var j = 0; j < 54; j++) if (r.charCodeAt(j) - 48 !== j) moved++;
    if (moved > (k === 'E' ? 12 : 12)) fail('đổi quá nhiều ô ' + k + t + ' ' + moved);
  });
});

// 3) 200 scramble ngẫu nhiên
var sum = 0, max = 0, cnt = 0, par = 0, special = {};
function check(st, tag) {
  var r = B.solve(st);
  N.parse(r.moves).forEach(function (x) { if (!FACE.test(x)) fail(tag + ' nước lạ'); });
  if (!S.isSolved(S.applySeq(st, r.moves))) fail(tag + ' không giải được ' + st);
  if (r.edges.length % 2 !== r.corners.length % 2) fail(tag + ' chẵn lẻ cạnh/góc khác nhau');
  if (r.parity !== (r.edges.length % 2 === 1) || r.steps.filter(function (x) { return x.kind === 'P'; }).length !== (r.parity ? 1 : 0)) fail(tag + ' bước parity sai');
  var pi = -1, ci = -1, ei = -1; r.steps.forEach(function (x, i) { if (x.kind === 'P') pi = i; if (x.kind === 'C' && ci < 0) ci = i; if (x.kind === 'E') ei = i; });
  if (pi >= 0 && !(ei < pi && (ci < 0 || pi < ci))) fail(tag + ' parity sai chỗ');
  var t = B.trace(st); if (t.edges.join() !== r.edges.join() || t.corners.join() !== r.corners.join()) fail(tag + ' trace khác solve');
  return r;
}
for (var i = 0; i < 200; i++) {
  var st = S.applySeq(S.SOLVED, S.scramble(25).join(' ')), r = check(st, 'rand' + i);
  sum += r.length; max = Math.max(max, r.length); cnt++; if (r.parity) par++;
}
// 4) ca đặc biệt
var r0 = check(S.SOLVED, 'solved');
if (r0.length !== 0 || r0.edges.length || r0.corners.length || r0.parity) fail('khối xong phải rỗng');
// ca "chỉ lật cạnh" / "chỉ xoay góc": dựng trực tiếp trên ô (đổi chỗ/xoay vòng nhãn các ô của cùng mảnh)
function put(st, idxs, vals) { var c = st.split(''); idxs.forEach(function (x, i) { c[x] = vals[i]; }); return c.join(''); }
function twist(st, kind, l, dir) {
  var ix = L.pieceStickers(kind, l).map(function (x) { return MAP[kind][x]; }), v = ix.map(function (x) { return st.charAt(x); });
  if (kind === 'E') v = [v[1], v[0]]; else v = dir > 0 ? [v[2], v[0], v[1]] : [v[1], v[2], v[0]];
  return put(st, ix, v);
}
var V = require(root + 'rb-validate.js');
function twist2(l1, l2) { var a = twist(S.SOLVED, 'C', l1, 1), b = twist(a, 'C', l2, -1); return V(b).ok ? b : twist(a, 'C', l2, 1); }
var found = {
  edgeFlip: twist(twist(S.SOLVED, 'E', 'C', 1), 'E', 'X', 1),
  cornerTwist: twist2('C', 'W'),
  edgeFlipBuffer: twist(twist(S.SOLVED, 'E', 'B', 1), 'E', 'W', 1),
  cornerTwistBuffer: twist2('A', 'T')
};
Object.keys(found).forEach(function (k) {
  if (!V(found[k]).ok) { fail('ca ' + k + ' không hợp lệ'); return; }
  if (!found[k]) { fail('không dựng được ca ' + k); return; }
  var rr = check(found[k], k);
  if (/^edgeFlip/.test(k) && rr.edges.length < 2) fail('lật cạnh phải có >=2 chữ cạnh');
  if (/^cornerTwist/.test(k) && rr.corners.length < 2) fail('xoay góc phải có >=2 chữ góc');
  special[k] = rr.edges.join('') + '/' + rr.corners.join('');
});
// parity: T-perm đơn lẻ (1 cạnh) và Y-perm
var tp = check(S.applySeq(S.SOLVED, B.ALG.E), 'T'); if (!tp.parity) fail('T-perm phải là parity');
var yp = check(S.applySeq(S.SOLVED, B.ALG.C), 'Y'); if (!yp.parity) fail('Y-perm phải là parity');
// mọi cặp 2 mảnh hoán vị bất kỳ qua conj: quét thêm 100 ca ngắn
for (i = 0; i < 100; i++) check(S.applySeq(S.SOLVED, S.scramble(3 + (i % 6)).join(' ')), 'short' + i);

// 5) trace/mem
var t = B.trace(S.applySeq(S.SOLVED, "R U"));
if (!t.edges.length) fail('trace rỗng');
var pr = M.pairs(['A', 'B', 'C']);
if (pr.length !== 2 || !pr[0].word || pr[1].letters !== 'C') fail('ghép cặp sai');
Object.keys(L.EDGE).forEach(function (a) { if (!M.WORD[a]) fail('thiếu từ chữ ' + a); });

console.log('ngẫu nhiên 200: dài TB ' + (sum / cnt).toFixed(1) + ' nước, max ' + max + ', parity ' + par + '/' + cnt);
console.log('ca đặc biệt:', JSON.stringify(special), '| T-perm đơn:', tp.edges.join('') + '/' + tp.corners.join(''));
if (bad.length) { console.log('✗ LỖI:\n' + bad.join('\n')); process.exit(1); }
console.log('✓ tất cả đạt');
