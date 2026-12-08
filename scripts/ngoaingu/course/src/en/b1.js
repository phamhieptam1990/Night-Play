/* Khoá Tiếng Anh B1: ghép các chương từ src/en/b1/uNN.js (chương nào chưa có thì bỏ qua). */
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "b1");
const units = fs.readdirSync(dir).filter(f => /^u\d+\.js$/.test(f)).sort().map(f => require(path.join(dir, f)));
module.exports = {
  lang: "en", level: "B1",
  title: { vi: "Tiếng Anh B1: Diễn đạt ý kiến và kể chuyện", en: "English B1: Sharing opinions and telling stories" },
  review: "draft",
  units,
};
