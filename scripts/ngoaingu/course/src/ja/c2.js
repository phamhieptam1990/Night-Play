/* Khoá Tiếng Nhật C2 (≈ JLPT N1 trở lên): ghép các chương từ src/ja/c2/uNN.js. Nội dung CHỜ NGƯỜI BẢN NGỮ DUYỆT (review: "draft"). */
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "c2");
const units = fs.readdirSync(dir).filter(f => /^u\d+\.js$/.test(f)).sort().map(f => require(path.join(dir, f)));
module.exports = {
  lang: "ja", level: "C2",
  title: { vi: "Tiếng Nhật C2: Tinh tế, trang trọng và gần như người bản ngữ (chờ người bản ngữ duyệt)", en: "Japanese C2: Nuanced, formal and near-native (awaiting native-speaker review)" },
  review: "draft",
  units,
};
