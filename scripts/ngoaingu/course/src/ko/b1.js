/* Khoá Tiếng Hàn B1 (≈ TOPIK II cấp 3): ghép các chương từ src/ko/b1/uNN.js. Nội dung CHỜ NGƯỜI BẢN NGỮ DUYỆT (review: "draft"). */
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "b1");
const units = fs.readdirSync(dir).filter(f => /^u\d+\.js$/.test(f)).sort().map(f => require(path.join(dir, f)));
module.exports = {
  lang: "ko", level: "B1",
  title: { vi: "Tiếng Hàn B1: Diễn đạt ý kiến và kể chuyện (chờ người bản ngữ duyệt)", en: "Korean B1: Expressing opinions and telling stories (awaiting native-speaker review)" },
  review: "draft",
  units,
};
