/* Khoá Tiếng Anh C1: ghép các chương từ src/en/c1/uNN.js (chương nào chưa có thì bỏ qua). */
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "c1");
const units = fs.readdirSync(dir).filter(f => /^u\d+\.js$/.test(f)).sort().map(f => require(path.join(dir, f)));
module.exports = {
  lang: "en", level: "C1",
  title: { vi: "Tiếng Anh C1: Diễn đạt tinh tế và học thuật", en: "English C1: Fluent, nuanced and academic English" },
  review: "draft",
  units,
};
