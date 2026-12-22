// Tiện ích dùng chung cho các tệp course-src: đọc algs.json, chia nhóm ca, dựng đơn vị "chơi" (setup = nghịch đảo lời giải mẫu).
var path = require('path'), root = path.join(__dirname, '../../../landing/rubik/js/');
var N = require(root + 'rb-notation.js'), ALGS = require(root + 'data/algs.json').algs, byId = {};
ALGS.forEach(function (a) { byId[a.id] = a; });
exports.N = N; exports.byId = byId;
exports.ids = function (group, test) { return ALGS.filter(function (a) { return a.group === group && (!test || test(a)); }).map(function (a) { return a.id; }); };
exports.chunk = function (arr, n) { var o = [], i; for (i = 0; i < arr.length; i += n) o.push(arr.slice(i, i + n)); return o; };
exports.algOf = function (id) { return byId[id].alg; };
exports.inv = function (seq) { return N.format(N.invert(N.parse(seq))); };
// Đơn vị chơi: { sol, pre, goal, focus, hint, say, demo } -> thêm setup/solution cho rb-lesson-run (khối bắt đầu = pre + nghịch đảo sol)
exports.play = function (o) {
  return { sol: o.sol, pre: o.pre || '', goal: o.goal, focus: o.focus || '', hint: o.hint, say: o.say, demo: o.demo || '' };
};
// LCG cố định: scramble FMC tái lập được, không có hai nước liền cùng mặt hoặc cùng trục lặp lại.
exports.scramble = function (len, seed) {
  var F = ['U', 'D', 'R', 'L', 'F', 'B'], T = ['', "'", '2'], out = [], last = -1, s = seed;
  while (out.length < len) {
    s = (s * 1103515245 + 12345) & 0x7fffffff; var f = (s >> 8) % 6; if (f === last || (last >= 0 && (f >> 1) === (last >> 1) && out.length > 1 && (out[out.length - 2][0] === F[f]))) continue;
    s = (s * 1103515245 + 12345) & 0x7fffffff; out.push(F[f] + T[(s >> 8) % 3]); last = f;
  }
  return out.join(' ');
};
exports.hands = [   // gợi ý ngón tay phổ biến (tay, cách làm) cho từng nước, dùng ở màn "Động tác ngón tay"
  ['R', ['Phải', 'Right'], ['Cổ tay phải đẩy mặt R lên', 'Right wrist pushes the R face up']],
  ["R'", ['Phải', 'Right'], ['Ngón trỏ phải kéo mặt R xuống', 'Right index pulls the R face down']],
  ['U', ['Phải', 'Right'], ['Ngón trỏ phải búng U sang trái', 'Right index flicks U to the left']],
  ["U'", ['Trái', 'Left'], ['Ngón trỏ trái búng U sang phải', 'Left index flicks U to the right']],
  ['L', ['Trái', 'Left'], ['Ngón áp út trái đẩy mặt L xuống', 'Left ring finger pushes the L face down']],
  ["L'", ['Trái', 'Left'], ['Cổ tay trái đẩy mặt L lên', 'Left wrist pushes the L face up']],
  ['F', ['Phải', 'Right'], ['Ngón trỏ phải kéo mặt F về phía bạn', 'Right index pulls the F face towards you']],
  ["F'", ['Phải', 'Right'], ['Ngón cái phải đẩy mặt F ra', 'Right thumb pushes the F face away']],
  ['D', ['Phải', 'Right'], ['Ngón áp út phải kéo mặt D', 'Right ring finger pulls the D face']],
  ["D'", ['Phải', 'Right'], ['Ngón áp út phải đẩy mặt D', 'Right ring finger pushes the D face']]
];
