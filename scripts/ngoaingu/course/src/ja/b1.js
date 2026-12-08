/* Khoá Tiếng Nhật B1 (≈ JLPT N4 → N3): ghép các chương từ src/ja/b1/uNN.js. Nội dung CHỜ NGƯỜI BẢN NGỮ DUYỆT (review: "draft"). */
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "b1");
const units = fs.readdirSync(dir).filter(f => /^u\d+\.js$/.test(f)).sort().map(f => require(path.join(dir, f)));
module.exports = {
  lang: "ja", level: "B1",
  title: { vi: "Tiếng Nhật B1: Nói tự nhiên hơn (chờ người bản ngữ duyệt)", en: "Japanese B1: Speaking more naturally (awaiting native-speaker review)" },
  review: "draft",
  units,
};
