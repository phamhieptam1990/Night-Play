/* Sinh chỉ mục nghĩa Việt cho Từ điển từ bộ từ vựng CEFR (landing/ngoaingu/data/vocab/en-cefr/*.json):
   data/vocab/en-cefr/vi/<a..z|_>.json = { "<từ thường>": [vi, ví dụ, dịch ví dụ] }. Từ điển (js/vocab/cefr-vi.js) chỉ nạp 1 mảnh theo chữ đầu.
   Chạy: node scripts/ngoaingu/gen-cefr-vi.js */
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "../../landing/ngoaingu/data/vocab/en-cefr"), out = path.join(dir, "vi");
const idx = JSON.parse(fs.readFileSync(path.join(dir, "index.json"), "utf8")), map = {};
Object.values(idx.levels).forEach((lv) => lv.shards.forEach((s) => {
  const j = JSON.parse(fs.readFileSync(path.join(dir, s.file), "utf8")), rows = Array.isArray(j) ? j : j.words || j.items || [];
  rows.forEach((w) => {
    const k = String(w.w || "").toLowerCase().trim();
    if (!k || !w.vi || map[k]) return;   /* giữ mục cấp thấp hơn (gặp trước) */
    map[k] = [w.vi, w.ex || "", w.exVi || ""];
  });
}));
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
const parts = {};
Object.keys(map).sort().forEach((k) => {
  const c = /^[a-z]/.test(k) ? k[0] : "_";
  (parts[c] = parts[c] || {})[k] = map[k];
});
Object.entries(parts).forEach(([c, m]) => fs.writeFileSync(path.join(out, c + ".json"), JSON.stringify(m)));
console.log("cefr-vi:", Object.keys(map).length, "từ,", Object.keys(parts).length, "mảnh");
