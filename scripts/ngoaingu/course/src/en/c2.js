/* Khoá Tiếng Anh C2: ghép các chương từ src/en/c2/uNN.js (chương nào chưa có thì bỏ qua). */
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "c2");
const units = fs.readdirSync(dir).filter(f => /^u\d+\.js$/.test(f)).sort().map(f => require(path.join(dir, f)));
module.exports = {
  lang: "en", level: "C2",
  title: { vi: "Tiếng Anh C2: Thành thạo, tinh tế như người bản xứ", en: "English C2: Mastery, precision and subtlety" },
  review: "draft",
  units,
};
