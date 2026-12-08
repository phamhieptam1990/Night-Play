/* Khoá luyện thi TOEIC Nghe - Đọc (đề tự soạn): ghép src/en/prep-toeic/uNN.js. */
const fs = require("fs");
const path = require("path");
const { L, NOTE } = require("./prep/h");
const dir = path.join(__dirname, "prep-toeic");
const units = fs.readdirSync(dir).filter(f => /^u\d+\.js$/.test(f)).sort().map(f => require(path.join(dir, f)));
module.exports = {
  lang: "en", level: "toeic", prep: true,
  title: L("TOEIC Nghe & Đọc", "TOEIC Listening & Reading"),
  note: NOTE, review: "draft", units,
};
