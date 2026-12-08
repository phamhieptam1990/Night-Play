/* Khoá Tiếng Hàn A2 (≈ TOPIK I cấp 2): ghép các chương từ src/ko/a2/uNN.js. Nội dung CHỜ NGƯỜI BẢN NGỮ DUYỆT (review: "draft"). */
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "a2");
const units = fs.readdirSync(dir).filter(f => /^u\d+\.js$/.test(f)).sort().map(f => require(path.join(dir, f)));
module.exports = {
  lang: "ko", level: "A2",
  title: { vi: "Tiếng Hàn A2: Giao tiếp tự tin hơn (chờ người bản ngữ duyệt)", en: "Korean A2: Getting more confident (awaiting native-speaker review)" },
  review: "draft",
  units,
};
