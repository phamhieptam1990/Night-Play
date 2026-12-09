/* Sinh data/vocab/exam-layer/<chữ cái>.json từ scripts/ngoaingu/vocab-src/exam/*.txt (soạn tay, review:"draft"). KHÔNG sửa tay đầu ra.
   Dòng nguồn: từ|lỗi hay gặp (vi)|common mistake (en)|collocation; ...|câu mẫu en|câu mẫu vi   (dòng # là chú thích; trường lỗi có thể để trống)
   Khoá mảnh = chữ cái đầu a-z (cùng quy ước shard-key.js, tiếng Anh).   node scripts/ngoaingu/build-word-exam.js */
const fs = require("fs"),
  path = require("path");
const SRC = path.join(__dirname, "vocab-src", "exam"),
  OUT = path.join(__dirname, "..", "..", "landing", "ngoaingu", "data", "vocab", "exam-layer");
function parse() {
  const words = {},
    errs = [];
  for (const f of fs.readdirSync(SRC).filter((x) => x.endsWith(".txt")).sort()) {
    fs.readFileSync(path.join(SRC, f), "utf8").split("\n").forEach((line, i) => {
      if (!line.trim() || line.startsWith("#")) return;
      let p = line.split("|");
      const at = f + ":" + (i + 1);
      /* chấp nhận 7 trường khi trường lỗi vi để trống thừa "||", và 5 trường khi chỉ có MỘT câu lỗi (tự xếp vào vi nếu có dấu tiếng Việt, ngược lại en) */
      if (p.length === 7 && p[1] === "") p.splice(1, 1);
      else if (p.length === 5) p = /[à-ỹ]/i.test(p[1]) ? [p[0], p[1], "", ...p.slice(2)] : [p[0], "", p[1], ...p.slice(2)];
      if (p.length !== 6) return errs.push(at + " cần 6 trường, có " + p.length);
      const w = p[0].trim().toLowerCase(),
        colloc = p[3].split(";").map((x) => x.trim()).filter(Boolean);
      if (!/^[a-z][a-z' -]*$/.test(w)) errs.push(at + " từ lạ: " + w);
      if (words[w]) errs.push(at + " trùng: " + w);
      if (colloc.length < 2) errs.push(at + " thiếu collocation: " + w);
      if (!p[4].trim() || !p[5].trim()) errs.push(at + " thiếu câu mẫu: " + w);
      const e = { c: colloc, s: { en: p[4].trim(), vi: p[5].trim() } };
      if (p[1].trim() || p[2].trim()) e.m = { vi: p[1].trim() || p[2].trim(), en: p[2].trim() || p[1].trim() };
      words[w] = e;
    });
  }
  return { words, errs };
}
function build() {
  const { words, errs } = parse();
  if (errs.length) {
    console.error(errs.join("\n"));
    process.exit(1);
  }
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const shards = {};
  for (const w of Object.keys(words).sort()) (shards[w[0]] = shards[w[0]] || {})[w] = words[w];
  for (const k of Object.keys(shards)) fs.writeFileSync(path.join(OUT, k + ".json"), JSON.stringify({ fmt: 1, review: "draft", words: shards[k] }));
  console.log("đã sinh", Object.keys(words).length, "từ,", Object.keys(shards).length, "mảnh");
}
if (require.main === module) build();
module.exports = { parse };
