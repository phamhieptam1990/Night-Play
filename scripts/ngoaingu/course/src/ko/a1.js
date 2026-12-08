/* Khoá Tiếng Hàn A1 (≈ TOPIK I đầu): ghép các chương từ src/ko/a1/uNN.js. Nội dung CHỜ NGƯỜI BẢN NGỮ DUYỆT (review: "draft"). */
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "a1");
const units = fs.readdirSync(dir).filter(f => /^u\d+\.js$/.test(f)).sort().map(f => require(path.join(dir, f)));
module.exports = {
  lang: "ko", level: "A1",
  title: { vi: "Tiếng Hàn A1: Bắt đầu giao tiếp (chờ người bản ngữ duyệt)", en: "Korean A1: Getting started (awaiting native-speaker review)" },
  review: "draft",
  units,
};
