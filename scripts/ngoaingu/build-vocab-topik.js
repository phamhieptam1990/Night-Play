/* Sinh data/vocab/ko-topik/ (từ vựng tiếng Hàn theo cấp TOPIK ước lượng). KHÔNG sửa tay đầu ra.
   node scripts/ngoaingu/build-vocab-topik.js work   -> vocab-src/ko-topik/work/<cấp>-NN.tsv (từ còn thiếu nghĩa Việt; mỗi tệp 100 từ)
   node scripts/ngoaingu/build-vocab-topik.js build  -> ko-topik/t<cấp>-N.json (mỗi mảnh 250) + index.json (chỉ từ đã đủ vi + ex + exVi) */
const fs = require("fs"),
  path = require("path");
const L = require("./vocab-topik-lib");
const mode = process.argv[2] || "build",
  lvls = Object.keys(L.QUOTA),
  words = L.pickWords(lvls),
  auth = L.authored();
const kept = (w) => auth.get(w.w + "|" + w.pos);
if (mode === "work") {
  const dir = path.join(L.SRC, "work"),
    gl = L.glossIndex();
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const lvl of lvls) {
    const need = words.filter((w) => w.lvl === lvl && !kept(w));
    for (let i = 0; i * 100 < need.length; i++) {
      const rows = need.slice(i * 100, (i + 1) * 100).map((w) => [w.w, w.pos, w.hanja, gl.get(w.w) || ""].join("\t"));
      fs.writeFileSync(path.join(dir, "t" + lvl + "-" + String(i + 1).padStart(2, "0") + ".tsv"), "word\tpos\thanja\ten_gloss\n" + rows.join("\n") + "\n");
    }
    console.log("TOPIK", lvl, "chọn", words.filter((w) => w.lvl === lvl).length, "· cần soạn", need.length);
  }
} else {
  fs.rmSync(L.OUT, { recursive: true, force: true });
  fs.mkdirSync(L.OUT, { recursive: true });
  const idx = {
    fmt: 1, lang: "ko", review: "draft", total: 0, per: 250, levels: {},
    note: "Cấp TOPIK là cấp ước lượng theo danh sách từ vựng học tiếng Hàn của Viện Quốc ngữ (국립국어원) và tần suất, không phải danh sách chính thức của kỳ thi TOPIK.",
    sources: [
      "Danh sách từ và mức A/B/C: 한국어 학습용 어휘 목록 (국립국어원, 2003), giấy phép KOGL loại 1 (ghi nguồn), https://korean.go.kr/front_eng/down/down_02V.do?etc_seq=70. Hán tự (hanja) lấy từ chính danh sách này.",
      "Cấp 1–6: chia mức A/B/C bằng hạng tần suất (순위) trong danh sách. Romanization (Romanja chuẩn 2000): sinh bằng thuật toán, cần rà.",
      "Nghĩa Việt và câu ví dụ: soạn mới, đánh dấu bản nháp chờ người bản ngữ rà.",
    ],
  };
  const miss = {};
  for (const lvl of lvls) {
    const ok = words.filter((w) => w.lvl === lvl && (kept(w) || (miss[lvl] = (miss[lvl] || 0) + 1, false))),
      list = ok.map((w) => {
        const a = kept(w),
          o = { w: w.w, lvl, pos: w.pos, rom: w.rom, vi: a.vi, ex: a.ex, exVi: a.exVi };
        if (w.hanja) o.hanja = w.hanja;
        return o;
      }),
      files = [];
    for (let i = 0; i * idx.per < list.length; i++) {
      const name = "t" + lvl + "-" + (i + 1) + ".json",
        part = list.slice(i * idx.per, (i + 1) * idx.per);
      fs.writeFileSync(path.join(L.OUT, name), JSON.stringify(part));
      files.push({ file: name, n: part.length });
    }
    idx.levels[lvl] = { n: list.length, target: L.QUOTA[lvl], shards: files };
    idx.total += list.length;
  }
  fs.writeFileSync(path.join(L.OUT, "index.json"), JSON.stringify(idx));
  console.log("đã sinh", idx.total, "từ", JSON.stringify(Object.fromEntries(lvls.map((l) => [l, idx.levels[l].n]))), "thiếu nghĩa", JSON.stringify(miss));
}
