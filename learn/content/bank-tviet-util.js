/* Trợ giúp soạn ngân hàng Tiếng Việt gọn (nạp SAU bank.js, TRƯỚC bank-tviet-*.js).
   Mỗi dòng dữ liệu: [kỹ năng, [lớp], diff, đề, đáp án, [đáp án sai], mã lỗi chung, lời giải?]
   Đáp án sai là chuỗi (dùng mã lỗi chung) hoặc [chuỗi, mã lỗi riêng]. Kiểu: có "__" trong đề -> fill_blank, không -> choose.
   Xuất ra đúng lược đồ của bank.js (id "tviet-<kỹ năng>-<hậu tố>-NN"). Kiểm: node scripts/learn/check-bank.js */
(function (root) {
  var count = {};
  root.LEARN_BANK_VI = function (suffix, rows) {
    var bank = root.LEARN_BANK = root.LEARN_BANK || [];
    rows.forEach(function (r) {
      var key = r[0] + "-" + suffix, n = count[key] = (count[key] || 0) + 1;
      bank.push({
        id: "tviet-" + key + "-" + (n < 10 ? "0" : "") + n, subj: "tviet", skill: r[0], grades: r[1], diff: r[2],
        type: /_{2,}/.test(r[3]) ? "fill_blank" : "choose", stem: r[3], answer: r[4],
        wrong: r[5].map(function (w) { return typeof w === "string" ? [w, r[6]] : w; }), steps: r[7] ? [r[7]] : undefined
      });
    });
  };
  /* Bộ đoạn đọc hiểu: một đoạn văn dài (passage, <= 600 ký tự) dùng chung cho 2-4 câu hỏi liên tiếp (cùng trường set).
     sets: [[tên bộ, [lớp], đoạn văn, [[diff, đề, đáp án, [đáp án sai]], ...]], ...]; mã lỗi "reading". Kỹ năng reading_short. */
  root.LEARN_BANK_PSG = function (suffix, sets) {
    var bank = root.LEARN_BANK = root.LEARN_BANK || [];
    sets.forEach(function (s, si) {
      s[3].forEach(function (r, i) {
        bank.push({
          id: "tviet-reading_short-" + suffix + "-" + (si < 9 ? "0" : "") + (si + 1) + "-" + (i + 1), subj: "tviet", skill: "reading_short", grades: s[1], diff: r[0],
          type: "choose", stem: r[1], passage: s[2], set: "tviet-" + suffix + "-" + s[0], answer: r[2], wrong: r[3].map(function (w) { return [w, "reading"]; })
        });
      });
    });
  };
})(typeof window !== "undefined" ? window : globalThis);
