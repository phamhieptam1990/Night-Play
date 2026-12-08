/* Dùng chung cho khoá luyện thi JLPT (JA, đề tự soạn): dùng lại hàm dựng của B1 (W/E/D/R, mc/fill/order/listen), chỉ đổi mã cấp thành "jlpt".
   Quy ước: từ vựng t viết chữ Hán thường gặp ở cấp đó, ipa = "romaji · cách đọc kana"; mustUse luôn viết kana (STT khớp được); order ghép bằng "". */
const B = require("../b1/j");
const H = require("../../en/a1/h");
const NOTE = {
  vi: "Đề tự soạn theo dạng bài JLPT, không phải đề thi thật; không liên kết với tổ chức thi JLPT. Nội dung chờ người bản ngữ duyệt.",
  en: "Self-written practice in the style of JLPT sections: not real exam papers, and not affiliated with the organisation that runs the JLPT. Awaiting native-speaker review.",
};
module.exports = { ...B, NOTE, unit: (u, d) => H.unit(u, d, "jlpt", "ja") };
