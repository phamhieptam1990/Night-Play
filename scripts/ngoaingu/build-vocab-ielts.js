/* Sinh data/vocab/ielts-topics/<slug>.json + index.json từ vocab-src/ielts/<slug>.json (soạn tay, review:"draft"). KHÔNG sửa tay đầu ra.
   node scripts/ngoaingu/build-vocab-ielts.js */
const fs = require("fs"),
  path = require("path");
const SRC = path.join(__dirname, "vocab-src", "ielts"),
  OUT = path.join(__dirname, "..", "..", "landing", "ngoaingu", "data", "vocab", "ielts-topics");
const ORDER = "education environment technology health work crime media globalisation transport housing food tourism family culture science government economy sport art language energy urbanisation ageing youth advertising".split(" ");
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const topics = [];
for (const slug of ORDER) {
  const f = path.join(SRC, slug + ".json");
  if (!fs.existsSync(f)) {
    console.log("thiếu", slug);
    continue;
  }
  const d = JSON.parse(fs.readFileSync(f, "utf8"));
  d.words.sort((a, b) => a.band - b.band);
  fs.writeFileSync(path.join(OUT, slug + ".json"), JSON.stringify(d));
  const bands = { 6: 0, 7: 0, 8: 0 };
  d.words.forEach((w) => bands[w.band]++);
  topics.push({ slug, title: d.title, nWords: d.words.length, nIdeas: d.ideas.length, nOpeners: d.openers.length, bands });
}
fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify({ fmt: 1, review: "draft", topics }));
console.log("đã sinh", topics.length, "chủ đề,", topics.reduce((s, t) => s + t.nWords, 0), "mục từ/cụm");
