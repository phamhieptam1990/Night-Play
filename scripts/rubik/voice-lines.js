/* Danh sách câu CỐ ĐỊNH Rubi nói thành tiếng (vi/en): tên bài, câu của bốn nhịp, khen, hỏi gợi ý, báo lạc, xong bài, lần giải đầu, làm cùng khối thật.
 * Mỗi mục là MỘT câu đúng như chữ trong bong bóng (rb-voice.js tách lời thoại theo câu rồi tra ở đây). Câu có ký hiệu nước (R U R' ...) không thu: chỉ có chữ.
 * node scripts/rubik/voice-lines.js  -> in JSON {vi:[câu], en:[câu]} cho gen-voice.py. check-rubi-noi.js dùng chung. */
'use strict';
const path = require('path');
const R = path.join(__dirname, '..', '..', 'landing', 'rubik', 'js');
const split = (t) => (t.match(/[^.!?…]+(?:[.!?…]+|$)/g) || []).map((s) => s.trim()).filter(Boolean);
const NOTATION = /(^|[\s(])[RULDFBMESrulxyz]['2’]?(?=$|[\s.,;:!?)])/;
const spoken = (s) => !NOTATION.test(s);

/* [vi, en] viết thẳng trong mã (rb-lesson-practice/run, rb-first-solve, rb-real): check-rubi-noi.js soát từng câu còn nằm trong mã. */
const UI = [
  ['Xong một thế! Giờ tới lượt bạn.', 'One case done! Your turn now.'],
  ['Làm cùng mình nhé.', 'Let’s do it together.'],
  ['Thế hay nhầm. Bí thì bấm bóng đèn.', 'A tricky one. Stuck? Tap the bulb.'],
  ['Bí rồi à? Cần mình gợi ý không?', 'Stuck? Want a hint?'],
  ['Không sao cả.', 'No worries.'],
  ['Về lúc còn đúng rồi. Làm tiếp nhé.', 'Back to where it was right. Carry on.'],
  ['Theo mũi tên nhé.', 'Follow the arrow.'],
  ['Xoay lại trước đã.', 'Turn it back first.'],
  ['Được rồi! Tay vẫn nhớ.', 'Nice! Your hands remember.'],
  ['Bạn làm được rồi! Bài sau đã mở.', 'You did it! The next lesson is open.'],
  ['Xong cả ba! Thử một thế hay nhầm nhé.', 'All three! Now a tricky one.'],
  ['Bạn đã tự giải được cả khối! Tuyệt vời!', 'You solved the whole cube! Amazing!'],
  ['Chắc tay rồi! Giỏi quá.', 'Mastered! Brilliant.'],
  ['Mình tính lại từ đây.', 'Let’s go on from here.'],
  ['Chưa đúng nước, xoay lại.', 'Not that one, turn it back.'],
  ['Thêm lần nữa.', 'Once more.'],
  ['Đúng rồi.', 'Good.'],
  ['Bạn đã giải được cả khối Rubik! Tuyệt vời!', 'You solved the whole cube! Amazing!'],
  ['Giỏi quá! Bạn hoàn thành bài này rồi.', 'Great job! Lesson complete.'],
  ['Xong rồi! Giờ tới bạn nhé.', 'Done! Now it is your turn.'],
  ['Khối xáo thật, đi cả 7 tầng. Bạn muốn mình giúp cỡ nào?', 'A real scramble, all 7 floors. How much help do you want?'],
  ['Mình dìu từng nước.', 'I’ll guide each move.'],
  ['BẠN GIẢI ĐƯỢC CẢ KHỐI RUBIK RỒI!', 'YOU SOLVED THE WHOLE CUBE!'],
  ['Cầm khối thật trên tay. Quét sáu mặt để mình dìu từng nước.', 'Hold your real cube. Scan all six faces and I’ll guide every move.'],
  ['Lật khối: trắng xuống đáy, xanh lá vẫn trước mặt.', 'Flip the cube: white to the bottom, green still facing you.'],
  ['Làm trên khối của bạn, xong thì chạm Xong.', 'Turn your cube, then tap Done.'],
  ['Khối này đã giải rồi. Xáo lên rồi quét nhé.', 'This cube is already solved. Scramble it and scan again.'],
  ['Xong rồi! Khối thật của bạn đã giải. Tuyệt vời!', 'Done! Your real cube is solved. Amazing!'],
  ['Màu quét chưa khớp.', 'Some scanned colours don’t fit.']
];

function lines() {
  const data = require(path.join(R, 'data', 'lessons.json')).lessons, lbl = require(path.join(R, 'rb-lbl.js')), out = { vi: new Set(), en: new Set() };
  const add = (k, text) => split(text).forEach((s) => { if (spoken(s)) out[k].add(s); });
  ['vi', 'en'].forEach((k, i) => {
    data.forEach((l) => { add(k, l.name[i] + '.'); add(k, l.say[0][i]); add(k, l.say[1][i]); add(k, l.hint[i]); });
    UI.forEach((p) => add(k, p[i]));
    const vi = k === 'vi';
    [1, 2].forEach((n) => add(k, vi ? 'Tốt lắm! Còn ' + n + ' thế.' : 'Nice! ' + n + ' to go.'));
    for (let n = 1; n <= 6; n++) add(k, vi ? 'Xong tầng ' + n + '!' : 'Floor ' + n + ' done!');
    lbl.names.forEach((nm, j) => { if (j) add(k, (vi ? 'Tiếp: ' : 'Next: ') + nm[k] + '.'); });
    ['Tầng trắng vừa lệch.', 'Tầng giữa vừa lệch.'].forEach((s) => { if (vi) add(k, s); });
    if (!vi) ['The white layer just slipped.', 'The middle layer just slipped.'].forEach((s) => add(k, s));
    lbl.names.slice(2, 6).forEach((nm) => add(k, vi ? nm.vi + ' vừa lệch.' : nm.en + ': that just slipped.'));
  });
  return { vi: [...out.vi], en: [...out.en] };
}
module.exports = { lines, split, spoken, UI };
if (require.main === module) process.stdout.write(JSON.stringify(lines()));
