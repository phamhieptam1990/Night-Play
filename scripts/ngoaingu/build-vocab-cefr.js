/* Sinh data/vocab/en-cefr/ (từ vựng tiếng Anh theo CEFR). KHÔNG sửa tay đầu ra.
   node scripts/ngoaingu/build-vocab-cefr.js work   -> vocab-src/work/<cấp>-NN.tsv (từ còn thiếu nghĩa Việt, để soạn; mỗi tệp 100 từ)
   node scripts/ngoaingu/build-vocab-cefr.js build  -> en-cefr/<cấp>-N.json (mỗi mảnh 250 từ) + index.json (chỉ từ đã đủ nghĩa + ví dụ) */
const fs = require("fs"),
  path = require("path");
const L = require("./vocab-cefr-lib");
const mode = process.argv[2] || "build",
  words = L.pickWords(),
  seed = L.seeds(),
  auth = L.authored();
/* từ đã đủ: có vi+ex+exVi (từ bài học) hoặc đã soạn mới */
function full(w) {
  const a = auth.get(w.w),
    s = seed.get(w.w) || {};
  if (a && a.vi && a.ex && a.exVi) return { vi: a.vi, ex: a.ex, exVi: a.exVi };
  if (s.vi && s.ex && s.exVi) return { vi: s.vi, ex: s.ex, exVi: s.exVi };
  return null;
}
if (mode === "work") {
  const dir = path.join(L.SRC, "work");
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  let tot = 0;
  for (const lvl of L.LEVELS) {
    const need = words.filter((w) => w.lvl === lvl && !full(w)),
      per = 100;
    for (let i = 0; i * per < need.length; i++) {
      const rows = need.slice(i * per, (i + 1) * per).map((w) => [w.w, w.pos, w.ipa, w.gloss, (seed.get(w.w) || {}).vi || ""].join("\t"));
      fs.writeFileSync(path.join(dir, lvl.toLowerCase() + "-" + String(i + 1).padStart(2, "0") + ".tsv"), "word\tpos\tipa\ten_gloss\tvi_seed\n" + rows.join("\n") + "\n");
    }
    tot += need.length;
    console.log(lvl, "chọn", words.filter((w) => w.lvl === lvl).length, "· cần soạn", need.length);
  }
  console.log("cần soạn tổng", tot);
} else {
  fs.rmSync(L.OUT, { recursive: true, force: true });
  fs.mkdirSync(L.OUT, { recursive: true });
  const idx = {
    fmt: 1, lang: "en", review: "draft", total: 0, per: 250, levels: {},
    sources: [
      "Cấp độ: CEFR-J Vocabulary Profile 1.5 (Tono Lab, Đại học Ngoại ngữ Tokyo; dùng thương mại được khi ghi nguồn) + Octanove Vocabulary Profile C1/C2 1.0 (CC BY-SA 4.0).",
      "IPA: Wiktionary qua kaikki.org (CC BY-SA 4.0), tự động, cần rà. Nghĩa Việt và ví dụ: soạn mới, đánh dấu bản nháp chờ rà.",
      "Thứ tự trong cấp: hạng tần suất google-10000-english/20k.",
    ],
  };
  const miss = {};
  for (const lvl of L.LEVELS) {
    const ok = words.filter((w) => w.lvl === lvl).map((w) => ({ w, f: full(w) })).filter((x) => x.f || (miss[lvl] = (miss[lvl] || 0) + 1, false)),
      list = ok.map(({ w, f }) => ({ w: w.w, lvl, pos: w.pos, ipa: w.ipa, vi: f.vi, ex: f.ex, exVi: f.exVi })),
      files = [];
    for (let i = 0; i * idx.per < list.length; i++) {
      const name = lvl.toLowerCase() + "-" + (i + 1) + ".json",
        part = list.slice(i * idx.per, (i + 1) * idx.per);
      fs.writeFileSync(path.join(L.OUT, name), JSON.stringify(part));
      files.push({ file: name, n: part.length });
    }
    idx.levels[lvl] = { n: list.length, target: L.QUOTA[lvl], shards: files };
    idx.total += list.length;
  }
  fs.writeFileSync(path.join(L.OUT, "index.json"), JSON.stringify(idx));
  console.log("đã sinh", idx.total, "từ", JSON.stringify(Object.fromEntries(L.LEVELS.map((l) => [l, idx.levels[l].n]))), "thiếu nghĩa", JSON.stringify(miss));
}
