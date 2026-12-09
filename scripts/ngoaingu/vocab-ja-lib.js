/* Thư viện từ vựng tiếng Nhật theo cấp JLPT (dùng bởi build-vocab-jlpt.js và check-vocab-jlpt.js).
   Nguồn cấp (phương án B): cắt theo cờ tần suất JMdict nf01-nf48/ichi/news (EDRDG, CC BY-SA 4.0). Cấp là ƯỚC LƯỢNG, không phải danh sách chính thức.
   Tệp JMdict_e thô KHÔNG nằm trong repo: đặt đường dẫn ở biến môi trường JMDICT_XML (mặc định vocab-src/ja/JMdict_e). */
const fs = require("fs"),
  path = require("path");
const ROOT = path.join(__dirname, "..", ".."),
  SRC = path.join(__dirname, "vocab-src", "ja"),
  OUT = path.join(ROOT, "landing", "ngoaingu", "data", "vocab", "ja-jlpt");
const LEVELS = ["N5", "N4", "N3", "N2", "N1"],
  QUOTA = { N5: 700, N4: 700, N3: 1100, N2: 1000, N1: 1000 };
const POSOK = { n: "noun", "n-adv": "noun", "n-t": "noun", "adj-i": "i-adj", "adj-na": "na-adj", adv: "adv", pn: "pron", num: "num", conj: "conj", int: "intj", ctr: "ctr" };
const BAD_MISC = /&(vulg|sl|X|derog|obs|arch|male|fam|col|joc|id|proverb|net-sl);/;
const rawEnt = (s) => (s || "").replace(/&([a-zA-Z0-9-]+);/g, "$1");
function readEntries(file) {
  const xml = fs.readFileSync(file || process.env.JMDICT_XML || path.join(SRC, "JMdict_e"), "utf8"),
    out = [];
  for (const m of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) out.push(m[1]);
  return out;
}
const tags = (s, t) => [...s.matchAll(new RegExp("<" + t + ">([\\s\\S]*?)</" + t + ">", "g"))].map((x) => x[1]);
/* nf = số dải nf (1..48), 99 nếu không có; ichi1/news1 cộng điểm */
function prio(list) {
  let nf = 99,
    ichi = 0,
    news = 0;
  for (const p of list) {
    const m = /^nf(\d+)$/.exec(p);
    if (m) nf = Math.min(nf, +m[1]);
    if (p === "ichi1") ichi = 1;
    if (/^news[12]$/.test(p)) news = Math.max(news, p === "news1" ? 2 : 1);
  }
  return { nf, ichi, news };
}
function parse(e) {
  const ks = tags(e, "k_ele").map((k) => ({ w: tags(k, "keb")[0], inf: tags(k, "ke_inf").join(","), pri: tags(k, "ke_pri") })),
    rs = tags(e, "r_ele").map((r) => ({ r: tags(r, "reb")[0], pri: tags(r, "re_pri"), restr: tags(r, "re_restr") })),
    senses = tags(e, "sense").map((s) => ({
      pos: tags(s, "pos").map(rawEnt),
      misc: tags(s, "misc").join(" ") + " " + tags(s, "field").join(" "),
      gl: tags(s, "gloss").filter((g) => !/^</.test(g)),
    }));
  const allPri = [...ks.flatMap((k) => k.pri), ...rs.flatMap((r) => r.pri)],
    pr = prio(allPri);
  const goodK = ks.filter((k) => !/rK|oK|iK|ik|sK/.test(k.inf)),
    kp = goodK.find((k) => k.pri.length) || goodK[0],
    rp = rs.find((r) => r.pri.length && (!kp || !r.restr.length || r.restr.includes(kp.w))) || rs.find((r) => !kp || !r.restr.length || r.restr.includes(kp.w)) || rs[0];
  const kanaOnly = /&uk;/.test((senses[0] || {}).misc || "") || !kp;
  return { seq: +tags(e, "ent_seq")[0], w: kanaOnly ? rp.r : kp.w, r: rp.r, pr, senses };
}
function posOf(s) {
  const p = s.pos;
  if (p.some((x) => /^vs-i$|^vs$/.test(x)) && p.includes("n")) return "noun";
  for (const x of p) if (/^v1/.test(x)) return "verb";
  for (const x of p) if (/^v5|^vk|^vs-s|^vs-i/.test(x)) return "verb";
  for (const x of p) if (POSOK[x]) return POSOK[x];
  return null;
}
const vgroup = (s) => (s.pos.find((x) => /^v1/.test(x)) ? "ichidan" : s.pos.find((x) => /^v5/.test(x)) ? "godan" : s.pos.find((x) => /^vk/.test(x)) ? "kuru" : s.pos.find((x) => /^vs/.test(x)) ? "suru" : "");
/* từ bị loại thủ công (vocab-src/ja/exclude.txt: mỗi dòng một từ, # = ghi chú) */
const EXCL = new Set(
  fs.existsSync(path.join(SRC, "exclude.txt")) ? fs.readFileSync(path.join(SRC, "exclude.txt"), "utf8").split("\n").map((l) => l.split("#")[0].trim()).filter(Boolean) : []
);
/* từ cơ bản đã có trong chủ đề của app (topics-ja-ko.json): ưu tiên vào cấp thấp trước tần suất báo chí */
function seedWords() {
  const j = JSON.parse(fs.readFileSync(path.join(ROOT, "landing", "ngoaingu", "data", "vocab", "topics-ja-ko.json"), "utf8")),
    set = new Set();
  for (const k in j) for (const x of (j[k] && j[k].ja) || []) { const [w, r] = x.split("|"); set.add(w); if (r) set.add(r); }
  return set;
}
/* chọn từ theo thứ tự tần suất; trả [{w,r,pos,gl,grp,seq,key}] đã loại từ không phù hợp người học */
function candidates(file) {
  const seen = new Set(),
    out = [];
  for (const e of readEntries(file)) {
    const p = parse(e);
    if (p.pr.nf === 99 && !p.pr.ichi) continue;
    const s0 = p.senses[0];
    if (!s0 || BAD_MISC.test(s0.misc) || !s0.gl.length) continue;
    if (/&(vulg|sl|X)/.test(s0.misc)) continue;
    const pos = posOf(s0);
    if (!pos || (pos === "noun" && s0.pos.some((x) => /^pref|^suf|^exp/.test(x)))) continue;
    const key = p.w + "|" + p.r;
    if (seen.has(key) || /[0-9０-９]/.test(p.w) || EXCL.has(p.w) || EXCL.has(p.w + "|" + p.r)) continue;
    seen.add(key);
    out.push({ w: p.w, r: p.r, pos, gl: s0.gl.slice(0, 2).join("; ").slice(0, 80), grp: pos === "verb" ? vgroup(s0) : "", seq: p.seq, ...p.pr });
  }
  const sd = seedWords();
  for (const x of out) {
    x.seed = (sd.has(x.w) || (sd.has(kataToHira(x.r)) && !hasKanji(x.w))) && x.nf <= 30 ? 1 : 0;
    /* hạng: 0 từ trong chủ đề app, 1 chữ đơn/kana, 2 ghép nhiều kanji (thường là từ báo chí, để cấp sau) */
    x.tier = x.seed ? 0 : (x.w.match(/[\u4e00-\u9fff々]/g) || []).length <= 1 ? 1 : 2;
  }
  out.sort((a, b) => a.tier - b.tier || a.nf - b.nf || b.ichi - a.ichi || b.news - a.news || a.r.length - b.r.length || a.seq - b.seq);
  return out;
}
/* chia theo QUOTA: trả {N5:[...], ...} */
function pickLevels(file) {
  const all = candidates(file),
    res = {};
  let i = 0;
  for (const l of LEVELS) { res[l] = all.slice(i, i + QUOTA[l]).map((x) => ({ ...x, lvl: l })); i += QUOTA[l]; }
  return res;
}
/* ---- kana -> romaji Hepburn (không dấu dài: ou/uu giữ nguyên; ー lặp nguyên âm) ---- */
const K2 = {
  あ: "a", い: "i", う: "u", え: "e", お: "o", か: "ka", き: "ki", く: "ku", け: "ke", こ: "ko", さ: "sa", し: "shi", す: "su", せ: "se", そ: "so",
  た: "ta", ち: "chi", つ: "tsu", て: "te", と: "to", な: "na", に: "ni", ぬ: "nu", ね: "ne", の: "no", は: "ha", ひ: "hi", ふ: "fu", へ: "he", ほ: "ho",
  ま: "ma", み: "mi", む: "mu", め: "me", も: "mo", や: "ya", ゆ: "yu", よ: "yo", ら: "ra", り: "ri", る: "ru", れ: "re", ろ: "ro", わ: "wa", ゐ: "i", ゑ: "e", を: "o",
  が: "ga", ぎ: "gi", ぐ: "gu", げ: "ge", ご: "go", ざ: "za", じ: "ji", ず: "zu", ぜ: "ze", ぞ: "zo", だ: "da", ぢ: "ji", づ: "zu", で: "de", ど: "do",
  ば: "ba", び: "bi", ぶ: "bu", べ: "be", ぼ: "bo", ぱ: "pa", ぴ: "pi", ぷ: "pu", ぺ: "pe", ぽ: "po", ゔ: "vu",
};
const YOON = { ゃ: "ya", ゅ: "yu", ょ: "yo" },
  FORE = { ぁ: "a", ぃ: "i", ぅ: "u", ぇ: "e", ぉ: "o" };
const kataToHira = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));
function romaji(kana) {
  const s = kataToHira(kana);
  let out = "",
    sokuon = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i],
      nx = s[i + 1];
    if (c === "っ") { sokuon = true; continue; }
    if (c === "ー") { out += out.slice(-1); continue; }
    if (c === "ん") { out += nx && /[あいうえおやゆよ]/.test(nx) ? "n'" : "n"; continue; }
    let syl = K2[c];
    if (!syl) { out += c; continue; }
    if (nx && YOON[nx]) {
      const y = YOON[nx];
      syl = /^(shi|chi|ji)$/.test(syl) ? syl.slice(0, -1) + y.slice(1) : syl.slice(0, -1) + y;
      i++;
    } else if (nx && FORE[nx]) {
      const v = FORE[nx];
      syl = syl === "u" && v !== "u" ? "w" + v : syl === "fu" ? "f" + v : syl === "te" || syl === "de" ? syl[0] + "e" === syl ? syl : syl : syl.slice(0, -1) + v;
      if (K2[c] === "te" || K2[c] === "de") syl = K2[c][0] + v;
      if (K2[c] === "shi" || K2[c] === "chi" || K2[c] === "ji") syl = K2[c].slice(0, -1) + (v === "i" ? "i" : v);
      i++;
    }
    if (sokuon) { out += /^ch/.test(syl) ? "t" + syl : syl[0] + syl; sokuon = false; } else out += syl;
  }
  return out;
}
/* ---- markup furigana {漢字|かな} ---- */
const stripMarkup = (s) => s.replace(/\{([^|}]+)\|([^}]+)\}/g, "$1");
const badMarkup = (s) => /[{}|]/.test(s.replace(/\{[^|}]+\|[^}]+\}/g, ""));
/* gốc từ để kiểm câu ví dụ có chứa từ (kể cả dạng chia) */
function stem(w, pos, grp) {
  if (pos === "verb" && grp === "suru" && /する$/.test(w)) return w.length > 2 ? w.slice(0, -2) : "";
  if (pos === "verb" && grp === "kuru") return w.length > 1 ? w.slice(0, -2) : "";
  if (pos === "verb" || pos === "i-adj") return w.length > 1 ? w.slice(0, -1) : "";
  if (pos === "na-adj" && /な$/.test(w)) return w.slice(0, -1);
  return w;
}
const hasKanji = (s) => /[一-鿿々]/.test(s);
module.exports = { seedWords, ROOT, SRC, OUT, LEVELS, QUOTA, candidates, pickLevels, romaji, stripMarkup, badMarkup, stem, hasKanji, kataToHira };
