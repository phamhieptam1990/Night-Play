// Sinh landing/rubik/js/data/lessons.json từ đặc tả bên dưới: node scripts/rubik/build-lessons.js
// setup = đảo ngược lời giải mẫu (áp lên khối đã giải) nên trạng thái khởi đầu luôn giải được. Kiểm bằng check-lessons.js.
var fs = require('fs'), path = require('path');
var N = require('../../landing/rubik/js/rb-notation.js');
var BASE = require('./lessons-base.js');
var I = require('./lessons-intro.js');
var ordered = [I.intro, I.grip, I.faces, I.prime, I.mid].concat(BASE);   // bài 0 rút gọn, chuỗi nhập môn (id 8-11), rồi Chữ thập trắng...; id giữ nguyên để tiến độ cũ không hỏng
ordered[ordered.length - 1].last = true;
BASE.forEach(function (l) { l.practice = l.id; });   // bài Cơ bản 1-7: bốn nhịp Xem / Làm cùng / Tự làm / Chắc tay (rb-lesson-practice.js)
var out = ordered.map(function (l) {
  var o = JSON.parse(JSON.stringify(l)); delete o.setupOf;
  o.setup = l.setup != null ? l.setup : 'z2 ' + N.format(N.invert(l.solution));   // z2 = trắng xuống đáy, xanh lá ở trước
  if (!o.demo) o.demo = l.solution;
  return o;
});
fs.writeFileSync(path.join(__dirname, '../../landing/rubik/js/data/lessons.json'), JSON.stringify({ v: 2, lessons: out }, null, 1));
console.log('đã ghi lessons.json:', out.length, 'bài');
