/* Sinh data/strokes/<mã>.json: thứ tự nét chữ Nhật (kana + chữ Hán có trong từ điển/chủ đề) từ KanjiVG. KHÔNG sửa tay.
   KanjiVG © Ulrich Apel, CC BY-SA 3.0 (http://kanjivg.tagaini.net) — dữ liệu sinh ra giữ cùng giấy phép; đã ghi ở trang "Nguồn dữ liệu".
   Dùng: node scripts/ngoaingu/build-strokes.js <thư mục kanjivg/kanji>   (tải kanjivg-*-main.zip ở github.com/KanjiVG/kanjivg/releases)
   Mảnh: tên tệp = (mã Unicode >> 8) viết hex; nội dung {chữ: [d của từng nét theo thứ tự]}. */
const fs = require("fs"),
  path = require("path");
const root = path.join(__dirname, "..", ".."),
  D = path.join(root, "landing", "ngoaingu", "data"),
  OUT = path.join(D, "strokes"),
  SRC = process.argv[2];
if (!SRC || !fs.existsSync(SRC)) {
  console.log("✗ cần đường dẫn thư mục kanjivg/kanji");
  process.exit(1);
}
const need = new Set();
const scan = (s) => Array.from(s).forEach((c) => /[ぁ-ゟ゠-ヿ㐀-鿿]/.test(c) && need.add(c));
fs.readdirSync(path.join(D, "dict"))
  .filter((f) => /^ja-/.test(f))
  .forEach((f) => JSON.parse(fs.readFileSync(path.join(D, "dict", f), "utf8")).forEach((r) => scan(r[0])));
scan(fs.readFileSync(path.join(D, "vocab", "topics-ja-ko.json"), "utf8"));
for (let c = 0x3041; c <= 0x3096; c++) need.add(String.fromCharCode(c));
for (let c = 0x30a1; c <= 0x30fc; c++) need.add(String.fromCharCode(c));
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const shards = {};
let n = 0,
  miss = 0;
need.forEach((ch) => {
  const hex = ch.codePointAt(0).toString(16).padStart(5, "0"),
    f = path.join(SRC, hex + ".svg");
  if (!fs.existsSync(f)) return miss++;
  const ds = [...fs.readFileSync(f, "utf8").matchAll(/<path id="kvg:[^"]*-s\d+"[^>]*? d="([^"]+)"/g)].map((m) => m[1]);
  if (!ds.length) return miss++;
  (shards[(ch.codePointAt(0) >> 8).toString(16)] = shards[(ch.codePointAt(0) >> 8).toString(16)] || {})[ch] = ds;
  n++;
});
Object.keys(shards).forEach((k) => fs.writeFileSync(path.join(OUT, k + ".json"), JSON.stringify(shards[k])));
console.log("✓ nét chữ: " + n + " ký tự, " + Object.keys(shards).length + " mảnh, thiếu " + miss);
