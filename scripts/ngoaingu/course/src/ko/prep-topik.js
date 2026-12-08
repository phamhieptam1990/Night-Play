/* Khoá luyện thi TOPIK I–II (đề tự soạn, tiếng Hàn): ghép src/ko/prep-topik/uN.js. Chờ người bản ngữ duyệt. */
const fs = require("fs");
const path = require("path");
const { L } = require("./a1/k");
const dir = path.join(__dirname, "prep-topik");
const units = fs.readdirSync(dir).filter(f => /^u\d+\.js$/.test(f)).sort().map(f => require(path.join(dir, f)));
module.exports = {
  lang: "ko", level: "topik", prep: true,
  title: L("Luyện thi TOPIK I–II (đề tự soạn, chờ người bản ngữ duyệt)", "TOPIK I-II practice (self-written, awaiting native-speaker review)"),
  note: {
    vi: "Đề tự soạn theo dạng bài, không phải đề thi thật; không liên kết với tổ chức thi. Nội dung chờ người bản ngữ duyệt.",
    en: "Self-written practice in the style of the exam: not real exam papers, and not affiliated with the organisation that runs the exam. Awaiting native-speaker review.",
  },
  review: "draft", units,
};
