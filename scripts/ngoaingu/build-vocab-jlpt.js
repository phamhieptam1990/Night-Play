/* Sinh data/vocab/ja-jlpt/ (từ vựng tiếng Nhật theo cấp JLPT ước lượng). KHÔNG sửa tay đầu ra.
   Cần JMdict_e (biến môi trường JMDICT_XML, không commit). Nguồn cấp: tần suất JMdict (CC BY-SA 4.0), xem vocab-ja-lib.js.
   node scripts/ngoaingu/build-vocab-jlpt.js work [N5]  -> vocab-src/ja/work/<cấp>-NN.tsv (100 từ/tệp, kèm dự phòng nhiều, vi="-" để bỏ)
   node scripts/ngoaingu/build-vocab-jlpt.js build [N5,...] -> ja-jlpt/<cấp>-N.json (mảnh 250) + index.json (chỉ mục đã soạn đủ vi+ex+exF+exVi)
   Bản soạn: vocab-src/ja/authored/<cấp>-NN.txt: w@@r@@vi@@exF (câu có {漢字|かな})@@exVi. vi="-" nghĩa là bỏ từ này (không hợp cấp). Cột ex = exF bỏ markup (tự sinh). */
const fs = require("fs"),
  path = require("path");
const L = require("./vocab-ja-lib");
const mode = process.argv[2] || "build",
  only = (process.argv[3] || "N5").split(",").filter((x) => L.LEVELS.includes(x));
const picks = L.pickLevels();
function authored() {
  const m = new Map(),
    dir = path.join(L.SRC, "authored");
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).sort() : [])
    for (const line of fs.readFileSync(path.join(dir, f), "utf8").split("\n")) {
      const [w, r, vi, exF, exVi] = line.split("@@");
      if (line.startsWith("#") || !w || !r || !vi) continue;
      if (vi.trim() === "-") m.set(w + "|" + r, { skip: true });
      else if (exF && exVi) m.set(w + "|" + r, { vi: vi.trim(), exF: exF.trim(), exVi: exVi.trim() });
    }
  return m;
}
if (mode === "work") {
  const dir = path.join(L.SRC, "work");
  fs.mkdirSync(dir, { recursive: true });
  for (const lvl of only) {
    const all = require("./vocab-ja-lib").candidates(),
      start = L.LEVELS.slice(0, L.LEVELS.indexOf(lvl)).reduce((a, l) => a + L.QUOTA[l], 0),
      list = all.slice(start, start + Math.round(L.QUOTA[lvl] * 3)),
      per = 100;
    for (let i = 0; i * per < list.length; i++) {
      const rows = list.slice(i * per, (i + 1) * per).map((x) => [x.w, x.r, x.pos, x.grp, x.gl].join("\t"));
      fs.writeFileSync(path.join(dir, lvl.toLowerCase() + "-" + String(i + 1).padStart(2, "0") + ".tsv"), "w\tr\tpos\tgrp\ten_gloss\n" + rows.join("\n") + "\n");
    }
    console.log(lvl, "work", list.length, "từ");
  }
} else {
  const auth = authored(),
    all = L.candidates();
  fs.rmSync(L.OUT, { recursive: true, force: true });
  fs.mkdirSync(L.OUT, { recursive: true });
  const idx = {
    fmt: 1, lang: "ja", review: "draft", total: 0, per: 250, levels: {},
    sources: [
      "Từ, cách đọc (kana), loại từ: JMdict (EDRDG, CC BY-SA 4.0, https://www.edrdg.org/edrdg/licence.html).",
      "Cấp N5-N1 là ƯỚC LƯỢNG theo cờ tần suất JMdict (nf/ichi/news), không phải danh sách chính thức của JLPT.",
      "Romaji: tự sinh bằng thuật toán Hepburn. Nghĩa Việt, câu ví dụ, furigana câu: soạn mới, đánh dấu bản nháp chờ người bản ngữ rà.",
    ],
  };
  let start = 0;
  const miss = {};
  for (const lvl of L.LEVELS) {
    const slice = all.slice(start, start + Math.round(L.QUOTA[lvl] * 3));
    start += L.QUOTA[lvl];
    if (!only.includes(lvl)) continue;
    const good = (x) => auth.has(x.w + "|" + x.r) && !auth.get(x.w + "|" + x.r).skip,
      ok = slice.filter(good).slice(0, L.QUOTA[lvl]);
    miss[lvl] = slice.filter((x) => !auth.has(x.w + "|" + x.r)).length;
    const list = ok.map((x) => {
      const a = auth.get(x.w + "|" + x.r);
      return { w: x.w, r: x.r, ro: L.romaji(x.r), lvl, pos: x.pos, vi: a.vi, ex: L.stripMarkup(a.exF), exF: a.exF, exVi: a.exVi, review: "draft" };
    });
    const files = [];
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
  console.log("đã sinh", idx.total, "từ", JSON.stringify(Object.fromEntries(Object.entries(idx.levels).map(([k, v]) => [k, v.n]))), "thiếu soạn", JSON.stringify(miss));
}
