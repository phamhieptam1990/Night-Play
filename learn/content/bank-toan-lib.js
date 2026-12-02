/* Trợ giúp soạn ngân hàng câu hỏi Toán (bank-toan-g12/g3/g45.js) — nạp SAU bank.js, TRƯỚC các tệp bank-toan-g*.js.
   bq(skill, grades, diff, type, stem, answer, wrong, steps)
     answer  chuỗi, hoặc số (số thập phân tự đổi dấu chấm thành dấu phẩy)
     wrong   "giá trị=mã lỗi; giá trị=mã lỗi; ..."  (>= 3 mục, mã lỗi trong TAGS của engine)
     steps   "bước 1 | bước 2" (tuỳ chọn, cho gia sư AI)
   bq.tag = "g3" đặt tiền tố để id không trùng: toan-<kỹ năng>-<tag>NN. Lược đồ đầy đủ: xem đầu bank.js. */
(function (root) {
  var B = root.LEARN_BANK = root.LEARN_BANK || [], n = {};
  function bq(skill, grades, diff, type, stem, answer, wrong, steps) {
    var key = skill + bq.tag; n[key] = (n[key] || 0) + 1;
    var q = { id: "toan-" + skill + "-" + bq.tag + (n[key] < 10 ? "0" : "") + n[key], subj: "toan", skill: skill, grades: grades, diff: diff, type: type,
      stem: stem, answer: typeof answer === "number" ? String(answer).replace(".", ",") : answer,
      wrong: wrong.split(";").map(function (s) { var i = s.lastIndexOf("="); return [s.slice(0, i).trim(), s.slice(i + 1).trim()]; }) };
    if (steps) q.steps = steps.split("|").map(function (s) { return s.trim(); });
    B.push(q);
  }
  bq.tag = ""; root.bq = bq;
})(typeof window !== "undefined" ? window : globalThis);
