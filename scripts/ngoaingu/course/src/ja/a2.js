/* Khoá Tiếng Nhật A2 (≈ JLPT N5 cuối → N4 đầu): ghép các chương từ src/ja/a2/uNN.js. Nội dung CHỜ NGƯỜI BẢN NGỮ DUYỆT (review: "draft"). */
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "a2");
const units = fs.readdirSync(dir).filter(f => /^u\d+\.js$/.test(f)).sort().map(f => require(path.join(dir, f)));
module.exports = {
  lang: "ja", level: "A2",
  title: { vi: "Tiếng Nhật A2: Giao tiếp hằng ngày (chờ người bản ngữ duyệt)", en: "Japanese A2: Everyday communication (awaiting native-speaker review)" },
  review: "draft",
  units,
};
