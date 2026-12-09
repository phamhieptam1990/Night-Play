/* Khoá Tiếng Hàn C1 (≈ TOPIK II cấp 5): ghép các chương từ src/ko/c1/uNN.js. Nội dung CHỜ NGƯỜI BẢN NGỮ DUYỆT (review: "draft"). */
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "c1");
const units = fs.readdirSync(dir).filter(f => /^u\d+\.js$/.test(f)).sort().map(f => require(path.join(dir, f)));
module.exports = {
  lang: "ko", level: "C1",
  title: { vi: "Tiếng Hàn C1: Diễn đạt học thuật và công việc (chờ người bản ngữ duyệt)", en: "Korean C1: Academic and professional expression (awaiting native-speaker review)" },
  review: "draft",
  units,
};
