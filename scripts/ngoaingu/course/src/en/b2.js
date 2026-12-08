/* Khoá Tiếng Anh B2: ghép các chương từ src/en/b2/uNN.js (chương nào chưa có thì bỏ qua). */
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "b2");
const units = fs.readdirSync(dir).filter(f => /^u\d+\.js$/.test(f)).sort().map(f => require(path.join(dir, f)));
module.exports = {
  lang: "en", level: "B2",
  title: { vi: "Tiếng Anh B2: Lập luận và trình bày chính xác", en: "English B2: Arguing and presenting with precision" },
  review: "draft",
  units,
};
