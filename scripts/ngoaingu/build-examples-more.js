/* Sinh data/dict/mx-<ngôn ngữ>-<khoá>.json: MỖI TỪ -> tối đa 10 câu ví dụ [câu, bản dịch Việt] từ Tatoeba (CC BY 2.0 FR), câu ngắn trước.
   Dùng cho nút "..." (xem thêm câu) trên thẻ từ; trình duyệt chỉ nạp mảnh khi bấm. Ghi meta.json phần "mx".
   Dùng: node scripts/ngoaingu/build-examples-more.js <thư mục .tsv Tatoeba đã giải nén> (như build-examples.js) */
const fs = require("fs"),
  path = require("path");
const root = path.join(__dirname, "..", "..");
const OUT = path.join(root, "landing", "ngoaingu", "data", "dict");
const SRC = process.argv[2];
const MAX = 10;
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
  const want = new Map();
  read(linkFile).forEach((r) => {
    const v = vieFirst ? r[0] : r[1],
      o = vieFirst ? r[1] : r[0];
    if (vie.has(v)) want.set(o, v);
  });
  const seen = new Set(),
    out = [];
  read(srcFile).forEach((r) => {
    if (want.has(r[0]) && r[2].length <= maxLen && !seen.has(r[2])) {
      seen.add(r[2]);
      out.push([r[2], vie.get(want.get(r[0]))]);
    }
  });
  return out.sort((a, b) => a[0].length - b[0].length);
}
const meta = JSON.parse(fs.readFileSync(path.join(OUT, "meta.json"), "utf8"));
const dictWords = (lang) => {
  const s = new Set();
  fs.readdirSync(OUT)
    .filter((f) => f.indexOf(lang + "-") === 0)
    .forEach((f) => JSON.parse(fs.readFileSync(path.join(OUT, f), "utf8")).forEach((r) => s.add(r[0])));
  return [...s];
};
const add = (map, w, p) => {
  const a = (map[w] = map[w] || []);
  if (a.length < MAX) a.push(p);
};
function save(lang, map) {
  fs.readdirSync(OUT)
    .filter((f) => f.indexOf("mx-" + lang + "-") === 0)
    .forEach((f) => fs.unlinkSync(path.join(OUT, f)));
  const shards = {};
  let n = 0;
  for (const w of Object.keys(map)) {
    if (map[w].length < 2) continue; /* 1 câu đã hiện sẵn trên thẻ */
    (shards[shardKey(lang, w)] = shards[shardKey(lang, w)] || {})[w] = map[w];
    n++;
  }
  meta.mx = meta.mx || {};
  meta.mx[lang] = {};
  for (const k of Object.keys(shards)) {
    fs.writeFileSync(path.join(OUT, "mx-" + shardFile(lang, k)), JSON.stringify(shards[k]));
    meta.mx[lang][k] = Object.keys(shards[k]).length;
  }
  console.log(lang + ": " + n + " từ có từ 2 câu trở lên, " + Object.keys(shards).length + " mảnh");
}
{
  const words = new Set(dictWords("en").map((w) => w.toLowerCase())),
    map = {};
  pairs("eng_sentences.tsv", "vie-eng_links.tsv", true, 80).forEach((p) =>
    new Set(p[0].toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/)).forEach((t) => words.has(t) && add(map, t, p)),
  );
  save("en", map);
}
{
  const P = pairs("jpn_sentences.tsv", "jpn-vie_links.tsv", false, 50),
    map = {};
  dictWords("ja").forEach((w) => {
    if (w.length < 2 && !/[㐀-鿿]/.test(w)) return;
    for (const p of P) if (p[0].indexOf(w) >= 0) add(map, w, p);
  });
  save("ja", map);
}
{
  const P = pairs("kor_sentences.tsv", "kor-vie_links.tsv", false, 60),
    map = {};
  dictWords("ko").forEach((w) => {
    const stem = w.replace(/다$/, "");
    if (stem.length < 1) return;
    for (const p of P) if (p[0].indexOf(stem) >= 0) add(map, w, p);
  });
  save("ko", map);
}
fs.writeFileSync(path.join(OUT, "meta.json"), JSON.stringify(meta));
