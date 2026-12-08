/* Khoá Tiếng Nhật B2 (≈ JLPT N3 → N2): ghép các chương từ src/ja/b2/uNN.js. Nội dung CHỜ NGƯỜI BẢN NGỮ DUYỆT (review: "draft"). */
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "b2");
const units = fs.readdirSync(dir).filter(f => /^u\d+\.js$/.test(f)).sort().map(f => require(path.join(dir, f)));
module.exports = {
  lang: "ja", level: "B2",
  title: { vi: "Tiếng Nhật B2: Nói và viết như người trưởng thành (chờ người bản ngữ duyệt)", en: "Japanese B2: Speaking and writing like an adult (awaiting native-speaker review)" },
  review: "draft",
  units,
};
