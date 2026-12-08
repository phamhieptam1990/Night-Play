/* Hàm dựng cho khoá tiếng Nhật A2: dùng lại ../a1/j.js (mc/fill/order/listen đã có quy ước JA), chỉ đổi mã cấp thành "a2".
   Quy ước giống A1: t = kana không dấu cách, ipa = "romaji · chữ Hán", fill luôn có choices, order ghép bằng "". */
const J = require("../a1/j");
const H = require("../../en/a1/h");
module.exports = { ...J, unit: (u, d) => H.unit(u, d, "a2", "ja") };
