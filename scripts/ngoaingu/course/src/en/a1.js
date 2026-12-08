/* Khoá Tiếng Anh A1: ghép các chương từ src/en/a1/uNN.js (chương nào chưa có thì bỏ qua). */
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "a1");
const units = fs.readdirSync(dir).filter(f => /^u\d+\.js$/.test(f)).sort().map(f => require(path.join(dir, f)));
module.exports = {
  lang: "en", level: "A1",
  title: { vi: "Tiếng Anh A1: Bắt đầu giao tiếp", en: "English A1: Getting started" },
  review: "draft",
  units,
};
