/* Khoá Tiếng Hàn B2 (≈ TOPIK II cấp 4): ghép các chương từ src/ko/b2/uNN.js. Nội dung CHỜ NGƯỜI BẢN NGỮ DUYỆT (review: "draft"). */
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "b2");
const units = fs.readdirSync(dir).filter(f => /^u\d+\.js$/.test(f)).sort().map(f => require(path.join(dir, f)));
module.exports = {
  lang: "ko", level: "B2",
  title: { vi: "Tiếng Hàn B2: Lập luận, thuyết trình và văn viết (chờ người bản ngữ duyệt)", en: "Korean B2: Arguing, presenting and writing (awaiting native-speaker review)" },
  review: "draft",
  units,
};
