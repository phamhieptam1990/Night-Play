/* Khoá Tiếng Nhật A1 (≈ JLPT N5 đầu): ghép các chương từ src/ja/a1/uNN.js. Nội dung CHỜ NGƯỜI BẢN NGỮ DUYỆT (review: "draft"). */
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "a1");
const units = fs.readdirSync(dir).filter(f => /^u\d+\.js$/.test(f)).sort().map(f => require(path.join(dir, f)));
module.exports = {
  lang: "ja", level: "A1",
  title: { vi: "Tiếng Nhật A1: Bắt đầu giao tiếp (chờ người bản ngữ duyệt)", en: "Japanese A1: Getting started (awaiting native-speaker review)" },
  review: "draft",
  units,
};
