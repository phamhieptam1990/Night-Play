/* Khoá luyện thi IELTS Speaking & Writing (đề tự soạn): ghép src/en/prep-ielts/uNN.js. */
const fs = require("fs");
const path = require("path");
const { L, NOTE } = require("./prep/h");
const dir = path.join(__dirname, "prep-ielts");
const units = fs.readdirSync(dir).filter(f => /^u\d+\.js$/.test(f)).sort().map(f => require(path.join(dir, f)));
module.exports = {
  lang: "en", level: "ielts", prep: true,
  title: L("IELTS Nói & Viết", "IELTS Speaking & Writing"),
  note: NOTE, review: "draft", units,
};
