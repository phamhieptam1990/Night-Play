/* Khoá Tiếng Hàn C2 (≈ TOPIK II cấp 6): ghép các chương từ src/ko/c2/uNN.js. Nội dung CHỜ NGƯỜI BẢN NGỮ DUYỆT (review: "draft"). */
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "c2");
const units = fs.readdirSync(dir).filter(f => /^u\d+\.js$/.test(f)).sort().map(f => require(path.join(dir, f)));
module.exports = {
  lang: "ko", level: "C2",
  title: { vi: "Tiếng Hàn C2: Tinh tế, thành ngữ và văn viết cao cấp (chờ người bản ngữ duyệt)", en: "Korean C2: Nuanced, idiomatic and high-register Korean (awaiting native-speaker review)" },
  review: "draft",
  units,
};
