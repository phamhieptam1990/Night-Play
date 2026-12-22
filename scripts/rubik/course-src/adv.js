// Cấp 3 - Nâng cao (phần 1): CFOP đủ. F2L 41 (4 chèn cơ bản đã học ở Trung cấp + 37 ca theo nhóm), OLL 57 theo hình, PLL 21 theo nhóm nhận dạng.
var C = require('./common.js');
var F2L = [
  ['F2L Case 1', 'layer', ['F2L nhóm 1', 'F2L group 1'], ['Cặp chưa ghép, cạnh và góc đều ở lớp trên', 'Unjoined pair, edge and corner both on top']],
  ['F2L Case 2', 'layer', ['F2L nhóm 2', 'F2L group 2'], ['Cặp chưa ghép, cạnh và góc đều ở lớp trên', 'Unjoined pair, edge and corner both on top']],
  ['F2L Case 3', 'layer', ['F2L nhóm 3', 'F2L group 3'], ['Cặp chưa ghép, cạnh và góc đều ở lớp trên', 'Unjoined pair, edge and corner both on top']],
  ['Incorrectly Connected Pieces', 'swap', ['F2L: hai mảnh nối sai', 'F2L: wrongly joined pieces'], ['Góc và cạnh dính nhau nhưng sai hướng', 'Corner and edge joined but wrongly']],
  ['Corner in Place, Edge in U Face', 'corner', ['F2L: góc đã vào khe, cạnh ở trên', 'F2L: corner in slot, edge on top'], ['Chỉ cần đưa cạnh xuống', 'Only the edge needs to come down']],
  ['Edge in Place, Corner in U face', 'corner', ['F2L: cạnh đã vào khe, góc ở trên', 'F2L: edge in slot, corner on top'], ['Chỉ cần đưa góc xuống', 'Only the corner needs to come down']],
  ['Edge and Corner in Place', 'face', ['F2L: cả hai đã ở trong khe', 'F2L: both already in the slot'], ['Lấy ra, ghép lại, chèn đúng', 'Take out, rejoin, insert correctly']]
];
var BODY = {
  f2l: [['Bạn đã biết 4 chèn cơ bản. Các ca này vẫn là "ghép cặp rồi chèn", chỉ khác vị trí xuất phát của góc và cạnh. Học công thức như một gợi ý, rồi thử tự nghĩ lại cách ghép.',
    'You know the 4 basic inserts. These cases are still "pair, then insert", only the starting places of the corner and edge differ. Learn the algorithm as a hint, then try to rediscover' +
    'how to pair.']],
  oll: [['OLL làm cả mặt U thành một màu bằng MỘT công thức (57 ca). Nhìn hình các ô vàng ở mặt trên và các mảng vàng ở viền bên để chọn ca, không cần đếm từng ô.',
    'OLL makes the whole U face one colour with ONE algorithm (57 cases). Look at the yellow squares on top and the yellow patches on the sides to pick the case, do not count squares.']],
  pll: [['PLL xếp lại các mảnh lớp cuối khi mặt U đã cùng màu (21 ca). Nhận dạng bằng "đèn pha" (hai ô cùng màu cạnh nhau) và mảng khối cùng màu ở các mặt bên.',
    'PLL permutes the last layer once U is one colour (21 cases). Recognise by headlights (two adjacent same-coloured stickers) and blocks of one colour on the sides.']]
};
var SHAPE = { dot: ['Chấm', 'Dot', 'OLL: chữ thập vàng, bắt đầu từ chấm', 'OLL: from a dot'], cross: ['chữ thập', 'Cross', 'OLL: đã có chữ thập, xoay góc',
  'OLL: cross done, orient corners'],
  line: ['Đường thẳng', 'Line', 'OLL: đường thẳng', 'OLL: line shapes'], el: ['Chữ L', 'L shape', 'OLL: chữ L và các hình có góc', 'OLL: L and corner shapes'] };
var units = [];
F2L.forEach(function (g) {
  var ids = C.ids('f2l', function (a) { return a.sec === g[0]; });
  C.chunk(ids, 7).forEach(function (part, i, all) {
    units.push({ id: 'a-f2l-' + part[0], icon: g[1], kind: 'cases', name: [g[2][0] + (all.length > 1 ? ' (' + (i + 1) + '/' + all.length + ')' : ''), g[2][1] + (all.length > 1 ? ' (' + (i
      + 1) + '/' + all.length + ')' : '')],
      short: [g[3][0] + ' · ' + part.length + ' ca', g[3][1] + ' · ' + part.length + ' cases'], body: BODY.f2l, fig: 'f2l-pair', cases: part });
  });
});
var extra = C.ids('f2l', function (a) { return a.sec === 'extra'; });
C.chunk(extra, 7).forEach(function (part, i, all) {
  units.push({ id: 'a-f2l-x' + i, icon: 'trophy', kind: 'cases', name: ['F2L ca mở rộng (' + (i + 1) + '/' + all.length + ')', 'F2L extended cases (' + (i + 1) + '/' + all.length + ')'],
    short: ['Các ca còn lại để đủ 41 · ' + part.length + ' ca', 'Remaining cases to reach 41 · ' + part.length + ' cases'], body: BODY.f2l, fig: 'f2l-pair', cases: part });
});
function shapeOf(a) { var s = a.vi.split(' - ')[1] || ''; return /^Chấm/i.test(s) ? 'dot' : /^chữ thập/i.test(s) ? 'cross' : /^Đường/i.test(s) ? 'line' : 'el'; }
['dot', 'cross', 'line', 'el'].forEach(function (k) {
  var ids = C.ids('oll', function (a) { return shapeOf(a) === k; });
  C.chunk(ids, ids.length > 14 ? Math.ceil(ids.length / Math.ceil(ids.length / 8)) : 8).forEach(function (part, i, all) {
    var sfx = all.length > 1 ? ' (' + (i + 1) + '/' + all.length + ')' : '';
    units.push({ id: 'a-oll-' + k + i, icon: k === 'dot' ? 'plus' : k === 'cross' ? 'cross' : k === 'line' ? 'layer' : 'face', kind: 'cases', name: [SHAPE[k][2] + sfx, SHAPE[k][3] + sfx],
      short: [part.length + ' ca · nhận dạng theo hình ' + SHAPE[k][0], part.length + ' cases · recognised by the ' + SHAPE[k][1] + ' shape'], body: BODY.oll, fig: 'oll-' + k,
        cases: part });
  });
});
var PLL = [
  ['corners', 'Chỉ hoán góc', 'Corners only', ['pll-aa', 'pll-ab', 'pll-e'], 'Cạnh đã đúng, chỉ góc sai chỗ', 'Edges solved, only corners need moving'],
  ['edges', 'Chỉ hoán cạnh', 'Edges only', ['pll-ua', 'pll-ub', 'pll-h', 'pll-z'], 'Góc đã đúng, chỉ cạnh sai chỗ', 'Corners solved, only edges need moving'],
  ['adj', 'Hoán hai mảnh kề', 'Adjacent swaps', ['pll-t', 'pll-ja', 'pll-jb', 'pll-f', 'pll-ra', 'pll-rb'], 'Hoán một cặp góc kề và một cặp cạnh',
    'One pair of adjacent corners and a pair of edges'],
  ['diag', 'Hoán chéo', 'Diagonal swaps', ['pll-y', 'pll-v', 'pll-na', 'pll-nb'], 'Hoán hai góc chéo nhau và hai cạnh', 'Two diagonal corners and two edges'],
  ['g', 'Nhóm G', 'G perms', ['pll-ga', 'pll-gb', 'pll-gc', 'pll-gd'], 'Xoay vòng 3 góc và 3 cạnh', 'Cycle 3 corners and 3 edges']
];
PLL.forEach(function (g) {
  units.push({ id: 'a-pll-' + g[0], icon: 'swap', kind: 'cases', name: ['PLL: ' + g[1], 'PLL: ' + g[2]], short: [g[4] + ' · ' + g[3].length + ' ca', g[5] + ' · ' + g[3].length + ' cases'],
    body: BODY.pll, fig: 'headlights', cases: g[3] });
});
exports.units = units;
