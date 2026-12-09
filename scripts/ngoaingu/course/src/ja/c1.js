/* Khoá Tiếng Nhật C1 (≈ JLPT N2 → N1): ghép các chương từ src/ja/c1/uNN.js. Nội dung CHỜ NGƯỜI BẢN NGỮ DUYỆT (review: "draft"). */
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "c1");
const units = fs.readdirSync(dir).filter(f => /^u\d+\.js$/.test(f)).sort().map(f => require(path.join(dir, f)));
module.exports = {
  lang: "ja", level: "C1",
  title: { vi: "Tiếng Nhật C1: Đọc, viết và thương lượng ở mức công việc và học thuật (chờ người bản ngữ duyệt)", en: "Japanese C1: Reading, writing and negotiating at work and in study (awaiting native-speaker review)" },
  review: "draft",
  units,
};
