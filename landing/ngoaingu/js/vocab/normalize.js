/* Chuẩn hoá từ khoá theo từng ngôn ngữ: nhận biết bảng chữ, đưa về dạng gốc (lemma / dạng từ điển), romaji -> hiragana. */
export const detect = (q) => (/[가-힣ㄱ-ㅎ]/.test(q) ? "ko" : /[぀-ヿ㐀-鿿]/.test(q) ? "ja" : /[a-z]/i.test(q) ? "en" : "?");
export const strip = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/\s+/g, " ")
    .trim();
export const hira = (s) =>
  String(s || "")
    .normalize("NFKC")
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const IRR = {
  children: "child",
  men: "man",
  women: "woman",
  feet: "foot",
  teeth: "tooth",
  mice: "mouse",
  went: "go",
  gone: "go",
  ate: "eat",
  eaten: "eat",
  ran: "run",
  bought: "buy",
  took: "take",
  taken: "take",
  saw: "see",
  seen: "see",
  came: "come",
  was: "be",
  were: "be",
  is: "be",
  better: "good",
  best: "good",
  did: "do",
  done: "do",
  had: "have",
  has: "have",
  said: "say",
  made: "make",
  got: "get",
  knew: "know",
  thought: "think",
};
/* EN: các dạng gốc có thể có của một từ (running -> run, children -> child, studies -> study) */
export function enForms(q) {
  const w = String(q || "")
      .toLowerCase()
      .replace(/[^a-z' -]/g, "")
      .trim(),
    out = [w];
  if (IRR[w]) out.push(IRR[w]);
  const t = (re, rep) => {
    if (re.test(w)) out.push(w.replace(re, rep));
  };
  t(/ies$/, "y");
  t(/es$/, "");
  t(/s$/, "");
  t(/ed$/, "");
  t(/ed$/, "e");
  t(/ing$/, "");
  t(/ing$/, "e");
  t(/ly$/, "");
  t(/er$/, "");
  t(/est$/, "");
  t(/([b-df-hj-np-tv-z])\1(ed|ing)$/, "$1");
  t(/ied$/, "y");
  return [...new Set(out.filter(Boolean))];
}
const GODAN = { い: "く", ん: "む", っ: "う" };
/* JA: dạng từ điển có thể có (食べた -> 食べる, 書いた -> 書く, 飲んだ -> 飲む) */
export function jaForms(q) {
  const w = hira(q).replace(/\s/g, ""),
    out = [w],
    tail = (n) => w.slice(0, -n);
  const U = { い: "う", き: "く", ぎ: "ぐ", し: "す", ち: "つ", に: "ぬ", び: "ぶ", み: "む", り: "る" };
  if (/(ました|ません|ます)$/.test(w)) {
    const s = w.replace(/(ました|ません|ます)$/, "");
    out.push(s + "る");
    if (U[s.slice(-1)]) out.push(s.slice(0, -1) + U[s.slice(-1)]);
  }
  if (/(ている|ていた|ていない)$/.test(w)) {
    const s = w.replace(/(ている|ていた|ていない)$/, "");
    out.push(s + "る");
  }
  if (/ない$/.test(w)) {
    out.push(tail(2) + "る");
    const l = w.slice(-3, -2),
      M = { か: "く", が: "ぐ", さ: "す", た: "つ", ば: "ぶ", ま: "む", ら: "る", わ: "う" };
    if (M[l]) out.push(w.slice(0, -3) + M[l]);
  }
  if (/[たて]$/.test(w)) {
    out.push(tail(1) + "る");
    const p = w.slice(-2, -1);
    if (GODAN[p]) out.push(w.slice(0, -2) + GODAN[p]);
    if (p === "い") out.push(w.slice(0, -2) + "ぐ");
    if (p === "し") out.push(w.slice(0, -2) + "す");
  }
  if (/[だで]$/.test(w) && /ん$/.test(w.slice(0, -1))) {
    out.push(w.slice(0, -2) + "む", w.slice(0, -2) + "ぬ", w.slice(0, -2) + "ぶ");
  }
  if (/かった$/.test(w)) out.push(tail(3) + "い");
  if (/くない$/.test(w)) out.push(tail(3) + "い");
  return [...new Set(out)];
}
/* KO: dạng từ điển có thể có (먹었어요 -> 먹다, 공부해요 -> 공부하다) */
export function koForms(q) {
  const w = String(q || "")
      .normalize("NFC")
      .replace(/\s/g, ""),
    out = [w];
  const rules = [
    [/해요$|했어요$|합니다$|했다$|한다$/, "하다"],
    [/었어요$|았어요$|었다$|았다$/, "다"],
    [/어요$|아요$/, "다"],
    [/습니다$/, "다"],
    [/ㅂ니다$/, "다"],
    [/으세요$/, "다"],
    [/요$/, ""],
  ];
  const hasBatchim = (ch) => (ch.charCodeAt(0) - 0xac00) % 28 !== 0;
  rules.forEach(([re, rep]) => {
    if (re.test(w)) {
      const s = w.replace(re, "");
      out.push(s + rep);
      if (rep === "다" && s) {
        out.push(s.slice(0, -1) + String.fromCharCode(s.charCodeAt(s.length - 1)) + "다");
      }
    }
  });
  if (/니다$/.test(w)) {
    const s = w.slice(0, -3),
      c = w.slice(-3, -2);
    if (c) {
      const n = c.charCodeAt(0) - 0xac00;
      if (n >= 0 && n % 28 === 17) out.push(s + String.fromCharCode(0xac00 + n - 17) + "다");
    }
  }
  if (!hasBatchim("가")) {
    /* chỗ dành cho mở rộng sau */
  }
  return [...new Set(out.filter(Boolean))];
}
const SYL = `
kya きゃ kyu きゅ kyo きょ sha しゃ shu しゅ sho しょ cha ちゃ chu ちゅ cho ちょ nya にゃ nyu にゅ nyo にょ hya ひゃ hyu ひゅ hyo ひょ mya みゃ myu みゅ myo みょ rya
りゃ ryu りゅ ryo りょ gya ぎゃ gyu ぎゅ gyo ぎょ ja じゃ ju じゅ jo じょ bya びゃ byu びゅ byo びょ pya ぴゃ pyu ぴゅ pyo ぴょ shi し chi ち tsu つ ka か ki き ku く
ke け ko こ sa さ su す se せ so そ ta た te て to と na な ni に nu ぬ ne ね no の ha は hi ひ fu ふ he へ ho ほ ma ま mi み mu む me め mo も ya や yu ゆ
yo よ ra ら ri り ru る re れ ro ろ wa わ wo を ga が gi ぎ gu ぐ ge げ go ご za ざ ji じ zu ず ze ぜ zo ぞ da だ de で do ど ba ば bi び bu ぶ be べ bo ぼ
pa ぱ pi ぴ pu ぷ pe ぺ po ぽ a あ i い u う e え o お
`
  .trim()
  .split(/\s+/);
const SM = {};
for (let i = 0; i < SYL.length; i += 2) SM[SYL[i]] = SYL[i + 1];
/* romaji -> hiragana (Hepburn đơn giản); trả "" nếu không chuyển trọn vẹn */
export function romajiToKana(s) {
  s = String(s || "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
  let out = "";
  for (let i = 0; i < s.length;) {
    if (s[i] === "n" && (i + 1 === s.length || !/[aiueoy]/.test(s[i + 1]))) {
      out += "ん";
      i += s[i + 1] === "n" ? 2 : 1;
      continue;
    }
    if (s[i] === s[i + 1] && /[kstpcgzdb]/.test(s[i])) {
      out += "っ";
      i++;
      continue;
    }
    let hit = false;
    for (const L of [3, 2, 1]) {
      const k = s.substr(i, L);
      if (SM[k]) {
        out += SM[k];
        i += L;
        hit = true;
        break;
      }
    }
    if (!hit) return "";
  }
  return out;
}
export function forms(lang, q) {
  return lang === "en" ? enForms(q) : lang === "ja" ? jaForms(q) : koForms(q);
}
export function lev(a, b) {
  const m = a.length,
    n = b.length;
  if (!m) return n;
  if (!n) return m;
  let p = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const c = [i];
    for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = c;
  }
  return p[n];
}
