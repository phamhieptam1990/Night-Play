/* Khoá Tiếng Anh A2: ghép các chương từ src/en/a2/uNN.js (chương nào chưa có thì bỏ qua). */
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "a2");
const units = fs.readdirSync(dir).filter(f => /^u\d+\.js$/.test(f)).sort().map(f => require(path.join(dir, f)));
module.exports = {
  lang: "en", level: "A2",
  title: { vi: "Tiếng Anh A2: Giao tiếp tự tin hơn", en: "English A2: Getting more confident" },
  review: "draft",
  units,
};
