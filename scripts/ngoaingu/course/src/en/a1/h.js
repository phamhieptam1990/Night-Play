/* Hàm dựng gọn cho nội dung khoá EN A1 (chỉ rút gọn cú pháp, đầu ra đúng hợp đồng dữ liệu). */
const L = (vi, en) => ({ vi, en });
/* mc: q = [vi,en]; choices mảng; a = chỉ số đúng */
const mc = (q, choices, a, why) => ({ kind: "mc", q: L(q[0], q[1]), choices, a, ...(why ? { why: L(why[0], why[1]) } : {}) });
/* fill: câu có ___ ; a = chuỗi đáp án */
const fill = (t, a, why) => ({ kind: "fill", q: L("Điền từ còn thiếu.", "Fill in the blank."), t, a, ...(why ? { why: L(why[0], why[1]) } : {}) });
/* order: words = các từ theo đúng thứ tự (bộ sinh xáo choices) */
const order = (words, why, sep = " ") => ({ kind: "order", q: L("Sắp xếp các từ thành câu đúng.", "Put the words in order."), choices: shuffle(words), a: words, t: words.join(sep), ...(why ? { why: L(why[0], why[1]) } : {}) });
/* listen: nghe câu t rồi chọn */
const listen = (t, choices, a) => ({ kind: "listen", q: L("Nghe và chọn đáp án đúng.", "Listen and choose."), t, choices, a });
/* xáo trộn xác định (không ngẫu nhiên) để tệp sinh ổn định; bảo đảm khác thứ tự đúng */
function shuffle(w) {
  const r = w.map((x, i) => [x, (i * 7 + 3) % (w.length + 2)]).sort((p, q) => p[1] - q[1]).map(p => p[0]);
  return r.join(" ") === w.join(" ") ? r.reverse() : r;
}
const lesson = (lv, n, k, type, title, body, lang = "en") => ({ id: `${lang}-${lv}-u${n}-l${k}`, type, title, ...body });
/* unit({n,title,cando,vocab,grammar,listen,ai,task,test}) -> Unit đủ 5 bài theo thứ tự */
function unit(n, u, lv = "a1", lang = "en") {
  return {
    id: `${lang}-${lv}-u${n}`, n, title: u.title, cando: u.cando, review: "draft",
    lessons: [
      lesson(lv, n, 1, "vocab", u.vocab.title, { words: u.vocab.words }, lang),
      lesson(lv, n, 2, "grammar", u.grammar.title, u.grammar.body, lang),
      lesson(lv, n, 3, "listen", u.listen.title, u.listen.body, lang),
      lesson(lv, n, 4, "ai", u.ai.title, u.ai.body, lang),
      lesson(lv, n, 5, "task", u.task.title, u.task.body, lang),
    ],
    test: { pass: 0.7, items: u.test },
  };
}
module.exports = { L, mc, fill, order, listen, unit };
