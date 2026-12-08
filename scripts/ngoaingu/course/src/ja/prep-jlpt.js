/* Khoá luyện thi JLPT N5–N3 (đề tự soạn): ghép src/ja/prep-jlpt/uNN.js. Nội dung CHỜ NGƯỜI BẢN NGỮ DUYỆT (review: "draft"). */
const fs = require("fs");
const path = require("path");
const { NOTE } = require("./prep/j");
const dir = path.join(__dirname, "prep-jlpt");
const units = fs.readdirSync(dir).filter(f => /^u\d+\.js$/.test(f)).sort().map(f => require(path.join(dir, f)));
module.exports = {
  lang: "ja", level: "jlpt", prep: true,
  title: { vi: "Luyện thi JLPT N5–N3 (đề tự soạn, chờ người bản ngữ duyệt)", en: "JLPT N5-N3 practice (self-written, awaiting native-speaker review)" },
  note: NOTE, review: "draft", units,
};
