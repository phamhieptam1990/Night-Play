/* build-algs.js - sinh landing/rubik/js/data/algs.json từ nguồn viết tay scripts/rubik/algs-src/*.js.
 * Mô tả nhận dạng (rec) của OLL/PLL/COLL/2-look sinh TỰ ĐỘNG từ ca thật (algs-engine), không viết tay.
 * Mỗi mục: id, group, name, en, vi, alg, alts, rec{vi,en}, level 1-4, src, check (+ ll = 21 ô lớp cuối của ca, pat = 21 bit vàng). */
var fs = require('fs'), path = require('path'), E = require('./algs-engine.js');
var D = path.join(__dirname, 'algs-src/'), out = [], S0 = E.SOLVED;
var SRC = 'Kiến thức chung (Cubing Wiki / SpeedCubeDB) - chỉ thuật toán, tự kiểm bằng check-algs.js';
var SRC_F2L = 'Tìm bằng máy (ngắn nhất, ưu tiên chỉ R U) + biến thể quen dùng; tự kiểm bằng check-algs.js';
var LL = [0,1,2,3,4,5,6,7,8,45,46,47,9,10,11,18,19,20,36,37,38]; // 9 ô U + 4 hàng ô cao của B,R,F,L
function nmoves(a) { return E.toks(a).length; }
function lvlLen(a) { var n = nmoves(a); return n <= 8 ? 1 : n <= 12 ? 2 : n <= 16 ? 3 : 4; }
function caseOf(a) { return E.normRot(E.apply(S0, E.inverse(a))); }
function ll(s) { return LL.map(function (i) { return s.charAt(i); }).join(''); }
function pat(s) { return LL.map(function (i) { return s.charAt(i) === 'U' ? '1' : '0'; }).join(''); }
function edgesOri(s) { return [1,3,5,7].filter(function (i) { return s.charAt(i) === 'U'; }); }
function cornersOri(s) { return [0,2,6,8].filter(function (i) { return s.charAt(i) === 'U'; }).length; }
function shapeEdges(s) {
  var e = edgesOri(s), n = e.length;
  if (n === 0) return ['Chấm', 'Dot'];
  if (n === 4) return ['Chữ thập', 'Cross'];
  if (n === 2) return (e[0] + e[1] === 8) ? ['Đường thẳng', 'Line'] : ['Chữ L', 'L-shape'];
  return ['Lẻ', 'Odd'];
}
function headlights(s) { return [[18,20],[9,11],[45,47],[36,38]].filter(function (p) { return s.charAt(p[0]) === s.charAt(p[1]); }).length; }
function moved(s, idxs) { // số mảnh lệch chỗ (so với khối xong) sau AUF tốt nhất, theo ô
  var best = 99;
  E.AUF.forEach(function (u) { var t = E.apply(s, u); var n = idxs.filter(function (i) { return t.charAt(i) !== S0.charAt(i); }).length; if (n < best) best = n; });
  return best;
}
var CORNER_SIDE = [18,20,9,11,45,47,36,38], EDGE_SIDE = [19,10,46,37];
function recLL(kind, s, extra) {
  var sh = shapeEdges(s), co = cornersOri(s);
  if (kind === 'oll') return { vi: 'Mặt trên: ' + edgesOri(s).length + ' cạnh vàng (' + sh[0] + '), ' + co + ' góc vàng. Nhìn các mảng vàng ở viền để chọn ca.',
    en: 'Top face: ' + edgesOri(s).length + ' yellow edges (' + sh[1] + '), ' + co + ' yellow corners. Match the yellow patches on the sides.' };
  if (kind === 'coll') return { vi: 'Cạnh lớp cuối đã vàng, ' + co + ' góc vàng; một lần xoay và hoán hết cả 4 góc.',
    en: 'Last-layer edges are oriented, ' + co + ' yellow corners; one alg orients and permutes all four corners.' };
  var h = headlights(s), c = moved(s, CORNER_SIDE), e = moved(s, EDGE_SIDE);
  var viH = h === 0 ? 'không có đèn pha' : h === 4 ? 'đủ 4 mặt đèn pha' : h + ' mặt có đèn pha';
  var enH = h === 0 ? 'no headlights' : h + (h === 1 ? ' headlight side' : ' headlight sides');
  return { vi: 'Mặt trên đã vàng hết; ' + viH + ' (2 góc cạnh nhau cùng màu). Còn ' + c + ' ô góc / ' + e + ' ô cạnh sai chỗ.',
    en: 'Top face is all yellow; ' + enH + '. ' + c + ' corner stickers and ' + e + ' edge stickers are misplaced.' };
}
function push(o) { // chuẩn hoá + kiểm cú pháp ngay
  E.toks(o.alg); (o.alts || []).forEach(E.toks);
  o.alts = o.alts || []; o.level = o.level || lvlLen(o.alg); o.src = o.src || SRC;
  out.push(o);
}
// ---- trigger
require(D + 'trigger.js').forEach(function (t) {
  push({ id: 'trg-' + t[0], group: 'trigger', name: t[1], vi: t[2], en: t[3], alg: t[4], alts: t[5], rec: { vi: t[6][0], en: t[6][1] }, level: t[7], check: 'order' });
});
// ---- F2L
var F2L_SEC = { 'Basic Inserts': ['Chèn cơ bản', 'Basic inserts'], 'F2L Case 1': ['Nhóm Case 1', 'Case group 1'], 'F2L Case 2': ['Nhóm Case 2', 'Case group 2'],
  'F2L Case 3': ['Nhóm Case 3', 'Case group 3'], 'Incorrectly Connected Pieces': ['Cặp ghép sai', 'Incorrectly connected pieces'],
  'Corner in Place, Edge in U Face': ['Góc đã ở khe, cạnh ở lớp trên', 'Corner in place, edge in U face'],
  'Edge in Place, Corner in U face': ['Cạnh đã ở khe, góc ở lớp trên', 'Edge in place, corner in U face'],
  'Edge and Corner in Place': ['Góc và cạnh đã ở khe', 'Edge and corner in place'], 'extra': ['Ca bổ sung (máy tìm)', 'Extra case (machine-found)'] };
var SRC_PDF = 'CubeSkills F2L sheet (thuật toán, kiến thức chung)';
require(D + 'f2l.js').forEach(function (f, i) {
  var sec = F2L_SEC[f[0]], nm = 'F2L ' + (i + 1);
  push({ id: 'f2l-' + (i + 1), group: 'f2l', name: nm, vi: nm + ' - ' + sec[0], en: nm + ' - ' + sec[1], alg: f[1], alts: f[2],
    rec: { vi: sec[0] + '; ghép và đưa cặp vào khe trước-phải (FR), chữ thập đáy đã xong.', en: sec[1] + '; pair up and insert into the front-right slot with the cross done.' },
    src: f[4] ? SRC_PDF : SRC_F2L + ' (ca không có trong tờ CubeSkills)', check: 'f2l', sec: f[0], intuitive: !!f[3], fromSheet: !!f[4] });
});
// ---- OLL
var OLL_C = { 21: ['H', 'H'], 22: ['Pi', 'Pi'], 23: ['U (đèn pha)', 'U'], 24: ['T', 'T'], 25: ['L', 'L'], 26: ['Antisune', 'Antisune'], 27: ['Sune', 'Sune'] };
require(D + 'oll.js').forEach(function (o) {
  var s = caseOf(o[1]), sh = shapeEdges(s), cn = OLL_C[o[0]];
  push({ id: 'oll-' + o[0], group: 'oll', name: 'OLL ' + o[0], vi: 'OLL ' + o[0] + ' - ' + (cn ? 'chữ thập + ' + cn[0] : sh[0]),
    en: 'OLL ' + o[0] + ' - ' + (cn ? 'cross + ' + cn[1] : sh[1]), alg: o[1], alts: o[2], rec: recLL('oll', s), ll: ll(s), pat: pat(s), check: 'oll' });
});
// ---- PLL
var PM = require(D + 'pll-meta.js');
require(D + 'pll.js').forEach(function (p) {
  var s = caseOf(p[1]), m = PM[p[0]];
  push({ id: 'pll-' + p[0].toLowerCase(), group: 'pll', name: p[0] + '-perm', vi: m[0], en: p[0] + '-perm', alg: p[1], alts: p[2], rec: recLL('pll', s), ll: ll(s), level: m[1],
    check: 'pll' });
});
// ---- 2-look
require(D + 'twostep.js').forEach(function (t) {
  var s = caseOf(t[5]), isP = t[1] === 'pll2', ex = t[9] || {};
  var o = { id: t[0], group: t[1], name: t[2], vi: t[3], en: t[4], alg: t[5], alts: [], rec: recLL(isP ? 'pll' : 'oll', s), ll: ll(s), level: t[7], check: t[8] };
  if (!isP) o.pat = pat(s);
  if (ex.edges !== undefined) o.edges = ex.edges;
  if (isP) o.dupOK = true;
  push(o);
});
// ---- COLL
require(D + 'coll.js').forEach(function (c) {
  var s = caseOf(c[2]);
  push({ id: c[0], group: 'coll', name: 'COLL ' + c[0].split('-')[1], vi: 'COLL - ' + c[1], en: 'COLL - ' + c[1], alg: c[2], alts: [], rec: recLL('coll', s), ll: ll(s),
    pat: pat(s), level: c[3], check: 'coll' });
});
// ---- mẫu đẹp
require(D + 'patterns.js').forEach(function (p) {
  push({ id: 'pat-' + p[0], group: 'pattern', name: p[1], vi: p[2], en: p[3], alg: p[4], alts: [], rec: { vi: p[5][0], en: p[5][1] }, level: p[6], check: p[7] });
});
// ---- bịt mắt
require(D + 'blind.js').forEach(function (b) {
  push({ id: b[0], group: 'blind', name: b[1], vi: b[2], en: b[3], alg: b[4], alts: b[5], rec: { vi: b[6][0], en: b[6][1] }, level: b[7], check: b[8], dupOK: true });
});
var GROUPS = [['trigger', 'Cụm động tác (trigger)', 'Triggers'], ['f2l', 'F2L - hai lớp đầu (41 ca)', 'F2L - first two layers (41)'], ['oll', 'OLL - định hướng lớp cuối (57 ca)',
  'OLL - orient last layer (57)'],
  ['pll', 'PLL - hoán vị lớp cuối (21 ca)', 'PLL - permute last layer (21)'], ['oll2', 'OLL 2 bước (10 ca)', '2-look OLL (10)'], ['pll2', 'PLL 2 bước (6 ca)', '2-look PLL (6)'],
  ['coll', 'COLL tiêu biểu', 'Selected COLL'], ['pattern', 'Mẫu đẹp', 'Pretty patterns'], ['blind', 'Bịt mắt', 'Blindfolded']];
var json = { version: 1, convention: 'Mặt U là mặt lớp cuối (vàng trên), ký hiệu chuẩn Singmaster + r l u d f b M E S x y z. Ca của công thức = nghịch đảo của nó áp lên khối xong.',
  groups: GROUPS.map(function (g) { return { id: g[0], vi: g[1], en: g[2], count: out.filter(function (o) { return o.group === g[0]; }).length }; }), algs: out };
var dest = path.join(__dirname, '../../landing/rubik/js/data/algs.json');
fs.writeFileSync(dest, JSON.stringify(json));
console.log('algs.json: ' + out.length + ' công thức, ' + Math.round(fs.statSync(dest).size / 1024) + ' KB');
