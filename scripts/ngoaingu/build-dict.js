/* Sinh data/dict/ (từ điển tra cứu, chia mảnh theo ký tự đầu) từ nguồn mở. KHÔNG sửa tay data/dict/.
   Dùng: node scripts/ngoaingu/build-dict.js [--cmu cmudict.dict] --ja jmdict-eng-common.json --ko kaikki-Korean.jsonl --en <kaikki-English.jsonl | -> --freq freq.txt
   --en - đọc từ stdin (curl kaikki | node ...). Có thể chạy từng phần (bỏ cờ nào thì bỏ qua ngôn ngữ đó, mảnh cũ giữ nguyên).
   Dòng mục: [chữ, cách đọc/IPA, loại từ, nghĩa tiếng Anh, (KO) romanization]. Nghĩa tiếng Việt chỉ có ở chủ đề tự soạn (data/vocab/topics.json). */
const fs = require("fs"),
  path = require("path"),
  rl = require("readline");
const root = path.join(__dirname, "..", ".."),
  OUT = path.join(root, "landing", "ngoaingu", "data", "dict");
const A = process.argv.slice(2),
  arg = (k) => {
    const i = A.indexOf("--" + k);
    return i >= 0 ? A[i + 1] : null;
  };
fs.mkdirSync(OUT, { recursive: true });
const { shardKey, shardFile } = new Function(
  fs.readFileSync(path.join(root, "landing/ngoaingu/js/vocab/shard-key.js"), "utf8").replace(/export /g, "") + "; return { shardKey, shardFile };",
)(); // dùng chung nguồn với trình duyệt
const SHARDS = {},
  COUNT = {};
function add(lang, key, e) {
  ((SHARDS[lang] = SHARDS[lang] || {})[key] = SHARDS[lang][key] || []).push(e);
}
const POS = (p) => {
  p = String(p || "");
  if (/^v/.test(p) || p === "verb") return "verb";
  if (/^adj/.test(p)) return "adj";
  if (/^adv/.test(p)) return "adv";
  if (/^n|noun|pn|pron/.test(p)) return /pron|^pn/.test(p) ? "pron" : "noun";
  if (/^exp|phrase/.test(p)) return "phrase";
  if (/^int|intj/.test(p)) return "intj";
  if (/^ctr|^num/.test(p)) return "num";
  if (/^prt|particle/.test(p)) return "particle";
  return p.slice(0, 8);
};
const bad = (g) =>
  /^(alternative|misspelling|obsolete|archaic|eye dialect|abbreviation of|initialism of|form of|plural of|past tense|present participle)/i.test(g);
function ja(file) {
  const d = JSON.parse(fs.readFileSync(file, "utf8"));
  let n = 0;
  for (const w of d.words) {
    const kana = (w.kana.find((k) => k.common) || w.kana[0] || {}).text;
    if (!kana) continue;
    const kj = (w.kanji.find((k) => k.common) || w.kanji[0] || {}).text,
      head = kj || kana;
    const gl = [];
    w.sense.slice(0, 3).forEach((s) =>
      gl.push(
        s.gloss
          .slice(0, 2)
          .map((g) => g.text)
          .join(", "),
      ),
    );
    const e = [head, kana, POS((w.sense[0].partOfSpeech || [])[0]), gl.filter(Boolean).join("; ")];
    const keys = new Set([shardKey("ja", head), shardKey("ja", kana)]);
    keys.forEach((k) => add("ja", k, e));
    n++;
  }
  COUNT.ja = n;
  console.log("ja:", n, "mục");
}
async function stream(file, fn) {
  const input = file === "-" ? process.stdin : fs.createReadStream(file);
  for await (const line of rl.createInterface({ input, crlfDelay: Infinity })) {
    if (line) {
      try {
        fn(JSON.parse(line));
      } catch (e) {}
    }
  }
}
async function ko(file) {
  const seen = new Set();
  let n = 0;
  await stream(file, (o) => {
    if (o.lang_code !== "ko" || !/[가-힣]/.test(o.word) || /^(character|romanization|punct|symbol|suffix|prefix|root)/.test(o.pos || "")) return;
    const g = [];
    (o.senses || []).forEach((s) => {
      const x = (s.glosses || [])[0];
      if (x && !bad(x) && g.length < 3 && g.indexOf(x) < 0) g.push(x);
    });
    if (!g.length) return;
    const rm = ((o.forms || []).find((f) => (f.tags || []).indexOf("romanization") >= 0) || {}).form || "";
    const key = o.word + "|" + o.pos;
    if (seen.has(key)) return;
    seen.add(key);
    add("ko", shardKey("ko", o.word), [o.word, "", POS(o.pos), g.join("; "), rm]);
    n++;
  });
  COUNT.ko = n;
  console.log("ko:", n, "mục");
}
async function en(file, freqFile) {
  const want = new Set(fs.readFileSync(freqFile, "utf8").split(/\s+/).filter(Boolean));
  /* --cmu cmudict.dict: thêm ~125 nghìn từ có phát âm chuẩn (lọc bỏ tên riêng/ký hiệu ở bước đọc kaikki) để gói EN lớn hơn */
  const cmu = arg("cmu");
  if (cmu) fs.readFileSync(cmu, "utf8").split("\n").forEach((l) => { const w = l.split(" ")[0].replace(/\(\d+\)$/, ""); if (/^[a-z]{2,}$/.test(w)) want.add(w); });
  try {
    JSON.parse(fs.readFileSync(path.join(root, "landing/ngoaingu/data/vocab/topics.json"), "utf8")).topics.forEach((t) =>
      t.words.en.forEach((w) => want.add(String(w[0]).toLowerCase())),
    );
  } catch (e) {}
  const per = {};
  let n = 0;
  await stream(file, (o) => {
    if (o.lang_code !== "en" || !want.has(o.word) || /^(name|character|symbol|punct|prefix|suffix)/.test(o.pos || "")) return;
    const c = (per[o.word] = per[o.word] || { pos: {}, ipa: "" });
    if (!c.ipa) c.ipa = (((o.sounds || []).find((s) => s.ipa) || {}).ipa || "").replace(/^\/|\/$/g, "");
    if (c.pos[o.pos]) return;
    const g = [];
    (o.senses || []).forEach((s) => {
      const x = (s.glosses || [])[0];
      if (x && !bad(x) && g.length < 2) g.push(x);
    });
    if (g.length && Object.keys(c.pos).length < 3) c.pos[o.pos] = g.join("; ");
  });
  for (const w in per) {
    const c = per[w];
    for (const p in c.pos) {
      add("en", shardKey("en", w), [w, c.ipa, POS(p), c.pos[p]]);
      n++;
    }
  }
  COUNT.en = Object.keys(per).length;
  console.log("en:", n, "mục", Object.keys(per).length, "từ");
}
(async () => {
  if (arg("ja")) ja(arg("ja"));
  if (arg("ko")) await ko(arg("ko"));
  if (arg("en")) await en(arg("en"), arg("freq") || "freq.txt");
  const meta = (() => {
    try {
      return JSON.parse(fs.readFileSync(path.join(OUT, "meta.json"), "utf8"));
    } catch (e) {
      return {};
    }
  })();
  let total = 0;
  for (const l in SHARDS) {
    for (const f of fs.readdirSync(OUT)) if (f.indexOf(l + "-") === 0) fs.unlinkSync(path.join(OUT, f));
    meta[l] = {};
    for (const k in SHARDS[l]) {
      const f = shardFile(l, k),
        s = JSON.stringify(SHARDS[l][k]);
      fs.writeFileSync(path.join(OUT, f), s);
      meta[l][k] = SHARDS[l][k].length;
      total += s.length;
    }
    console.log(l, "mảnh:", Object.keys(SHARDS[l]).length);
  }
  meta.count = Object.assign(meta.count || {}, COUNT);
  fs.writeFileSync(path.join(OUT, "meta.json"), JSON.stringify(meta));
  fs.writeFileSync(
    path.join(OUT, "LICENSES.txt"),
    [
      "Gói từ điển này được SINH TỰ ĐỘNG từ các nguồn mở (scripts/ngoaingu/build-dict.js). Không sửa tay.",
      "",
      "JMdict (jmdict-simplified, Electronic Dictionary Research and Development Group, EDRDG): CC BY-SA 4.0, https://www.edrdg.org/edrdg/licence.html",
      "Wiktionary qua kaikki.org (Wiktextract, Tatu Ylonen) cho tiếng Anh và tiếng Hàn: CC BY-SA 4.0 và GFDL, https://kaikki.org/",
      "Danh sách từ thông dụng: google-10000-english (first20hours), dùng chỉ để chọn từ tiếng Anh nào được đưa vào gói.",
      "Nghĩa tiếng Việt ở chủ đề tự soạn (data/vocab/topics.json) do chủ site soạn.",
      "",
      "Phần dữ liệu từ điển trong thư mục này được phân phối lại theo CC BY-SA 4.0 (ghi công + chia sẻ tương tự).",
    ].join("\n") + "\n",
  );
  console.log("tổng ~" + Math.round(total / 1024) + " KB (chưa nén)");
})();
