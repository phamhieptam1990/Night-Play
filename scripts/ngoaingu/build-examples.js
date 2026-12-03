/* Sinh data/dict/ex-<ngôn ngữ>-<khoá>.json: MỖI TỪ trong gói offline -> [câu ví dụ, bản dịch tiếng Việt] lấy từ Tatoeba (CC BY 2.0 FR).
   Chọn câu NGẮN NHẤT có chứa từ và có bản dịch tiếng Việt. Chỉ ghi vào meta.json phần "ex" (danh sách mảnh có thật) để trình duyệt không gọi tệp không tồn tại.
   Dùng: node scripts/ngoaingu/build-examples.js <thư mục chứa các tệp .tsv đã giải nén của Tatoeba>
   Cần: vie_sentences.tsv, vie-eng_links.tsv, eng_sentences.tsv, jpn_sentences.tsv, jpn-vie_links.tsv, kor_sentences.tsv, kor-vie_links.tsv */
const fs = require("fs"),
  path = require("path");
const root = path.join(__dirname, "..", "..");
const OUT = path.join(root, "landing", "ngoaingu", "data", "dict");
const SRC = process.argv[2];
if (!SRC) {
  console.log("thiếu thư mục nguồn Tatoeba");
  process.exit(1);
}
const { shardKey, shardFile } = new Function(
  fs.readFileSync(path.join(root, "landing/ngoaingu/js/vocab/shard-key.js"), "utf8").replace(/export /g, "") + "; return { shardKey, shardFile };",
)();
const read = (n) =>
  fs
    .readFileSync(path.join(SRC, n), "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => l.split("\t"));
const vie = new Map(read("vie_sentences.tsv").map((r) => [r[0], r[2]]));
function pairs(srcFile, linkFile, vieFirst, maxLen) {
  const want = new Map(); /* id câu nguồn -> id câu Việt */
  read(linkFile).forEach((r) => {
    const v = vieFirst ? r[0] : r[1],
      o = vieFirst ? r[1] : r[0];
    if (vie.has(v)) want.set(o, v);
  });
  const out = [];
  read(srcFile).forEach((r) => {
    if (want.has(r[0]) && r[2].length <= maxLen) out.push([r[2], vie.get(want.get(r[0]))]);
  });
  return out;
}
const meta = JSON.parse(fs.readFileSync(path.join(OUT, "meta.json"), "utf8"));
const dictRows = (lang) => {
  const o = [];
  fs.readdirSync(OUT)
    .filter((f) => f.indexOf(lang + "-") === 0)
    .forEach((f) => o.push(...JSON.parse(fs.readFileSync(path.join(OUT, f), "utf8"))));
  return o;
};
const shorter = (a, b) => !a || b[0].length < a[0].length;
function save(lang, map) {
  fs.readdirSync(OUT)
    .filter((f) => f.indexOf("ex-" + lang + "-") === 0)
    .forEach((f) => fs.unlinkSync(path.join(OUT, f)));
  const shards = {};
  let n = 0;
  for (const w of Object.keys(map)) {
    const k = shardKey(lang, w);
    (shards[k] = shards[k] || {})[w] = map[w];
    n++;
  }
  meta.ex = meta.ex || {};
  meta.ex[lang] = {};
  for (const k of Object.keys(shards)) {
    fs.writeFileSync(path.join(OUT, "ex-" + shardFile(lang, k)), JSON.stringify(shards[k]));
    meta.ex[lang][k] = Object.keys(shards[k]).length;
  }
  console.log(lang + ": " + n + " từ có ví dụ có bản dịch Việt, " + Object.keys(shards).length + " mảnh");
}
/* EN: cặp (câu Anh, câu Việt); khớp theo TỪ nguyên (không phân biệt hoa thường) */
{
  const P = pairs("eng_sentences.tsv", "vie-eng_links.tsv", true, 80),
    best = {};
  const words = new Set(dictRows("en").map((r) => r[0].toLowerCase()));
  P.forEach((p) => {
    new Set(
      p[0]
        .toLowerCase()
        .replace(/[^a-z' ]/g, " ")
        .split(/\s+/),
    ).forEach((t) => {
      if (words.has(t) && shorter(best[t], p)) best[t] = p;
    });
  });
  save("en", best);
}
/* JA: khớp theo chuỗi con của chữ viết (kanji/kana) */
{
  const P = pairs("jpn_sentences.tsv", "jpn-vie_links.tsv", false, 50),
    best = {};
  dictRows("ja").forEach((r) => {
    const w = r[0];
    if (w.length < 2 && !/[㐀-鿿]/.test(w)) return;
    P.forEach((p) => {
      if (p[0].indexOf(w) >= 0 && shorter(best[w], p)) best[w] = p;
    });
  });
  save("ja", best);
}
/* KO: bỏ đuôi 다 để khớp thân từ; nguồn rất ít */
{
  const P = pairs("kor_sentences.tsv", "kor-vie_links.tsv", false, 60),
    best = {};
  dictRows("ko").forEach((r) => {
    const w = r[0],
      stem = w.replace(/다$/, "");
    if (stem.length < 1) return;
    P.forEach((p) => {
      if (p[0].indexOf(stem) >= 0 && shorter(best[w], p)) best[w] = p;
    });
  });
  save("ko", best);
}
fs.writeFileSync(path.join(OUT, "meta.json"), JSON.stringify(meta));
const lic = path.join(OUT, "LICENSES.txt"),
  t = fs.readFileSync(lic, "utf8");
if (t.indexOf("Tatoeba") < 0)
  fs.writeFileSync(
    lic,
    t.replace(
      "Nghĩa tiếng Việt ở chủ đề",
      "Tatoeba (https://tatoeba.org, CC BY 2.0 FR): câu ví dụ kèm bản dịch tiếng Việt, tệp ex-*.json; tác giả các câu ghi ở tatoeba.org.\nNghĩa tiếng Việt ở chủ đề",
    ),
  );
