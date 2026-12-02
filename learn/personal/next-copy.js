/* Cá nhân hoá: lời giải thích dễ hiểu cho từng MÃ LỖI TƯ DUY (TAGS trong learn/engine/core.js): [tiếng Việt, tiếng Anh] — dạng "em hay ___". */
(function (root) {
  "use strict";
  var NS = root.LearnPersonal = root.LearnPersonal || {};
  var C = {
    off_by_one: ["đếm hoặc tính lệch một chút", "be off by one"], wrong_op: ["chọn nhầm phép tính", "pick the wrong operation"],
    place_value: ["nhầm hàng chục, hàng trăm", "mix up tens and hundreds"], unit_convert: ["nhầm khi đổi đơn vị", "slip when converting units"],
    formula_confuse: ["nhầm công thức", "mix up formulas"], order_ops: ["làm sai thứ tự phép tính", "do the steps in the wrong order"],
    read_chart: ["đọc bảng, biểu đồ chưa kỹ", "misread tables and charts"], concept_confuse: ["nhầm hai ý gần giống nhau", "mix up two similar ideas"],
    pattern_miss: ["chưa thấy ra quy luật", "miss the pattern"], forget_carry: ["quên nhớ khi cộng", "forget to carry"],
    tens_error: ["nhầm ở hàng chục", "slip with the tens"], table_confuse: ["nhầm bảng nhân", "mix up times tables"],
    carry_error: ["nhầm phần nhớ", "slip with carrying"], add_denominator: ["cộng cả mẫu số", "add the denominators"],
    decimal_point: ["đặt dấu phẩy chưa đúng", "misplace the decimal point"], percent_misread: ["hiểu nhầm phần trăm", "misread percents"],
    spelling: ["viết sai chính tả", "misspell words"], tone: ["nhầm dấu thanh", "mix up tone marks"], meaning: ["nhầm nghĩa của từ", "mix up word meanings"],
    word: ["nhầm từ", "mix up words"], grammar: ["nhầm ngữ pháp", "slip with grammar"], reading: ["đọc hiểu chưa kỹ", "read too fast"], word_class: ["nhầm loại từ",
      "mix up word types"], punct: ["nhầm dấu câu", "slip with punctuation"],
    sent_type: ["nhầm kiểu câu", "mix up sentence types"],
    en_rule: ["nhầm quy tắc tiếng Anh", "slip with English rules"], other: ["còn chưa chắc", "feel unsure"]
  };
  NS.TagCopy = { get: function (tag, lang) { var c = C[tag] || C.other; return c[lang === "en" ? 1 : 0]; }, TAGS: C };
  if (typeof module !== "undefined" && module.exports) module.exports = NS.TagCopy;
})(typeof window !== "undefined" ? window : globalThis);
