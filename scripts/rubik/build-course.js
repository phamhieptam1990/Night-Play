// Sinh landing/rubik/js/data/course.json (cấp 2-4 của khoá học) từ scripts/rubik/course-src/*.js: node scripts/rubik/build-course.js
// Chỉ THAM CHIẾU id công thức trong algs.json (không chép thuật toán). Bài "chơi": setup = pre + nghịch đảo lời giải mẫu -> luôn giải được.
var fs = require('fs'), path = require('path'), C = require('./course-src/common.js');
var mid = require('./course-src/mid.js'), hard = require('./course-src/hard.js'), A = require('./course-src/adv.js'), A2 = require('./course-src/adv2.js');
var adv = { id: 'adv', icon: 'bolt', name: ['Nâng cao', 'Advanced'], short: ['CFOP đủ, look-ahead, X-cross, nhập môn Roux và ZZ', 'Full CFOP, look-ahead, X-cross, intro to Roux and ZZ'],
  units: A.units.concat(A2.units) };
function unit(u) {
  var o = { id: u.id, icon: u.icon, kind: u.kind, name: u.name, short: u.short, body: [u.body.map(function (p) { return p[0]; }), u.body.map(function (p) { return p[1]; })] };
  if (u.fig) o.fig = u.fig;
  if (u.hands) o.hands = true;
  if (u.cases) o.cases = u.cases;
  if (u.play) {
    var p = u.play; o.play = { setup: (p.pre ? p.pre + ' ' : '') + C.inv(p.sol), solution: p.sol, goal: p.goal, focus: p.focus, demo: p.demo, hint: p.hint, say: p.say };
  }
  if (u.fmc) o.fmc = { setup: u.fmc.scramble, solution: C.inv(u.fmc.scramble) };
  return o;
}
var levels = [mid, adv, hard].map(function (l) { return { id: l.id, icon: l.icon, name: l.name, short: l.short, need: 70, units: l.units.map(unit) }; });
var hands = C.hands.map(function (h) { return { move: h[0], hand: h[1], how: h[2] }; });
fs.writeFileSync(path.join(__dirname, '../../landing/rubik/js/data/course.json'), JSON.stringify({ v: 1, hands: hands, levels: levels }, null, 1));
console.log('đã ghi course.json:', levels.map(function (l) { return l.id + ' ' + l.units.length; }).join(', '));
