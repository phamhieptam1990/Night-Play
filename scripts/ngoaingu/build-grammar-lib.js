/* Sinh bộ tra ngữ pháp EN theo CEFR: scripts/ngoaingu/grammar-src/{a1-1,a1-2…c2-2}.js → landing/ngoaingu/data/grammar/en/{index,a1..c2}.json.
   Điểm có tense:"…" lấy lý thuyết từ js/vocab/grammar-en.js và phần Dễ từ grammar-quiz-en.js (không viết trùng). node scripts/ngoaingu/build-grammar-lib.js */
const fs = require("fs"),
  path = require("path"),
  { pathToFileURL } = require("url");
const ROOT = path.join(__dirname, "..", ".."),
  OUT = path.join(ROOT, "landing", "ngoaingu", "data", "grammar", "en"),
  V = path.join(ROOT, "landing", "ngoaingu", "js", "vocab"),
  LV = ["A1", "A2", "B1", "B2", "C1", "C2"];
(async () => {
  const { TENSES } = await import(pathToFileURL(path.join(V, "grammar-en.js"))),
    { QUIZ } = await import(pathToFileURL(path.join(V, "grammar-quiz-en.js")));
  const T = Object.fromEntries(TENSES.map((t) => [t.id, t]));
  fs.mkdirSync(OUT, { recursive: true });
  const index = { v: 1, review: "draft", levels: {}, items: [] };
  for (const lvl of LV) {
    const src = fs.readdirSync(path.join(__dirname, "grammar-src")).filter((f) => f.startsWith(lvl.toLowerCase() + "-")).sort().flatMap((f) => require("./grammar-src/" + f)),
      list = src.map((p) => {
        if (!p.tense) return { ...p, l: lvl, review: "draft" };
        const t = T[p.tense];
        if (!t) throw new Error("không có thì " + p.tense);
        return { id: p.id, l: lvl, n: [t.n.en, t.n.vi], f: t.f, u: [t.u.vi, t.u.en], k: t.k, ex: t.ex, m: [t.tip.vi, t.tip.en], e: QUIZ[p.tense].slice(0, 4), v: p.v, h: p.h, review: "draft" };
      });
    fs.writeFileSync(path.join(OUT, lvl.toLowerCase() + ".json"), JSON.stringify(list));
    index.levels[lvl] = list.length;
    list.forEach((p) => index.items.push({ id: p.id, l: lvl, n: p.n, f: p.f, k: p.k || "" }));
  }
  fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify(index));
  console.log("✓ ngữ pháp EN:", LV.map((l) => l + " " + index.levels[l]).join(" · "), "= " + index.items.length);
})();
