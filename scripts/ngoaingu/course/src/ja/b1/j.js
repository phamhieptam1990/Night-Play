/* Hàm dựng cho khoá tiếng Nhật B1: dùng lại ../a1/j.js (mc/fill/order/listen), mã cấp "b1".
   Khác A1/A2: câu dùng chữ Hán thông dụng (không dấu cách); từ vựng t viết theo chính tả tự nhiên (có chữ Hán), ipa = "romaji · cách đọc kana".
   Các hàm gọn: W (từ vựng), E (ví dụ ngữ pháp), D (lời thoại), R (3 tiêu chí chấm). */
const J = require("../a1/j");
const H = require("../../en/a1/h");
const W = (t, ipa, vi, ex, exVi) => ({ t, vi, ipa, ex, exVi });
const E = (t, vi) => ({ t, vi });
const D = (who, t, vi) => ({ who, t, vi });
const R = (a, b, c) => ["phrases", "sentences", "fluency"].map((k, i) => ({ k, vi: [a, b, c][i][0], en: [a, b, c][i][1] }));
module.exports = { ...J, W, E, D, R, unit: (u, d) => H.unit(u, d, "b1", "ja") };
